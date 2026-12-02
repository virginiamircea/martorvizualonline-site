import { Check, Sparkles } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

export default function Pricing() {
  const { lang } = useLanguage();
  const isRo = lang === 'ro';

  const plans = [
    {
      name: isRo ? 'Gratuit (Prima Utilizare)' : 'Free (First Use)',
      price: isRo ? '0 LEI' : '0 EUR',
      period: isRo ? '/ prima certificare sau semnătură' : '/ first certification or signature',
      description: isRo
        ? 'Testează gratuit oricare dintre servicii — apostilă foto/PDF sau semnătură comercială.'
        : 'Test either service for free — photo/PDF apostille or commercial contract signature.',
      features: isRo
        ? [
            '1 certificare sau semnătură comercială GRATUITĂ',
            'Apostilă vizuală cu dată, oră și GPS',
            '100 Puncte NH bonus la pornire',
            'Verificare publică 24/7 inclusă',
          ]
        : [
            '1 FREE certification or commercial signature',
            'Visual apostille with date, time & GPS',
            '100 NH Points welcome bonus',
            '24/7 public verification included',
          ],
      cta: isRo ? 'Plan activ gratuit' : 'Active free plan',
      popular: false,
      active: true,
    },
    {
      name: 'Pay-As-You-Go',
      price: isRo ? '15 LEI' : '3 EUR',
      period: isRo ? '/ document' : '/ document',
      description: isRo
        ? 'Plătești doar când ai nevoie, fără abonament lunar sau obligații.'
        : 'Pay only when you need it, with no monthly subscription.',
      features: isRo
        ? [
            'Certificare foto/PDF sau semnare contract pe email',
            'Certificat de Audit & marcă temporală',
            '+50 Puncte NH per document',
            'Fără abonament, plătești la cerere',
          ]
        : [
            'Photo/PDF certification or email contract signing',
            'Audit Certificate & timestamp',
            '+50 NH Points per document',
            'No subscription, pay on demand',
          ],
      cta: isRo ? 'Alege Pay-As-You-Go' : 'Choose Pay-As-You-Go',
      popular: true,
      active: false,
    },
    {
      name: isRo ? 'Pro Abonament' : 'Pro Subscription',
      price: isRo ? '59 LEI' : '12 EUR',
      period: isRo ? '/ lună' : '/ month',
      description: isRo
        ? 'Ideal pentru firme, avocați, agenții imobiliare și freelanceri activi.'
        : 'Ideal for companies, lawyers, real estate agencies, and active freelancers.',
      features: isRo
        ? [
            '20 certificări sau contracte semnate / lună',
            'Arhivă istoric complet în cont',
            '+300 Puncte NH / lună',
            'Suport prioritar dedicat',
          ]
        : [
            '20 certifications or signed contracts / month',
            'Full history archive in dashboard',
            '+300 NH Points / month',
            'Dedicated priority support',
          ],
      cta: isRo ? 'Alege Pro' : 'Choose Pro',
      popular: false,
      active: false,
    },
  ];

  return (
    <section id="pricing" className="border-t border-slate-200 bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
            {isRo ? 'Tarife transparente · În Lei pentru România' : 'Transparent Pricing'}
          </span>
          <h2 className="mt-2 font-serif text-3xl font-bold text-slate-900 sm:text-4xl">
            {isRo ? 'Alege planul potrivit' : 'Choose the right plan'}
          </h2>
          <p className="mt-3 text-sm text-slate-600 sm:text-base">
            {isRo
              ? 'Prima folosire este 100% gratuită. Fără costuri ascunse — fiecare document adună Puncte NH.'
              : 'Your first use is 100% free. No hidden fees — every document earns NH Points.'}
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative flex flex-col rounded-2xl border p-8 shadow-sm ${
                plan.popular
                  ? 'border-2 border-emerald-500 bg-slate-900 text-white shadow-xl'
                  : 'border-slate-200 bg-slate-50 text-slate-900'
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-3.5 right-6 inline-flex items-center gap-1 rounded-full bg-emerald-500 px-3 py-1 text-xs font-bold text-slate-950">
                  <Sparkles className="h-3.5 w-3.5" />
                  {isRo ? 'Cel mai ales' : 'Most popular'}
                </span>
              )}

              <h3 className="text-lg font-bold">{plan.name}</h3>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-4xl font-extrabold tracking-tight">{plan.price}</span>
                <span className={`text-xs ${plan.popular ? 'text-slate-300' : 'text-slate-500'}`}>
                  {plan.period}
                </span>
              </div>
              <p className={`mt-3 text-xs leading-relaxed ${plan.popular ? 'text-slate-300' : 'text-slate-600'}`}>
                {plan.description}
              </p>

              <ul className="mt-6 flex-1 space-y-3 text-sm">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <Check
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        plan.popular ? 'text-emerald-400' : 'text-emerald-600'
                      }`}
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <a
                href="#top"
                className={`mt-8 block rounded-xl px-4 py-3 text-center text-sm font-bold transition ${
                  plan.popular
                    ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                    : plan.active
                    ? 'border border-emerald-600/40 bg-emerald-50 text-emerald-700'
                    : 'bg-slate-900 text-white hover:bg-slate-800'
                }`}
              >
                {plan.cta}
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
