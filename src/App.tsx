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
              ? 'Cum funcționează NotarHash în 4 pași simpli'
              : 'How NotarHash Works in 4 Simple Steps'}
          </h2>
          <p className="mt-3 text-sm text-slate-600 sm:text-base">
            {isRo
              ? 'Fără conturi complicate, fără token-uri USB. Totul durează sub 2 minute, de pe calculator sau telefon.'
              : 'No complex accounts, no USB tokens. Everything takes under 2 minutes from desktop or mobile.'}
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white">
              1
            </span>
            <h3 className="mt-4 font-bold text-navy-900">
              {isRo ? 'Încarci și semnezi' : 'Upload & Sign'}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {isRo
                ? 'Încarci contractul PDF (până la 150 pagini / max. 15 MB), completezi datele părților și desenezi semnătura ta.'
                : 'Upload the PDF contract (up to 150 pages / max. 15 MB), enter party details, and draw your signature.'}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white">
              2
            </span>
            <h3 className="mt-4 font-bold text-navy-900">
              {isRo ? 'Copiezi ID-ul și Codul OTP' : 'Copy ID & OTP Code'}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {isRo
                ? 'Apeși butonul „Copiază Instrucțiunile + ID Contract + Cod OTP” și le trimiți partenerului pe email, WhatsApp sau SMS.'
                : 'Click "Copy Instructions + Contract ID + OTP Code" and send them to your partner via email, WhatsApp, or SMS.'}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white">
              3
            </span>
            <h3 className="mt-4 font-bold text-navy-900">
              {isRo ? 'Partenerul verifică și semnează' : 'Partner Reviews & Signs'}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {isRo
                ? 'Partenerul intră pe notarhash.com, apasă „Am primit un Contract de Semnat (Introdu ID)”, citește documentul, introduce codul OTP și semnează.'
                : 'Your partner opens notarhash.com, clicks "Received a Contract to Sign (Enter ID)", reads the document, enters the OTP code, and signs.'}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white">
              4
            </span>
            <h3 className="mt-4 font-bold text-navy-900">
              {isRo ? 'PDF certificat pe fiecare pagină' : 'PDF Certified on Every Page'}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {isRo
                ? 'Ambele părți pot descărca exemplarul PDF final în care fiecare pagină poartă ID-ul, amprenta SHA-256 și ambele semnături, plus Certificatul de Audit.'
                : 'Both parties can download the final PDF where every page carries the ID, SHA-256 hash, and both signatures, plus the Audit Certificate.'}
            </p>
          </div>
        </div>

        <div className="mt-10 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-5 sm:p-6">
          <h3 className="text-sm font-bold text-emerald-950 sm:text-base">
            {isRo
              ? 'Specificații tehnice per tranzacție / document încărcat:'
              : 'Technical Specifications per Transaction / Uploaded Document:'}
          </h3>
          <ul className="mt-2 grid gap-2 text-xs text-emerald-900 sm:grid-cols-3 sm:text-sm">
            <li>
              <strong>{isRo ? 'Capacitate maximă:' : 'Maximum size:'}</strong>{' '}
              {isRo ? '15 MB per document încărcat' : '15 MB per uploaded document'}
            </li>
            <li>
              <strong>{isRo ? 'Număr de pagini:' : 'Page count:'}</strong>{' '}
              {isRo
                ? 'Până la 150 pagini PDF (în funcție de pachet: 15, 50 sau 150 pagini)'
                : 'Up to 150 PDF pages (depending on plan: 15, 50, or 150 pages)'}
            </li>
            <li>
              <strong>{isRo ? 'Protecție completă:' : 'Full protection:'}</strong>{' '}
              {isRo
                ? 'Ștampilă + ambele semnături pe fiecare pagină + Certificat Audit'
                : 'Stamp + both signatures on every page + Audit Certificate'}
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
                  ? '1. Ce capacitate maximă are un document PDF la o încărcare / plată?'
                  : '1. What is the maximum PDF file size per upload / payment?'}
              </summary>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                {isRo
                  ? 'Poți încărca un document PDF de până la 150 pagini (max. 15 MB per tranzacție), în funcție de pachetul ales: Standard (până la 15 pagini · 39 LEI), Business (până la 50 pagini · 89 LEI) sau Extins (până la 150 pagini · 179 LEI). Fiecare pagină primește automat banda de certificare cu ID-ul contractului, amprenta SHA-256 și ambele semnături.'
                  : 'You can upload a PDF document up to 150 pages (max. 15 MB per transaction), depending on your selected plan: Standard (up to 15 pages · 39 LEI), Business (up to 50 pages · 89 LEI), or Extended (up to 150 pages · 179 LEI). Every page automatically receives the certification bar with Contract ID, SHA-256 hash, and both signatures.'}
              </p>
            </details>

            <details className="rounded-2xl border border-slate-200 bg-white p-5">
              <summary className="cursor-pointer text-sm font-bold text-navy-900">
                {isRo
                  ? '2. Are valoare legală în instanță certificatul și contractul semnat aici?'
                  : '2. Do the certificate and contract signed here have legal value in court?'}
              </summary>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                {isRo
                  ? 'Da. Conform Regulamentului (UE) nr. 910/2014 (eIDAS), Legii nr. 214/2024 privind semnătura electronică și Art. 282–284 din Codul de Procedură Civilă, unei semnături electronice simple sau atestări de integritate nu i se pot refuza efectele juridice și admisibilitatea ca probă în instanță doar pentru că este în format electronic.'
                  : 'Yes. Under EU Regulation 910/2014 (eIDAS), Law no. 214/2024, and Art. 282–284 of the Civil Procedure Code, a simple electronic signature or integrity attestation cannot be denied legal effect or admissibility as evidence in court solely because it is in electronic form.'}
              </p>
            </details>

            <details className="rounded-2xl border border-slate-200 bg-white p-5">
              <summary className="cursor-pointer text-sm font-bold text-navy-900">
                {isRo
                  ? '3. Unde îl pot folosi și unde NU îl pot folosi?'
                  : '3. Where can I use it and where can I NOT use it?'}
              </summary>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                {isRo
                  ? 'Îl poți folosi pentru contracte comerciale, prestări servicii, procese-verbale, acorduri NDA, dovezi foto/video (accidente trafic, constatări) și drepturi de autor. NU îl poți folosi pentru depuneri la instituții publice care cer semnătură calificată (ANAF / SPV / e-Factura, ONRC, SEAP) sau acte autentice notariale.'
                  : 'You can use it for commercial contracts, service agreements, handover reports, NDAs, photo/video evidence, and copyright. You CANNOT use it for public institutions requiring a qualified signature (ANAF, ONRC, SEAP) or notarized deeds.'}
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

