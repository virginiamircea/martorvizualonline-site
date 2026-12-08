import { useState } from 'react';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import { Verification } from '@/components/Verification';
import Pricing from '@/components/Pricing';
import Dashboard from '@/components/Dashboard';
import Footer from '@/components/Footer';
import LegalModal, { type ModalKind } from '@/components/LegalModal';
import { LanguageProvider, useLanguage, isMartorVizualDomain } from '@/lib/i18n';
import { useCertificates } from '@/lib/db';

// Componenta HowItWorksAndFaq include secțiunea în 4 pași și specificațiile tehnice (HEIC, JPG, PNG · max. 10 MB)
function HowItWorksAndFaq() {
  const { lang } = useLanguage();
  const isMv = isMartorVizualDomain();
  const isRo = isMv || lang === 'ro';
  const siteName = isMv ? 'martorvizual.ro' : 'notarhash.com';

  return (
    <section id="how-it-works" className="border-t border-slate-200 bg-slate-50 py-16 sm:py-24">
      {/* Secțiune ghid rapid în 4 pași și specificații tehnice */}
    </section>
  );
}

        <div id="faq" className="mx-auto mt-16 max-w-3xl">
          <h3 className="text-center font-serif text-2xl font-bold text-navy-900">
            {isRo ? 'Întrebări Frecvente (FAQ)' : 'Frequently Asked Questions (FAQ)'}
          </h3>
          <div className="mt-6 space-y-4">
            <details className="rounded-2xl border border-slate-200 bg-white p-5" open>
              <summary className="cursor-pointer text-sm font-bold text-navy-900">
                {isRo
                  ? '1. Ce pot certifica cu Certificatul Martor Digital și cât costă?'
                  : '1. What can I certify with the Digital Witness Certificate and how much does it cost?'}
              </summary>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                {isRo
                  ? 'Poți certifica orice fotografie sau imagine din telefon (format HEIC, JPG, PNG · max. 10 MB per încărcare) la tariful unic de 10 LEI, fără abonament lunar. Primești instantaneu apostila vizuală cu dată/oră certă (RO & UTC), coordonate GPS, amprentă criptografică SHA-256 și ID unic verificabil 24/7.'
                  : 'You can certify any photo or image from your phone (HEIC, JPG, PNG format · max. 10 MB per upload) for a single fee of 10 LEI, with no monthly subscription. You instantly receive the visual apostille with certified date/time (RO & UTC), GPS coordinates, SHA-256 hash, and a 24/7 verifiable ID.'}
              </p>
            </details>

            <details className="rounded-2xl border border-slate-200 bg-white p-5">
              <summary className="cursor-pointer text-sm font-bold text-navy-900">
                {isRo
                  ? '2. Cum demonstrează Certificatul Martor Digital că fotografia sau imaginea nu a fost modificată?'
                  : '2. How does the Digital Witness Certificate prove that the photo or image was not altered?'}
              </summary>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                {isRo
                  ? 'Fiecare fotografie sau imagine primește o amprentă matematică unică SHA-256. Dacă se modifică măcar un singur pixel din imaginea originală, amprenta SHA-256 se schimbă complet și verificarea detectează imediat modificarea.'
                  : 'Every photo or image receives a unique SHA-256 mathematical fingerprint. If even a single pixel of the original image is altered, the SHA-256 fingerprint changes completely and verification immediately detects the tampering.'}
              </p>
            </details>

            <details className="rounded-2xl border border-slate-200 bg-white p-5">
              <summary className="cursor-pointer text-sm font-bold text-navy-900">
                {isRo
                  ? '3. Are valoare probatorie în instanță sau la asigurări?'
                  : '3. Does it have evidentiary value in court or for insurance claims?'}
              </summary>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                {isRo
                  ? 'Da. Conform Regulamentului (UE) nr. 910/2014 (eIDAS) și Art. 282–284 din Codul de Procedură Civilă, o dovadă electronică de integritate și dată certă nu poate fi respinsă ca probă în instanță doar pentru că este în format electronic.'
                  : 'Yes. Under EU Regulation 910/2014 (eIDAS) and Art. 282–284 of the Civil Procedure Code, electronic proof of integrity and timestamp cannot be denied admissibility as evidence in court solely because it is in electronic form.'}
              </p>
            </details>
          </div>
        </div>
      </div>
    </section>
  );
}

function MainContent() {
  const certState = useCertificates();
  const certificates = certState?.certificates ?? [];
  const [legalModal, setLegalModal] = useState<ModalKind | null>(null);

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Header onLegal={setLegalModal} />
      <main className="flex-1">
        <Hero />
        <HowItWorksAndFaq />
        <Verification />
        {certificates.length > 0 && <Dashboard />}
        <Pricing />
      </main>
      <Footer onLegal={setLegalModal} />
      <LegalModal kind={legalModal} onClose={() => setLegalModal(null)} />
    </div>
  );
}

export function App() {
  return (
    <LanguageProvider>
      <MainContent />
    </LanguageProvider>
  );
}

export default App;

