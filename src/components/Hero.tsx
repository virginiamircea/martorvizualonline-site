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
  Loader2,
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
  stampedPreviewUrl: string;
  stampedBlob: Blob;
  finalStampedHash: string;
  gpsText: string;
  roTimeText: string;
}

export default function Hero() {
  const { lang } = useLanguage();
  const isRo = lang === 'ro';
  const { addCertificate } = useCertificates();

  const [mode, setMode] = useState<ActiveMode>('select');
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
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
            const lat = pos.coords.latitude;
            const lng = pos.coords.longitude;
            const acc = Math.round(pos.coords.accuracy);
            const coords = `${lat.toFixed(6)}, ${lng.toFixed(6)} (±${acc}m)`;
            setCachedGps(coords);
            setGpsStatus('ok');
            resolve(coords);
          },
          () => {
            setGpsStatus('denied');
            resolve(isRo ? 'Locație neautorizată în browser' : 'Location not authorized in browser');
          },
          { enableHighAccuracy: false, timeout: 6000, maximumAge: 60000 }
        );
      } catch {
        setGpsStatus('denied');
        resolve(isRo ? 'Locație indisponibilă' : 'Location unavailable');
      }
    });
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

  const decodeAnyPhoto = async (file: File): Promise<ImageBitmap | HTMLImageElement | null> => {
    let workingBlob: Blob = file;
    const lowerName = file.name.toLowerCase();
    const isHeic =
      file.type === 'image/heic' ||
      file.type === 'image/heif' ||
      lowerName.endsWith('.heic') ||
      lowerName.endsWith('.heif');

    if (isHeic) {
      setStatusMessage(
        isRo
          ? 'Se procesează fotografia HEIC/HEIF...'
          : 'Processing HEIC/HEIF photo...'
      );
      try {
        const heicUrl = ['https://esm.sh', 'heic2any@0.0.4'].join('/');
        const mod = await Promise.race([
          import(/* @vite-ignore */ heicUrl),
          new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), 6000)),
        ]);
        const heic2any = mod.default || mod;
        const converted = await heic2any({
          blob: file,
          toType: 'image/jpeg',
          quality: 0.9,
        });
        workingBlob = Array.isArray(converted) ? converted[0] : converted;
      } catch {
        // Continuă către decodare nativă sau certificat vizual
      }
    }

    if (typeof createImageBitmap === 'function') {
      try {
        return await createImageBitmap(workingBlob);
      } catch {
        // Fallback la HTMLImageElement
      }
    }

    return new Promise((resolve) => {
      const img = new Image();
      const objectUrl = URL.createObjectURL(workingBlob);
      const timer = setTimeout(() => {
        URL.revokeObjectURL(objectUrl);
        resolve(null);
      }, 5000);
      img.onload = () => {
        clearTimeout(timer);
        URL.revokeObjectURL(objectUrl);
        resolve(img);
      };
      img.onerror = () => {
        clearTimeout(timer);
        URL.revokeObjectURL(objectUrl);
        resolve(null);
      };
      img.src = objectUrl;
    });
  };

  const generateStampedBlob = (
    source: ImageBitmap | HTMLImageElement | null,
    certId: string,
    origResult: HashResult,
    gpsText: string,
    roTimeText: string
  ): Promise<Blob> => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;

      const srcWidth = source
        ? 'naturalWidth' in source
          ? source.naturalWidth
          : source.width
        : 0;
      const srcHeight = source
        ? 'naturalHeight' in source
          ? source.naturalHeight
          : source.height
        : 0;

      const targetWidth = source && srcWidth > 0 ? Math.max(960, Math.min(srcWidth, 1600)) : 1200;
      const scale = source && srcWidth > 0 ? targetWidth / srcWidth : 1;
      const imgHeight = source && srcHeight > 0 ? Math.round(srcHeight * scale) : 0;
      const stampHeight = source && srcHeight > 0 ? 290 : 560;

      canvas.width = targetWidth;
      canvas.height = imgHeight + stampHeight;

      if (source && imgHeight > 0) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, targetWidth, imgHeight);
        ctx.drawImage(source, 0, 0, targetWidth, imgHeight);
        if ('close' in source && typeof source.close === 'function') {
          source.close();
        }
      }

      const startY = imgHeight;
      ctx.fillStyle = '#0b132b';
      ctx.fillRect(0, startY, targetWidth, stampHeight);

      ctx.fillStyle = '#10b981';
      ctx.fillRect(0, startY, targetWidth, 8);

      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.strokeRect(20, startY + 20, targetWidth - 40, stampHeight - 36);

      const padX = 40;
      let curY = startY + 60;

      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText(
        isRo
          ? `APOSTILĂ DIGITALĂ NOTARHASH · ID: ${certId}`
          : `NOTARHASH DIGITAL APOSTILLE · ID: ${certId}`,
        padX,
        curY
      );

      curY += 36;
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText(
        isRo
          ? `Dată și Oră: ${roTimeText} (RO) · ${formatUtc(origResult.timestampUtc, lang)}`
          : `Date & Time: ${formatUtc(origResult.timestampUtc, lang)}`,
        padX,
        curY
      );

      curY += 33;
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText(isRo ? `Locație GPS: ${gpsText}` : `GPS Location: ${gpsText}`, padX, curY);

      curY += 32;
      ctx.fillStyle = '#94a3b8';
      ctx.font = '16px monospace';
      ctx.fillText(`${origResult.fileName} (${formatFileSize(origResult.fileSize, lang)})`, padX, curY);

      curY += 32;
      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 15px monospace';
      ctx.fillText(`SHA-256: ${origResult.hash}`, padX, curY);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '14px sans-serif';
      ctx.fillText(
        isRo
          ? 'Verificabil 24/7 pe notarhash.com · Semnătură electronică simplă (eIDAS)'
          : 'Verifiable 24/7 at notarhash.com · Simple electronic signature (eIDAS)',
        padX,
        startY + stampHeight - 24
      );

      canvas.toBlob(
        (blob) => {
          resolve(blob || new Blob([], { type: 'image/png' }));
        },
        'image/png',
        0.92
      );
    });
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    if (certData?.stampedPreviewUrl) {
      URL.revokeObjectURL(certData.stampedPreviewUrl);
    }
    setCertData(null);
    setStatusMessage(
      isRo ? 'Se calculează amprenta SHA-256 și se aplică apostila...' : 'Computing SHA-256 and applying apostille...'
    );

    try {
      const [origResult, gpsText, loadedSource] = await Promise.all([
        computeSha256(file),
        cachedGps ? Promise.resolve(cachedGps) : requestGpsNow(),
        decodeAnyPhoto(file),
      ]);

      const certId = generateCertificateId();
      const roTimeText = formatRomaniaTime(origResult.timestampUtc);
      const blob = await generateStampedBlob(loadedSource, certId, origResult, gpsText, roTimeText);

      const buffer = await blob.arrayBuffer();
      const digest = await crypto.subtle.digest('SHA-256', buffer);
      const finalStampedHash = Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');

      try {
        addCertificate({
          id: certId,
          fileName: origResult.fileName,
          fileSize: origResult.fileSize,
          fileHash: origResult.hash,
          stampedHash: finalStampedHash,
          timestampUtc: origResult.timestampUtc,
          gps: gpsText,
        });
      } catch {
        // Nu blocăm fluxul dacă stocarea locală este plină
      }

      const previewUrl = URL.createObjectURL(blob);
      setCertData({
        certId,
        originalResult: origResult,
        stampedPreviewUrl: previewUrl,
        stampedBlob: blob,
        finalStampedHash,
        gpsText,
        roTimeText,
      });
    } finally {
      setIsProcessing(false);
      setStatusMessage('');
    }
  };

  const handleSaveStampedImage = async () => {
    if (!certData) return;
    const fileName = `NotarHash-${certData.certId}.png`;
    const file = new File([certData.stampedBlob], fileName, { type: 'image/png' });

    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [file] })
    ) {
      try {
        await navigator.share({
          files: [file],
          title: fileName,
        });
        return;
      } catch {
        // Continuă cu descărcarea clasică prin Blob URL
      }
    }

    const a = document.createElement('a');
    a.href = certData.stampedPreviewUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const copyHash = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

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
                  ? 'Fixează data, ora exactă, coordonatele GPS și amprenta SHA-256 pentru fotografii (JPG, PNG, HEIC).'
                  : 'Stamp exact date, time, GPS coordinates, and SHA-256 fingerprint for photos (JPG, PNG, HEIC).'}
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
                {isRo ? 'Semnare Contracte Comerciale' : 'Commercial Contract Signing'}
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                {isRo
                  ? 'Semnează un document PDF (până la 150 pagini) și trimite-l partenerului pentru semnare cu cod OTP.'
                  : 'Sign a PDF document (up to 150 pages) and send it to your partner for OTP signature.'}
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

            {!certData && (
              <div
                onClick={() => !isProcessing && fileInputRef.current?.click()}
                className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-700 bg-slate-950/50 p-10 text-center transition hover:border-emerald-500/60 hover:bg-slate-950"
              >
                {isProcessing ? (
                  <Loader2 className="h-10 w-10 animate-spin text-emerald-400" />
                ) : (
                  <Camera className="h-10 w-10 text-emerald-400" />
                )}
                <p className="mt-3 text-base font-bold text-white">
                  {isProcessing
                    ? statusMessage || (isRo ? 'Se generează apostila digitală...' : 'Generating digital apostille...')
                    : isRo
                    ? 'Încarcă fotografia (JPG, PNG, HEIC)'
                    : 'Upload photo (JPG, PNG, HEIC)'}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {isRo
                    ? 'Suport complet Android & iPhone · Dată, oră, GPS și SHA-256 aplicate instant'
                    : 'Full Android & iPhone support · Date, time, GPS, and SHA-256 stamped instantly'}
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,.heic,.heif,.jpg,.jpeg,.png,.webp"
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
                      {isRo ? 'Fotografie Certificată cu Succes!' : 'Photo Certified Successfully!'}
                    </p>
                    <p className="text-xs text-emerald-200">
                      ID: <span className="font-mono font-bold">{certData.certId}</span> ·{' '}
                      <Clock className="inline h-3.5 w-3.5" /> {certData.roTimeText} ·{' '}
                      <MapPin className="inline h-3.5 w-3.5" /> {certData.gpsText}
                    </p>
                  </div>
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-700 bg-slate-950">
                  <img
                    src={certData.stampedPreviewUrl}
                    alt="Apostilă Digitală NotarHash"
                    className="mx-auto max-h-[520px] w-auto object-contain"
                  />
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={handleSaveStampedImage}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-4 text-base font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700"
                  >
                    <Download className="h-5 w-5" />
                    {isRo ? 'Salvează în Fotografii / Descarcă PNG' : 'Save to Photos / Download PNG'}
                  </button>

                  <button
                    type="button"
                    onClick={() => copyHash(certData.originalResult.hash)}
                    className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-5 py-4 text-sm font-bold text-slate-200 transition hover:bg-slate-700"
                  >
                    {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                    {copied
                      ? isRo
                        ? 'Cod SHA-256 Copiat în Clipboard!'
                        : 'SHA-256 Code Copied!'
                      : isRo
                      ? 'Copiază Codul SHA-256'
                      : 'Copy SHA-256 Code'}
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
                  {isRo ? 'Certifică altă fotografie' : 'Certify another photo'}
                </button>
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
                    ? 'Semnare Contracte Comerciale'
                    : 'Commercial Contract Signing'}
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

