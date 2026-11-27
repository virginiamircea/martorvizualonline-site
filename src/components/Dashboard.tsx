import { Award, Clock3, History, Plus, TrendingUp } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { formatUtc } from '@/lib/hash';
import type { CertificateRecord } from '@/lib/db';

interface DashboardProps {
  points: number;
  records: CertificateRecord[];
}

export default function Dashboard({ points, records }: DashboardProps) {
  const { t, lang } = useLanguage();
  const certifications = records.length;

  const earnRows = [t.dashboardEarn1, t.dashboardEarn2, t.dashboardEarn3];

  return (
    <section className="border-y border-slate-200 bg-slate-50 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center">
          <h2 className="font-serif text-3xl font-bold text-navy-900">{t.dashboardTitle}</h2>
          <p className="mt-2 text-slate-600">{t.dashboardSubtitle}</p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-50">
                <Award className="h-5 w-5 text-gold-600" />
              </span>
              <p className="text-sm font-medium text-slate-600">{t.dashboardPoints}</p>
            </div>
            <p className="mt-4 font-serif text-4xl font-bold text-navy-900">
              {points.toLocaleString(lang === 'ro' ? 'ro-RO' : 'en-US')}
              <span className="ml-2 text-base font-normal text-slate-500">
                {t.pointsEarned}
              </span>
            </p>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-gold-500 to-emerald-500 transition-all duration-700"
                style={{ width: `${Math.min(points / 10, 100)}%` }}
              />
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
              {t.dashboardTier}: <span className="font-semibold text-navy-900">{t.dashboardTierName}</span>
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl bg-navy-900 p-4 text-white">
                <p className="text-3xl font-serif font-bold">{certifications}</p>
                <p className="mt-1 text-xs text-slate-300">{t.dashboardCertifications}</p>
              </div>
              <div className="rounded-xl border border-slate-200 p-4">
                <p className="flex items-center gap-1.5 font-serif text-lg font-bold text-navy-900">
                  <Clock3 className="h-4 w-4 text-gold-600" />
                  {'2026'}
                </p>
                <p className="mt-1 text-xs text-slate-500">{t.dashboardMemberSince}</p>
              </div>
            </div>
            <p className="mb-2 mt-6 text-xs font-semibold uppercase tracking-wide text-slate-500">
              {t.dashboardHowEarn}
            </p>
            <ul className="space-y-1.5">
              {earnRows.map((row) => (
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
              <ul className="mt-4 max-h-56 space-y-3 overflow-y-auto pr-1">
                {records.map((record) => (
                  <li
                    key={record.id}
                    className="rounded-xl border border-slate-100 px-4 py-3 transition-colors hover:border-gold-300"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-medium text-navy-900" title={record.file_name}>
                        {record.file_name}
                      </p>
                      <span className="shrink-0 font-mono text-xs text-gold-700">
                        {record.certificate_id}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {formatUtc(record.registered_at, lang)}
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
