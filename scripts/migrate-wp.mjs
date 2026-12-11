import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'src', 'data');
const PUBLIC_DIR = path.join(ROOT, 'public');
const UPLOADS_DIR = path.join(PUBLIC_DIR, 'uploads');

const SITE_URL = 'https://defioridecor.com.br';

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

function decodeHtmlEntities(str = '') {
  return str
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/&hellip;/g, '…')
    .replace(/&ldquo;/g, '“')
    .replace(/&rdquo;/g, '”')
    .replace(/&lsquo;/g, '‘')
    .replace(/&rsquo;/g, '’');
}

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'DefioriDecor-Migrator/1.0' },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  const total = Number(res.headers.get('x-wp-total') || 0);
  const totalPages = Number(res.headers.get('x-wp-totalpages') || 1);
  const data = await res.json();
  return { data, total, totalPages };
}

async function fetchAllPaginated(endpoint, extraParams = '') {
  const results = [];
  let page = 1;
  let totalPages = 1;
  while (page <= totalPages) {
    const sep = endpoint.includes('?') ? '&' : '?';
    const url = `${SITE_URL}${endpoint}${sep}per_page=100&page=${page}${extraParams ? '&' + extraParams : ''}`;
    console.log(`Fetching ${url}`);
    const res = await fetchJson(url);
    totalPages = res.totalPages;
    results.push(...res.data);
    page++;
  }
  return results;
}

const downloadedAssets = new Map();
const failedAssets = new Set();

function normalizeAssetPath(urlStr) {
  try {
    const u = new URL(urlStr);
    const match = u.pathname.match(/\/wp-content\/uploads\/(.+)$/);
    if (!match) return null;
    // Decode URI components so local filenames are clean, preserve subdirs
    const rel = decodeURIComponent(match[1]).replace(/\\/g, '/').replace(/^\/+/, '');
    return rel;
  } catch {
    return null;
  }
}

async function downloadAsset(urlStr) {
  const cleanUrl = urlStr.split('#')[0].split('?')[0];
  const rel = normalizeAssetPath(cleanUrl);
  if (!rel) return null;

  const publicPath = '/uploads/' + rel.split('/').map(encodeURIComponent).join('/');
  const diskPath = path.join(UPLOADS_DIR, ...rel.split('/'));

  if (downloadedAssets.has(cleanUrl)) {
    return downloadedAssets.get(cleanUrl);
  }
  if (fs.existsSync(diskPath) && fs.statSync(diskPath).size > 0) {
    downloadedAssets.set(cleanUrl, publicPath);
    return publicPath;
  }

  try {
    const res = await fetch(cleanUrl, {
      headers: { 'User-Agent': 'DefioriDecor-Migrator/1.0' },
    });
    if (!res.ok) {
      failedAssets.add(`${res.status} ${cleanUrl}`);
      return null;
    }
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length === 0) {
      failedAssets.add(`EMPTY ${cleanUrl}`);
      return null;
    }
    fs.mkdirSync(path.dirname(diskPath), { recursive: true });
    fs.writeFileSync(diskPath, buf);
    downloadedAssets.set(cleanUrl, publicPath);
    return publicPath;
  } catch (err) {
    failedAssets.add(`ERR(${err.message}) ${cleanUrl}`);
    return null;
  }
}

async function runPool(items, concurrency, fn) {
  const queue = [...items];
  const workers = Array.from({ length: concurrency }, async () => {
    while (queue.length > 0) {
      const item = queue.shift();
      await fn(item);
    }
  });
  await Promise.all(workers);
}

// Extract author map from the site's archive/homepage or RSS feed if WP /users is blocked
async function fetchAuthorInfoFromFeedAndHtml(posts) {
  // Known author IDs will be seen in post.author. Let's inspect the homepage and RSS/sample post HTML to map author IDs -> name & slug.
  const authorIdToSamplePost = new Map();
  for (const p of posts) {
    if (p.author && !authorIdToSamplePost.has(p.author)) {
      authorIdToSamplePost.set(p.author, p);
    }
  }
  console.log(`Found ${authorIdToSamplePost.size} distinct author IDs:`, [...authorIdToSamplePost.keys()]);

  const authorMap = new Map();
  for (const [authorId, post] of authorIdToSamplePost.entries()) {
    try {
      const res = await fetch(post.link, { headers: { 'User-Agent': 'DefioriDecor-Migrator/1.0' } });
      const html = await res.text();
      // Look for author link in Nubia theme: <a ... href="https://defioridecor.com.br/author/<slug>/" ...>Name</a> or JSON-LD author
      let slug = 'defioridecor';
      let name = 'Editorial';

      const jsonLdMatch = html.match(/"@type"\s*:\s*"Person"[^}]*"name"\s*:\s*"([^"]+)"[^}]*"url"\s*:\s*"https?:\/\/defioridecor\.com\.br\/author\/([^/"]+)\/?"/);
      const authorLinkMatch = html.match(/href="https?:\/\/defioridecor\.com\.br\/author\/([^/"]+)\/?"[^>]*>([^<]+)<\/a>/i);
      const authorMetaMatch = html.match(/<meta\s+name="author"\s+content="([^"]+)"/i);

      if (authorLinkMatch) {
        slug = authorLinkMatch[1].trim();
        name = decodeHtmlEntities(authorLinkMatch[2].trim());
      } else if (jsonLdMatch) {
        name = decodeHtmlEntities(jsonLdMatch[1].trim());
        slug = jsonLdMatch[2].trim();
      } else if (authorMetaMatch) {
        name = decodeHtmlEntities(authorMetaMatch[1].trim());
        slug = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-');
      }
      authorMap.set(authorId, { id: authorId, name, slug });
      console.log(`Mapped author ${authorId} -> ${name} (${slug}) from ${post.slug}`);
    } catch (e) {
      console.warn(`Failed to map author ${authorId}:`, e.message);
      authorMap.set(authorId, { id: authorId, name: 'Editorial', slug: 'defioridecor' });
    }
  }
  return authorMap;
}

function extractImageUrlsFromHtml(html = '') {
  const urls = new Set();
  const regex = /https?:\/\/defioridecor\.com\.br\/wp-content\/uploads\/[^\s"'<>)]+/gi;
  let m;
  while ((m = regex.exec(html)) !== null) {
    urls.add(m[0].replace(/[),.;]+$/, ''));
  }
  return [...urls];
}

function rewriteHtml(html = '') {
  let out = html;
  // Remove srcset/sizes pointing to remote wp-content/uploads if not downloaded, or rewrite all downloaded URLs
  // First rewrite any exact downloaded URL
  for (const [remoteUrl, localPath] of downloadedAssets.entries()) {
    if (out.includes(remoteUrl)) {
      out = out.split(remoteUrl).join(localPath);
    }
    const httpUrl = remoteUrl.replace(/^https:\/\//, 'http://');
    if (out.includes(httpUrl)) {
      out = out.split(httpUrl).join(localPath);
    }
  }
  // Remove srcset attributes that still reference defioridecor.com.br so browsers always use the local src
  out = out.replace(/\s+srcset="[^"]*defioridecor\.com\.br[^"]*"/gi, '');
  out = out.replace(/\s+sizes="[^"]*"/gi, '');
  // Rewrite internal links to relative paths
  out = out.replace(/https?:\/\/defioridecor\.com\.br\//gi, '/');
  // Remove broken figures where image failed to download (e.g., broken Canva placeholders on privacy policy)
  out = out.replace(/<figure[^>]*>\s*<img[^>]*src="\/wp-content\/uploads\/[^"]*"[^>]*>(?:\s*<figcaption[^>]*>.*?<\/figcaption>)?\s*<\/figure>/gis, '');
  out = out.replace(/<img[^>]*src="\/wp-content\/uploads\/[^"]*"[^>]*>/gi, '');
  return out;
}

async function main() {
  console.log('1. Fetching categories, pages, posts...');
  const [categoriesRaw, pagesRaw, postsRaw] = await Promise.all([
    fetchAllPaginated('/wp-json/wp/v2/categories'),
    fetchAllPaginated('/wp-json/wp/v2/pages'),
    fetchAllPaginated('/wp-json/wp/v2/posts', '_embed=wp:featuredmedia'),
  ]);

  console.log(`Fetched: ${postsRaw.length} posts, ${pagesRaw.length} pages, ${categoriesRaw.length} categories`);

  console.log('2. Mapping authors...');
  const authorMap = await fetchAuthorInfoFromFeedAndHtml(postsRaw);

  console.log('3. Collecting all image URLs...');
  const assetUrls = new Set([
    `${SITE_URL}/wp-content/uploads/2024/07/cropped-Logo-Defior-Decor.jpg`,
    `${SITE_URL}/wp-content/uploads/2024/07/Icon-150x150.jpg`,
    `${SITE_URL}/wp-content/uploads/2024/07/Icon-300x300.jpg`,
  ]);

  const featuredByPostId = new Map();
  for (const post of postsRaw) {
    const media = post._embedded?.['wp:featuredmedia']?.[0];
    if (media?.source_url) {
      const clean = media.source_url.split('#')[0].split('?')[0];
      assetUrls.add(clean);
      featuredByPostId.set(post.id, {
        remoteUrl: clean,
        alt: decodeHtmlEntities(media.alt_text || post.title?.rendered || ''),
        width: media.media_details?.width || null,
        height: media.media_details?.height || null,
      });
    }
    for (const u of extractImageUrlsFromHtml(post.content?.rendered || '')) {
      // Skip wp resized variants inside srcset; only download main src images
      assetUrls.add(u);
    }
  }

  for (const page of pagesRaw) {
    for (const u of extractImageUrlsFromHtml(page.content?.rendered || '')) {
      assetUrls.add(u);
    }
  }

  // Filter out srcset-only resized thumbnails when we only need actual src images
  // Let's collect specifically <img src="..."> URLs + featured images + logo/icons to avoid downloading thousands of unused srcset variants!
  const essentialUrls = new Set([
    `${SITE_URL}/wp-content/uploads/2024/07/cropped-Logo-Defior-Decor.jpg`,
    `${SITE_URL}/wp-content/uploads/2024/07/Icon-150x150.jpg`,
    `${SITE_URL}/wp-content/uploads/2024/07/Icon-300x300.jpg`,
  ]);
  for (const info of featuredByPostId.values()) {
    essentialUrls.add(info.remoteUrl);
  }
  const srcRegex = /src=["'](https?:\/\/defioridecor\.com\.br\/wp-content\/uploads\/[^"']+)["']/gi;
  for (const item of [...postsRaw, ...pagesRaw]) {
    const html = item.content?.rendered || '';
    let m;
    while ((m = srcRegex.exec(html)) !== null) {
      essentialUrls.add(m[1].split('#')[0].split('?')[0]);
    }
  }

  console.log(`Downloading ${essentialUrls.size} essential images (skipping redundant srcset sizes)...`);
  let done = 0;
  await runPool([...essentialUrls], 8, async (url) => {
    await downloadAsset(url);
    done++;
    if (done % 50 === 0 || done === essentialUrls.size) {
      console.log(`Downloaded ${done}/${essentialUrls.size}...`);
    }
  });
  console.log(`Downloaded OK: ${downloadedAssets.size}, Failed: ${failedAssets.size}`);
  if (failedAssets.size > 0) {
    console.log('Failed assets sample:', [...failedAssets].slice(0, 15));
  }

  // Build normalized categories
  const categoryById = new Map();
  const categories = categoriesRaw.map((c) => {
    const obj = {
      id: c.id,
      name: decodeHtmlEntities(c.name),
      slug: c.slug,
      description: decodeHtmlEntities(c.description || ''),
      count: c.count,
    };
    categoryById.set(c.id, obj);
    return obj;
  });

  // Build normalized posts (sorted newest first, preserving WP order)
  const posts = postsRaw.map((p) => {
    const feat = featuredByPostId.get(p.id);
    const localFeatured = feat ? downloadedAssets.get(feat.remoteUrl) || null : null;
    const author = authorMap.get(p.author) || { id: p.author || 1, name: 'Editorial', slug: 'defioridecor' };
    const catSlugs = (p.categories || [])
      .map((cid) => categoryById.get(cid))
      .filter(Boolean)
      .map((c) => ({ id: c.id, name: c.name, slug: c.slug }));

    const cleanExcerpt = decodeHtmlEntities((p.excerpt?.rendered || '').replace(/<[^>]+>/g, '').trim());

    return {
      id: p.id,
      slug: p.slug,
      date: p.date,
      modified: p.modified,
      title: decodeHtmlEntities((p.title?.rendered || '').replace(/<[^>]+>/g, '').trim()),
      excerpt: cleanExcerpt,
      content: rewriteHtml(p.content?.rendered || ''),
      categories: catSlugs,
      author,
      featuredImage: localFeatured
        ? {
            url: localFeatured,
            alt: feat.alt || decodeHtmlEntities(p.title?.rendered || ''),
            width: feat.width,
            height: feat.height,
          }
        : null,
    };
  });

  // Build normalized pages
  const pages = pagesRaw.map((pg) => ({
    id: pg.id,
    slug: pg.slug,
    title: decodeHtmlEntities((pg.title?.rendered || '').replace(/<[^>]+>/g, '').trim()),
    excerpt: decodeHtmlEntities((pg.excerpt?.rendered || '').replace(/<[^>]+>/g, '').trim()),
    content: rewriteHtml(pg.content?.rendered || ''),
    modified: pg.modified,
  }));

  // Exact navigation menu order from the live site
  const navMenu = [
    { label: 'Artesanato', slug: 'artesanato' },
    { label: 'Apartamento', slug: 'apartamento' },
    { label: 'Banheiro', slug: 'banheiro' },
    { label: 'Bordado', slug: 'bordado' },
    { label: 'Cortinas', slug: 'cortinas' },
    { label: 'Cozinha', slug: 'cozinha' },
    { label: 'Crochê', slug: 'croche' },
    { label: 'Dicas', slug: 'dicas' },
    { label: 'Fachadas', slug: 'fachadas' },
    { label: 'Jardinagem', slug: 'jardinagem' },
    { label: 'Iluminação', slug: 'iluminacao' },
    { label: 'Lembrancinhas', slug: 'lembrancinhas' },
    { label: 'Pallet', slug: 'pallet' },
    { label: 'Papel de parede', slug: 'papel-de-parede' },
    { label: 'Portões', slug: 'portoes' },
    { label: 'Natal', slug: 'natal' },
    { label: 'Quartos', slug: 'quartos' },
    { label: 'Reformas', slug: 'reformas' },
    { label: 'Receitas', slug: 'receitas' },
    { label: 'Revestimentos', slug: 'revestimentos' },
    { label: 'Reviews', slug: 'reviews' },
    { label: 'Sala', slug: 'sala' },
  ];

  const authors = [...authorMap.values()];

  fs.writeFileSync(path.join(DATA_DIR, 'posts.json'), JSON.stringify(posts, null, 2), 'utf8');
  fs.writeFileSync(path.join(DATA_DIR, 'pages.json'), JSON.stringify(pages, null, 2), 'utf8');
  fs.writeFileSync(path.join(DATA_DIR, 'categories.json'), JSON.stringify(categories, null, 2), 'utf8');
  fs.writeFileSync(path.join(DATA_DIR, 'authors.json'), JSON.stringify(authors, null, 2), 'utf8');
  fs.writeFileSync(path.join(DATA_DIR, 'site.json'), JSON.stringify({
    name: 'Defior Decor',
    tagline: 'Seu blog de decoração!',
    logo: downloadedAssets.get(`${SITE_URL}/wp-content/uploads/2024/07/cropped-Logo-Defior-Decor.jpg`) || '/uploads/2024/07/cropped-Logo-Defior-Decor.jpg',
    icon150: downloadedAssets.get(`${SITE_URL}/wp-content/uploads/2024/07/Icon-150x150.jpg`) || '/uploads/2024/07/Icon-150x150.jpg',
    icon300: downloadedAssets.get(`${SITE_URL}/wp-content/uploads/2024/07/Icon-300x300.jpg`) || '/uploads/2024/07/Icon-300x300.jpg',
    navMenu,
    footerLinks: [
      { label: 'Contato', href: '/contato/' },
      { label: 'Política de privacidade', href: '/politica-de-privacidade/' },
      { label: 'Sobre nós', href: '/sobre-nos/' },
    ],
  }, null, 2), 'utf8');

  console.log('Migration complete!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
