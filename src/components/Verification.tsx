import { useState, type FormEvent } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { formatUtc, isValidSha256 } from '@/lib/hash';
import type { HashResult } from '@/lib/hash';
import FileDropzone from './FileDropzone';
import type { CertificateRecord } from '@/lib/db';

export default function Verification({ records }: { records: CertificateRecord[] }) {
  const { t, lang } = useLanguage();
  const [hashInput, setHashInput] = useState('');
  const [status, setStatus] = useState<'idle' | 'checking' | 'match' | 'nomatch'>('idle');
  const [matched, setMatched] = useState<CertificateRecord | null>(null);

  const verifyHash = (hash: string) => {
    const found = records.find((r) => r.hash_sha256 === hash) ?? null;
    setMatched(found);
    setStatus(found ? 'match' : 'nomatch');
  };

  const onHashed = (result: HashResult) => verifyHash(result.hash);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = hashInput.trim().toLowerCase();
    if (!isValidSha256(cleaned)) {
      setMatched(null);
      setStatus('nomatch');
      return;
    }
    verifyHash(cleaned);
  };

  return (
    <section id="verify" className="bg-slate-50 py-16 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-gold-600">
            {t.verifyTitle}
          </p>
          <h2 className="mt-2 text-3xl font-serif font-bold text-navy-900 sm:text-4xl">
            {t.verifyTitle}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-600">{t.verifySubtitle}</p>
        </div>

        <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <FileDropzone onHashed={onHashed} variant="verify" />

          <div className="my-6 flex items-center gap-4">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              {t.verifyOr}
            </span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <form onSubmit={onSubmit} className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={hashInput}
              onChange={(e) => {
                setHashInput(e.target.value);
                setStatus('idle');
              }}
              placeholder={t.verifyHashPlaceholder}
              className="min-w-0 flex-1 rounded-lg border border-slate-300 px-4 py-3 font-mono text-sm text-navy-900 outline-none transition-colors placeholder:text-slate-400 placeholder:font-sans focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
            <button
              type="submit"
              className="rounded-lg bg-navy-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-navy-700"
            >
              {t.verifyButton}
            </button>
          </form>

          {status === 'match' && matched && (
            <div className="mt-6 animate-fade-in rounded-xl border border-emerald-200 bg-emerald-50 p-5">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-8 w-8 shrink-0 text-emerald-600" />
                <p className="font-bold uppercase tracking-wide text-emerald-800">
                  {t.verifyMatched}
                </p>
              </div>
              <p className="mt-2 text-sm text-emerald-700">{t.verifyHashKnown}</p>
              <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-xs uppercase tracking-wide text-emerald-600">
                    {t.verifyCertId}
                  </dt>
                  <dd className="font-mono font-semibold text-navy-900">
                    {matched.certificate_id}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wide text-emerald-600">
                    {t.verifyRecordedOn}
                  </dt>
                  <dd className="font-medium text-navy-900">
                    {formatUtc(matched.registered_at, lang)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wide text-emerald-600">
                    {t.verifyOriginalName}
                  </dt>
                  <dd className="truncate font-medium text-navy-900" title={matched.file_name}>
                    {matched.file_name}
                  </dd>
                </div>
              </dl>
            </div>
          )}

          {status === 'nomatch' && (
            <div className="mt-6 animate-fade-in rounded-xl border border-red-200 bg-red-50 p-5">
              <div className="flex items-center gap-3">
                <XCircle className="h-8 w-8 shrink-0 text-red-600" />
                <p className="font-bold uppercase tracking-wide text-red-800">{t.verifyNotMatched}</p>
              </div>
              <p className="mt-2 text-sm text-red-700">{t.verifyHashUnknown}</p>
              <p className="mt-1 text-xs text-red-500">{t.verifyNoMatchHint}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
