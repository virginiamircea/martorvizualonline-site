import React, { useState, useRef, useEffect } from 'react';
import {
  Camera,
  ShieldCheck,
  Download,
  MapPin,
  Clock,
  CheckCircle2,
  RefreshCw,
  Loader2,
  Scale,
  AlertTriangle,
  Car,
  HardHat,
  Home,
  FileCheck2,
  CreditCard,
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { useCertificates } from '@/lib/db';
import {
  computeSha256,
  formatFileSize,
  formatUtc,
  generateCertificateId,
  type HashResult,
} from '@/lib/hash';

interface CertData {
  certId: string;
  originalResult: HashResult;
  stampedPreviewUrl: string;
  finalStampedHash: string;
  gpsText: string;
  roTimeText: string;
}

export default function Hero() {
  const { lang } = useLanguage();
  const isRo = lang === 'ro';
  const { addCertificate } = useCertificates();

  const [hasPaidCredit, setHasPaidCredit] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('nh_paid_credit') === '1';
    } catch {
      return false;
    }
  });
  const [isVerifyingPayment, setIsVerifyingPayment] = useState(false);
  const [isRedirectingPayment, setIsRedirectingPayment] = useState(false);
  const [paymentMessage, setPaymentMessage] = useState('');

  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [certData, setCertData] = useState<CertData | null>(null);
  const [cachedGps, setCachedGps] = useState<string | null>(null);
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'searching' | 'ok' | 'denied'>('idle');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get('stripe_session_id');
    const canceled = params.get('payment_canceled');

    if (canceled) {
      setPaymentMessage(
        isRo
          ? 'Plata a fost anulată. Poți relua oricând dorești.'
          : 'Payment was canceled. You can retry whenever you want.'
      );
      window.history.replaceState({}, '', window.location.pathname);
      return;
    }

    if (sessionId) {
      setIsVerifyingPayment(true);
      fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'verify_session', sessionId }),
      })
        .then((r) => r.json())
        .then((data) => {
          if (data.ok && data.paid) {
            setHasPaidCredit(true);
            try {
              sessionStorage.setItem('nh_paid_credit', '1');
            } catch {
              // Ignoră
            }
            setPaymentMessage('');
          } else {
            setPaymentMessage(
              isRo
                ? 'Plata nu a putut fi confirmată încă. Dacă ai plătit, reîncarcă pagina.'
                : 'Payment could not be confirmed yet. If you paid, please refresh.'
            );
          }
        })
        .catch(() => {
          setPaymentMessage(
            isRo ? 'Eroare la verificarea plății Stripe.' : 'Error verifying Stripe payment.'
          );
        })
        .finally(() => {
          setIsVerifyingPayment(false);
          window.history.replaceState({}, '', window.location.pathname);
        });
    }
  }, [isRo]);

  const handleStartStripePayment = async () => {
    setIsRedirectingPayment(true);
    setPaymentMessage('');
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create_session',
          origin: window.location.origin,
        }),
      });
      const data = await res.json();
      if (data.ok && data.url) {
        window.location.href = data.url;
        return;
      }
      setPaymentMessage(
        data.error || (isRo ? 'Nu s-a putut iniția plata Stripe.' : 'Could not start Stripe payment.')
      );
    } catch {
      setPaymentMessage(
        isRo ? 'Eroare de conexiune cu serverul de plată.' : 'Connection error with payment server.'
      );
    } finally {
      setIsRedirectingPayment(false);
    }
  };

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
      setStatusMessage(isRo ? 'Se procesează fotografia HEIC/HEIF...' : 'Processing HEIC/HEIF photo...');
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
        // Fallback la decodare nativă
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
          ? `MARTOR VIZUAL NOTARHASH · ID: ${certId}`
          : `NOTARHASH VISUAL WITNESS · ID: ${certId}`,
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
          ? 'Probă digitală recunoscută în instanță · Reg. UE 910/2014 (eIDAS) Art. 46 & Art. 282-284 CPC · notarhash.com'
          : 'Recognized digital evidence in court · EU Reg. 910/2014 (eIDAS) Art. 46 · notarhash.com',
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

    if (!hasPaidCredit) {
      e.target.value = '';
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert(
        isRo
          ? 'Fotografia sau imaginea depășește limita maximă de 10 MB.'
          : 'The photo or image exceeds the 10 MB maximum limit.'
      );
      e.target.value = '';
      return;
    }

    setIsProcessing(true);
    if (certData?.stampedPreviewUrl) {
      URL.revokeObjectURL(certData.stampedPreviewUrl);
    }
    setCertData(null);
    setStatusMessage(
      isRo
        ? 'Se calculează amprenta SHA-256, locația GPS și se aplică apostila vizuală...'
        : 'Computing SHA-256 fingerprint, GPS location, and applying visual apostille...'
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
        // Ignoră eroarea dacă stocarea locală este plină
      }

      setHasPaidCredit(false);
      try {
        sessionStorage.removeItem('nh_paid_credit');
      } catch {
        // Ignoră
      }

      const previewUrl = URL.createObjectURL(blob);
      setCertData({
        certId,
        originalResult: origResult,
        stampedPreviewUrl: previewUrl,
        finalStampedHash,
        gpsText,
        roTimeText,
      });
    } finally {
      setIsProcessing(false);
      setStatusMessage('');
    }
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 py-14 text-white sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold text-emerald-300 sm:text-sm">
            <ShieldCheck className="h-4 w-4" />
            {isRo
              ? 'Acceptată și recunoscută în instanță · Exclusiv Android & iPhone'
              : 'Accepted & recognized in court · Exclusively Android & iPhone'}
          </span>
          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            {isRo ? 'Martor Vizual Instant Online' : 'Instant Online Visual Witness'}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-300 sm:text-lg">
            {isRo
              ? 'Conceput exclusiv pentru telefonul mobil (Android și iPhone). Transformă orice fotografie într-o probă digitală cu dată certă, oră exactă, GPS și amprentă SHA-256 — 10 LEI.'
              : 'Built exclusively for mobile phones (Android and iPhone). Turn any photo into digital evidence with certified date, exact time, GPS, and SHA-256 hash — 10 LEI.'}
          </p>
        </div>

        <div className="mx-auto max-w-3xl rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-2xl sm:p-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2 text-sm font-bold text-emerald-400">
              <Camera className="h-5 w-5" />
              <span>{isRo ? 'Fotografiază sau încarcă imaginea · 10 LEI' : 'Capture or upload image · 10 LEI'}</span>
            </div>
            <button
              type="button"
              onClick={requestGpsNow}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-emerald-500/50"
            >
              <MapPin className="h-3.5 w-3.5 text-sky-400" />
              {gpsStatus === 'ok'
                ? cachedGps
                : gpsStatus === 'searching'
                ? isRo
                  ? 'Se caută GPS...'
                  : 'Locating GPS...'
                : isRo
                ? 'Activează locația GPS'
                : 'Enable GPS location'}
            </button>
          </div>

          {paymentMessage && (
            <div className="mb-4 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-center text-sm text-amber-200">
              {paymentMessage}
            </div>
          )}

          {isVerifyingPayment ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-emerald-500/30 bg-slate-950/70 p-8 text-center">
              <Loader2 className="h-10 w-10 animate-spin text-emerald-400" />
              <p className="mt-3 text-base font-bold text-white">
                {isRo ? 'Se confirmă plata de 10 LEI cu Stripe...' : 'Confirming 10 LEI Stripe payment...'}
              </p>
            </div>
          ) : !hasPaidCredit && !certData ? (
            <div className="flex flex-col items-center justify-center rounded-xl border-2 border-emerald-500/40 bg-slate-950/80 p-7 text-center sm:p-9">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
                <CreditCard className="h-7 w-7" />
              </div>
              <h2 className="mt-4 text-xl font-extrabold text-white sm:text-2xl">
                {isRo
                  ? 'Pasul 1: Achită taxa unică de 10 LEI'
                  : 'Step 1: Pay the single fee of 10 LEI'}
              </h2>
              <p className="mt-2 max-w-lg text-sm text-slate-300">
                {isRo
                  ? 'Plată securizată cu cardul, Apple Pay sau Google Pay. Imediat după confirmare se deblochează camera / încărcarea fotografiei.'
                  : 'Secure payment by card, Apple Pay, or Google Pay. Right after confirmation, photo capture/upload unlocks immediately.'}
              </p>
              <p className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-sky-500/30 bg-sky-500/10 px-3.5 py-2 text-xs font-semibold text-sky-300 sm:text-sm">
                <MapPin className="h-4 w-4 shrink-0 text-sky-400" />
                {isRo
                  ? 'Important: Trebuie să ai Locația (GPS) activată pe telefon înainte de fotografiere.'
                  : 'Important: Location (GPS) must be enabled on your phone before taking the photo.'}
              </p>
              <button
                type="button"
                disabled={isRedirectingPayment}
                onClick={handleStartStripePayment}
                className="mt-6 flex w-full max-w-md items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-4 text-base font-extrabold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-700 disabled:opacity-60"
              >
                {isRedirectingPayment ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <CreditCard className="h-5 w-5" />
                )}
                {isRo ? 'Plătește 10 LEI și Fotografiază Acum' : 'Pay 10 LEI & Capture Photo Now'}
              </button>
            </div>
          ) : (
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-emerald-500/50 bg-slate-950/70 p-8 text-center transition hover:border-emerald-400 hover:bg-slate-950">
              {isProcessing ? (
                <>
                  <Loader2 className="h-10 w-10 animate-spin text-emerald-400" />
                  <p className="mt-3 text-sm font-semibold text-white">{statusMessage}</p>
                </>
              ) : (
                <>
                  <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {isRo ? 'Plată confirmată · 1 Certificare disponibilă' : 'Payment confirmed · 1 Certification ready'}
                  </span>
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
                    <Camera className="h-7 w-7" />
                  </div>
                  <p className="mt-4 text-base font-bold text-white sm:text-lg">
                    {isRo
                      ? 'Fă o fotografie cu telefonul (Android / iPhone) sau alege imaginea'
                      : 'Take a photo with your phone (Android / iPhone) or select image'}
                  </p>
                  <p className="mt-1 text-xs text-slate-400 sm:text-sm">
                    {isRo
                      ? 'Compatibil exclusiv Android & iPhone (JPG, PNG, HEIC) · max. 10 MB'
                      : 'Exclusively for Android & iPhone (JPG, PNG, HEIC) · max. 10 MB'}
                  </p>
                </>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelected}
                className="hidden"
              />
            </label>
          )}

                    {certData && (
            <div className="mt-6 space-y-4 rounded-xl border border-emerald-500/40 bg-slate-950 p-5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  {isRo ? `Certificat Emis · ID: ${certData.certId}` : `Certificate Issued · ID: ${certData.certId}`}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setCertData(null);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  {isRo ? 'Certificare nouă (10 LEI)' : 'New certification (10 LEI)'}
                </button>
              </div>

              <div className="grid gap-2 text-xs text-slate-300 sm:grid-cols-2">
                <div className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-emerald-400" />
                  <span>{certData.roTimeText} (RO)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-sky-400" />
                  <span>{certData.gpsText}</span>
                </div>
              </div>

              <img
                src={certData.stampedPreviewUrl}
                alt="Certificat Martor Vizual NotarHash"
                className="mx-auto max-h-96 rounded-lg border border-slate-800"
              />

              <a
                href={certData.stampedPreviewUrl}
                download={`Martor-Vizual-${certData.certId}.png`}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700"
              >
                <Download className="h-4 w-4" />
                {isRo ? 'Descarcă Imaginea Certificată (PNG)' : 'Download Certified Image (PNG)'}
              </a>
            </div>
          )}
        </div>

        <div className="mt-14">
          <h2 className="text-center text-xl font-extrabold text-white sm:text-2xl">
            {isRo
              ? 'La ce poți folosi Martorul Vizual Instant Online:'
              : 'What you can use the Instant Online Visual Witness for:'}
          </h2>

          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
              <div className="flex items-center gap-3 text-amber-400">
                <Car className="h-6 w-6 shrink-0" />
                <h3 className="text-base font-bold text-white">
                  {isRo ? 'Contestații amenzi & Trafic auto' : 'Traffic Fines & Car Accidents'}
                </h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-200">
                {isRo
                  ? 'Proba stării drumului, indicatoare lipsă sau acoperite, poziția vehiculelor și avariile imediat după incident pentru Poliție, instanță și RCA/CASCO.'
                  : 'Proof of road conditions, missing/obstructed signs, vehicle positions, and damage right after an incident for Police, court, and insurance.'}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
              <div className="flex items-center gap-3 text-rose-400">
                <AlertTriangle className="h-6 w-6 shrink-0" />
                <h3 className="text-base font-bold text-white">
                  {isRo ? 'Restricție de apropiere & Violență' : 'Restraining Order & Violence'}
                </h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-200">
                {isRo
                  ? 'Dovadă foto datată și geolocalizată (GPS) în caz de încălcare a ordinului de protecție, apropiere nepermisă, urme de agresiune sau distrugere de bunuri.'
                  : 'Dated and geolocated (GPS) photo evidence for restraining order violations, physical assault marks, or property damage.'}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
              <div className="flex items-center gap-3 text-sky-400">
                <HardHat className="h-6 w-6 shrink-0" />
                <h3 className="text-base font-bold text-white">
                  {isRo ? 'Inspectoratul în Construcții (ISC)' : 'Construction Inspectorate & Sites'}
                </h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-200">
                {isRo
                  ? 'Consemnarea lucrărilor ascunse înainte de acoperire, vicii de execuție, neconformități pe șantier și recepția etapelor de construcție.'
                  : 'Documenting concealed works before covering, execution defects, site non-conformities, and construction milestones.'}
              </p>
            </div>

                        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
              <div className="flex items-center gap-3 text-emerald-400">
                <Home className="h-6 w-6 shrink-0" />
                <h3 className="text-base font-bold text-white">
                  {isRo ? 'Predare-primire imobile & flote' : 'Property & Fleet Handovers'}
                </h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-200">
                {isRo
                  ? 'Starea locuinței sau a spațiului comercial la închiriere, indexul contoarelor și starea autovehiculelor la preluare sau predare.'
                  : 'Condition of apartments or commercial spaces at lease start/end, utility meter readings, and vehicle condition at handover.'}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
              <div className="flex items-center gap-3 text-purple-400">
                <FileCheck2 className="h-6 w-6 shrink-0" />
                <h3 className="text-base font-bold text-white">
                  {isRo ? 'Asigurări, daune & drepturi de autor' : 'Insurance Claims & Copyright'}
                </h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-200">
                {isRo
                  ? 'Pagube produse de intemperii, colete deteriorate la livrare sau dovada datei certe și anteriorității pentru schițe, design și creații originale.'
                  : 'Weather damage, damaged courier parcels, or proof of certified date and priority for sketches, designs, and original works.'}
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-500/40 bg-emerald-950/40 p-6">
              <div className="flex items-center gap-3 text-emerald-400">
                <Scale className="h-6 w-6 shrink-0" />
                <h3 className="text-base font-bold text-white">
                  {isRo ? 'Acceptată și recunoscută în instanță' : 'Accepted & Recognized in Court'}
                </h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-100">
                {isRo
                  ? 'Admisibilă ca mijloc material de probă și înscris pe suport informatic; instanța nu îi poate refuza admisibilitatea doar pentru că este în format electronic.'
                  : 'Admissible as material evidence and electronic record; courts cannot deny admissibility solely because it is in electronic form.'}
              </p>
            </div>
          </div>

          <div className="mt-7 rounded-2xl border border-emerald-500/40 bg-slate-900/95 p-6 sm:p-7">
            <div className="flex items-center gap-3 text-emerald-400">
              <Scale className="h-6 w-6 shrink-0" />
              <h3 className="text-base font-extrabold uppercase tracking-wider text-white sm:text-lg">
                {isRo
                  ? 'Temeiul legal — Acceptată și recunoscută ca probă în instanță:'
                  : 'Legal Basis — Accepted and Recognized as Evidence in Court:'}
              </h3>
            </div>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-200 sm:text-base">
              <li>
                <strong className="text-emerald-300">
                  {isRo ? 'Regulamentul (UE) nr. 910/2014 (eIDAS) – Art. 46:' : 'EU Regulation No. 910/2014 (eIDAS) – Art. 46:'}
                </strong>{' '}
                {isRo
                  ? '„Unui document electronic nu i se refuză efectele juridice și admisibilitatea ca probă în procedurile judiciare doar din motivul că este în format electronic.”'
                  : '“An electronic document shall not be denied legal effect and admissibility as evidence in legal proceedings solely on the grounds that it is in electronic form.”'}
              </li>
              <li>
                <strong className="text-emerald-300">
                  {isRo ? 'Legea nr. 214/2024 (România):' : 'Law No. 214/2024 (Romania):'}
                </strong>{' '}
                {isRo
                  ? 'Reglementează utilizarea semnăturii electronice, a mărcii temporale și a serviciilor de încredere, confirmând efectele juridice și utilizarea probelor electronice în fața instanțelor.'
                  : 'Regulates electronic signatures, timestamps, and trust services in Romania, confirming the legal effects and use of electronic evidence in court.'}
              </li>
              <li>
                <strong className="text-emerald-300">
                  {isRo
                    ? 'Codul de Procedură Civilă (Art. 266, Art. 282–284 & Art. 341) și Codul de Procedură Penală (Art. 97 & Art. 198):'
                    : 'Civil Procedure Code (Art. 266, Art. 282–284 & Art. 341) & Criminal Procedure Code (Art. 97 & Art. 198):'}
                </strong>{' '}
                {isRo
                  ? 'Recunosc înscrisurile pe suport informatic și mijloacele materiale de probă (fotografii, date digitale) atunci când prezintă garanții serioase de integritate a conținutului (amprenta SHA-256, data/ora certă și coordonatele GPS), apreciate de instanță în ansamblul probelor.'
                  : 'Recognize electronic records and material evidence (photographs, digital data) when they provide strong guarantees of content integrity (SHA-256 hash, certified date/time, and GPS coordinates), evaluated by the court alongside all evidence.'}
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

