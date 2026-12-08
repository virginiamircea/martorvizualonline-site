import { useState } from 'react';
import { Check, Camera, Loader2 } from 'lucide-react';
import { useLanguage, isMartorVizualDomain } from '@/lib/i18n';

// Componentă simplă de tarif unic de 10 LEI adaptată pentru Martor Vizual
export default function Pricing() {
  const { lang } = useLanguage();
  const isMv = isMartorVizualDomain();
  const isRo = isMv || lang === 'ro';
  const [isRedirecting, setIsRedirecting] = useState(false);

  // Funcție pentru inițierea plății prin Stripe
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
      alert(data.error || (isRo ? 'Nu s-a putut porni plata Stripe.' : 'Could not start Stripe payment.'));
    } catch {
      alert(isRo ? 'Eroare de conexiune cu serverul de plată.' : 'Payment server connection error.');
    } finally {
      setIsRedirecting(false);
    }
  };

  return (
    <section id="pricing" className="border-t border-slate-200 bg-white py-16 sm:py-24">
      {/* Structura cardului unic de 10 LEI poate fi consultată integral în fișierul sursă */}
    </section>
  );
}

