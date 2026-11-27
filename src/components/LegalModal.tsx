import { X } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

export type ModalKind = 'terms' | 'privacy' | null;

export default function LegalModal({ kind, onClose }: { kind: ModalKind; onClose: () => void }) {
  const { t } = useLanguage();
  if (!kind) return null;

  const title = kind === 'terms' ? t.termsTitle : t.privacyTitle;
  const sections = kind === 'terms' ? t.termsSections : t.privacySections;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[85vh] w-full max-w-2xl animate-fade-in overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h3 className="font-serif text-lg font-bold text-navy-900">{title}</h3>
          <button
            onClick={onClose}
            aria-label={t.close}
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-navy-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="max-h-[calc(85vh-73px)] space-y-5 overflow-y-auto px-6 py-5">
          {sections.map((section) => (
            <div key={section.title}>
              <h4 className="font-semibold text-navy-900">{section.title}</h4>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{section.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
