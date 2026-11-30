import { useState } from 'react';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Verification from '@/components/Verification';
import Pricing from '@/components/Pricing';
import Dashboard from '@/components/Dashboard';
import Footer from '@/components/Footer';
import LegalModal, { type ModalKind } from '@/components/LegalModal';
import { LanguageProvider, useLanguage } from '@/lib/i18n';
import { useCertificates } from '@/lib/db';
import type { HashResult } from '@/lib/hash';

function UseCasesAndFaq() {
  const { lang } = useLanguage();
  const isRo = lang === 'ro';

  return (
    <section className="border-t border-slate-200 bg-slate-50 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
            {isRo ? 'Aplicații practice · Martor Digital' : 'Use Cases · Digital Witness'}
          </span>
          <h2 className="mt-2 font-serif text-2xl font-bold text-navy-900 sm:text-4xl">
            {isRo
              ? 'Când ai nevoie de un Certificat Martor NotarHash?'
              : 'When do you need a NotarHash Witness Certificate?'}
          </h2>
          <p className="mt-3 text-sm text-slate-600 sm:text-base">
            {isRo
              ? 'Orice modificare — chiar și a unui singur pixel dintr-o imagine sau a unei virgule dintr-un document — invalidează instantaneu amprenta SHA-256 la verificare.'
              : 'Any modification — even a single pixel in an image or a comma in a document — instantly invalidates the SHA-256 fingerprint upon verification.'}
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="text-2xl">🩺</div>
            <h3 className="mt-3 font-bold text-navy-900">
              {isRo ? 'Dovezi medicale & malpraxis' : 'Medical & Malpractice Proof'}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {isRo
                ? 'Certifici fotografii ale leziunilor, radiografii, bilete de externare sau starea unui bun. În instanță, expertul verifică pe notarhash.com autenticitatea imaginii.'
                : 'Certify photos of injuries, X-rays, discharge papers, or property condition. In court, the expert verifies image authenticity on notarhash.com.'}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="text-2xl">🛡️</div>
            <h3 className="mt-3 font-bold text-navy-900">
              {isRo ? 'Protecție PDF la nivel de bit' : 'Bit-Level PDF Protection'}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {isRo
                ? 'Blochezi versiunea finală a unui act adițional, a unei oferte comerciale sau a unui proces-verbal împotriva modificărilor ulterioare.'
                : 'Lock the final version of an addendum, commercial offer, or handover report against unilateral post-signing alterations.'}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="text-2xl">🎨</div>
            <h3 className="mt-3 font-bold text-navy-900">
              {isRo ? 'Creații originale & protecție AI' : 'Original Works & AI Protection'}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {isRo
                ? 'Dovedești anterioritatea pentru fotografii, grafică, logo-uri, manuscrise sau cod sursă înainte de publicare sau preluare de către AI.'
                : 'Prove prior existence for photos, graphics, logos, manuscripts, or source code before online publishing or AI scraping.'}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="text-2xl">🤝</div>
            <h3 className="mt-3 font-bold text-navy-900">
              {isRo ? 'Contracte freelanceri & clienți' : 'Freelancer & Client Contracts'}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {isRo
                ? 'Consemnezi livrabilele predate, brief-urile aprobate și acordurile comerciale cu dovadă clară a datei și integrității.'
                : 'Record delivered milestones, approved briefs, and commercial agreements with clear proof of date and file integrity.'}
            </p>
          </div>
        </div>

        {/* SECȚIUNE FAQ */}
        <div id="faq" className="mx-auto mt-16 max-w-3xl">
          <h3 className="text-center font-serif text-2xl font-bold text-navy-900">
            {isRo ? 'Întrebări Frecvente (FAQ)' : 'Frequently Asked Questions (FAQ)'}
          </h3>
          <div className="mt-6 space-y-4">
            <details className="rounded-2xl border border-slate-200 bg-white p-5" open>
              <summary className="cursor-pointer font-bold text-navy-900 text-sm">
                {isRo
                  ? '1. Are valoare legală în instanță certificatul realizat aici?'
                  : '1. Does the certificate generated here have legal value in court?'}
              </summary>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                {isRo
                  ? 'Da. Conform Regulamentului (UE) nr. 910/2014 (eIDAS), Legii nr. 214/2024 privind semnătura electronică și Art. 282–284 din Codul de Procedură Civilă, unei semnături electronice simple sau atestări de integritate nu i se pot refuza efectele juridice și admisibilitatea ca probă în instanță doar pentru că este în format electronic.'
                  : 'Yes. Under EU Regulation 910/2014 (eIDAS), Law no. 214/2024, and Art. 282–284 of the Civil Procedure Code, a simple electronic signature or integrity attestation cannot be denied legal effect or admissibility as evidence in court solely because it is in electronic form.'}
              </p>
            </details>

            <details className="rounded-2xl border border-slate-200 bg-white p-5">
              <summary className="cursor-pointer font-bold text-navy-900 text-sm">
                {isRo
                  ? '2. Unde îl pot folosi și unde NU îl pot folosi?'
                  : '2. Where can I use it and where can I NOT use it?'}
              </summary>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                {isRo
                  ? 'Îl poți folosi pentru dovezi foto/video (malpraxis, constatări), drepturi de autor, contracte comerciale, procese-verbale și acorduri NDA. NU îl poți folosi pentru depuneri la instituții publice care cer semnătură calificată (ANAF / SPV / e-Factura, ONRC, SEAP) sau acte autentice notariale.'
                  : 'You can use it for photo/video evidence (malpractice, inspections), copyright, commercial contracts, handover reports, and NDAs. You CANNOT use it for public institutions requiring a qualified signature (ANAF, ONRC, SEAP) or notarized deeds.'}
              </p>
            </details>

            <details className="rounded-2xl border border-slate-200 bg-white p-5">
              <summary className="cursor-pointer font-bold text-navy-900 text-sm">
                {isRo
                  ? '3. Cum verifică un expert autenticitatea unei imagini sau a unui PDF?'
                  : '3. How does an expert verify the authenticity of an image or PDF?'}
              </summary>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                {isRo
                  ? 'Intră pe notarhash.com în secțiunea „Verifică un document”, încarcă fișierul original (imaginea sau PDF-ul) și lipește amprenta SHA-256 de pe certificat. Dacă fișierul este 100% identic cu originalul, sistemul confirmă instantaneu autenticitatea.'
                  : 'Go to notarhash.com under "Verify a Document", upload the original file (image or PDF), and paste the SHA-256 hash from the certificate. If the file is 100% identical to the original, the system instantly confirms authenticity.'}
              </p>
            </details>
          </div>
        </div>
      </div>
    </section>
  );
}

function NotarHashApp() {
  const { records, addRecord } = useCertificates();
  const [legalModal, setLegalModal] = useState<ModalKind>(null);
  const [points, setPoints] = useState(100);

  const handleCertified = async (result: HashResult, certificateId: string) => {
    return addRecord({
      certificate_id: certificateId,
      file_name: result.fileName,
      file_size: result.fileSize,
      hash_sha256: result.hash,
      registered_at: result.timestampUtc,
    });
  };

  return (
    <div className="min-h-screen bg-white font-sans text-slate-900 antialiased">
      <Header onLegal={setLegalModal} />
      <main>
        <Hero onCertified={handleCertified} />
        <Verification records={records} />
        <UseCasesAndFaq />
        <Pricing
          onPaid={(earned) => setPoints((p) => p + earned)}
        />
        <Dashboard points={points} records={records} />
      </main>
      <Footer onLegal={setLegalModal} />
      <LegalModal kind={legalModal} onClose={() => setLegalModal(null)} />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <NotarHashApp />
    </LanguageProvider>
  );
}
import { useState } from 'react';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Verification from '@/components/Verification';
import Pricing from '@/components/Pricing';
import Dashboard from '@/components/Dashboard';
import Footer from '@/components/Footer';
import LegalModal, { type ModalKind } from '@/components/LegalModal';
import { LanguageProvider, useLanguage } from '@/lib/i18n';
import { useCertificates } from '@/lib/db';
import type { HashResult } from '@/lib/hash';

function UseCasesAndFaq() {
  const { lang } = useLanguage();
  const isRo = lang === 'ro';

  return (
    <section className="border-t border-slate-200 bg-slate-50 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
            {isRo ? 'Aplicații practice · Martor Digital' : 'Use Cases · Digital Witness'}
          </span>
          <h2 className="mt-2 font-serif text-2xl font-bold text-navy-900 sm:text-4xl">
            {isRo
              ? 'Când ai nevoie de un Certificat Martor NotarHash?'
              : 'When do you need a NotarHash Witness Certificate?'}
          </h2>
          <p className="mt-3 text-sm text-slate-600 sm:text-base">
            {isRo
              ? 'Orice modificare — chiar și a unui singur pixel dintr-o imagine sau a unei virgule dintr-un document — invalidează instantaneu amprenta SHA-256 la verificare.'
              : 'Any modification — even a single pixel in an image or a comma in a document — instantly invalidates the SHA-256 fingerprint upon verification.'}
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="text-2xl">🩺</div>
            <h3 className="mt-3 font-bold text-navy-900">
              {isRo ? 'Dovezi medicale & malpraxis' : 'Medical & Malpractice Proof'}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {isRo
                ? 'Certifici fotografii ale leziunilor, radiografii, bilete de externare sau starea unui bun. În instanță, expertul verifică pe notarhash.com autenticitatea imaginii.'
                : 'Certify photos of injuries, X-rays, discharge papers, or property condition. In court, the expert verifies image authenticity on notarhash.com.'}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="text-2xl">🛡️</div>
            <h3 className="mt-3 font-bold text-navy-900">
              {isRo ? 'Protecție PDF la nivel de bit' : 'Bit-Level PDF Protection'}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {isRo
                ? 'Blochezi versiunea finală a unui act adițional, a unei oferte comerciale sau a unui proces-verbal împotriva modificărilor ulterioare.'
                : 'Lock the final version of an addendum, commercial offer, or handover report against unilateral post-signing alterations.'}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="text-2xl">🎨</div>
            <h3 className="mt-3 font-bold text-navy-900">
              {isRo ? 'Creații originale & protecție AI' : 'Original Works & AI Protection'}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {isRo
                ? 'Dovedești anterioritatea pentru fotografii, grafică, logo-uri, manuscrise sau cod sursă înainte de publicare sau preluare de către AI.'
                : 'Prove prior existence for photos, graphics, logos, manuscripts, or source code before online publishing or AI scraping.'}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="text-2xl">🤝</div>
            <h3 className="mt-3 font-bold text-navy-900">
              {isRo ? 'Contracte freelanceri & clienți' : 'Freelancer & Client Contracts'}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {isRo
                ? 'Consemnezi livrabilele predate, brief-urile aprobate și acordurile comerciale cu dovadă clară a datei și integrității.'
                : 'Record delivered milestones, approved briefs, and commercial agreements with clear proof of date and file integrity.'}
            </p>
          </div>
        </div>

        {/* SECȚIUNE FAQ */}
        <div id="faq" className="mx-auto mt-16 max-w-3xl">
          <h3 className="text-center font-serif text-2xl font-bold text-navy-900">
            {isRo ? 'Întrebări Frecvente (FAQ)' : 'Frequently Asked Questions (FAQ)'}
          </h3>
          <div className="mt-6 space-y-4">
            <details className="rounded-2xl border border-slate-200 bg-white p-5" open>
              <summary className="cursor-pointer font-bold text-navy-900 text-sm">
                {isRo
                  ? '1. Are valoare legală în instanță certificatul realizat aici?'
                  : '1. Does the certificate generated here have legal value in court?'}
              </summary>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                {isRo
                  ? 'Da. Conform Regulamentului (UE) nr. 910/2014 (eIDAS), Legii nr. 214/2024 privind semnătura electronică și Art. 282–284 din Codul de Procedură Civilă, unei semnături electronice simple sau atestări de integritate nu i se pot refuza efectele juridice și admisibilitatea ca probă în instanță doar pentru că este în format electronic.'
                  : 'Yes. Under EU Regulation 910/2014 (eIDAS), Law no. 214/2024, and Art. 282–284 of the Civil Procedure Code, a simple electronic signature or integrity attestation cannot be denied legal effect or admissibility as evidence in court solely because it is in electronic form.'}
              </p>
            </details>

            <details className="rounded-2xl border border-slate-200 bg-white p-5">
              <summary className="cursor-pointer font-bold text-navy-900 text-sm">
                {isRo
                  ? '2. Unde îl pot folosi și unde NU îl pot folosi?'
                  : '2. Where can I use it and where can I NOT use it?'}
              </summary>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                {isRo
                  ? 'Îl poți folosi pentru dovezi foto/video (malpraxis, constatări), drepturi de autor, contracte comerciale, procese-verbale și acorduri NDA. NU îl poți folosi pentru depuneri la instituții publice care cer semnătură calificată (ANAF / SPV / e-Factura, ONRC, SEAP) sau acte autentice notariale.'
                  : 'You can use it for photo/video evidence (malpractice, inspections), copyright, commercial contracts, handover reports, and NDAs. You CANNOT use it for public institutions requiring a qualified signature (ANAF, ONRC, SEAP) or notarized deeds.'}
              </p>
            </details>

            <details className="rounded-2xl border border-slate-200 bg-white p-5">
              <summary className="cursor-pointer font-bold text-navy-900 text-sm">
                {isRo
                  ? '3. Cum verifică un expert autenticitatea unei imagini sau a unui PDF?'
                  : '3. How does an expert verify the authenticity of an image or PDF?'}
              </summary>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                {isRo
                  ? 'Intră pe notarhash.com în secțiunea „Verifică un document”, încarcă fișierul original (imaginea sau PDF-ul) și lipește amprenta SHA-256 de pe certificat. Dacă fișierul este 100% identic cu originalul, sistemul confirmă instantaneu autenticitatea.'
                  : 'Go to notarhash.com under "Verify a Document", upload the original file (image or PDF), and paste the SHA-256 hash from the certificate. If the file is 100% identical to the original, the system instantly confirms authenticity.'}
              </p>
            </details>
          </div>
        </div>
      </div>
    </section>
  );
}

function NotarHashApp() {
  const { records, addRecord } = useCertificates();
  const [legalModal, setLegalModal] = useState<ModalKind>(null);
  const [points, setPoints] = useState(100);

  const handleCertified = async (result: HashResult, certificateId: string) => {
    return addRecord({
      certificate_id: certificateId,
      file_name: result.fileName,
      file_size: result.fileSize,
      hash_sha256: result.hash,
      registered_at: result.timestampUtc,
    });
  };

  return (
    <div className="min-h-screen bg-white font-sans text-slate-900 antialiased">
      <Header onLegal={setLegalModal} />
      <main>
        <Hero onCertified={handleCertified} />
        <Verification records={records} />
        <UseCasesAndFaq />
        <Pricing
          onPaid={(earned) => setPoints((p) => p + earned)}
        />
        <Dashboard points={points} records={records} />
      </main>
      <Footer onLegal={setLegalModal} />
      <LegalModal kind={legalModal} onClose={() => setLegalModal(null)} />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <NotarHashApp />
    </LanguageProvider>
  );
}
