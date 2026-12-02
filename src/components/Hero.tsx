import React, { useState, useRef } from 'react';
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
  const fileInputRef = useRef<HTMLInputElement>(null);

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
        loadedImg = await new Promise<HTMLImageElement>((resolve, reject) => {
          const url = URL.createObjectURL(file);
          const image = new Image();
          image.onload = () => {
            URL.revokeObjectURL(url);
            resolve(image);
          };
          image.onerror = reject;
          image.src = url;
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

      try {
        addCertificate?.({
          id: certId,
          fileName: origResult.fileName,
          fileSize: origResult.fileSize,
          hash: origResult.hash,
          timestampUtc: origResult.timestampUtc,
        } as any);
      } catch {
        // ignore
      }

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

  const handleDownloadStamped = () => {
    if (!certData) return;
    const link = document.createElement('a');
    link.href = certData.stampedImageUrl;
    const cleanName = certData.originalResult.fileName.replace(/\.[^/.]+$/, '');
    link.download = `${cleanName}_CERTIFICAT_${certData.certId}.png`;
    link.click();
  };

  const copyHash = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="relative overflow-hidden bg-slate-900 py-14 text-white sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold text-emerald-400">
            <ShieldCheck className="h-4 w-4" />
            {isRo ? 'Conform eIDAS · Legea 214/2024 · Art. 282-284 CPC' : 'eIDAS Compliant · Art. 282-284 CPC'}
          </span>

          <h1 className="mt-5 font-serif text-3xl font-bold tracking-tight text-white sm:text-5xl">
            {isRo
              ? 'Dovadă digitală instantă și semnătură comercială'
              : 'Instant Digital Proof & Commercial Signatures'}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-300 sm:text-lg">
            {isRo
              ? 'Alege ce dorești să faci astăzi. Totul funcționează simplu, rapid și securizat.'
              : 'Choose what you need to do today. Simple, fast, and secure.'}
          </p>
        </div>

        {mode === 'select' && (
          <div className="mx-auto mt-10 grid max-w-4xl gap-6 sm:grid-cols-2">
            <button
              onClick={() => {
                requestGpsNow();
                setMode('witness');
              }}
              className="group flex flex-col items-start rounded-2xl border-2 border-emerald-500 bg-slate-800/90 p-7 text-left shadow-xl transition hover:bg-slate-800"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-emerald-500 text-slate-950">
                <Camera className="h-7 w-7" />
              </div>
              <h2 className="mt-5 text-xl font-bold text-white">
                {isRo ? '1. Certifică o Poză sau un Document' : '1. Certify a Photo or Document'}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {isRo
                  ? 'Pentru accidente în trafic, dovezi medicale, acte sau creații. Încarci poza (JPG/PNG) sau PDF-ul și îl descarci imediat cu ștampila digitală, data, ora și GPS-ul aplicate pe el.'
                  : 'For traffic accidents, medical proof, deeds, or creative works. Upload a photo (JPG/PNG) or PDF and download it immediately with the digital stamp, date, time, and GPS applied.'}
              </p>
              <span className="mt-5 inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-bold text-slate-950 group-hover:bg-emerald-400">
                {isRo ? 'Începe Certificarea →' : 'Start Certification →'}
              </span>
            </button>

            <button
              onClick={() => setMode('contract')}
              className="group flex flex-col items-start rounded-2xl border border-slate-700 bg-slate-800/60 p-7 text-left shadow-xl transition hover:border-amber-500/70 hover:bg-slate-800"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400">
                <FileSignature className="h-7 w-7" />
              </div>
              <h2 className="mt-5 text-xl font-bold text-white">
                {isRo ? '2. Semnează un Contract pe Email' : '2. Sign a Contract via Email'}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {isRo
                  ? 'Trimite un contract comercial, NDA sau proces-verbal către un partener. Partenerul primește link pe email, confirmă codul și semnează la distanță.'
                  : 'Send a commercial contract, NDA, or handover report to a partner. They receive an email link, verify the code, and sign remotely.'}
              </p>
              <span className="mt-5 inline-flex items-center gap-2 rounded-lg border border-amber-500/50 bg-amber-500/10 px-4 py-2 text-sm font-bold text-amber-400 group-hover:bg-amber-500/20">
                {isRo ? 'Deschide Modulul Contracte →' : 'Open Contracts Module →'}
              </span>
            </button>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,.pdf"
          onChange={handleFileSelected}
          className="hidden"
        />

        {mode === 'witness' && (
          <div className="mx-auto mt-10 max-w-3xl rounded-2xl border border-slate-700 bg-slate-800/90 p-6 sm:p-8">
            <button
              onClick={() => {
                setMode('select');
                setCertData(null);
              }}
              className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              {isRo ? 'Înapoi la alegere' : 'Back to options'}
            </button>

            <h2 className="mt-4 text-2xl font-bold text-white">
              {isRo ? 'Certificare Instantă cu Ștampilă Digitală' : 'Instant Certification with Digital Stamp'}
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              {isRo
                ? 'Suportă fotografii (JPG, PNG) și documente (PDF). Fișierul rămâne pe dispozitivul tău.'
                : 'Supports photos (JPG, PNG) and documents (PDF). Your file never leaves your device.'}
            </p>

            {/* Stare GPS Live */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-700 bg-slate-900/90 px-4 py-3 text-xs">
              <div className="flex items-center gap-2">
                <MapPin
                  className={`h-4 w-4 ${
                    gpsStatus === 'ok'
                      ? 'text-emerald-400'
                      : gpsStatus === 'searching'
                      ? 'text-amber-400'
                      : 'text-rose-400'
                  }`}
                />
                <span className="text-slate-200">
                  {gpsStatus === 'ok' && cachedGps
                    ? `${isRo ? 'GPS Activ:' : 'GPS Active:'} ${cachedGps}`
                    : gpsStatus === 'searching'
                    ? isRo
                      ? 'Se așteaptă permisiunea GPS pe ecran...'
                      : 'Waiting for GPS permission on screen...'
                    : isRo
                    ? 'GPS neautorizat (permite Locația din browser)'
                    : 'GPS unauthorized (allow Location in browser)'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => requestGpsNow()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 font-semibold text-emerald-400 hover:bg-slate-700"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {isRo ? 'Actualizează GPS' : 'Refresh GPS'}
              </button>
            </div>

            {!certData && (
              <div className="mt-6">
                {gpsStatus === 'searching' ? (
                  <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-amber-500/60 bg-amber-500/10 px-6 py-10 text-center">
                    <MapPin className="h-10 w-10 animate-bounce text-amber-400" />
                    <p className="mt-3 text-base font-bold text-white">
                      {isRo
                        ? 'Pasul 1: Confirmă Locația GPS pe ecran'
                        : 'Step 1: Confirm GPS Location on screen'}
                    </p>
                    <p className="mt-1 text-xs text-slate-300">
                      {isRo
                        ? 'Apasă „Permite” în fereastra apărută sus, apoi se va deschide butonul pentru poză.'
 
                        : 'Step 1: Confirm GPS Location on screen'}
                    </p>
                    <p className="mt-1 text-xs text-slate-300">
                      {isRo
                        ? 'Apasă „Permite” în fereastra apărută sus, apoi se va deschide butonul pentru poză.'
                        : 'Tap "Allow" in the popup above, then the camera button will unlock.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => setGpsStatus('denied')}
                      className="mt-4 text-xs text-slate-400 underline hover:text-white"
                    >
                      {isRo ? 'Continuă fără coordonate GPS' : 'Continue without GPS coordinates'}
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isProcessing}
                    className="flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-500 bg-emerald-500/10 px-6 py-12 text-center transition hover:bg-emerald-500/20"
                  >
                    <Camera className="h-12 w-12 text-emerald-400" />
                    <span className="mt-4 text-lg font-bold text-white">
                      {isProcessing
                        ? isRo
                          ? 'Se aplică ștampila digitală și GPS-ul...'
                          : 'Applying digital stamp and GPS...'
                        : isRo
                        ? 'Pasul 2: Apasă aici pentru a face o poză sau a alege fișierul'
                        : 'Step 2: Tap here to take a photo or choose a file'}
                    </span>
                    <span className="mt-1 text-xs text-slate-300">
                      {isRo ? 'Fotografii JPG, PNG sau Documente PDF' : 'JPG, PNG Photos or PDF Documents'}
                    </span>
                  </button>
                )}
              </div>
            )}

            {certData && (
              <div className="mt-6 space-y-6">
                <div className="flex items-center gap-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-emerald-300">
                  <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-400" />
                  <div className="text-sm">
                    <strong>{isRo ? 'Document certificat cu succes!' : 'Successfully certified!'}</strong>{' '}
                    {isRo
                      ? 'Mai jos vezi dovada cu ștampila NotarHash aplicată.'
                      : 'Below is your proof with the NotarHash stamp applied.'}
                  </div>
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-600 bg-slate-950">
                  <img
                    src={certData.stampedImageUrl}
                    alt="Certificat NotarHash"
                    className="mx-auto max-h-[520px] w-auto object-contain"
                  />
                </div>

                <div className="grid gap-3 rounded-xl bg-slate-900/90 p-4 text-xs text-slate-300 sm:grid-cols-2">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-emerald-400" />
                    <span>
                      {certData.roTimeText} (RO) · {formatUtc(certData.originalResult.timestampUtc, lang)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-emerald-400" />
                    <span>{certData.gpsText}</span>
                  </div>
                </div>

                <button
                  onClick={handleDownloadStamped}
                  className="flex w-full items-center justify-center gap-3 rounded-xl bg-emerald-500 px-6 py-4 text-lg font-bold text-slate-950 shadow-lg transition hover:bg-emerald-400"
                >
                  <Download className="h-6 w-6" />
                  {isRo ? 'DESCARCĂ DOVADA CERTIFICATĂ' : 'DOWNLOAD CERTIFIED PROOF'}
                </button>

                <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-4 text-xs text-slate-400">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-200">
                      {isRo ? 'Cod unic verificare (SHA-256 fișier descărcat):' : 'Verification SHA-256 (downloaded file):'}
                    </span>
                    <button
                      onClick={() => copyHash(certData.finalStampedHash)}
                      className="inline-flex items-center gap-1 text-emerald-400 hover:underline"
                    >
                      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      {copied ? (isRo ? 'Copiat' : 'Copied') : isRo ? 'Copiază' : 'Copy'}
                    </button>
                  </div>
                  <p className="mt-1 break-all font-mono text-[11px] text-emerald-400">
                    {certData.finalStampedHash}
                  </p>
                </div>

                <button
                  onClick={() => {
                    setCertData(null);
                    fileInputRef.current?.click();
                  }}
                  className="w-full rounded-xl border border-slate-600 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-700"
                >
                  {isRo ? 'Certifică altă poză sau alt document' : 'Certify another photo or document'}
                </button>
              </div>
            )}
          </div>
        )}

        {mode === 'contract' && (
          <div className="mx-auto mt-10 max-w-3xl rounded-2xl border border-amber-500/40 bg-slate-800/90 p-6 sm:p-8">
            <button
              onClick={() => setMode('select')}
              className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              {isRo ? 'Înapoi la alegere' : 'Back to options'}
            </button>

            <div className="mt-4 flex items-center gap-3">
              <Mail className="h-7 w-7 text-amber-400" />
              <h2 className="text-2xl font-bold text-white">
                {isRo ? 'Semnare Contracte Comerciale pe Email' : 'Commercial Contract Signing via Email'}
              </h2>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {isRo
                ? 'Acest modul îți permite să încarci un contract PDF, să plasezi câmpul de semnătură și să îl trimiți pe email partenerului tău. Partenerul primește un cod unic de securitate (OTP), semnează direct de pe telefon sau calculator, iar ambii primiți contractul cu Certificatul de Audit atașat.'
                : 'Upload a PDF contract, place the signature field, and email it to your partner. They verify via OTP code, sign from any device, and both receive the signed contract with an attached Audit Certificate.'}
            </p>

            <div className="mt-6 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
              {isRo
                ? 'Modulul de semnare între părți este în curs de activare pe infrastructura Cloudflare. Folosește butonul 1 pentru certificare instantă cu apostilă.'
                : 'Multi-party contract signing is currently being connected to Cloudflare infrastructure. Use Option 1 for instant apostille certification.'}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
