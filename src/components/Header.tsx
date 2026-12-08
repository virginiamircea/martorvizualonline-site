import { Globe, ShieldCheck } from 'lucide-react';
import { useLanguage, isMartorVizualDomain, type Lang } from '@/lib/i18n';

interface HeaderProps {
  onLegal: (kind: 'terms' | 'privacy') => void;
}

export default function Header({ onLegal }: HeaderProps) {
  const { t, lang, setLang } = useLanguage();
  const isMv = isMartorVizualDomain();

  const navItems = [
    { href: '#how-it-works', label: t.navHowItWorks },
    { href: '#verify', label: t.navVerify },
    { href: '#pricing', label: t.navPricing },
  ];

  const langButton = (code: Lang, label: string) => (
    <button
      key={code}
      onClick={() => setLang(code)}
      aria-pressed={lang === code}
      className={`rounded-md px-2.5 py-1 text-xs font-bold transition-colors ${
        lang === code ? 'bg-white text-navy-900' : 'text-slate-400 hover:text-white'
      }`}
    >
      {label}
    </button>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-navy-900/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <a href="#" className="flex shrink-0 items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold-500">
            <ShieldCheck className="h-5 w-5 text-navy-900" />
          </span>
          <span className="font-serif text-lg font-bold tracking-tight text-white">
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
        </a>

        <nav className="hidden items-center gap-7 md:flex">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-slate-300 transition-colors hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {!isMv && (
            <div className="flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 p-1">
              <Globe className="ml-1 h-3.5 w-3.5 text-slate-400" />
              {langButton('ro', 'RO')}
              {langButton('en', 'EN')}
            </div>
          )}
          <button
            onClick={() => onLegal('terms')}
            className="hidden rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/20 sm:block"
          >
            {t.footerTerms.split(' ')[0]}
          </button>
        </div>
      </div>
    </header>
  );
}
