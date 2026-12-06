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
      id: 'contract_single_10p',
      name: isRo ? '1 Contract Comercial PDF' : '1 Commercial PDF Contract',
      price: isRo ? '49 LEI' : '10 EUR',
      period: isRo ? '/ contract până la 10 pagini (max. 5 MB)' : '/ contract up to 10 pages (max. 5 MB)',
      description: isRo
        ? 'Tarif unic pentru orice contract PDF de până la 10 pagini (prestări servicii, închiriere, NDA, vânzare, acte adiționale).'
        : 'Flat rate for any PDF contract up to 10 pages (services, lease, NDA, sales, addenda).',
      features: isRo
        ? [
            'Document PDF între 1 și 10 pagini (max. 5 MB)',
            'Semnare în 2 părți cu cod unic OTP de securitate',
            'Apostilă + ambele semnături aplicate pe fiecare pagină',
            'Certificat de Audit eIDAS & Legea 214/2024 inclus',
            'Fără abonament lunar, plătești doar per contract',
          ]
        : [
            'PDF document between 1 and 10 pages (max. 5 MB)',
            '2-party signing with unique OTP security code',
            'Apostille + both signatures stamped on every page',
            'eIDAS & Law 214/2024 Audit Certificate included',
            'No monthly subscription, pay per contract only',
          ],
      cta: isRo ? 'Semnează Contract PDF' : 'Sign PDF Contract',
      popular: true,
    },
  ];

  const handleSelectPlan = (planId: string) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.dispatchEvent(new CustomEvent('notarhash:select-plan', { detail: { planId } }));
  };

  return (
    <section id="pricing" className="border-t border-slate-200 bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        {/* Componenta de tarifare pentru Martor Digital și Contracte PDF */}
      </div>
    </section>
  );
}

