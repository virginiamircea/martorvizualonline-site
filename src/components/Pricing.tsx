import { useState } from 'react';
import { Check, Camera, Loader2, ShieldCheck } from 'lucide-react';

export default function Pricing() {
  const [isRedirecting, setIsRedirecting] = useState(false);

  const handleStartStripeCheckout = async () => {
    setIsRedirecting(true);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'create_session', origin: window.location.origin }),
      });
      const data = await res.json();
      if (data.ok && data.url) {
        window.location.href = data.url;
        return;
      }
      alert(data.error || 'Nu s-a putut porni plata Stripe.');
    } catch {
      alert('Eroare de conexiune cu serverul de plată.');
    } finally {
      setIsRedirecting(false);
    }
  };

  const features = [
    'Certificat Martor Digital instant (format PNG)',
    'Amprentă criptografică unică SHA-256',
    'Dată, oră exactă (RO & UTC) și coordonate GPS',
    'ID unic verificabil 24/7 pe martorvizualonline.ro',
    'Procesare 100% locală — fotografia rămâne în telefonul tău',
  ];

  return (
    <section id="pricing" className="border-t border-slate-200 bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Tarif unic, simplu și transparent
          </span>
          <h2 className="mt-2 font-serif text-2xl font-bold text-navy-900 sm:text-4xl">
            Cost Unic per Certificare
          </h2>
          <p className="mt-3 text-sm text-slate-600 sm:text-base">
            Fără abonamente, fără costuri ascunse. Plătești o singură dată per fotografie sau imagine certificată.
          </p>
        </div>

        <div className="mx-auto mt-10 max-w-md rounded-3xl border-2 border-emerald-600 bg-white p-8 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
              <Camera className="h-3.5 w-3.5" />
              Certificat Martor Digital
            </span>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Plată Unică
            </span>
          </div>

          <div className="mt-6 flex items-baseline gap-2">
            <span className="font-serif text-5xl font-bold text-navy-900">10 LEI</span>
            <span className="text-sm text-slate-500">/ fotografie sau imagine</span>
          </div>

          <p className="mt-2 text-xs text-slate-500">
            Formate acceptate: HEIC, JPG, PNG · max. 10 MB per încărcare.
          </p>

          <ul className="mt-6 space-y-3 border-t border-slate-100 pt-6">
            {features.map((feature) => (
              <li key={feature} className="flex items-start gap-2.5 text-sm text-slate-700">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={handleStartStripeCheckout}
            disabled={isRedirecting}
            className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isRedirecting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Se deschide plata Stripe…
              </>
            ) : (
              <>
                <ShieldCheck className="h-4 w-4" />
                Certifică Fotografia — 10 LEI
              </>
            )}
          </button>

          <p className="mt-3 text-center text-[11px] text-slate-400">
            Plată securizată procesată prin Stripe · H &amp; Q SATBOOK S.R.L.
          </p>
        </div>
      </div>
    </section>
  );
}


