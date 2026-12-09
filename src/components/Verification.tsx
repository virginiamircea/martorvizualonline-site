import React, { useState } from 'react';
import { ShieldCheck, FileCheck, AlertCircle, Upload, Search } from 'lucide-react';

export const Verification: React.FC = () => {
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
      console.error('Error computing SHA-256 hash:', error);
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
            100% Local Independent Verification
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">
            Verify the Authenticity of a Photo / Image
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto">
            Upload the original photo or image from your device and paste the SHA-256 fingerprint from your NotarHash certificate. Your image never leaves your device.
          </p>
        </div>

        <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 md:p-8 shadow-xl space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              1. Select the photo or image you want to verify
            </label>
            <label className="flex flex-col items-center justify-center w-full h-36 border-2 border-dashed border-slate-600 hover:border-emerald-500 rounded-xl cursor-pointer bg-slate-900/50 transition-colors">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Upload className="w-8 h-8 text-emerald-400 mb-2" />
                <p className="text-sm text-slate-300">
                  {fileName ? (
                    <span className="font-semibold text-emerald-400">{fileName}</span>
                  ) : (
                    <span>Click to select the photo or image from your phone or computer</span>
                  )}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Supported formats: HEIC, JPG, PNG
                </p>
              </div>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
            </label>
          </div>

          {isCalculating && (
            <div className="text-center text-sm text-emerald-400 animate-pulse">
              Computing SHA-256 cryptographic fingerprint...
            </div>
          )}

          {fileHash && (
            <div className="bg-slate-900/80 border border-slate-700 rounded-lg p-4">
              <span className="text-xs uppercase tracking-wider text-slate-400 block mb-1">
                Computed SHA-256 Fingerprint:
              </span>
              <code className="text-xs md:text-sm text-emerald-400 break-all font-mono">
                {fileHash}
              </code>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              2. Paste the SHA-256 fingerprint from your certificate (64 characters)
            </label>
            <div className="relative">
              <Search className="w-5 h-5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={expectedHash}
                onChange={(e) => setExpectedHash(e.target.value)}
                placeholder="e.g. e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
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
                      AUTHENTIC &amp; UNMODIFIED PHOTO / IMAGE
                    </h4>
                    <p className="text-sm mt-1">
                      The cryptographic fingerprint of the image matches the entered code 100%. The image has not been altered (not even by a single pixel).
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <AlertCircle className="w-6 h-6 text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-red-400">
                      WARNING: FINGERPRINTS DO NOT MATCH
                    </h4>
                    <p className="text-sm mt-1">
                      The selected image differs from the one for which the SHA-256 code was issued, or the entered hash contains an error.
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

