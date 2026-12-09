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
  const siteName = 'notarhash.com';

  return (
    <section id="how-it-works" className="border-t border-slate-200 bg-slate-50 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Quick Guide · 100% Online
          </span>
          <h2 className="mt-2 font-serif text-2xl font-bold text-navy-900 sm:text-4xl">
            How the Digital Witness Certificate Works in 4 Steps
          </h2>
          <p className="mt-3 text-sm text-slate-600 sm:text-base">
            Lock in the exact date, time, location, and integrity of any photo or image from your phone in under 30 seconds.
          </p>
        </div>

        {/* 4-step grid: 1. Upload, 2. SHA-256 & GPS, 3. Download Apostille, 4. Public Verification */}
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              step: 1,
              title: 'Upload Photo / Image',
              desc: 'Select the photo or image from your device (HEIC, JPG, PNG format · max. 10 MB).'
            },
            {
              step: 2,
              title: 'SHA-256 & GPS Fingerprint',
              desc: 'The system computes the unique SHA-256 cryptographic fingerprint and attaches the exact date, UTC time, and GPS coordinates.'
            },
            {
              step: 3,
              title: 'Download Digital Apostille',
              desc: 'Instantly receive your Digital Witness Certificate (PNG format) with a unique verification ID and full evidentiary metadata.'
            },
            {
              step: 4,
              title: '24/7 Public Verification',
              desc: `Anyone (insurer, court, partner) can verify the image authenticity at any time on ${siteName}.`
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

        {/* Technical Specifications */}
        <div className="mt-10 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-5 sm:p-6">
          <h3 className="text-sm font-bold text-emerald-950 sm:text-base">
            Technical Specifications per Certification:
          </h3>
          <ul className="mt-2 grid gap-2 text-xs text-emerald-900 sm:grid-cols-3 sm:text-sm">
            <li><strong>Formats & Size:</strong> HEIC, JPG, PNG · max. 10 MB</li>
            <li><strong>Single Rate:</strong> €2 / certification (no subscription)</li>
            <li><strong>Privacy:</strong> Image is processed locally on your device</li>
          </ul>
        </div>

        <div id="faq" className="mx-auto mt-16 max-w-3xl">
          <h3 className="text-center font-serif text-2xl font-bold text-navy-900">
            Frequently Asked Questions (FAQ)
          </h3>
          <div className="mt-6 space-y-4">
            <details className="rounded-2xl border border-slate-200 bg-white p-5" open>
              <summary className="cursor-pointer text-sm font-bold text-navy-900">
                1. What can I certify with the Digital Witness Certificate and how much does it cost?
              </summary>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                You can certify any photo or image from your device (HEIC, JPG, PNG format · max. 10 MB per upload) for a single fee of €2, with no monthly subscription. You instantly receive the visual apostille with certified date/time (UTC), GPS coordinates, SHA-256 cryptographic hash, and a 24/7 verifiable ID.
              </p>
            </details>

            <details className="rounded-2xl border border-slate-200 bg-white p-5">
              <summary className="cursor-pointer text-sm font-bold text-navy-900">
                2. How does the Digital Witness Certificate prove that the photo or image was not altered?
              </summary>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                Every photo or image receives a unique SHA-256 mathematical fingerprint. If even a single pixel of the original image is altered, the SHA-256 fingerprint changes completely and verification immediately detects the tampering.
              </p>
            </details>

            <details className="rounded-2xl border border-slate-200 bg-white p-5">
              <summary className="cursor-pointer text-sm font-bold text-navy-900">
                3. Does it have evidentiary value in court or for insurance claims?
              </summary>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                Yes. Under EU Regulation No. 910/2014 (eIDAS), electronic proof of integrity and timestamp cannot be denied admissibility as evidence in legal proceedings solely because it is in electronic form.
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

