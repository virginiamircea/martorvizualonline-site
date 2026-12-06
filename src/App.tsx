import { useState } from 'react';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import { Verification } from '@/components/Verification';
import Pricing from '@/components/Pricing';
import Dashboard from '@/components/Dashboard';
import Footer from '@/components/Footer';
import LegalModal, { type ModalKind } from '@/components/LegalModal';
import { LanguageProvider, useLanguage } from '@/lib/i18n';
import { useCertificates } from '@/lib/db';

function HowItWorksAndFaq() {
  const { lang } = useLanguage();
  const isRo = lang === 'ro';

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
              ? 'Fixează data, ora exactă, locul și integritatea oricărei fotografii sau fișier în mai puțin de 30 de secunde.'
              : 'Lock in the exact date, time, location, and integrity of any photo or file in under 30 seconds.'}
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white">
              1
            </span>
            <h3 className="mt-4 font-bold text-navy-900">
              {isRo ? 'Faci poza sau încarci fișierul' : 'Take Photo or Upload File'}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {isRo
                ? 'Selectezi o fotografie sau un fișier individual (max. 10 MB) direct de pe telefon sau calculator.'
                : 'Select a photo or individual file (max. 10 MB) directly from your phone or computer.'}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white">
              2
            </span>
            <h3 className="mt-4 font-bold text-navy-900">
              {isRo ? 'Amprentă SHA-256 & GPS' : 'SHA-256 & GPS Fingerprint'}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {isRo
                ? 'Sistemul calculează amprenta criptografică unică SHA-256 și atașează data, ora exactă (RO & UTC) și coordonatele GPS.'
                : 'The system computes the unique SHA-256 fingerprint and attaches the exact date, time (RO & UTC), and GPS coordinates.'}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white">
              3
            </span>
            <h3 className="mt-4 font-bold text-navy-900">
              {isRo ? 'Descarci Apostila Digitală' : 'Download Digital Apostille'}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {isRo
                ? 'Primești instantaneu Certificatul Martor Digital (format PNG) cu ID unic de verificare și toate datele probatorii.'
                : 'Instantly receive your Digital Witness Certificate (PNG format) with a unique verification ID and full evidentiary metadata.'}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white">
              4
            </span>
            <h3 className="mt-4 font-bold text-navy-900">
              {isRo ? 'Verificare Publică 24/7' : '24/7 Public Verification'}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {isRo
                ? 'Oricine (asigurător, instanță, partener) poate verifica autenticitatea fișierului pe notarhash.com.'
                : 'Anyone (insurer, court, partner) can verify the file authenticity at any time on notarhash.com.'}
            </p>
          </div>
        </div>

        <div className="mt-10 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-5 sm:p-6">
          <h3 className="text-sm font-bold text-emerald-950 sm:text-base">
            {isRo
              ? 'Specificații tehnice per certificare:'
              : 'Technical Specifications per Certification:'}
          </h3>
          <ul className="mt-2 grid gap-2 text-xs text-emerald-900 sm:grid-cols-3 sm:text-sm">
            <li>
              <strong>{isRo ? 'Capacitate maximă:' : 'Maximum size:'}</strong>{' '}
              {isRo ? '10 MB per fotografie sau fișier' : '10 MB per photo or file'}
            </li>
            <li>
              <strong>{isRo ? 'Tarif unic:' : 'Single rate:'}</strong>{' '}
              {isRo ? '10 LEI / certificare (fără abonament)' : '2 EUR / certification (no subscription)'}
            </li>
            <li>
              <strong>{isRo ? 'Confidențialitate:' : 'Privacy:'}</strong>{' '}
              {isRo ? 'Fișierul se procesează local în browser' : 'File is processed locally in your browser'}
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
                  ? 'Poți certifica orice fotografie sau fișier individual (până la 10 MB per încărcare) la tariful unic de 10 LEI (2 EUR), fără abonament lunar. Primești instantaneu apostila vizuală cu dată/oră certă (RO & UTC), coordonate GPS, amprentă criptografică SHA-256 și ID unic verificabil 24/7.'
                  : 'You can certify any individual photo or file (up to 10 MB per upload) for a single fee of 10 LEI (2 EUR), with no monthly subscription. You instantly receive the visual apostille with certified date/time (RO & UTC), GPS coordinates, SHA-256 hash, and a 24/7 verifiable ID.'}
              </p>
            </details>

            <details className="rounded-2xl border border-slate-200 bg-white p-5">
              <summary className="cursor-pointer text-sm font-bold text-navy-900">
                {isRo
                  ? '2. Cum demonstrează Certificatul Martor Digital că fotografia sau fișierul nu a fost modificat?'
                  : '2. How does the Digital Witness Certificate prove that the photo or file was not altered?'}
              </summary>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                {isRo
                  ? 'Fiecare fișier primește o amprentă matematică unică SHA-256. Dacă se modifică măcar un singur pixel sau caracter din fișierul original, amprenta SHA-256 se schimbă complet și verificarea pe notarhash.com semnalează imediat modificarea.'
                  : 'Every file receives a unique SHA-256 mathematical fingerprint. If even a single pixel or character in the original file is changed, the SHA-256 hash changes completely and verification on notarhash.com immediately flags the alteration.'}
              </p>
            </details>

            <details className="rounded-2xl border border-slate-200 bg-white p-5">
              <summary className="cursor-pointer text-sm font-bold text-navy-900">
                {isRo
                  ? '3. În ce situații practice este util Certificatul Martor Digital?'
                  : '3. In what practical situations is the Digital Witness Certificate useful?'}
              </summary>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                {isRo
                  ? 'Este ideal pentru dovezi foto imediate în caz de accidente rutiere sau daune auto, procese-verbale de predare-primire locuințe/echipamente, constatări pe șantier, protecția drepturilor de autor (schițe, texte, cod, design) și fixarea datei certe pentru orice document.'
                  : 'It is ideal for immediate photo evidence in traffic accidents or vehicle damage, property/equipment handover inspections, construction site logs, copyright protection (sketches, texts, code, designs), and establishing a certified date for any file.'}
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
