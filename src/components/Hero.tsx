import React, { useState, useRef, useEffect } from 'react';
import {
  Camera,
  ShieldCheck,
  Download,
  MapPin,
  Clock,
  CheckCircle2,
  ArrowLeft,
  Copy,
  Check,
  Mail,
  RefreshCw,
  FileSignature,
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { useCertificates } from '@/lib/db';
import ContractSigner from './ContractSigner';
import {
  computeSha256,
  generateCertificateId,
  type HashResult,
} from '@/lib/hash';
import { generateWitnessApostille } from '@/lib/witnessStamp';

type ActiveMode = 'select' | 'witness' | 'contract' | 'contract_lookup';

interface CertData {
  certId: string;
  originalResult: HashResult;
  stampedImageUrl: string;
  stampedImageFile: File | null;
  finalStampedHash: string;
  gpsText: string;
  roTimeText: string;
  isImage: boolean;
}

export default function Hero() {
  const { lang } = useLanguage();
  const isRo = lang === 'ro';
  const { addCertificate } = useCertificates();

  const [mode, setMode] = useState<ActiveMode>('select');
  const [isProcessing, setIsProcessing] = useState(false);
  const [certData, setCertData] = useState<CertData | null>(null);
  const [copied, setCopied] = useState(false);
  const [cachedGps, setCachedGps] = useState<string | null>(null);
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'searching' | 'ok' | 'denied'>('idle');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const checkSignLink = () => {
      const params = new URLSearchParams(window.location.search);
      const pathMatch = window.location.pathname.match(/\/(?:semneaza|sign)\/([^/]+)/);
      const hashMatch = window.location.hash.match(/(?:sign|id)=([^&]+)/);
      if (params.get('sign') || params.get('id') || pathMatch?.[1] || hashMatch?.[1]) {
        setMode('contract_lookup');
      }
    };
    checkSignLink();
    window.addEventListener('hashchange', checkSignLink);
    return () => window.removeEventListener('hashchange', checkSignLink);
  }, []);

  const requestGpsNow = (): Promise<string> => {
    return new Promise((resolve) => {
      try {
        if (typeof navigator === 'undefined' || !navigator.geolocation) {
          setGpsStatus('denied');
          resolve(isRo ? 'Dispozitiv fără modul GPS' : 'Device without GPS module');
          return;
        }
        setGpsStatus('searching');
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const lat = pos?.coords?.latitude;
            const lng = pos?.coords?.longitude;
            const acc = pos?.coords?.accuracy ? Math.round(pos.coords.accuracy) : null;
            if (typeof lat === 'number' && typeof lng === 'number') {
              const coords = acc
                ? `${lat.toFixed(6)}, ${lng.toFixed(6)} (±${acc}m)`
                : `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
              setCachedGps(coords);
              setGpsStatus('ok');
              resolve(coords);
            } else {
              setGpsStatus('denied');
              resolve(isRo ? 'Coordonate indisponibile' : 'Coordinates unavailable');
            }
          },
          () => {
            setGpsStatus('denied');
            resolve(
              isRo
                ? 'Neautorizată în browser (activează Locația din bara adresei)'
                : 'Not authorized in browser (enable Location in address bar)'
            );
          },
          { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
        );
      } catch {
        setGpsStatus('denied');
        resolve(isRo ? 'Locație indisponibilă' : 'Location unavailable');
      }
    });
  };

  const getQuickGps = async (): Promise<string> => {
    if (cachedGps) return cachedGps;
    return requestGpsNow();
  };

  const formatRomaniaTime = (isoUtc: string): string => {
    try {
      return new Intl.DateTimeFormat('ro-RO', {
        timeZone: 'Europe/Bucharest',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }).format(new Date(isoUtc));
    } catch {
      return isoUtc;
    }
  };

  const computeBlobSha256 = async (blob: Blob): Promise<string> => {
    const buffer = await blob.arrayBuffer();
    const digest = await crypto.subtle.digest('SHA-256', buffer);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  };

    const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      alert(
        isRo
          ? 'Fișierul depășește limita de 15 MB per certificare.'
          : 'File exceeds the 15 MB limit per certification.'
      );
      return;
    }

    setIsProcessing(true);
    try {
      const [origResult, gpsText] = await Promise.all([computeSha256(file), getQuickGps()]);
      const certId = generateCertificateId();
      const lowerName = file.name.toLowerCase();
      const isHeic =
        file.type === 'image/heic' ||
        file.type === 'image/heif' ||
        lowerName.endsWith('.heic') ||
        lowerName.endsWith('.heif');
      const isImage = file.type.startsWith('image/') || isHeic;
      const roTimeText = formatRomaniaTime(origResult.timestampUtc);

      let loadedImg: HTMLImageElement | null = null;
      if (isImage) {
        let imageBlob: Blob = file;
        if (isHeic) {
          try {
            const heicUrl = ['https://esm.sh', 'heic2any@0.0.4'].join('/');
            const mod = await import(/* @vite-ignore */ heicUrl);
            const heic2any = mod.default || mod;
            const converted = await heic2any({ blob: file, toType: 'image/jpeg', quality: 0.92 });
            imageBlob = Array.isArray(converted) ? converted[0] : converted;
          } catch {
            // Dacă conversia nu reușește, emite certificat cu hash-ul original
          }
        }

        loadedImg = await new Promise((resolve) => {
          const img = new Image();
          const objectUrl = URL.createObjectURL(imageBlob);
          img.onload = () => {
            URL.revokeObjectURL(objectUrl);
            resolve(img);
          };
          img.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            resolve(null);
          };
          img.src = objectUrl;
        });
      }

      const { dataUrl, blob } = await generateWitnessApostille(
        loadedImg,
        certId,
        origResult,
        gpsText,
        roTimeText,
        lang
      );
      const finalStampedHash = await computeBlobSha256(blob);
      const stampedImageFile = new File([blob], `NotarHash-${certId}.png`, { type: 'image/png' });

      setCertData({
        certId,
        originalResult: origResult,
        stampedImageUrl: dataUrl,
        stampedImageFile,
        finalStampedHash,
        gpsText,
        roTimeText,
        isImage: Boolean(loadedImg),
      });

      addCertificate({
        id: certId,
        fileName: origResult.fileName,
        fileSize: origResult.fileSize,
        hash: origResult.hash,
        timestampUtc: origResult.timestampUtc,
        gps: gpsText,
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const copyHash = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSaveApostille = async () => {
    if (!certData) return;
    if (
      certData.stampedImageFile &&
      typeof navigator !== 'undefined' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [certData.stampedImageFile] })
    ) {
      try {
        await navigator.share({
          files: [certData.stampedImageFile],
          title: `NotarHash-${certData.certId}.png`,
        });
        return;
      } catch {
        // Fallback la descărcare clasică
      }
    }
    const a = document.createElement('a');
    a.href = certData.stampedImageUrl;
    a.download = `NotarHash-${certData.certId}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 py-14 text-white sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold text-emerald-300">
            <ShieldCheck className="h-4 w-4" />
            <span>
              {isRo
                ? 'Conform eIDAS · Legea 214/2024 · Art. 282-284 CPC'
                : 'Compliant with eIDAS · Law 214/2024 · Civil Proc. Code'}
            </span>
          </div>

          <h1 className="mt-5 font-serif text-3xl font-bold tracking-tight text-white sm:text-5xl">
            {isRo
              ? 'Dovadă digitală instantă și semnătură comercială'
              : 'Instant Digital Proof & Commercial Signature'}
          </h1>

          <p className="mt-4 text-base text-slate-300 sm:text-lg">
            {isRo
              ? 'Alege ce dorești să faci astăzi. Totul funcționează simplu, rapid și securizat.'
              : 'Choose what you want to do today. Simple, fast, and cryptographically secured.'}
          </p>
        </div>

        {mode === 'select' && (
          <div className="mx-auto mt-10 grid max-w-5xl gap-6 md:grid-cols-3">
            <button
              type="button"
              onClick={() => {
                setMode('witness');
                requestGpsNow();
              }}
              className="group flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/80 p-7 text-left transition hover:border-emerald-500/60 hover:bg-slate-900"
            >
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 transition group-hover:bg-emerald-500 group-hover:text-white">
                  <Camera className="h-6 w-6" />
                </div>
                <h2 className="mt-5 text-xl font-bold text-white">
                  {isRo ? 'Certificat Martor Digital' : 'Digital Witness Certificate'}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {isRo
                    ? 'Fixează data, ora exactă, coordonatele GPS și amprenta SHA-256 pentru fotografii (JPG, PNG, HEIC) sau documente.'
                    : 'Lock date, exact time, GPS coordinates, and SHA-256 hash for photos (JPG, PNG, HEIC) or documents.'}
                </p>
              </div>
              <span className="mt-6 inline-flex items-center text-sm font-bold text-emerald-400 group-hover:translate-x-1 transition">
                {isRo ? 'Începe certificarea →' : 'Start certification →'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMode('contract')}
              className="group flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/80 p-7 text-left transition hover:border-emerald-500/60 hover:bg-slate-900"
            >
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400 transition group-hover:bg-sky-500 group-hover:text-white">
                  <FileSignature className="h-6 w-6" />
                </div>
                <h2 className="mt-5 text-xl font-bold text-white">
                  {isRo ? 'Semnare Contracte Comerciale pe Email' : 'Commercial Contract Signing by Email'}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {isRo
                    ? 'Semnează un document PDF și trimite-l partenerului pentru semnare securizată cu cod OTP.'
                    : 'Sign a PDF document and send it to your partner for secure OTP-verified signing.'}
                </p>
              </div>
              <span className="mt-6 inline-flex items-center text-sm font-bold text-sky-400 group-hover:translate-x-1 transition">
                {isRo ? 'Trimite un contract →' : 'Send a contract →'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMode('contract_lookup')}
              className="group flex flex-col justify-between rounded-2xl border-2 border-emerald-500/40 bg-emerald-950/30 p-7 text-left transition hover:border-emerald-400 hover:bg-emerald-950/50"
            >
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300 transition group-hover:bg-emerald-500 group-hover:text-white">
                  <Mail className="h-6 w-6" />
                </div>
                <h2 className="mt-5 text-xl font-bold text-white">
                  {isRo ? 'Am primit un Contract de Semnat (Introdu ID)' : 'Received a Contract to Sign (Enter ID)'}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {isRo
                    ? 'Ai primit un ID de Contract și un cod OTP pe email sau WhatsApp? Apasă aici pentru a deschide și semna documentul.'
                    : 'Received a Contract ID and OTP code by email or WhatsApp? Click here to open and sign the document.'}
                </p>
              </div>
              <span className="mt-6 inline-flex items-center text-sm font-bold text-emerald-300 group-hover:translate-x-1 transition">
                {isRo ? 'Introdu ID-ul Contractului →' : 'Enter Contract ID →'}
              </span>
            </button>
          </div>
        )}

        {mode !== 'select' && (
          <div className="mx-auto mt-8 max-w-4xl">
            <button
              type="button"
              onClick={() => {
                setMode('select');
                setCertData(null);
              }}
              className="mb-6 inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-800"
            >
              <ArrowLeft className="h-4 w-4" />
              {isRo ? 'Înapoi la alegere' : 'Back to options'}
            </button>

            {mode === 'contract' && <ContractSigner initialMode="create" />}
            {mode === 'contract_lookup' && <ContractSigner initialMode="lookup" />}

            {mode === 'witness' && (
              <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-2xl sm:p-8">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                      <Camera className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white">
                        {isRo ? 'Certificat Martor Digital' : 'Digital Witness Certificate'}
                      </h3>
                      <p className="text-xs text-slate-400">
                        {isRo
                          ? 'Fixează dovada vizuală, ora exactă și coordonatele GPS'
                          : 'Lock visual proof, exact timestamp, and GPS coordinates'}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={requestGpsNow}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
                  >
                    <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                    {gpsStatus === 'ok'
                      ? isRo
                        ? 'GPS activ'
                        : 'GPS active'
                      : gpsStatus === 'searching'
                      ? isRo
                        ? 'Se localizează...'
                        : 'Locating...'
                      : isRo
                      ? 'Activează GPS'
                      : 'Enable GPS'}
                  </button>
                </div>

                {!certData && (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-700 bg-slate-950/60 p-10 text-center transition hover:border-emerald-500 hover:bg-slate-900"
                  >
                    <Camera className="h-10 w-10 text-emerald-400" />
                    <p className="mt-3 text-base font-bold text-white">
                      {isProcessing
                        ? isRo
                          ? 'Se calculează amprenta SHA-256 și se aplică apostila...'
                          : 'Computing SHA-256 hash and stamping apostille...'
                        : isRo
                        ? 'Fă o fotografie sau încarcă JPG, PNG, HEIC (iPhone/Android) sau PDF'
                        : 'Take a photo or upload JPG, PNG, HEIC (iPhone/Android), or PDF'}
                    </p>
                    <p className="mt-1.5 text-xs text-slate-400">
                      {isRo
                        ? 'Max. 15 MB · Procesare 100% locală în browser (fișierul nu este trimis pe server)'
                        : 'Max. 15 MB · 100% local browser processing (file never leaves your device)'}
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*,.heic,.heif,.pdf"
                      onChange={handleFileSelected}
                      className="hidden"
                    />
                  </div>
                )}

                {certData && (
                  <div className="space-y-6">
                    <div className="flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-200">
                      <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-400" />
                      <div>
                        <p className="font-bold text-white">
                          {isRo ? 'Dovadă Digitală Generată cu Succes!' : 'Digital Proof Generated Successfully!'}
                        </p>
                        <p className="text-xs text-emerald-200">
                          ID: <span className="font-mono font-bold">{certData.certId}</span> ·{' '}
                          <Clock className="inline h-3.5 w-3.5" /> {certData.roTimeText}
                        </p>
                      </div>
                    </div>

                    <div className="overflow-hidden rounded-xl border border-slate-700 bg-slate-950">
                      <img
                        src={certData.stampedImageUrl}
                        alt="Apostilă Digitală NotarHash"
                        className="mx-auto max-h-[520px] w-auto object-contain"
                      />

                                         <button
                        type="button"
                        onClick={() => copyHash(certData.originalResult.hash)}
                        className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-5 py-3.5 text-sm font-bold text-slate-200 transition hover:bg-slate-700"
                      >
                        {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                        {copied
                          ? isRo
                            ? 'Hash SHA-256 Copiat!'
                            : 'SHA-256 Hash Copied!'
                          : isRo
                          ? 'Copiază Amprenta SHA-256'
                          : 'Copy SHA-256 Hash'}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setCertData(null);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      {isRo ? 'Certifică alt fișier sau altă fotografie' : 'Certify another file or photo'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}


