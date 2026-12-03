// === START HERO 1 DIN 3 ===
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
  formatFileSize,
  formatUtc,
  generateCertificateId,
  type HashResult,
} from '@/lib/hash';

type ActiveMode = 'select' | 'witness' | 'contract' | 'contract_lookup';

interface CertData {
  certId: string;
  originalResult: HashResult;
  stampedImageUrl: string;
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
  const [isSignLink, setIsSignLink] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const checkSignLink = () => {
      const params = new URLSearchParams(window.location.search);
      const pathMatch = window.location.pathname.match(/\/(?:semneaza|sign)\/([^/]+)/);
      const hashMatch = window.location.hash.match(/(?:sign|id)=([^&]+)/);
      if (params.get('sign') || params.get('id') || pathMatch?.[1] || hashMatch?.[1]) {
        setIsSignLink(true);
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
// === SFARSIT HERO 1 DIN 3 ===

// === START HERO 2A ===
  const generateStampedCanvas = (
    img: HTMLImageElement | null,
    certId: string,
    origResult: HashResult,
    gpsText: string,
    roTimeText: string
  ): Promise<{ dataUrl: string; blob: Blob }> => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;

      const targetWidth = img ? Math.max(1080, Math.min(img.naturalWidth, 2200)) : 1200;
      const scale = img ? targetWidth / img.naturalWidth : 1;
      const imgHeight = img ? Math.round(img.naturalHeight * scale) : 0;
      const stampHeight = img ? 310 : 720;

      canvas.width = targetWidth;
      canvas.height = imgHeight + stampHeight;

      if (img) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, targetWidth, imgHeight);
        ctx.drawImage(img, 0, 0, targetWidth, imgHeight);
      }

      const startY = imgHeight;
      ctx.fillStyle = '#0b132b';
      ctx.fillRect(0, startY, targetWidth, stampHeight);

      ctx.fillStyle = '#10b981';
      ctx.fillRect(0, startY, targetWidth, 10);

      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.strokeRect(24, startY + 24, targetWidth - 48, stampHeight - 44);

      const padX = 48;
      let curY = startY + 68;

      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText(
        isRo
          ? `APOSTILĂ DIGITALĂ NOTARHASH · ID: ${certId}`
          : `NOTARHASH DIGITAL APOSTILLE · ID: ${certId}`,
        padX,
        curY
      );

      curY += 38;
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(
        isRo
          ? `Dată și Oră: ${roTimeText} (RO) · ${formatUtc(origResult.timestampUtc, lang)}`
          : `Date & Time: ${formatUtc(origResult.timestampUtc, lang)}`,
        padX,
        curY
      );

      curY += 35;
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 19px sans-serif';
      ctx.fillText(
        isRo ? `Locație GPS: ${gpsText}` : `GPS Location: ${gpsText}`,
        padX,
        curY
      );

      curY += 34;
      ctx.fillStyle = '#94a3b8';
      ctx.font = '17px monospace';
      ctx.fillText(
        `${origResult.fileName} (${formatFileSize(origResult.fileSize, lang)})`,
        padX,
        curY
      );

      curY += 34;
      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 16px monospace';
      ctx.fillText(`SHA-256: ${origResult.hash}`, padX, curY);
// === SFARSIT HERO 2A ===

     // === START HERO 2B ===
      if (!img) {
        curY += 54;
        ctx.fillStyle = '#e2e8f0';
        ctx.font = '18px sans-serif';
        const infoLines = [
          isRo
            ? 'Dovadă de integritate și dată certă conform Regulamentului UE 910/2014 (eIDAS)'
            : 'Proof of integrity and timestamp under EU Regulation 910/2014 (eIDAS)',
          isRo
            ? 'și Art. 282-284 Cod Procedură Civilă.'
            : 'and Art. 282-284 Civil Procedure Code.',
          '',
          isRo
            ? 'Verificare publică gratuită pe https://notarhash.com'
            : 'Free public verification at https://notarhash.com',
        ];
        infoLines.forEach((line) => {
          ctx.fillText(line, padX, curY);
          curY += 32;
        });
      }

      ctx.fillStyle = '#94a3b8';
      ctx.font = '15px sans-serif';
      ctx.fillText(
        isRo
          ? 'Verificabil 24/7 pe notarhash.com · Semnătură electronică simplă (eIDAS)'
          : 'Verifiable 24/7 at notarhash.com · Simple electronic signature (eIDAS)',
        padX,
        startY + stampHeight - 30
      );

      canvas.toBlob(
        (blob) => {
          const dataUrl = canvas.toDataURL('image/png', 0.95);
          resolve({ dataUrl, blob: blob! });
        },
        'image/png',
        0.95
      );
    });
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    setCertData(null);

    try {
      const [origResult, gpsText] = await Promise.all([
        computeSha256(file),
        getQuickGps(),
      ]);

      const certId = generateCertificateId();
      const isImage = file.type.startsWith('image/');
      const roTimeText = formatRomaniaTime(origResult.timestampUtc);

      let loadedImg: HTMLImageElement | null = null;
      if (isImage) {
        loadedImg = await new Promise((resolve) => {
          const img = new Image();
          const objectUrl = URL.createObjectURL(file);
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

      const { dataUrl, blob } = await generateStampedCanvas(
        loadedImg,
        certId,
        origResult,
        gpsText,
        roTimeText
      );
      const finalStampedHash = await computeBlobSha256(blob);

      addCertificate({
        id: certId,
        fileName: origResult.fileName,
        fileSize: origResult.fileSize,
        fileHash: origResult.hash,
        stampedHash: finalStampedHash,
        timestampUtc: origResult.timestampUtc,
        gps: gpsText,
      });

      setCertData({
        certId,
        originalResult: origResult,
        stampedImageUrl: dataUrl,
        finalStampedHash,
        gpsText,
        roTimeText,
        isImage,
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const copyHash = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
// === SFARSIT HERO 2B ===

  // === START HERO 3A ===
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 py-14 text-white sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {!isSignLink && (
          <div className="mb-10 text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold text-emerald-300">
              <ShieldCheck className="h-4 w-4" />
              {isRo
                ? 'Conform eIDAS · Legea 214/2024 · Art. 282-284 CPC'
                : 'eIDAS Compliant · Law 214/2024 · Art. 282-284 CPC'}
            </span>
            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              {isRo
                ? 'Dovadă digitală instantă și semnătură comercială'
                : 'Instant digital proof and commercial signature'}
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base text-slate-300 sm:text-lg">
              {isRo
                ? 'Alege ce dorești să faci astăzi. Totul funcționează simplu, rapid și securizat.'
                : 'Choose what you want to do today. Everything works simply, fast, and securely.'}
            </p>
          </div>
        )}

        {mode === 'select' && (
          <div className="mx-auto grid max-w-4xl gap-6 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setMode('witness')}
              className="group flex flex-col items-start rounded-2xl border border-slate-800 bg-slate-900/80 p-7 text-left transition hover:border-emerald-500/60 hover:bg-slate-900"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 transition group-hover:scale-105">
                <Camera className="h-6 w-6" />
              </div>
              <h2 className="mt-5 text-xl font-bold text-white">
                {isRo ? 'Certificat Martor Digital' : 'Digital Witness Certificate'}
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                {isRo
                  ? 'Fixează data, ora exactă, coordonatele GPS și amprenta SHA-256 pentru fotografii sau documente.'
                  : 'Stamp exact date, time, GPS coordinates, and SHA-256 fingerprint for photos or documents.'}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setMode('contract')}
              className="group flex flex-col items-start rounded-2xl border border-slate-800 bg-slate-900/80 p-7 text-left transition hover:border-emerald-500/60 hover:bg-slate-900"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400 transition group-hover:scale-105">
                <Mail className="h-6 w-6" />
              </div>
              <h2 className="mt-5 text-xl font-bold text-white">
                {isRo ? 'Semnare Contracte Comerciale pe Email' : 'Commercial Contract Signing by Email'}
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                {isRo
                  ? 'Semnează un document PDF și trimite-l partenerului pentru semnare securizată cu cod OTP.'
                  : 'Sign a PDF document and send it to your partner for secure OTP signature.'}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setMode('contract_lookup')}
              className="group flex flex-col items-start rounded-2xl border border-emerald-500/40 bg-emerald-950/30 p-7 text-left transition hover:border-emerald-400 hover:bg-emerald-950/50 sm:col-span-2"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
                  <FileSignature className="h-5 w-5" />
                </div>
                <h2 className="text-xl font-bold text-emerald-300">
                  {isRo ? 'Am primit un Contract de Semnat (Introdu ID)' : 'Received a Contract to Sign (Enter ID)'}
                </h2>
              </div>
              <p className="mt-2 text-sm text-slate-300">
                {isRo
                  ? 'Ai primit un ID de Contract și un cod OTP pe email sau WhatsApp? Apasă aici pentru a deschide și semna documentul.'
                  : 'Received a Contract ID and OTP code by email or WhatsApp? Click here to open and sign the document.'}
              </p>
            </button>
          </div>
        )}
// === SFARSIT HERO 3A ===

        // === START HERO 3B ===
        {mode === 'witness' && (
          <div className="mx-auto max-w-3xl rounded-2xl border border-slate-800 bg-slate-900/90 p-6 sm:p-8">
            <div className="mb-6 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setMode('select');
                  setCertData(null);
                }}
                className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
                {isRo ? 'Înapoi la alegere' : 'Back to selection'}
              </button>
              <span className="text-xs font-semibold text-emerald-400">
                {isRo ? 'Certificat Martor Digital' : 'Digital Witness Certificate'}
              </span>
            </div>

            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
              <div className="flex items-center gap-2.5 text-sm">
                <MapPin className="h-4 w-4 text-sky-400" />
                <span className="text-slate-300">
                  {cachedGps
                    ? cachedGps
                    : gpsStatus === 'searching'
                    ? isRo
                      ? 'Se detectează locația GPS...'
                      : 'Detecting GPS location...'
                    : isRo
                    ? 'Locație GPS pregătită la încărcare'
                    : 'GPS location ready on upload'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => requestGpsNow()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {isRo ? 'Actualizează GPS' : 'Refresh GPS'}
              </button>
            </div>

            <div
              onClick={() => fileInputRef.current?.click()}
              className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-700 bg-slate-950/50 p-10 text-center transition hover:border-emerald-500/60 hover:bg-slate-950"
            >
              <Camera className="h-10 w-10 text-emerald-400" />
              <p className="mt-3 text-base font-bold text-white">
                {isProcessing
                  ? isRo
                    ? 'Se generează apostila digitală...'
                    : 'Generating digital apostille...'
                  : isRo
                  ? 'Selectează o fotografie sau un document'
                  : 'Select a photo or document'}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {isRo
                  ? 'Procesare 100% locală în browser · Dată, oră, GPS și SHA-256'
                  : '100% local browser processing · Date, time, GPS, and SHA-256'}
              </p>
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileSelected}
                className="hidden"
              />
            </div>

            {certData && (
              <div className="mt-8 space-y-5 rounded-2xl border border-emerald-500/30 bg-slate-950/80 p-5">
                <div className="flex items-center gap-2 text-emerald-400">
                  <CheckCircle2 className="h-5 w-5" />
                  <span className="font-bold">
                    {isRo
                      ? `Certificat generat · ID: ${certData.certId}`
                      : `Certificate generated · ID: ${certData.certId}`}
                  </span>
                </div>

                <div className="grid gap-2 text-xs text-slate-300 sm:grid-cols-2">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-emerald-400" />
                    <span>{certData.roTimeText} (RO)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-sky-400" />
                    <span>{certData.gpsText}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900 p-3 font-mono text-xs text-emerald-300">
                  <span className="truncate">SHA-256: {certData.originalResult.hash}</span>
                  <button
                    type="button"
                    onClick={() => copyHash(certData.originalResult.hash)}
                    className="shrink-0 rounded bg-slate-800 p-1.5 text-slate-200 hover:bg-slate-700"
                  >
                    {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                  </button>
                </div>

                <a
                  href={certData.stampedImageUrl}
                  download={`NotarHash-${certData.certId}.png`}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-emerald-700"
                >
                  <Download className="h-4 w-4" />
                  {isRo ? 'Descarcă Apostila Digitală (PNG)' : 'Download Digital Apostille (PNG)'}
                </a>
              </div>
            )}
          </div>
        )}

        {(mode === 'contract' || mode === 'contract_lookup') && (
          <div className="mx-auto max-w-4xl">
            {!isSignLink && (
              <div className="mb-6 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setMode('select')}
                  className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-white"
                >
                  <ArrowLeft className="h-4 w-4" />
                  {isRo ? 'Înapoi la alegere' : 'Back to selection'}
                </button>
                <span className="text-sm font-semibold text-emerald-400">
                  {mode === 'contract_lookup'
                    ? isRo
                      ? 'Semnare Contract Primit'
                      : 'Sign Received Contract'
                    : isRo
                    ? 'Semnare Contracte Comerciale pe Email'
                    : 'Commercial Contract Signing by Email'}
                </span>
              </div>
            )}

            <ContractSigner initialMode={mode === 'contract_lookup' ? 'lookup' : 'create'} />
          </div>
        )}
      </div>
    </section>
  );
}
// === SFARSIT HERO 3B ===
