import { useState } from 'react';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import { Verification } from '@/components/Verification';
import Pricing from '@/components/Pricing';
import Dashboard from '@/components/Dashboard';
import Footer from '@/components/Footer';
import LegalModal, { type ModalKind } from '@/components/LegalModal';
import { LanguageProvider } from '@/lib/i18n';
import { useCertificates } from '@/lib/db';

function HowItWorksAndFaq() {
  const siteName = 'martorvizualonline.ro';

  return (
    <section id="how-it-works" className="border-t border-slate-200 bg-slate-50 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Ghid rapid · 100% online
          </span>
          <h2 className="mt-2 font-serif text-2xl font-bold text-navy-900 sm:text-4xl">
            Cum funcționează Certificatul Martor Digital în 4 pași
          </h2>
          <p className="mt-3 text-sm text-slate-600 sm:text-base">
            Fixează data, ora exactă, locul și integritatea oricărei fotografii sau imagini salvate în telefon în mai puțin de 30 de secunde.
          </p>
        </div>

        {/* Grid cu 4 pași */}
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              step: 1,
              title: 'Încarci fotografia din telefon',
              desc: 'Selectezi fotografia sau imaginea salvată în galeria telefonului (format HEIC, JPG, PNG · max. 10 MB).'
            },
            {
              step: 2,
              title: 'Amprentă SHA-256 & GPS',
              desc: 'Sistemul calculează amprenta criptografică unică SHA-256 și atașează data, ora exactă (RO & UTC) și coordonatele GPS.'
            },
            {
              step: 3,
              title: 'Descarci Apostila Digitală',
              desc: 'Primești instantaneu Certificatul Martor Digital (format PNG) cu ID unic de verificare și toate datele probatorii.'
            },
            {
              step: 4,
              title: 'Verificare Publică 24/7',
              desc: `Oricine (asigurător, instanță, partener) poate verifica autenticitatea imaginii oricând pe ${siteName}.`
            }
          ].map((item) => (
            <div key={item.step} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white">
                {item.step}
              </span>
              <h3 className="mt-4 font-bold text-navy-900">{item.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* Secțiune specificații tehnice */}
        <div className="mt-10 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-5 sm:p-6">
          <h3 className="text-sm font-bold text-emerald-950 sm:text-base">
            Specificații tehnice per certificare:
          </h3>
          <ul className="mt-2 grid gap-2 text-xs text-emerald-900 sm:grid-cols-3 sm:text-sm">
            <li><strong>Formate &amp; Capacitate:</strong> HEIC, JPG, PNG · max. 10 MB</li>
            <li><strong>Tarif unic:</strong> 10 LEI / certificare (fără abonament)</li>
            <li><strong>Confidențialitate:</strong> Imaginea se procesează local în telefon</li>
          </ul>
        </div>

        <div id="faq" className="mx-auto mt-16 max-w-3xl">
          <h3 className="text-center font-serif text-2xl font-bold text-navy-900">
            Întrebări Frecvente (FAQ)
          </h3>
          <div className="mt-6 space-y-4">
            <details className="rounded-2xl border border-slate-200 bg-white p-5" open>
              <summary className="cursor-pointer text-sm font-bold text-navy-900">
                1. Ce pot certifica cu Certificatul Martor Digital și cât costă?
              </summary>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                Poți certifica orice fotografie sau imagine salvată în telefon (format HEIC, JPG, PNG · max. 10 MB per încărcare) la tariful unic de 10 LEI, fără abonament lunar. Primești instantaneu apostila vizuală cu dată/oră certă (RO &amp; UTC), coordonate GPS, amprentă criptografică SHA-256 și ID unic verificabil 24/7.
              </p>
            </details>

            <details className="rounded-2xl border border-slate-200 bg-white p-5">
              <summary className="cursor-pointer text-sm font-bold text-navy-900">
                2. Cum demonstrează Certificatul Martor Digital că fotografia sau imaginea nu a fost modificată?
              </summary>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                Fiecare fotografie sau imagine primește o amprentă matematică unică SHA-256. Dacă se modifică măcar un singur pixel din imaginea originală, amprenta SHA-256 se schimbă complet și verificarea detectează imediat modificarea.
              </p>
            </details>

            <details className="rounded-2xl border border-slate-200 bg-white p-5">
              <summary className="cursor-pointer text-sm font-bold text-navy-900">
                3. Are valoare probatorie în instanță sau la asigurări?
              </summary>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                Da. Conform Regulamentului (UE) nr. 910/2014 (eIDAS) și Art. 282–284 din Codul de Procedură Civilă, o dovadă electronică de integritate și dată certă nu poate fi respinsă ca probă în instanță doar pentru că este în format electronic.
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

