import { useState } from 'react';
import { ShieldCheck, ShieldAlert, Upload, Search, FileCheck2 } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { computeSha256, formatUtc, isValidSha256 } from '@/lib/hash';

interface CertRecord {
  certificate_id: string;
  file_name: string;
  file_size: number;
  hash_sha256: string;
  registered_at: string;
}

interface VerificationProps {
  records: CertRecord[];
}

export default function Verification({ records }: VerificationProps) {
  const { t, lang } = useLanguage();
  const [hashInput, setHashInput] = useState('');
  const [checkedHash, setCheckedHash] = useState<string | null>(null);
  const [matchedRecord, setMatchedRecord] = useState<CertRecord | null>(null);
  const [computing, setComputing] = useState(false);

  const verifyHash = (rawHash: string) => {
    const clean = rawHash.trim().toLowerCase();
    if (!isValidSha256(clean)) {
      setCheckedHash(clean || 'invalid');
      setMatchedRecord(null);
      return;
    }
    const found = records.find((r) => r.hash_sha256.toLowerCase() === clean) || null;
    setCheckedHash(clean);
    setMatchedRecord(found);
  };

  const handleFileVerify = async (file: File) => {
    setComputing(true);
    try {
      const res = await computeSha256(file);
      setHashInput(res.hash);
      verifyHash(res.hash);
    } finally {
      setComputing(false);
    }
  };

  const notMatchedTitle =
    lang === 'ro' ? 'DOCUMENT NEDOVEDIT SAU MODIFICAT' : t.verifyNotMatched;

  return (
    <section id="verify" className="border-t border-slate-200 bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700">
            <FileCheck2 className="h-3.5 w-3.5" />
            {lang === 'ro' ? 'Verificare publică' : 'Public Verification'}
          </span>
          <h2 className="mt-3 font-serif text-3xl font-bold text-navy-900 sm:text-4xl">
            {t.verifyTitle}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-600 sm:text-base">
            {t.verifySubtitle}
          </p>
        </div>

        <div className="mt-10 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 shadow-sm sm:p-8">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white p-6 text-center transition-colors hover:border-emerald-500 hover:bg-emerald-50/30">
            <input
              type="file"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.item(0);
                if (file) handleFileVerify(file);
              }}
            />
            <Upload className="h-8 w-8 text-emerald-600" />
            <span className="mt-2 text-sm font-bold text-navy-900">
              {computing ? t.computing : t.verifyDropTitle}
            </span>
            <span className="mt-1 text-xs text-slate-500">{t.verifyDropSubtitle}</span>
          </label>

          <div className="my-5 flex items-center gap-3 text-xs font-semibold uppercase text-slate-400">
            <div className="h-px flex-1 bg-slate-200" />
            <span>{t.verifyOr}</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={hashInput}
              onChange={(e) => setHashInput(e.target.value)}
              placeholder={t.verifyHashPlaceholder}
              className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 font-mono text-xs text-navy-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
            <button
              onClick={() => verifyHash(hashInput)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy-900 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-slate-800"
            >
              <Search className="h-4 w-4" />
              <span>{t.verifyButton}</span>
            </button>
          </div>

          {checkedHash && matchedRecord && (
            <div className="mt-6 rounded-xl border-2 border-emerald-500 bg-emerald-50 p-5 text-emerald-950">
              <div className="flex items-start gap-3">
                <ShieldCheck className="h-7 w-7 shrink-0 text-emerald-600" />
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-extrabold text-emerald-900">
                    {t.verifyMatched}
                  </h3>
                  <p className="mt-1 text-xs text-emerald-800 sm:text-sm">
                    {t.verifyHashKnown}
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-2 rounded-lg bg-white/80 p-3 text-xs sm:grid-cols-3">
                    <div>
                      <span className="text-slate-500">{t.verifyCertId}:</span>
                      <p className="font-mono font-bold text-navy-900">
                        {matchedRecord.certificate_id}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">{t.verifyOriginalName}:</span>
                      <p className="truncate font-semibold text-navy-900">
                        {matchedRecord.file_name}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">{t.verifyRecordedOn}:</span>
                      <p className="font-semibold text-navy-900">
                        {formatUtc(matchedRecord.registered_at, lang)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {checkedHash && !matchedRecord && (
            <div className="mt-6 rounded-xl border-2 border-rose-500 bg-rose-50 p-5 text-rose-950">
              <div className="flex items-start gap-3">
                <ShieldAlert className="h-7 w-7 shrink-0 text-rose-600" />
                <div>
                  <h3 className="text-base font-extrabold text-rose-900">
                    {notMatchedTitle}
                  </h3>
                  <p className="mt-1 text-xs text-rose-800 sm:text-sm">
                    {t.verifyHashUnknown}
                  </p>
                  <p className="mt-2 text-xs font-medium text-rose-700">
                    {t.verifyNoMatchHint}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
import { useState } from 'react';
import { ShieldCheck, ShieldAlert, Upload, Search, FileCheck2 } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { computeSha256, formatUtc, isValidSha256 } from '@/lib/hash';

interface CertRecord {
  certificate_id: string;
  file_name: string;
  file_size: number;
  hash_sha256: string;
  registered_at: string;
}

interface VerificationProps {
  records: CertRecord[];
}

export default function Verification({ records }: VerificationProps) {
  const { t, lang } = useLanguage();
  const [hashInput, setHashInput] = useState('');
  const [checkedHash, setCheckedHash] = useState<string | null>(null);
  const [matchedRecord, setMatchedRecord] = useState<CertRecord | null>(null);
  const [computing, setComputing] = useState(false);

  const verifyHash = (rawHash: string) => {
    const clean = rawHash.trim().toLowerCase();
    if (!isValidSha256(clean)) {
      setCheckedHash(clean || 'invalid');
      setMatchedRecord(null);
      return;
    }
    const found = records.find((r) => r.hash_sha256.toLowerCase() === clean) || null;
    setCheckedHash(clean);
    setMatchedRecord(found);
  };

  const handleFileVerify = async (file: File) => {
    setComputing(true);
    try {
      const res = await computeSha256(file);
      setHashInput(res.hash);
      verifyHash(res.hash);
    } finally {
      setComputing(false);
    }
  };

  const notMatchedTitle =
    lang === 'ro' ? 'DOCUMENT NEDOVEDIT SAU MODIFICAT' : t.verifyNotMatched;

  return (
    <section id="verify" className="border-t border-slate-200 bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700">
            <FileCheck2 className="h-3.5 w-3.5" />
            {lang === 'ro' ? 'Verificare publică' : 'Public Verification'}
          </span>
          <h2 className="mt-3 font-serif text-3xl font-bold text-navy-900 sm:text-4xl">
            {t.verifyTitle}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-600 sm:text-base">
            {t.verifySubtitle}
          </p>
        </div>

        <div className="mt-10 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 shadow-sm sm:p-8">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white p-6 text-center transition-colors hover:border-emerald-500 hover:bg-emerald-50/30">
            <input
              type="file"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.item(0);
                if (file) handleFileVerify(file);
              }}
            />
            <Upload className="h-8 w-8 text-emerald-600" />
            <span className="mt-2 text-sm font-bold text-navy-900">
              {computing ? t.computing : t.verifyDropTitle}
            </span>
            <span className="mt-1 text-xs text-slate-500">{t.verifyDropSubtitle}</span>
          </label>

          <div className="my-5 flex items-center gap-3 text-xs font-semibold uppercase text-slate-400">
            <div className="h-px flex-1 bg-slate-200" />
            <span>{t.verifyOr}</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={hashInput}
              onChange={(e) => setHashInput(e.target.value)}
              placeholder={t.verifyHashPlaceholder}
              className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 font-mono text-xs text-navy-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
            <button
              onClick={() => verifyHash(hashInput)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy-900 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-slate-800"
            >
              <Search className="h-4 w-4" />
              <span>{t.verifyButton}</span>
            </button>
          </div>

          {checkedHash && matchedRecord && (
            <div className="mt-6 rounded-xl border-2 border-emerald-500 bg-emerald-50 p-5 text-emerald-950">
              <div className="flex items-start gap-3">
                <ShieldCheck className="h-7 w-7 shrink-0 text-emerald-600" />
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-extrabold text-emerald-900">
                    {t.verifyMatched}
                  </h3>
                  <p className="mt-1 text-xs text-emerald-800 sm:text-sm">
                    {t.verifyHashKnown}
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-2 rounded-lg bg-white/80 p-3 text-xs sm:grid-cols-3">
                    <div>
                      <span className="text-slate-500">{t.verifyCertId}:</span>
                      <p className="font-mono font-bold text-navy-900">
                        {matchedRecord.certificate_id}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">{t.verifyOriginalName}:</span>
                      <p className="truncate font-semibold text-navy-900">
                        {matchedRecord.file_name}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">{t.verifyRecordedOn}:</span>
                      <p className="font-semibold text-navy-900">
                        {formatUtc(matchedRecord.registered_at, lang)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {checkedHash && !matchedRecord && (
            <div className="mt-6 rounded-xl border-2 border-rose-500 bg-rose-50 p-5 text-rose-950">
              <div className="flex items-start gap-3">
                <ShieldAlert className="h-7 w-7 shrink-0 text-rose-600" />
                <div>
                  <h3 className="text-base font-extrabold text-rose-900">
                    {notMatchedTitle}
                  </h3>
                  <p className="mt-1 text-xs text-rose-800 sm:text-sm">
                    {t.verifyHashUnknown}
                  </p>
                  <p className="mt-2 text-xs font-medium text-rose-700">
                    {t.verifyNoMatchHint}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
import { useState } from 'react';
import { ShieldCheck, ShieldAlert, Upload, Search, FileCheck2 } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { computeSha256, formatUtc, isValidSha256 } from '@/lib/hash';

interface CertRecord {
  certificate_id: string;
  file_name: string;
  file_size: number;
  hash_sha256: string;
  registered_at: string;
}

interface VerificationProps {
  records: CertRecord[];
}

export default function Verification({ records }: VerificationProps) {
  const { t, lang } = useLanguage();
  const [hashInput, setHashInput] = useState('');
  const [checkedHash, setCheckedHash] = useState<string | null>(null);
  const [matchedRecord, setMatchedRecord] = useState<CertRecord | null>(null);
  const [computing, setComputing] = useState(false);

  const verifyHash = (rawHash: string) => {
    const clean = rawHash.trim().toLowerCase();
    if (!isValidSha256(clean)) {
      setCheckedHash(clean || 'invalid');
      setMatchedRecord(null);
      return;
    }
    const found = records.find((r) => r.hash_sha256.toLowerCase() === clean) || null;
    setCheckedHash(clean);
    setMatchedRecord(found);
  };

  const handleFileVerify = async (file: File) => {
    setComputing(true);
    try {
      const res = await computeSha256(file);
      setHashInput(res.hash);
      verifyHash(res.hash);
    } finally {
      setComputing(false);
    }
  };

  const notMatchedTitle =
    lang === 'ro' ? 'DOCUMENT NEDOVEDIT SAU MODIFICAT' : t.verifyNotMatched;

  return (
    <section id="verify" className="border-t border-slate-200 bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700">
            <FileCheck2 className="h-3.5 w-3.5" />
            {lang === 'ro' ? 'Verificare publică' : 'Public Verification'}
          </span>
          <h2 className="mt-3 font-serif text-3xl font-bold text-navy-900 sm:text-4xl">
            {t.verifyTitle}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-600 sm:text-base">
            {t.verifySubtitle}
          </p>
        </div>

        <div className="mt-10 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 shadow-sm sm:p-8">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white p-6 text-center transition-colors hover:border-emerald-500 hover:bg-emerald-50/30">
            <input
              type="file"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.item(0);
                if (file) handleFileVerify(file);
              }}
            />
            <Upload className="h-8 w-8 text-emerald-600" />
            <span className="mt-2 text-sm font-bold text-navy-900">
              {computing ? t.computing : t.verifyDropTitle}
            </span>
            <span className="mt-1 text-xs text-slate-500">{t.verifyDropSubtitle}</span>
          </label>

          <div className="my-5 flex items-center gap-3 text-xs font-semibold uppercase text-slate-400">
            <div className="h-px flex-1 bg-slate-200" />
            <span>{t.verifyOr}</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={hashInput}
              onChange={(e) => setHashInput(e.target.value)}
              placeholder={t.verifyHashPlaceholder}
              className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 font-mono text-xs text-navy-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
            <button
              onClick={() => verifyHash(hashInput)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy-900 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-slate-800"
            >
              <Search className="h-4 w-4" />
              <span>{t.verifyButton}</span>
            </button>
          </div>

          {checkedHash && matchedRecord && (
            <div className="mt-6 rounded-xl border-2 border-emerald-500 bg-emerald-50 p-5 text-emerald-950">
              <div className="flex items-start gap-3">
                <ShieldCheck className="h-7 w-7 shrink-0 text-emerald-600" />
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-extrabold text-emerald-900">
                    {t.verifyMatched}
                  </h3>
                  <p className="mt-1 text-xs text-emerald-800 sm:text-sm">
                    {t.verifyHashKnown}
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-2 rounded-lg bg-white/80 p-3 text-xs sm:grid-cols-3">
                    <div>
                      <span className="text-slate-500">{t.verifyCertId}:</span>
                      <p className="font-mono font-bold text-navy-900">
                        {matchedRecord.certificate_id}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">{t.verifyOriginalName}:</span>
                      <p className="truncate font-semibold text-navy-900">
                        {matchedRecord.file_name}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">{t.verifyRecordedOn}:</span>
                      <p className="font-semibold text-navy-900">
                        {formatUtc(matchedRecord.registered_at, lang)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {checkedHash && !matchedRecord && (
            <div className="mt-6 rounded-xl border-2 border-rose-500 bg-rose-50 p-5 text-rose-950">
              <div className="flex items-start gap-3">
                <ShieldAlert className="h-7 w-7 shrink-0 text-rose-600" />
                <div>
                  <h3 className="text-base font-extrabold text-rose-900">
                    {notMatchedTitle}
                  </h3>
                  <p className="mt-1 text-xs text-rose-800 sm:text-sm">
                    {t.verifyHashUnknown}
                  </p>
                  <p className="mt-2 text-xs font-medium text-rose-700">
                    {t.verifyNoMatchHint}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
import { useState } from 'react';
import { ShieldCheck, ShieldAlert, Upload, Search, FileCheck2 } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { computeSha256, formatUtc, isValidSha256 } from '@/lib/hash';

interface CertRecord {
  certificate_id: string;
  file_name: string;
  file_size: number;
  hash_sha256: string;
  registered_at: string;
}

interface VerificationProps {
  records: CertRecord[];
}

export default function Verification({ records }: VerificationProps) {
  const { t, lang } = useLanguage();
  const [hashInput, setHashInput] = useState('');
  const [checkedHash, setCheckedHash] = useState<string | null>(null);
  const [matchedRecord, setMatchedRecord] = useState<CertRecord | null>(null);
  const [computing, setComputing] = useState(false);

  const verifyHash = (rawHash: string) => {
    const clean = rawHash.trim().toLowerCase();
    if (!isValidSha256(clean)) {
      setCheckedHash(clean || 'invalid');
      setMatchedRecord(null);
      return;
    }
    const found = records.find((r) => r.hash_sha256.toLowerCase() === clean) || null;
    setCheckedHash(clean);
    setMatchedRecord(found);
  };

  const handleFileVerify = async (file: File) => {
    setComputing(true);
    try {
      const res = await computeSha256(file);
      setHashInput(res.hash);
      verifyHash(res.hash);
    } finally {
      setComputing(false);
    }
  };

  const notMatchedTitle =
    lang === 'ro' ? 'DOCUMENT NEDOVEDIT SAU MODIFICAT' : t.verifyNotMatched;

  return (
    <section id="verify" className="border-t border-slate-200 bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700">
            <FileCheck2 className="h-3.5 w-3.5" />
            {lang === 'ro' ? 'Verificare publică' : 'Public Verification'}
          </span>
          <h2 className="mt-3 font-serif text-3xl font-bold text-navy-900 sm:text-4xl">
            {t.verifyTitle}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-600 sm:text-base">
            {t.verifySubtitle}
          </p>
        </div>

        <div className="mt-10 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 shadow-sm sm:p-8">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white p-6 text-center transition-colors hover:border-emerald-500 hover:bg-emerald-50/30">
            <input
              type="file"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.item(0);
                if (file) handleFileVerify(file);
              }}
            />
            <Upload className="h-8 w-8 text-emerald-600" />
            <span className="mt-2 text-sm font-bold text-navy-900">
              {computing ? t.computing : t.verifyDropTitle}
            </span>
            <span className="mt-1 text-xs text-slate-500">{t.verifyDropSubtitle}</span>
          </label>

          <div className="my-5 flex items-center gap-3 text-xs font-semibold uppercase text-slate-400">
            <div className="h-px flex-1 bg-slate-200" />
            <span>{t.verifyOr}</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={hashInput}
              onChange={(e) => setHashInput(e.target.value)}
              placeholder={t.verifyHashPlaceholder}
              className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 font-mono text-xs text-navy-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
            <button
              onClick={() => verifyHash(hashInput)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy-900 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-slate-800"
            >
              <Search className="h-4 w-4" />
              <span>{t.verifyButton}</span>
            </button>
          </div>

          {checkedHash && matchedRecord && (
            <div className="mt-6 rounded-xl border-2 border-emerald-500 bg-emerald-50 p-5 text-emerald-950">
              <div className="flex items-start gap-3">
                <ShieldCheck className="h-7 w-7 shrink-0 text-emerald-600" />
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-extrabold text-emerald-900">
                    {t.verifyMatched}
                  </h3>
                  <p className="mt-1 text-xs text-emerald-800 sm:text-sm">
                    {t.verifyHashKnown}
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-2 rounded-lg bg-white/80 p-3 text-xs sm:grid-cols-3">
                    <div>
                      <span className="text-slate-500">{t.verifyCertId}:</span>
                      <p className="font-mono font-bold text-navy-900">
                        {matchedRecord.certificate_id}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">{t.verifyOriginalName}:</span>
                      <p className="truncate font-semibold text-navy-900">
                        {matchedRecord.file_name}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">{t.verifyRecordedOn}:</span>
                      <p className="font-semibold text-navy-900">
                        {formatUtc(matchedRecord.registered_at, lang)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {checkedHash && !matchedRecord && (
            <div className="mt-6 rounded-xl border-2 border-rose-500 bg-rose-50 p-5 text-rose-950">
              <div className="flex items-start gap-3">
                <ShieldAlert className="h-7 w-7 shrink-0 text-rose-600" />
                <div>
                  <h3 className="text-base font-extrabold text-rose-900">
                    {notMatchedTitle}
                  </h3>
                  <p className="mt-1 text-xs text-rose-800 sm:text-sm">
                    {t.verifyHashUnknown}
                  </p>
                  <p className="mt-2 text-xs font-medium text-rose-700">
                    {t.verifyNoMatchHint}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
import { useState } from 'react';
import { ShieldCheck, ShieldAlert, Upload, Search, FileCheck2 } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { computeSha256, formatUtc, isValidSha256 } from '@/lib/hash';

interface CertRecord {
  certificate_id: string;
  file_name: string;
  file_size: number;
  hash_sha256: string;
  registered_at: string;
}

interface VerificationProps {
  records: CertRecord[];
}

export default function Verification({ records }: VerificationProps) {
  const { t, lang } = useLanguage();
  const [hashInput, setHashInput] = useState('');
  const [checkedHash, setCheckedHash] = useState<string | null>(null);
  const [matchedRecord, setMatchedRecord] = useState<CertRecord | null>(null);
  const [computing, setComputing] = useState(false);

  const verifyHash = (rawHash: string) => {
    const clean = rawHash.trim().toLowerCase();
    if (!isValidSha256(clean)) {
      setCheckedHash(clean || 'invalid');
      setMatchedRecord(null);
      return;
    }
    const found = records.find((r) => r.hash_sha256.toLowerCase() === clean) || null;
    setCheckedHash(clean);
    setMatchedRecord(found);
  };

  const handleFileVerify = async (file: File) => {
    setComputing(true);
    try {
      const res = await computeSha256(file);
      setHashInput(res.hash);
      verifyHash(res.hash);
    } finally {
      setComputing(false);
    }
  };

  const notMatchedTitle =
    lang === 'ro' ? 'DOCUMENT NEDOVEDIT SAU MODIFICAT' : t.verifyNotMatched;

  return (
    <section id="verify" className="border-t border-slate-200 bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700">
            <FileCheck2 className="h-3.5 w-3.5" />
            {lang === 'ro' ? 'Verificare publică' : 'Public Verification'}
          </span>
          <h2 className="mt-3 font-serif text-3xl font-bold text-navy-900 sm:text-4xl">
            {t.verifyTitle}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-600 sm:text-base">
            {t.verifySubtitle}
          </p>
        </div>

        <div className="mt-10 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 shadow-sm sm:p-8">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white p-6 text-center transition-colors hover:border-emerald-500 hover:bg-emerald-50/30">
            <input
              type="file"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.item(0);
                if (file) handleFileVerify(file);
              }}
            />
            <Upload className="h-8 w-8 text-emerald-600" />
            <span className="mt-2 text-sm font-bold text-navy-900">
              {computing ? t.computing : t.verifyDropTitle}
            </span>
            <span className="mt-1 text-xs text-slate-500">{t.verifyDropSubtitle}</span>
          </label>

          <div className="my-5 flex items-center gap-3 text-xs font-semibold uppercase text-slate-400">
            <div className="h-px flex-1 bg-slate-200" />
            <span>{t.verifyOr}</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={hashInput}
              onChange={(e) => setHashInput(e.target.value)}
              placeholder={t.verifyHashPlaceholder}
              className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 font-mono text-xs text-navy-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
            <button
              onClick={() => verifyHash(hashInput)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy-900 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-slate-800"
            >
              <Search className="h-4 w-4" />
              <span>{t.verifyButton}</span>
            </button>
          </div>

          {checkedHash && matchedRecord && (
            <div className="mt-6 rounded-xl border-2 border-emerald-500 bg-emerald-50 p-5 text-emerald-950">
              <div className="flex items-start gap-3">
                <ShieldCheck className="h-7 w-7 shrink-0 text-emerald-600" />
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-extrabold text-emerald-900">
                    {t.verifyMatched}
                  </h3>
                  <p className="mt-1 text-xs text-emerald-800 sm:text-sm">
                    {t.verifyHashKnown}
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-2 rounded-lg bg-white/80 p-3 text-xs sm:grid-cols-3">
                    <div>
                      <span className="text-slate-500">{t.verifyCertId}:</span>
                      <p className="font-mono font-bold text-navy-900">
                        {matchedRecord.certificate_id}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">{t.verifyOriginalName}:</span>
                      <p className="truncate font-semibold text-navy-900">
                        {matchedRecord.file_name}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">{t.verifyRecordedOn}:</span>
                      <p className="font-semibold text-navy-900">
                        {formatUtc(matchedRecord.registered_at, lang)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {checkedHash && !matchedRecord && (
            <div className="mt-6 rounded-xl border-2 border-rose-500 bg-rose-50 p-5 text-rose-950">
              <div className="flex items-start gap-3">
                <ShieldAlert className="h-7 w-7 shrink-0 text-rose-600" />
                <div>
                  <h3 className="text-base font-extrabold text-rose-900">
                    {notMatchedTitle}
                  </h3>
                  <p className="mt-1 text-xs text-rose-800 sm:text-sm">
                    {t.verifyHashUnknown}
                  </p>
                  <p className="mt-2 text-xs font-medium text-rose-700">
                    {t.verifyNoMatchHint}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
import { useState } from 'react';
import { ShieldCheck, ShieldAlert, Upload, Search, FileCheck2 } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { computeSha256, formatUtc, isValidSha256 } from '@/lib/hash';

interface CertRecord {
  certificate_id: string;
  file_name: string;
  file_size: number;
  hash_sha256: string;
  registered_at: string;
}

interface VerificationProps {
  records: CertRecord[];
}

export default function Verification({ records }: VerificationProps) {
  const { t, lang } = useLanguage();
  const [hashInput, setHashInput] = useState('');
  const [checkedHash, setCheckedHash] = useState<string | null>(null);
  const [matchedRecord, setMatchedRecord] = useState<CertRecord | null>(null);
  const [computing, setComputing] = useState(false);

  const verifyHash = (rawHash: string) => {
    const clean = rawHash.trim().toLowerCase();
    if (!isValidSha256(clean)) {
      setCheckedHash(clean || 'invalid');
      setMatchedRecord(null);
      return;
    }
    const found = records.find((r) => r.hash_sha256.toLowerCase() === clean) || null;
    setCheckedHash(clean);
    setMatchedRecord(found);
  };

  const handleFileVerify = async (file: File) => {
    setComputing(true);
    try {
      const res = await computeSha256(file);
      setHashInput(res.hash);
      verifyHash(res.hash);
    } finally {
      setComputing(false);
    }
  };

  const notMatchedTitle =
    lang === 'ro' ? 'DOCUMENT NEDOVEDIT SAU MODIFICAT' : t.verifyNotMatched;

  return (
    <section id="verify" className="border-t border-slate-200 bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700">
            <FileCheck2 className="h-3.5 w-3.5" />
            {lang === 'ro' ? 'Verificare publică' : 'Public Verification'}
          </span>
          <h2 className="mt-3 font-serif text-3xl font-bold text-navy-900 sm:text-4xl">
            {t.verifyTitle}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-600 sm:text-base">
            {t.verifySubtitle}
          </p>
        </div>

        <div className="mt-10 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 shadow-sm sm:p-8">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white p-6 text-center transition-colors hover:border-emerald-500 hover:bg-emerald-50/30">
            <input
              type="file"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.item(0);
                if (file) handleFileVerify(file);
              }}
            />
            <Upload className="h-8 w-8 text-emerald-600" />
            <span className="mt-2 text-sm font-bold text-navy-900">
              {computing ? t.computing : t.verifyDropTitle}
            </span>
            <span className="mt-1 text-xs text-slate-500">{t.verifyDropSubtitle}</span>
          </label>

          <div className="my-5 flex items-center gap-3 text-xs font-semibold uppercase text-slate-400">
            <div className="h-px flex-1 bg-slate-200" />
            <span>{t.verifyOr}</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={hashInput}
              onChange={(e) => setHashInput(e.target.value)}
              placeholder={t.verifyHashPlaceholder}
              className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 font-mono text-xs text-navy-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
            <button
              onClick={() => verifyHash(hashInput)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy-900 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-slate-800"
            >
              <Search className="h-4 w-4" />
              <span>{t.verifyButton}</span>
            </button>
          </div>

          {checkedHash && matchedRecord && (
            <div className="mt-6 rounded-xl border-2 border-emerald-500 bg-emerald-50 p-5 text-emerald-950">
              <div className="flex items-start gap-3">
                <ShieldCheck className="h-7 w-7 shrink-0 text-emerald-600" />
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-extrabold text-emerald-900">
                    {t.verifyMatched}
                  </h3>
                  <p className="mt-1 text-xs text-emerald-800 sm:text-sm">
                    {t.verifyHashKnown}
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-2 rounded-lg bg-white/80 p-3 text-xs sm:grid-cols-3">
                    <div>
                      <span className="text-slate-500">{t.verifyCertId}:</span>
                      <p className="font-mono font-bold text-navy-900">
                        {matchedRecord.certificate_id}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">{t.verifyOriginalName}:</span>
                      <p className="truncate font-semibold text-navy-900">
                        {matchedRecord.file_name}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">{t.verifyRecordedOn}:</span>
                      <p className="font-semibold text-navy-900">
                        {formatUtc(matchedRecord.registered_at, lang)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {checkedHash && !matchedRecord && (
            <div className="mt-6 rounded-xl border-2 border-rose-500 bg-rose-50 p-5 text-rose-950">
              <div className="flex items-start gap-3">
                <ShieldAlert className="h-7 w-7 shrink-0 text-rose-600" />
                <div>
                  <h3 className="text-base font-extrabold text-rose-900">
                    {notMatchedTitle}
                  </h3>
                  <p className="mt-1 text-xs text-rose-800 sm:text-sm">
                    {t.verifyHashUnknown}
                  </p>
                  <p className="mt-2 text-xs font-medium text-rose-700">
                    {t.verifyNoMatchHint}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
