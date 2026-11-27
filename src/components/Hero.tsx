import { useState } from 'react';
import { BadgeCheck, Copy, Check, FileCheck2, Loader2, ShieldCheck, Zap } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { formatFileSize, formatUtc, generateCertificateId, type HashResult } from '@/lib/hash';
import { generateCertificatePdf } from '@/lib/certificate';
import FileDropzone from './FileDropzone';

interface HeroProps {
  onCertified: (result: HashResult, certificateId: string) => Promise<boolean>;
}

export default function Hero({ onCertified }: HeroProps) {
  const { t, lang } = useLanguage();
  const [result, setResult] = useState<HashResult | null>(null);
  const [certificateId, setCertificateId] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [alreadyExists, setAlreadyExists] = useState(false);
  const [copied, setCopied] = useState(false);

  const onHashed = (r: HashResult) => {
    setResult(r);
    setCertificateId(null);
    setGenerated(false);
    setAlreadyExists(false);
  };

  const handleGenerate = async () => {
    if (!result || generating) return;
    setGenerating(true);
    try {
      const id = certificateId ?? generateCertificateId();
      setCertificateId(id);
      const inserted = await onCertified(result, id);
      await generateCertificatePdf(result, id);
      setGenerated(true);
      setAlreadyExists(!inserted);
    } catch {
      setGenerated(false);
    } finally {
      setGenerating(false);
    }
  };

  const copyHash = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result.hash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="how-it-works" className="relative overflow-hidden bg-navy-900">
      {/* decorative grid + glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.4) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
        }}
      />
      <div className="pointer-events-none absolute -top-32 right-0 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-0 h-72 w-72 rounded-full bg-gold-500/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="grid items-start gap-12 lg:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300">
              <BadgeCheck className="h-3.5 w-3.5" />
              {t.heroBadge}
            </span>
            <h1 className="mt-5 font-serif text-4xl font-bold leading-[1.15] text-white sm:text-5xl">
              {t.heroTitle}{' '}
              <span className="bg-gradient-to-r from-emerald-300 to-gold-400 bg-clip-text text-transparent">
                {t.heroTitleHighlight}
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-300">{t.heroSubtitle}</p>
            <ul className="mt-6 space-y-2.5">
              {[
                { icon: Zap, text: t.heroFeature1 },
                { icon: ShieldCheck, text: t.heroFeature2 },
                { icon: FileCheck2, text: t.heroFeature3 },
              ].map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-2.5 text-sm text-slate-300">
                  <Icon className="h-4.5 w-4.5 h-5 w-5 text-emerald-400" />
                  {text}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-2xl backdrop-blur sm:p-6">
            <FileDropzone onHashed={onHashed} />

            {result && (
              <div className="mt-5 animate-fade-in rounded-xl border border-white/10 bg-white p-5">
                <dl className="space-y-3 text-sm">
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="shrink-0 text-xs font-medium uppercase tracking-wide text-slate-500">
                      {t.fileName}
                    </dt>
                    <dd className="truncate text-right font-medium text-navy-900" title={result.fileName}>
                      {result.fileName}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="shrink-0 text-xs font-medium uppercase tracking-wide text-slate-500">
                      {t.fileSize}
                    </dt>
                    <dd className="text-right font-medium text-navy-900">
                      {formatFileSize(result.fileSize, lang)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      {t.fileHash}
                    </dt>
                    <dd className="mt-1 flex items-center gap-2">
                      <code className="min-w-0 flex-1 break-all rounded-lg bg-slate-100 px-3 py-2 font-mono text-xs text-navy-900">
                        {result.hash}
                      </code>
                      <button
                        onClick={copyHash}
                        aria-label="Copy hash"
                        className="shrink-0 rounded-lg border border-slate-200 p-2 text-slate-500 transition-colors hover:border-gold-500 hover:text-gold-600"
                      >
                        {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                      </button>
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="shrink-0 text-xs font-medium uppercase tracking-wide text-slate-500">
                      {t.fileTimestamp}
                    </dt>
                    <dd className="text-right font-medium text-navy-900">
                      {formatUtc(result.timestampUtc, lang)}
                    </dd>
                  </div>
                </dl>

                <button
                  onClick={handleGenerate}
                  disabled={generating}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-gold-500 px-5 py-3 text-sm font-bold text-navy-900 shadow-sm transition-all hover:bg-gold-400 disabled:opacity-60"
                >
                  {generating ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <FileCheck2 className="h-4 w-4" />
                  )}
                  {t.generateCert}
                </button>

                {generated && (
                  <div className="mt-3 rounded-lg bg-emerald-50 px-4 py-2.5 text-xs text-emerald-700">
                    {t.certGenerated} {t.certSaved}
                  </div>
                )}
                {alreadyExists && (
                  <div className="mt-3 rounded-lg bg-gold-50 px-4 py-2.5 text-xs text-navy-800">
                    {t.certExists} — {t.certSaved}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
