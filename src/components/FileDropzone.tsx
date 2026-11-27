import { useCallback, useRef, useState, type DragEvent } from 'react';
import { FileUp, Loader2, UploadCloud } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { computeSha256, type HashResult } from '@/lib/hash';

interface FileDropzoneProps {
  onHashed: (result: HashResult) => void;
  variant?: 'hero' | 'verify';
}

export default function FileDropzone({ onHashed, variant = 'hero' }: FileDropzoneProps) {
  const { t } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [computing, setComputing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = useCallback(
    async (file: File) => {
      setError(null);
      setComputing(true);
      try {
        const result = await computeSha256(file);
        onHashed(result);
      } catch {
        setError('Hash computation failed. Please try again.');
      } finally {
        setComputing(false);
      }
    },
    [onHashed]
  );

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  };

  const isVerify = variant === 'verify';

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        aria-label={t.dropzoneBrowse}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`group relative cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition-all duration-300 ${
          dragging
            ? 'border-emerald-500 bg-emerald-50/80 scale-[1.01]'
            : 'border-slate-300 bg-white/70 hover:border-gold-500 hover:bg-white'
        } ${isVerify ? 'py-6' : 'py-10'}`}
      >
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleFile(file);
            e.target.value = '';
          }}
        />
        <div
          className={`mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl transition-colors ${
            dragging ? 'bg-emerald-100' : 'bg-slate-100 group-hover:bg-gold-50'
          }`}
        >
          {computing ? (
            <Loader2 className="h-6 w-6 animate-spin text-navy-700" />
          ) : isVerify ? (
            <FileUp className="h-6 w-6 text-navy-700" />
          ) : (
            <UploadCloud className="h-6 w-6 text-navy-700" />
          )}
        </div>
        {computing ? (
          <p className="text-sm font-medium text-navy-800">{t.computing}</p>
        ) : (
          <>
            <p className={`font-semibold text-navy-900 ${isVerify ? 'text-sm' : 'text-base'}`}>
              {isVerify ? t.verifyDropHere : t.dropzoneTitle}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {isVerify ? t.verifyDropSubtitle : t.dropzoneSubtitle}
            </p>
            {!isVerify && (
              <span className="mt-4 inline-flex items-center gap-2 rounded-lg bg-navy-900 px-4 py-2 text-sm font-medium text-white transition-colors group-hover:bg-navy-700">
                <FileUp className="h-4 w-4" />
                {t.dropzoneBrowse}
              </span>
            )}
          </>
        )}
      </div>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      {!isVerify && !computing && (
        <p className="mt-3 text-center text-xs text-slate-500">{t.dropzonePrivacy}</p>
      )}
    </div>
  );
}
