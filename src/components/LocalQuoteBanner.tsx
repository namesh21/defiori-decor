'use client';

import { useState, type FormEvent } from 'react';

interface LocalQuoteBannerProps {
  articleTitle: string;
}

const SERVICES = [
  'Persianas sob medida',
  'Persiana motorizada / automação',
  'Cortina + persiana (sistema duplo)',
  'Manutenção / limpeza litorânea',
  'Preparação para temporada',
];

const NEIGHBORHOODS = [
  'Cabo Branco',
  'Tambaú',
  'Manaíra',
  'Bessa',
  'Altiplano',
  'Jardim Oceania / Intermares',
  'Outro bairro (JP)',
];

const WHATSAPP_NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP_JP || '').replace(/\D/g, '');
const CONTACT_EMAIL = 'contato@defioridecor.com.br';

export default function LocalQuoteBanner({ articleTitle }: LocalQuoteBannerProps) {
  const [service, setService] = useState(SERVICES[0]);
  const [neighborhood, setNeighborhood] = useState(NEIGHBORHOODS[0]);
  const [note, setNote] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const details = [
      'Olá! Vim pelo portal Defior Decor e gostaria de solicitar um orçamento técnico em João Pessoa.',
      `• Serviço: ${service}`,
      `• Bairro: ${neighborhood}`,
      note.trim() ? `• Detalhes: ${note.trim()}` : null,
      `• Artigo de origem: ${articleTitle}`,
    ]
      .filter(Boolean)
      .join('\n');

    if (WHATSAPP_NUMBER) {
      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(details)}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    } else {
      const subject = `Orçamento João Pessoa — ${service} (${neighborhood})`;
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(details)}`;
    }
    setSubmitted(true);
  }

  return (
    <aside className="local-quote-card" aria-label="Solicitar orçamento em João Pessoa">
      <div className="local-quote-card__header">
        <span className="local-quote-card__eyebrow">
          Atendimento Editorial &amp; Parceiros — João Pessoa (PB)
        </span>
        <h2 className="local-quote-card__title">
          Precisa de orçamento técnico para seu imóvel na orla ou em João Pessoa?
        </h2>
        <p className="local-quote-card__desc">
          Selecione o serviço e o bairro para enviar sua necessidade direto para nossa
          curadoria de parceiros especializados em persianas, automação e acabamentos
          resistentes à maresia.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="local-quote-form">
        <div className="local-quote-form__row">
          <label className="local-quote-form__field">
            <span>O que você precisa?</span>
            <select
              value={service}
              onChange={(e) => {
                setService(e.target.value);
                setSubmitted(false);
              }}
              className="local-quote-form__control"
            >
              {SERVICES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>

          <label className="local-quote-form__field">
            <span>Bairro em João Pessoa</span>
            <select
              value={neighborhood}
              onChange={(e) => {
                setNeighborhood(e.target.value);
                setSubmitted(false);
              }}
              className="local-quote-form__control"
            >
              {NEIGHBORHOODS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="local-quote-form__field">
          <span>Medidas aproximadas ou observações (opcional)</span>
          <input
            type="text"
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
              setSubmitted(false);
            }}
            placeholder="Ex.: Sala 3,20m fachada poente, cortineiro de gesso sem ponto elétrico..."
            className="local-quote-form__control"
          />
        </label>

        <div className="local-quote-form__footer">
          <button type="submit" className="local-quote-form__btn">
            {WHATSAPP_NUMBER ? 'Solicitar orçamento via WhatsApp →' : 'Solicitar orçamento técnico →'}
          </button>
          <span className="local-quote-form__hint">
            {submitted
              ? 'Solicitação preparada! Caso o aplicativo não abra automaticamente, escreva para contato@defioridecor.com.br.'
              : 'Sem compromisso · Resposta direcionada para João Pessoa e região'}
          </span>
        </div>
      </form>
    </aside>
  );
}
