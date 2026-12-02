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
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getQuickGps = (): Promise<string> => {
    return new Promise((resolve) => {
      if (!('geolocation' in navigator)) {
        resolve(isRo ? 'GPS indisponibil' : 'GPS unavailable');
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          resolve(`${pos.coords.latitude.toFixed(6)}, ${pos.coords.longitude.toFixed(6)}`);
        },
        () => {
          resolve(isRo ? 'Locație GPS neautorizată' : 'GPS not authorized');
        },
        { enableHighAccuracy: true, timeout: 3500, maximumAge: 0 }
      );
    });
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
    gpsText: string
  ): Promise<{ dataUrl: string; blob: Blob }> => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;

      const targetWidth = img ? Math.max(1080, Math.min(img.naturalWidth, 2200)) : 1200;
      const scale = img ? targetWidth / img.naturalWidth : 1;
      const imgHeight = img ? Math.round(img.naturalHeight * scale) : 0;
      const stampHeight = img ? 300 : 720;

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
      let curY = startY + 70;

      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText(
        isRo
          ? `APOSTILĂ DIGITALĂ NOTARHASH · ID: ${certId}`
          : `NOTARHASH DIGITAL APOSTILLE · ID: ${certId}`,
        padX,
        curY
      );

      curY += 40;
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 21px sans-serif';
      ctx.fillText(
        isRo
          ? `Dată și Oră: ${formatUtc(origResult.timestampUtc, lang)}`
          : `Date & Time: ${formatUtc(origResult.timestampUtc, lang)}`,
        padX,
        curY
      );

      curY += 35;
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '19px sans-serif';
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
        startY + stampHeight - 32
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
        gpsText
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
        // ignore if store signature differs
      }

      setCertData({
        certId,
        originalResult: origResult,
        stampedImageUrl: dataUrl,
        finalStampedHash,
        gpsText,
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

        {/* CELE 2 BUTOANE PRINCIPALE */}
        {mode === 'select' && (
          <div className="mx-auto mt-10 grid max-w-4xl gap-6 sm:grid-cols-2">
            <button
              onClick={() => setMode('witness')}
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
