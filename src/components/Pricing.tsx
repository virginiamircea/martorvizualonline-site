import { useState } from 'react';
import { Check, Gift, Loader2, ShieldCheck, Sparkles, X } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

export interface PlanInfo {
  id: 'free' | 'payg' | 'pro';
  name: string;
  price: string;
  unit: string;
  features: string[];
  points: number;
  amountLabel: string;
  popular?: boolean;
}

export function usePlans(): PlanInfo[] {
  const { t, lang } = useLanguage();
  const isRo = lang === 'ro';
  return [
    {
      id: 'free',
      name: t.planFreeName,
      price: '0 EUR',
      unit: isRo ? '/ lansare' : '/ launch',
      features: t.planFreeFeatures,
      points: 100,
      amountLabel: '0.00 EUR',
    },
    {
      id: 'payg',
      name: t.planPayName,
      price: '0 EUR',
      unit: isRo ? '(gratuit în Beta)' : '(free in Beta)',
      features: t.planPayFeatures,
      points: 100,
      amountLabel: '0.00 EUR',
    },
    {
      id: 'pro',
      name: t.planProName,
      price: '0 EUR',
      unit: isRo ? '(acces gratuit lansare)' : '(free launch access)',
      features: t.planProFeatures,
      points: 300,
      amountLabel: '0.00 EUR',
      popular: true,
    },
  ];
}

interface CheckoutModalProps {
  plan: PlanInfo;
  onClose: () => void;
  onPaid: (points: number) => void;
}

export function CheckoutModal({ plan, onClose, onPaid }: CheckoutModalProps) {
  const { t, lang } = useLanguage();
  const isRo = lang === 'ro';
  const [phase, setPhase] = useState<'form' | 'processing' | 'done'>('form');

  const activateFree = () => {
    setPhase('processing');
    setTimeout(() => {
      setPhase('done');
      onPaid(plan.points);
    }, 600);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md animate-fade-in rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h3 className="font-serif text-lg font-bold text-navy-900">
              {isRo ? 'Activare Acces Gratuit' : 'Activate Free Access'}
            </h3>
            <p className="flex items-center gap-1 text-xs text-emerald-700">
              <Gift className="h-3 w-3" />{' '}
              {isRo
                ? 'Perioadă de lansare 100% gratuită — fără card bancar'
                : '100% Free Launch Period — No credit card required'}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label={t.close}
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-navy-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {phase === 'done' ? (
          <div className="px-6 py-10 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100">
              <ShieldCheck className="h-7 w-7 text-emerald-600" />
            </div>
            <p className="font-serif text-xl font-bold text-navy-900">
              {isRo ? 'Credite gratuite activate!' : 'Free credits activated!'}
            </p>
            <p className="mx-auto mt-2 max-w-xs text-sm text-slate-600">
              {isRo
                ? `Ai primit +${plan.points} credite NH gratuite. Poți genera și descărca Certificate Digitale PDF imediat.`
                : `You received +${plan.points} free NH credits. You can generate and download PDF Digital Certificates right away.`}
            </p>
            <button
              onClick={onClose}
              className="mt-6 rounded-lg bg-navy-900 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-700"
            >
              {t.checkoutClose}
            </button>
          </div>
        ) : (
          <div className="px-6 py-5">
            <div className="rounded-xl bg-slate-50 p-4 text-sm">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                {t.checkoutOrderSummary}
              </p>
              <div className="flex justify-between py-1">
                <span className="text-slate-600">{t.checkoutProduct}</span>
                <span className="font-medium text-navy-900">{plan.name}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-600">{t.checkoutPoints}</span>
                <span className="font-medium text-emerald-700">+{plan.points} NH</span>
              </div>
              <div className="mt-2 flex justify-between border-t border-slate-200 pt-2">
                <span className="font-semibold text-navy-900">{t.checkoutTotal}</span>
                <span className="font-bold text-emerald-700">0.00 EUR</span>
              </div>
            </div>

            <button
              onClick={activateFree}
              disabled={phase === 'processing'}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-emerald-500 disabled:opacity-70"
            >
              {phase === 'processing' ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />{' '}
                  {isRo ? 'Se activează...' : 'Activating...'}
                </>
              ) : (
                <>
                  <Gift className="h-4 w-4" />{' '}
                  {isRo ? 'Activează Gratuit (0.00 EUR)' : 'Activate Free (0.00 EUR)'}
                </>
              )}
            </button>
            <p className="mt-3 text-center text-[11px] text-slate-400">
              {isRo
                ? 'În perioada de lansare, toate certificările SHA-256 și descărcările PDF sunt oferite gratuit.'
                : 'During the launch period, all SHA-256 certifications and PDF downloads are provided free of charge.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

interface PricingProps {
  onPaid: (points: number) => void;
}

export default function Pricing({ onPaid }: PricingProps) {
  const { t, lang } = useLanguage();
  const isRo = lang === 'ro';
  const plans = usePlans();
  const [checkoutPlan, setCheckoutPlan] = useState<PlanInfo | null>(null);

  return (
    <section id="pricing" className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-gold-600">
            {isRo ? 'ACCES GRATUIT DE LANSARE' : 'FREE LAUNCH ACCESS'}
          </p>
          <h2 className="mt-2 font-serif text-3xl font-bold text-navy-900 sm:text-4xl">
            {t.pricingTitle}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-600">
            {isRo
              ? 'În perioada de lansare (2026–2027), toate planurile NotarHash sunt 100% gratuite — fără card bancar și fără obligații.'
              : 'During our launch period (2026–2027), all NotarHash plans are 100% free — no credit card required.'}
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`relative flex flex-col rounded-2xl border p-7 transition-all duration-300 ${
                plan.popular
                  ? 'border-gold-500 bg-navy-900 text-white shadow-xl md:-translate-y-2'
                  : 'border-slate-200 bg-white text-navy-900 shadow-sm hover:shadow-md'
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-gold-500 px-3 py-1 text-xs font-bold text-navy-900">
                  <Sparkles className="h-3 w-3" />{' '}
                  {isRo ? 'GRATUIT LA LANSARE' : 'FREE AT LAUNCH'}
                </span>
              )}

              <h3
                className={`font-serif text-lg font-bold ${
                  plan.popular ? 'text-white' : 'text-navy-900'
                }`}
              >
                {plan.name}
              </h3>

              <div className="mt-4 flex items-baseline gap-1">
                <span
                  className={`font-serif text-4xl font-bold ${
                    plan.popular ? 'text-white' : 'text-navy-900'
                  }`}
                >
                  {plan.price}
                </span>
                <span
                  className={`text-sm ${
                    plan.popular ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  {plan.unit}
                </span>
              </div>

              <ul className="mt-6 flex-1 space-y-3 text-sm">
                {plan.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <Check
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        plan.popular ? 'text-gold-400' : 'text-emerald-600'
                      }`}
                    />
                    <span
                      className={
                        plan.popular ? 'text-slate-200' : 'text-slate-600'
                      }
                    >
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => setCheckoutPlan(plan)}
                className={`mt-8 w-full rounded-lg px-4 py-3 text-sm font-bold transition-colors ${
                  plan.popular
                    ? 'bg-gold-500 text-navy-900 hover:bg-gold-400'
                    : 'bg-navy-900 text-white hover:bg-navy-700'
                }`}
              >
