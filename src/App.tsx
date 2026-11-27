import { useState } from 'react';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Verification from '@/components/Verification';
import Pricing from '@/components/Pricing';
import Dashboard from '@/components/Dashboard';
import Footer from '@/components/Footer';
import LegalModal, { type ModalKind } from '@/components/LegalModal';
import { LanguageProvider } from '@/lib/i18n';
import { useCertificates } from '@/lib/db';
import type { HashResult } from '@/lib/hash';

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
