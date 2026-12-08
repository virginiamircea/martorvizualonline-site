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

function HowItWorksAndFaq() {
  const { lang } = useLanguage();
  const isMv = isMartorVizualDomain();
  const isRo = isMv || lang === 'ro';
  const siteName = isMv ? 'martorvizual.ro' : 'notarhash.com';

  return (
    <section id="how-it-works" className="border-t border-slate-200 bg-slate-50 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            {isRo ? 'Ghid rapid · 100% online' : 'Quick Guide · 100% Online'}
          </span>
          <h2 className="mt-2 font-serif text-2xl font-bold text-navy-900 sm:text-4xl">
            {isRo
              ? 'Cum funcționează Certificatul Martor Digital în 4 pași'
              : 'How the Digital Witness Certificate Works in 4 Steps'}
          </h2>
          <p className="mt-3 text-sm text-slate-600 sm:text-base">
            {isRo
              ? 'Fixează data, ora exactă, locul și integritatea oricărei fotografii sau imagini din telefon în mai puțin de 30 de secunde.'
              : 'Lock in the exact date, time, location, and integrity of any photo or image from your phone in under 30 seconds.'}
          </p>
        </div>

                {/* Grilă cu 4 pași: 1. Încarcă foto, 2. Amprentă SHA-256 & GPS, 3. Apostilă Digitală, 4. Verificare 24/7 */}
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              step: '1',
              titleRo: 'Încarcă fotografia/imaginea',
              titleEn: 'Upload Photo / Image',
              descRo: 'Selectezi fotografia sau imaginea din telefon (format HEIC, JPG, PNG · max. 10 MB).',
              descEn: 'Select the photo or image from your phone (HEIC, JPG, PNG format · max. 10 MB).'
            },
            {
              step: '2',
              titleRo: 'Amprentă SHA-256 & GPS',
              titleEn: 'SHA-256 & GPS Fingerprint',
              descRo: 'Sistemul calculează amprenta criptografică unică SHA-256 și atașează data, ora exactă (RO & UTC) și coordonatele GPS.',
              descEn: 'The system computes the unique SHA-256 fingerprint and attaches the exact date, time (RO & UTC), and GPS coordinates.'
            },
            {
              step: '3',
              titleRo: 'Descarci Apostila Digitală',
              titleEn: 'Download Digital Apostille',
              descRo: 'Primești instantaneu Certificatul Martor Digital (format PNG) cu ID unic de verificare și toate datele probatorii.',
              descEn: 'Instantly receive your Digital Witness Certificate (PNG format) with a unique verification ID and full evidentiary metadata.'
            },
            {
              step: '4',
              titleRo: 'Verificare Publică 24/7',
              titleEn: '24/7 Public Verification',
              descRo: `Oricine (asigurător, instanță, partener) poate verifica autenticitatea imaginii pe ${siteName}.`,
              descEn: `Anyone (insurer, court, partner) can verify the image authenticity at any time on ${siteName}.`
            }
          ].map((item) => (
            <div key={item.step} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white">
                {item.step}
              </span>
              <h3 className="mt-4 font-bold text-navy-900">
                {isRo ? item.titleRo : item.titleEn}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {isRo ? item.descRo : item.descEn}
              </p>
            </div>
          ))}
        </div>

        {/* Specificații tehnice */}
        <div className="mt-10 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-5 sm:p-6">
          <h3 className="text-sm font-bold text-emerald-950 sm:text-base">
            {isRo ? 'Specificații tehnice per certificare:' : 'Technical Specifications per Certification:'}
          </h3>
          <ul className="mt-2 grid gap-2 text-xs text-emerald-900 sm:grid-cols-3 sm:text-sm">
            <li>
              <strong>{isRo ? 'Formate & Capacitate:' : 'Formats & Size:'}</strong> HEIC, JPG, PNG · max. 10 MB
            </li>
            <li>
              <strong>{isRo ? 'Tarif unic:' : 'Single rate:'}</strong> {isRo ? '10 LEI / certificare (fără abonament)' : '10 LEI / certification (no subscription)'}
            </li>
            <li>
              <strong>{isRo ? 'Confidențialitate:' : 'Privacy:'}</strong> {isRo ? 'Imaginea se procesează local în telefon' : 'Image is processed locally on your phone'}
            </li>
          </ul>
        </div>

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

