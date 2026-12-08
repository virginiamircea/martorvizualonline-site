import { FileText, Lock, Mail, ShieldCheck } from 'lucide-react';
import { useLanguage, isMartorVizualDomain } from '@/lib/i18n';

interface FooterProps {
  onLegal: (kind: 'terms' | 'privacy') => void;
}

export default function Footer({ onLegal }: FooterProps) {
  const { t } = useLanguage();
  const isMv = isMartorVizualDomain();
  const contactEmail = isMv ? 'contact@martorvizualonline.ro' : 'contact@notarhash.com';

  const productLinks = [
    { href: '#how-it-works', label: t.navHowItWorks },
    { href: '#verify', label: t.navVerify },
    { href: '#pricing', label: t.navPricing },
  ];

  return (
    <footer className="bg-navy-900 py-14 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold-500">
                <ShieldCheck className="h-5 w-5 text-navy-900" />
              </span>
              <span className="font-serif text-lg font-bold text-white">
                {isMv ? (
                  <>
                    Martor<span className="text-gold-400">VizualOnline.ro</span>
                  </>
                ) : (
                  <>
                    Notar<span className="text-gold-400">Hash</span>
                  </>
                )}
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              {t.footerTagline}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300">
                <Lock className="h-3.5 w-3.5 text-emerald-400" />
                {t.footerCompliance}
              </span>
              <a
                href={`mailto:${contactEmail}`}
                className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300 transition-colors hover:border-gold-400/50 hover:text-gold-400"
              >
                <Mail className="h-3.5 w-3.5 text-gold-400" />
                {contactEmail}
              </a>
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-white">
              {t.footerProduct}
            </p>
            <ul className="mt-4 space-y-2.5">
              {productLinks.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="text-sm text-slate-400 transition-colors hover:text-gold-400">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-white">
              {t.footerLegal}
            </p>
            <ul className="mt-4 space-y-2.5">
              <li>
                <button
                  onClick={() => onLegal('terms')}
                  className="inline-flex items-center gap-2 text-sm text-slate-400 transition-colors hover:text-gold-400"
                >
                  <FileText className="h-3.5 w-3.5" />
                  {t.footerTerms}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onLegal('privacy')}
                  className="inline-flex items-center gap-2 text-sm text-slate-400 transition-colors hover:text-gold-400"
                >
                  <Lock className="h-3.5 w-3.5" />
                  {t.footerPrivacy}
                </button>
              </li>
              <li>
                <a
                  href={`mailto:${contactEmail}`}
                  className="inline-flex items-center gap-2 text-sm text-slate-400 transition-colors hover:text-gold-400"
                >
                  <Mail className="h-3.5 w-3.5" />
                  {contactEmail}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6">
          <p className="text-xs leading-relaxed text-slate-500">{t.footerDisclaimer}</p>
          <p className="mt-3 text-xs text-slate-500">
            © {new Date().getFullYear()} {isMv ? 'MartorVizualOnline.ro · H & Q SATBOOK S.R.L' : 'NotarHash.com'} · {t.footerCompliance}
          </p>
        </div>
      </div>
    </footer>
  );
}

