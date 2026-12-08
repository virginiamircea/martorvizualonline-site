import React, { useState } from 'react';
import { ShieldCheck, FileCheck, AlertCircle, Upload, Search } from 'lucide-react';
import { isMartorVizualDomain } from '@/lib/i18n';

export const Verification: React.FC = () => {
  const isMv = isMartorVizualDomain();
  const brandName = isMv ? 'MartorVizualOnline.ro' : 'NotarHash';

  const [fileHash, setFileHash] = useState<string>('');
  const [expectedHash, setExpectedHash] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const [isCalculating, setIsCalculating] = useState<boolean>(false);

  const calculateSHA256 = async (file: File) => {
    setIsCalculating(true);
    setFileName(file.name);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashHex = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
      setFileHash(hashHex);
    } catch (error) {
      console.error('Eroare la calcularea hash-ului:', error);
    } finally {
      setIsCalculating(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.item(0);
    if (selectedFile) {
      calculateSHA256(selectedFile);
    }
  };

  const normalizedFileHash = fileHash.trim().toLowerCase();
  const normalizedExpectedHash = expectedHash.trim().toLowerCase();
  const hasBothHashes = normalizedFileHash.length > 0 && normalizedExpectedHash.length > 0;
  const isMatch = hasBothHashes && normalizedFileHash === normalizedExpectedHash;

  return (
    <section id="verify" className="py-16 px-4 bg-slate-900 border-t border-slate-800">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium mb-4">
            <ShieldCheck className="w-4 h-4" />
            Verificare Independentă 100% Locală
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">
            {isMv ? 'Verifică Autenticitatea unei Fotografii / Imagini' : 'Verifică Autenticitatea unui Document'}
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto">
            {isMv
              ? `Încarcă fotografia sau imaginea originală din telefon și lipește amprenta SHA-256 din certificatul tău ${brandName}. Imaginea nu părăsește niciodată dispozitivul tău.`
              : `Încarcă fișierul original și lipește amprenta SHA-256 din certificatul tău ${brandName}. Fișierul nu părăsește niciodată dispozitivul tău.`}
          </p>
        </div>

        <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 md:p-8 shadow-xl space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              {isMv
                ? '1. Selectează fotografia sau imaginea pe care dorești să o verifici'
                : '1. Selectează fișierul pe care dorești să îl verifici'}
            </label>
            <label className="flex flex-col items-center justify-center w-full h-36 border-2 border-dashed border-slate-600 hover:border-emerald-500 rounded-xl cursor-pointer bg-slate-900/50 transition-colors">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Upload className="w-8 h-8 text-emerald-400 mb-2" />
                <p className="text-sm text-slate-300">
                  {fileName ? (
                    <span className="font-semibold text-emerald-400">{fileName}</span>
                  ) : (
                    <span>
                      {isMv
                        ? 'Click pentru a alege fotografia sau imaginea din telefon'
                        : 'Click pentru a alege fișierul din computer sau telefon'}
                    </span>
                  )}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {isMv ? 'Format foto: HEIC, JPG, PNG' : 'Orice format: PDF, DOCX, JPG, MP4, ZIP etc.'}
                </p>
              </div>
              <input
                type="file"
                accept={isMv ? 'image/*' : undefined}
                className="hidden"
                onChange={handleFileChange}
              />
            </label>
          </div>

          {isCalculating && (
            <div className="text-center text-sm text-emerald-400 animate-pulse">
              Se calculează amprenta criptografică SHA-256...
            </div>
          )}

          {fileHash && (
            <div className="bg-slate-900/80 border border-slate-700 rounded-lg p-4">
              <span className="text-xs uppercase tracking-wider text-slate-400 block mb-1">
                Amprenta SHA-256 calculată acum:
              </span>
              <code className="text-xs md:text-sm text-emerald-400 break-all font-mono">
                {fileHash}
              </code>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              2. Lipește amprenta SHA-256 din dovada ta (64 caractere)
            </label>
            <div className="relative">
              <Search className="w-5 h-5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={expectedHash}
                onChange={(e) => setExpectedHash(e.target.value)}
                placeholder="Ex: e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
                className="w-full pl-10 pr-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono text-sm"
              />
            </div>
          </div>

          {hasBothHashes && (
            <div
              className={`p-4 rounded-xl border flex items-start gap-3 ${
                isMatch
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-red-500/10 border-red-500/30 text-red-300'
              }`}
            >
              {isMatch ? (
                <>
                  <FileCheck className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-emerald-400">
                      {isMv ? 'FOTOGRAFIE / IMAGINE AUTENTICĂ ȘI NEMODIFICATĂ' : 'DOCUMENT AUTENTIC ȘI NEMODIFICAT'}
                    </h4>
                    <p className="text-sm mt-1">
                      {isMv
                        ? 'Amprenta criptografică a imaginii corespunde 100% cu codul introdus. Imaginea nu a suferit nicio modificare (nici măcar un singur pixel).'
                        : 'Amprenta criptografică a fișierului corespunde 100% cu codul introdus. Fișierul nu a suferit nicio modificare (nici măcar un singur bit).'}
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <AlertCircle className="w-6 h-6 text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-red-400">
                      ATENȚIE: AMPRENTELE NU CORESPUND
                    </h4>
                    <p className="text-sm mt-1">
                      {isMv
                        ? 'Imaginea selectată diferă de cea pentru care a fost emis codul SHA-256 sau codul introdus conține o eroare.'
                        : 'Fișierul selectat diferă de cel pentru care a fost emis codul SHA-256 sau codul introdus conține o eroare.'}
                    </p>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

