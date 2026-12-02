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
  Printer,
  Copy,
  Check,
  Mail,
  Sparkles,
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { useCertificates } from '@/lib/db';
import {
  computeSha256,
  formatFileSize,
  formatUtc,
  generateCertificateId,
  CERTIFICATE_LEGAL_NOTICE_RO,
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
  const [copiedHash, setCopiedHash] = useState<'orig' | 'final' | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getQuickGps = (): Promise<string> => {
    return new Promise((resolve) => {
      if (!('geolocation' in navigator)) {
        resolve(isRo ? 'GPS indisponibil pe dispozitiv' : 'GPS unavailable on device');
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude.toFixed(6);
          const lng = pos.coords.longitude.toFixed(6);
          resolve(`${lat}, ${lng}`);
        },
        () => {
          resolve(isRo ? 'Locație GPS neautorizată / indisponibilă' : 'GPS location not authorized / unavailable');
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

      const targetWidth = img ? Math.max(1080, Math.min(img.naturalWidth, 2400)) : 1200;
      const scale = img ? targetWidth / img.naturalWidth : 1;
      const imgHeight = img ? Math.round(img.naturalHeight * scale) : 0;

      const stampHeight = img ? 310 : 760;
      canvas.width = targetWidth;
      canvas.height = imgHeight + stampHeight;

      // Fundal alb/curat pentru partea de sus (daca e poza)
      if (img) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, targetWidth, imgHeight);
        ctx.drawImage(img, 0, 0, targetWidth, imgHeight);
      }

      const startY = imgHeight;

      // Fundal Apostila Oficiala NotarHash
      ctx.fillStyle = '#0b132b';
      ctx.fillRect(0, startY, targetWidth, stampHeight);

      // Banda verde smarald sus
      ctx.fillStyle = '#10b981';
      ctx.fillRect(0, startY, targetWidth, 10);

      // Chenar interior subtil
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.strokeRect(24, startY + 26, targetWidth - 48, stampHeight - 48);

      const padX = 52;
      let curY = startY + 74;

      // Titlu Apostila
      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText(
        isRo
          ? `✓ APOSTILĂ DIGITALĂ NOTARHASH · ID: ${certId}`
          : `✓ NOTARHASH DIGITAL APOSTILLE · ID: ${certId}`,
        padX,
        curY
      );

      curY += 42;
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 22px sans-serif';
      const formattedDate = formatUtc(origResult.timestampUtc, lang);
      ctx.fillText(
        isRo ? `Dată și Oră Certificată: ${formattedDate}` : `Certified Date & Time: ${formattedDate}`,
        padX,
        curY
      );

      curY += 36;
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '20px sans-serif';
      ctx.fillText(
        isRo ? `Locație GPS: ${gpsText}` : `GPS Location: ${gpsText}`,
        padX,
        curY
      );

      curY += 36;
      ctx.fillStyle = '#94a3b8';
      ctx.font = '18px monospace';
      ctx.fillText(
        isRo
          ? `Fișier original: ${origResult.fileName} (${formatFileSize(origResult.fileSize, lang)})`
          : `Original file: ${origResult.fileName} (${formatFileSize(origResult.fileSize, lang)})`,
        padX,
        curY
      );

      curY += 34;
      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 17px monospace';
      ctx.fillText(`SHA-256 ORIGINAL: ${origResult.hash}`, padX, curY);

      if (!img) {
        curY += 54;
        ctx.fillStyle = '#e2e8f0';
        ctx.font = '18px sans-serif';
        const lines = [
          isRo
            ? 'Acest document atestă existența și integritatea la nivel de bit a fișierului PDF'
            : 'This certificate attests the existence and bit-level integrity of the PDF file',
          isRo
            ? 'conform Regulamentului UE 910/2014 (eIDAS) și Art. 282-284 Cod Procedură Civilă.'
            : 'under EU Regulation 910/2014 (eIDAS) and Art. 282-284 Civil Procedure Code.',
          '',
          isRo
            ? 'CUM SE VERIFICĂ ÎN INSTANȚĂ SAU DE CĂTRE ORICE PARTENER:'
            : 'HOW TO VERIFY IN COURT OR BY ANY THIRD PARTY:',
          isRo
            ? '1. Accesați https://notarhash.com (secțiunea Verificare).'
            : '1. Go to https://notarhash.com (Verification section).',
          isRo
            ? '2. Încărcați fișierul original și comparați amprenta SHA-256 de mai sus.'
            : '2. Upload the original file and match the SHA-256 fingerprint above.',
        ];
        lines.forEach((line) => {
          ctx.fillText(line, padX, curY);
          curY += 32;
        });
      }

      // Subsol
      ctx.fillStyle = '#94a3b8';
      ctx.font = '16px sans-serif';
      ctx.fillText(
        isRo
          ? 'Verificabil gratuit 24/7 pe https://notarhash.com · Semnătură electronică simplă (eIDAS)'
          : 'Verifiable free 24/7 at https://notarhash.com · Simple electronic signature (eIDAS)',
        padX,
        startY + stampHeight - 36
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
        // Ignora daca contextul local nu este initializat
      }

      setCertData({
        certId,
        originalResult: origResult,
        stampedImageUrl: dataUrl,
        finalStampedHash,
        gpsText,
        isImage,
      });
    } catch (err) {
      console.error('Eroare la certificare:', err);
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDownloadStamped = () => {
    if (!certData) return;
    const link = document.createElement('a');
    link.href = certData.stampedImageUrl;
    const baseName = certData.originalResult.fileName.replace(/\.[^/.]+$/, '');
    link.download = `CERTIFICAT-NOTARHASH-${baseName}-${certData.certId}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrintPdf = () => {
    if (!certData) return;
    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(`
      <html>
        <head>
          <title>Certificat NotarHash ${certData.certId}</title>
          <style>
            body { margin: 0; padding: 20px; font-family: sans-serif; text-align: center; background: #fff; }
            img { max-width: 100%; max-height: 82vh; border: 1px solid #cbd5e1; border-radius: 8px; }
            .legal { margin-top: 14px; font-size: 11px; color: #475569; text-align: left; max-width: 800px; margin-left: auto; margin-right: auto; }
          </style>
        </head>
        <body>
          <img src="${certData.stampedImageUrl}" />
          <div class="legal">${CERTIFICATE_LEGAL_NOTICE_RO}</div>
          <script>window.onload = function() { window.print(); }</script>
        </body>
      </html>
    `);
    win.document.close();
  };

  const copyToClipboard = (text: string, type: 'orig' | 'final') => {
    navigator.clipboard.writeText(text);
    setCopiedHash(type);
    setTimeout(() => setCopiedHash(null), 2000);
