import { useState } from 'react';
import { Check, Camera, Loader2 } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

export default function Pricing() {
  const { lang } = useLanguage();
  const isRo = lang === 'ro';
  const [isRedirecting, setIsRedirecting] = useState(false);

  const features = isRo
    ? [
        '1 fotografie sau imagine individuală (max. 10 MB)',
        'Dată și oră certă (RO & UTC), coordonate GPS și amprentă SHA-256',
        'Apostilă digitală descărcabilă instant (format PNG)',
        'Acceptată și recunoscută ca probă în instanță · fără abonament',
      ]
    : [
        '1 individual photo or image (max. 10 MB)',
        'Certified date & time (RO & UTC), GPS coordinates & SHA-256 hash',
        'Instant downloadable digital apostille (PNG format)',
        'Accepted & recognized as evidence in court · no subscription',
      ];

  const handleStartStripeCheckout = async () => {
    setIsRedirecting(true);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create_session',
          origin: window.location.origin,
        }),
      });
      const data = await res.json();
      if (data.ok && data.url) {
        window.location.href = data.url;
        return;
      }
      alert(data.error || (isRo ? 'Nu s-a putut porni plata Stripe.' : 'Could not start Stripe payment.'));
    } catch {
      alert(isRo ? 'Eroare de conexiune cu serverul de plată.' : 'Payment server connection error.');
    } finally {
      setIsRedirecting(false);
    }
  };

  return (
    <section id="pricing" className="border-t border-slate-200 bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
            {isRo ? 'Tarif unic în LEI · Fără abonament lunar' : 'Single Rate · No Monthly Subscription'}
          </span>
          <h2 className="mt-2 font-serif text-3xl font-bold text-slate-900 sm:text-4xl">
            {isRo ? 'Martor Vizual Instant Online' : 'Instant Online Visual Witness'}
          </h2>
          <p className="mt-3 text-sm text-slate-600 sm:text-base">
            {isRo
              ? 'Plătești doar atunci când ai nevoie să certifici o fotografie pe telefon (Android / iPhone).'
              : 'Pay only when you need to certify a photo on your phone (Android / iPhone).'}
          </p>
        </div>

        <div className="mx-auto mt-10 max-w-lg rounded-2xl border-2 border-emerald-500 bg-emerald-50/30 p-7 shadow-lg shadow-emerald-600/5 sm:p-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <Camera className="h-5 w-5" />
              </span>
              <h3 className="text-xl font-bold text-slate-900">
                {isRo ? '1 Certificare Martor Vizual' : '1 Visual Witness Certification'}
              </h3>
            </div>
            <span className="rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white">
              {isRo ? 'Tarif Unic' : 'Single Rate'}
            </span>
          </div>

          <div className="mt-5 flex items-baseline gap-1.5">
            <span className="text-4xl font-extrabold text-slate-900">10 LEI</span>
            <span className="text-sm font-medium text-slate-600">
              {isRo ? '/ fotografie sau imagine (max. 10 MB)' : '/ photo or image (max. 10 MB)'}
            </span>
          </div>

          <ul className="mt-6 space-y-3">
            {features.map((feat) => (
              <li key={feat} className="flex items-start gap-2.5 text-sm text-slate-700">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>

          <button
            type="button"
            disabled={isRedirecting}
            onClick={handleStartStripeCheckout}
            className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-base font-bold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:opacity-60"
          >
            {isRedirecting && <Loader2 className="h-5 w-5 animate-spin" />}
            {isRo ? 'Plătește 10 LEI și Certifică Acum' : 'Pay 10 LEI & Certify Now'}
          </button>
        </div>
      </div>
    </section>
  );
}

