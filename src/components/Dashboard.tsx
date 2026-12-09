import { Clock3, History, Plus, ShieldCheck } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { formatUtc } from '@/lib/hash';
import { useCertificates } from '@/lib/db';

export default function Dashboard() {
  const { t } = useLanguage();
  const certState = useCertificates();
  const records = certState?.certificates ?? [];
  const certifications = records.length;

  const serviceDetails = [t.dashboardEarn1, t.dashboardEarn2, t.dashboardEarn3];

  return (
    <section className="border-y border-slate-200 bg-slate-50 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center">
          <h2 className="font-serif text-3xl font-bold text-navy-900">{t.dashboardTitle}</h2>
          <p className="mt-2 text-slate-600">{t.dashboardSubtitle}</p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl bg-navy-900 p-4 text-white">
                <p className="font-serif text-3xl font-bold">{certifications}</p>
                <p className="mt-1 text-xs text-slate-300">{t.dashboardCertifications}</p>
              </div>
              <div className="rounded-xl border border-slate-200 p-4">
                <p className="flex items-center gap-1.5 font-serif text-lg font-bold text-navy-900">
                  <Clock3 className="h-4 w-4 text-gold-600" />
                  {new Date().getFullYear()}
                </p>
                <p className="mt-1 text-xs text-slate-500">{t.dashboardMemberSince}</p>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs font-semibold text-emerald-900">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                {t.dashboardTier}: {t.dashboardTierName}
              </span>
            </div>

            <p className="mb-2 mt-6 text-xs font-semibold uppercase tracking-wide text-slate-500">
              {t.dashboardHowEarn}
            </p>
            <ul className="space-y-1.5">
              {serviceDetails.map((row) => (
                <li key={row} className="flex items-center gap-2 text-sm text-slate-600">
                  <Plus className="h-3.5 w-3.5 text-emerald-600" />
                  {row}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="flex items-center gap-2 text-sm font-semibold text-navy-900">
              <History className="h-4 w-4 text-gold-600" />
              {t.dashboardHistory}
            </p>
            {records.length === 0 ? (
              <p className="mt-4 rounded-xl bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
                {t.dashboardNoHistory}
              </p>
            ) : (
              <ul className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
                {records.map((record: any) => (
                  <li
                    key={record.id}
                    className="rounded-xl border border-slate-100 px-4 py-3 transition-colors hover:border-gold-300"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p
                        className="truncate text-sm font-medium text-navy-900"
                        title={record.fileName || record.file_name}
                      >
                        {record.fileName || record.file_name}
                      </p>
                      <span className="shrink-0 font-mono text-xs text-gold-700">
                        {record.id || record.certificate_id}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {formatUtc(record.timestampUtc || record.registered_at)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

