import { Check, Sparkles, Camera, FileSignature } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

export default function Pricing() {
  const { lang } = useLanguage();
  const isRo = lang === 'ro';

  const witnessPlans = [
    {
      name: isRo ? 'Gratuit (Prima Utilizare)' : 'Free (First Use)',
      price: isRo ? '0 LEI' : '0 EUR',
      period: isRo ? '/ prima certificare' : '/ first certification',
      description: isRo
        ? 'Testează gratuit Certificatul Martor Digital cu apostilă vizuală, dată/oră și GPS.'
        : 'Test the Digital Witness Certificate for free with visual apostille, date/time, and GPS.',
      features: isRo
        ? [
            '1 certificare foto sau document GRATUITĂ',
            'Apostilă vizuală cu dată/oră RO & UTC și GPS',
            'Amprentă criptografică SHA-256',
            'Verificare publică 24/7 inclusă',
          ]
        : [
            '1 FREE photo or document certification',
            'Visual apostille with date/time & GPS',
            'SHA-256 cryptographic fingerprint',
            '24/7 public verification included',
          ],
      cta: isRo ? 'Testează gratuit' : 'Try for free',
      popular: false,
      active: true,
    },
    {
      name: isRo ? '1 Certificare Martor' : '1 Witness Certification',
      price: isRo ? '15 LEI' : '3 EUR',
      period: isRo ? '/ fișier (max. 15 MB)' : '/ file (max. 15 MB)',
      description: isRo
        ? 'Ideal pentru dovezi foto din trafic, constatări, creații originale sau documente individuale.'
        : 'Ideal for traffic photo evidence, inspections, original works, or individual files.',
      features: isRo
        ? [
            '1 fotografie sau fișier individual (până la 15 MB)',
            'Dată, oră exactă, coordonate GPS și SHA-256',
            'Apostilă digitală descărcabilă instant (PNG)',
            'Fără abonament lunar, plătești la cerere',
          ]
        : [
            '1 photo or individual file (up to 15 MB)',
            'Exact date, time, GPS coordinates & SHA-256',
            'Instant downloadable digital apostille (PNG)',
            'No monthly subscription, pay on demand',
          ],
      cta: isRo ? 'Certifică acum' : 'Certify now',
      popular: true,
      active: false,
    },
    {
      name: isRo ? 'Pachet 20 Certificări' : '20 Certifications Pack',
      price: isRo ? '250 LEI' : '50 EUR',
      period: isRo ? '/ 20 fișiere (economie 50 LEI)' : '/ 20 files (save 10 EUR)',
      description: isRo
        ? 'Preț redus de la 300 LEI la 250 LEI (12,50 LEI / certificare). Valabil fără termen de expirare.'
        : 'Discounted from 60 EUR to 50 EUR (2.50 EUR / certification). No expiration date.',
      features: isRo
        ? [
            '20 certificări individuale (max. 15 MB / fișier)',
            'Reducere 50 LEI față de tariful standard',
            'Valabilitate nelimitată, fără abonament lunar',
            'Verificare publică 24/7 și istoric în browser',
          ]
        : [
            '20 individual certifications (max. 15 MB / file)',
            'Save 10 EUR compared to single rate',
            'Unlimited validity, no monthly subscription',
            '24/7 public verification & browser history',
          ],
      cta: isRo ? 'Alege Pachetul 20' : 'Choose 20-Pack',
      popular: false,
      active: false,
    },
  ];

  const contractPlans = [
    {
      name: isRo ? 'Contract Standard' : 'Standard Contract',
      price: isRo ? '39 LEI' : '8 EUR',
      period: isRo ? '/ până la 15 pagini (max. 5 MB)' : '/ up to 15 pages (max. 5 MB)',
      description: isRo
        ? 'Pentru contracte uzuale de prestări servicii, închiriere, NDA sau comenzi ferme.'
        : 'For standard service agreements, leases, NDAs, or binding purchase orders.',
      features: isRo
        ? [
            'PDF până la 15 pagini (max. 5 MB)',
            'Semnare în 2 părți cu cod unic OTP',
            'Ștampilă + ambele semnături pe fiecare pagină',
            'Certificat de Audit eIDAS & Legea 214/2024',
          ]
        : [
            'PDF up to 15 pages (max. 5 MB)',
            '2-party signing with unique OTP code',
            'Stamp + both signatures on every page',
            'eIDAS & Law 214/2024 Audit Certificate',
          ],
      cta: isRo ? 'Semnează Contract Standard' : 'Sign Standard Contract',
      popular: true,
    },
    {
      name: isRo ? 'Contract Business' : 'Business Contract',
      price: isRo ? '89 LEI' : '18 EUR',
      period: isRo ? '/ până la 50 pagini (max. 10 MB)' : '/ up to 50 pages (max. 10 MB)',
      description: isRo
        ? 'Pentru contracte comerciale complexe, distribuție, francize și acte adiționale.'
        : 'For complex commercial contracts, distribution, franchises, and addenda.',
      features: isRo
        ? [
            'PDF până la 50 pagini (max. 10 MB)',
            'Certificare integrală pagină cu pagină',
            'Verificare OTP pentru destinatar',
            'Exemplar PDF final descărcabil de ambele părți',
          ]
        : [
            'PDF up to 50 pages (max. 10 MB)',
            'Full page-by-page certification',
            'OTP verification for recipient',
            'Final signed PDF downloadable by both parties',
          ],
      cta: isRo ? 'Semnează Contract Business' : 'Sign Business Contract',
      popular: false,
    },
    {
      name: isRo ? 'Caiet de Sarcini / Extins' : 'Tender Specs / Extended',
      price: isRo ? '179 LEI' : '36 EUR',
      period: isRo ? '/ până la 150 pagini (max. 15 MB)' : '/ up to 150 pages (max. 15 MB)',
      description: isRo
        ? 'Pentru caiete de sarcini, proiecte tehnice, licitații și contracte de antrepriză.'
        : 'For tender specifications, technical projects, bids, and construction contracts.',
      features: isRo
        ? [
            'PDF până la 150 pagini (max. 15 MB)',
            'Protecție anti-înlocuire pe toate cele 150 de pagini',
            'Amprentă SHA-256 + marcă temporală UTC',
            'Certificat complet de Audit atașat la final',
          ]
        : [
            'PDF up to 150 pages (max. 15 MB)',
            'Anti-tamper protection across all 150 pages',
            'SHA-256 fingerprint + UTC timestamp',
            'Full Audit Certificate appended at the end',
          ],
      cta: isRo ? 'Semnează Document Extins' : 'Sign Extended Document',
      popular: false,
    },
    {
      name: isRo ? 'Pachet Firme (10 Contracte)' : 'Business Pack (10 Contracts)',
      price: isRo ? '320 LEI' : '65 EUR',
      period: isRo ? '/ 10 contracte (economie 70 LEI)' : '/ 10 contracts (save 15 EUR)',
      description: isRo
        ? '10 contracte de până la 15 pagini fiecare (32 LEI / contract), fără termen de expirare.'
        : '10 contracts up to 15 pages each (6.50 EUR / contract), no expiration date.',
      features: isRo
        ? [
            '10 contracte × până la 15 pagini (max. 5 MB / doc.)',
            'Reducere 70 LEI față de tariful per contract',
            'Valabilitate nelimitată, fără abonament lunar',
            'Ideal pentru firme, imobiliare și cabinete',
          ]
        : [
            '10 contracts × up to 15 pages (max. 5 MB / doc.)',
            'Save 15 EUR compared to single contract rate',
            'Unlimited validity, no monthly subscription',
            'Ideal for companies, real estate, and offices',
          ],
      cta: isRo ? 'Alege Pachetul 10 Contracte' : 'Choose 10-Contract Pack',
      popular: false,
    },
  ];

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
              ? 'Plătești strict per document sau pachet preplătit, fără obligații lunare.'
              : 'Pay strictly per document or prepaid pack, with zero monthly commitments.'}
          </p>
        </div>

        <div className="mt-14">
          <div className="mb-6 flex items-center gap-2.5">
            <Camera className="h-5 w-5 text-emerald-600" />
            <h3 className="text-xl font-bold text-slate-900">
              {isRo
                ? '1. Certificat Martor Digital (Foto / Document individual · GPS & SHA-256)'
                : '1. Digital Witness Certificate (Photo / Individual File · GPS & SHA-256)'}
            </h3>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {witnessPlans.map((plan) => (
              <div
                key={plan.name}
                className={`relative flex flex-col rounded-2xl border p-7 shadow-sm ${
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

                <h4 className="text-lg font-bold">{plan.name}</h4>
                <div className="mt-4 flex flex-wrap items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold tracking-tight">{plan.price}</span>
                  <span className={`text-xs ${plan.popular ? 'text-slate-300' : 'text-slate-500'}`}>
                    {plan.period}
                  </span>
                </div>
                <p className={`mt-3 text-xs leading-relaxed ${plan.popular ? 'text-slate-300' : 'text-slate-600'}`}>
                  {plan.description}
                </p>

                <ul className="mt-6 flex-1 space-y-2.5 text-xs sm:text-sm">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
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
                  className={`mt-7 block rounded-xl px-4 py-3 text-center text-sm font-bold transition ${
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

        <div className="mt-16 border-t border-slate-200 pt-14">
          <div className="mb-6 flex items-center gap-2.5">
            <FileSignature className="h-5 w-5 text-emerald-600" />
            <h3 className="text-xl font-bold text-slate-900">
              {isRo
                ? '2. Semnare Contracte Comerciale în 2 Părți (OTP + Ștampilă pe fiecare pagină)'
                : '2. 2-Party Commercial Contract Signing (OTP + Stamp on Every Page)'}
            </h3>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {contractPlans.map((plan) => (
              <div
                key={plan.name}
                className={`relative flex flex-col rounded-2xl border p-6 shadow-sm ${
                  plan.popular
                    ? 'border-2 border-emerald-500 bg-slate-900 text-white shadow-xl'
                    : 'border-slate-200 bg-slate-50 text-slate-900'
                }`}
              >
                {plan.popular && (
                  <span className="absolute -top-3.5 right-4 inline-flex items-center gap-1 rounded-full bg-emerald-500 px-3 py-1 text-xs font-bold text-slate-950">
                    <Sparkles className="h-3.5 w-3.5" />
                    {isRo ? 'Popular' : 'Popular'}
                  </span>
                )}

                <h4 className="text-base font-bold">{plan.name}</h4>
                <div className="mt-3 flex flex-wrap items-baseline gap-1">
                  <span className="text-3xl font-extrabold tracking-tight">{plan.price}</span>
                  <span className={`text-xs ${plan.popular ? 'text-slate-300' : 'text-slate-500'}`}>
                    {plan.period}
                  </span>
                </div>
                <p className={`mt-3 text-xs leading-relaxed ${plan.popular ? 'text-slate-300' : 'text-slate-600'}`}>
                  {plan.description}
                </p>

                <ul className="mt-5 flex-1 space-y-2 text-xs">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <Check
                        className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                          plan.popular ? 'text-emerald-400' : 'text-emerald-600'
                        }`}
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <a
                  href="#top"
                  className={`mt-6 block rounded-xl px-4 py-2.5 text-center text-xs font-bold transition ${
                    plan.popular
                      ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                      : 'bg-slate-900 text-white hover:bg-slate-800'
                  }`}
                >
                  {plan.cta}
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
