import React, { useState, useRef, useEffect } from 'react';
import {
  Camera,
  FileSignature,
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

type ActiveMode = 'select' | 'witness' | 'contract';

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
    const params = new URLSearchParams(window.location.search);
    if (params.get('sign')) {
      setIsSignLink(true);
      setMode('contract');
    }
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
          </div>
        )}
        {mode === 'witness' && (
          <div className="mx-auto max-w-3xl rounded-2xl border border-slate-800 bg-slate-900/90 p-6 sm:p-8">
            {/* Buton înapoi și titlu certificat martor digital */}
            <button type="button" onClick={() => { setMode('select'); setCertData(null); }}>
              <ArrowLeft /> {isRo ? 'Înapoi la alegere' : 'Back to selection'}
            </button>
            <h2 className="text-2xl font-bold text-white">
              {isRo ? 'Certificat Martor Digital' : 'Digital Witness Certificate'}
            </h2>
            {/* Zonă GPS, input fișiere și afișare certificat generat (SHA-256, previzualizare PNG, descărcare) */}
            {/* ... conținut complet disponibil în codul sursă ... */}
          </div>
        )}

        {mode === 'contract' && (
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
                  {isRo ? 'Semnare Contracte Comerciale pe Email' : 'Commercial Contract Signing by Email'}
                </span>
              </div>
            )}

            <ContractSigner />
          </div>
        )}
      </div>
    </section>
  );
}
