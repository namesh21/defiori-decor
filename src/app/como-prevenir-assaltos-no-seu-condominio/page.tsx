import ProtectedPostView, {
  PROTECTED_POST_METADATA,
} from '@/components/ProtectedPostView';

export const dynamic = 'force-dynamic';
export const metadata = PROTECTED_POST_METADATA;

export default function Page() {
  return (
    <ProtectedPostView slug="como-prevenir-assaltos-no-seu-condominio" />
  );
}
