import { Check, Camera, FileSignature } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

export default function Pricing() {
  const { lang } = useLanguage();
  const isRo = lang === 'ro';

  const witnessPlans = [
    {
      id: 'witness_free',
      name: isRo ? 'Gratuit (Prima Utilizare)' : 'Free (First Use)',
      price: isRo ? '0 LEI' : '0 EUR',
      period: isRo ? '/ prima certificare' : '/ first certification',
      description: isRo
        ? 'Prima certificare Martor Digital este gratuită — cu apostilă vizuală, dată/oră și GPS.'
        : 'Your first Digital Witness Certification is free — with visual apostille, date/time, and GPS.',
      features: isRo
        ? [
            '1 certificare foto sau document GRATUITĂ (max. 10 MB)',
            'Apostilă vizuală cu dată/oră RO & UTC și GPS',
            'Amprentă criptografică SHA-256',
            'Verificare publică 24/7 inclusă',
          ]
        : [
            '1 FREE photo or document certification (max. 10 MB)',
            'Visual apostille with date/time & GPS',
            'SHA-256 cryptographic fingerprint',
            '24/7 public verification included',
          ],
      cta: isRo ? 'Începe gratuit' : 'Start for free',
      popular: false,
    },
    {
      id: 'witness_single',
      name: isRo ? '1 Certificare Martor' : '1 Witness Certification',
      price: isRo ? '15 LEI' : '3 EUR',
      period: isRo ? '/ fotografie sau fișier (max. 10 MB)' : '/ photo or file (max. 10 MB)',
      description: isRo
        ? 'Ideal pentru dovezi foto din trafic, constatări, creații originale sau documente individuale.'
        : 'Ideal for traffic photo evidence, inspections, original works, or individual files.',
      features: isRo
        ? [
            '1 fotografie sau fișier individual (max. 10 MB)',
            'Dată, oră exactă, coordonate GPS și SHA-256',
            'Apostilă digitală descărcabilă instant (PNG)',
            'Fără abonament lunar, plătești la cerere',
          ]
        : [
            '1 photo or individual file (max. 10 MB)',
            'Exact date, time, GPS coordinates & SHA-256',
            'Instant downloadable digital apostille (PNG)',
            'No monthly subscription, pay on demand',
          ],
      cta: isRo ? 'Certifică acum' : 'Certify now',
      popular: true,
    },
  ];

  const contractPlans = [
    {
      id: 'contract_standard_5p',
      name: isRo ? 'Contract Standard' : 'Standard Contract',
      price: isRo ? '39 LEI' : '8 EUR',
      period: isRo ? '/ până la 5 pagini PDF (max. 2 MB)' : '/ up to 5 PDF pages (max. 2 MB)',
      description: isRo
        ? 'Pentru contracte uzuale de prestări servicii, închiriere, NDA sau comenzi ferme.'
        : 'For standard service agreements, leases, NDAs, or binding purchase orders.',
      features: isRo
        ? [
            'Document PDF până la 5 pagini (max. 2 MB)',
            'Semnare în 2 părți cu cod unic OTP',
            'Apostilă + ambele semnături pe fiecare pagină',
            'Certificat de Audit eIDAS & Legea 214/2024',
          ]
        : [
            'PDF document up to 5 pages (max. 2 MB)',
            '2-party signing with unique OTP code',
            'Apostille + both signatures on every page',
            'eIDAS & Law 214/2024 Audit Certificate',
          ],
      cta: isRo ? 'Semnează Contract Standard' : 'Sign Standard Contract',
      popular: true,
    },
    {
      id: 'contract_extended_10p',
      name: isRo ? 'Contract Extins' : 'Extended Contract',
      price: isRo ? '79 LEI' : '16 EUR',
      period: isRo ? '/ până la 10 pagini PDF (max. 5 MB)' : '/ up to 10 PDF pages (max. 5 MB)',
      description: isRo
        ? 'Pentru contracte comerciale detaliate, distribuție, francize și acte adiționale.'
        : 'For detailed commercial contracts, distribution, franchises, and addenda.',
      features: isRo
        ? [
            'Document PDF până la 10 pagini (max. 5 MB)',
            'Certificare integrală pagină cu pagină',
            'Verificare OTP pentru destinatar',
            'Exemplar PDF final descărcabil de ambele părți',
          ]
        : [
            'PDF document up to 10 pages (max. 5 MB)',
            'Full page-by-page certification',
            'OTP verification for recipient',
            'Final signed PDF downloadable by both parties',
          ],
      cta: isRo ? 'Semnează Contract Extins' : 'Sign Extended Contract',
      popular: false,
    },
    {
      id: 'contract_pack_10x5p',
      name: isRo ? 'Pachet Firme (10 Contracte)' : 'Business Pack (10 Contracts)',
      price: isRo ? '320 LEI' : '65 EUR',
      period: isRo ? '/ 10 contracte × max. 5 pagini' : '/ 10 contracts × max. 5 pages',
      description: isRo
        ? '10 contracte de până la 5 pagini fiecare (32 LEI / contract — economie 70 LEI), fără expirare.'
        : '10 contracts up to 5 pages each (6.50 EUR / contract — save 15 EUR), no expiration.',
      features: isRo
        ? [
            '10 contracte × până la 5 pagini (max. 2 MB / doc.)',
            'Reducere 70 LEI față de tariful per contract',
            'Valabilitate nelimitată, fără abonament lunar',
            'Ideal pentru firme, imobiliare și cabinete',
          ]
        : [
            '10 contracts × up to 5 pages (max. 2 MB / doc.)',
            'Save 15 EUR compared to single contract rate',
            'Unlimited validity, no monthly subscription',
            'Ideal for companies, real estate, and offices',
          ],
      cta: isRo ? 'Alege Pachetul 10 Contracte' : 'Choose 10-Contract Pack',
      popular: false,
    },
  ];

  const handleSelectPlan = (planId: string) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.dispatchEvent(new CustomEvent('notarhash:select-plan', { detail: { planId } }));
  };

  return (
    <section id="pricing" className="border-t border-slate-200 bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
            {isRo ? 'Tarife transparente în LEI · Fără abonament lunar' : 'Transparent Pricing in EUR · No Monthly Subscription'}
          </span>
          <h2 className="mt-2 font-serif text-3xl font-bold text-slate-900 sm:text-4xl">
            {isRo ? 'Alege serviciul și pachetul potrivit' : 'Choose the right service and package'}
          </h2>
          <p className="mt-3 text-sm text-slate-600 sm:text-base">
            {isRo
              ? 'Plătești doar atunci când ai nevoie, fără abonamente recurente sau costuri ascunse.'
              : 'Pay only when you need it, with no recurring subscriptions or hidden fees.'}
          </p>
        </div>

        <div className="mt-12">
          <div className="mb-6 flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
              <Camera className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                {isRo ? '1. Certificat Martor Digital (Fotografii & Fișiere)' : '1. Digital Witness Certificate (Photos & Files)'}
              </h3>
              <p className="text-xs text-slate-500">
                {isRo ? 'Dată și oră certă, coordonate GPS și amprentă SHA-256 · max. 10 MB' : 'Certified date & time, GPS coordinates, and SHA-256 · max. 10 MB'}
              </p>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {witnessPlans.map((plan) => (
              <div
                key={plan.id}
                className={`flex flex-col justify-between rounded-2xl border p-6 transition ${
                  plan.popular
                    ? 'border-emerald-500 bg-emerald-50/30 shadow-lg shadow-emerald-600/5'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h4 className="text-lg font-bold text-slate-900">{plan.name}</h4>
                    {plan.popular && (
                      <span className="rounded-full bg-emerald-600 px-3 py-0.5 text-xs font-bold text-white">
                        {isRo ? 'Standard' : 'Standard'}
                      </span>
                    )}
                  </div>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-slate-900">{plan.price}</span>
                    <span className="text-xs font-medium text-slate-500">{plan.period}</span>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-slate-600">{plan.description}</p>
                  <ul className="mt-5 space-y-2.5">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2 text-xs text-slate-700">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectPlan(plan.id)}
                  className={`mt-6 w-full rounded-xl px-4 py-3 text-sm font-bold transition ${
                    plan.popular
                      ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                      : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  {plan.cta}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14">
          <div className="mb-6 flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-100 text-sky-700">
              <FileSignature className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                {isRo ? '2. Semnare Contracte Comerciale PDF (2 Părți)' : '2. Commercial PDF Contract Signing (2 Parties)'}
              </h3>
              <p className="text-xs text-slate-500">
                {isRo
                  ? 'Verificare OTP + apostilă și ambele semnături aplicate pe fiecare pagină + Certificat Audit'
                  : 'OTP verification + apostille and both signatures stamped on every page + Audit Certificate'}
              </p>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {contractPlans.map((plan) => (
              <div
                key={plan.id}
                className={`flex flex-col justify-between rounded-2xl border p-6 transition ${
                  plan.popular
                    ? 'border-emerald-500 bg-emerald-50/30 shadow-lg shadow-emerald-600/5'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h4 className="text-lg font-bold text-slate-900">{plan.name}</h4>
                    {plan.popular && (
                      <span className="rounded-full bg-emerald-600 px-3 py-0.5 text-xs font-bold text-white">
                        {isRo ? 'Cel mai ales' : 'Most popular'}
                      </span>
                    )}
                  </div>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-slate-900">{plan.price}</span>
                    <span className="text-xs font-medium text-slate-500">{plan.period}</span>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-slate-600">{plan.description}</p>
                  <ul className="mt-5 space-y-2.5">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2 text-xs text-slate-700">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectPlan(plan.id)}
                  className={`mt-6 w-full rounded-xl px-4 py-3 text-sm font-bold transition ${
                    plan.popular
                      ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                      : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  {plan.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

