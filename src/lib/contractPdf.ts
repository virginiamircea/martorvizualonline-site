import { formatFileSize, formatUtc } from './hash';
import type { Lang } from './i18n';

export interface ContractAuditInput {
  contractId: string;
  title: string;
  fileName: string;
  fileSize: number;
  fileHash: string;
  fileDataUrl?: string;
  senderName: string;
  senderEmail: string;
  senderSignedAt: string;
  senderSignatureDataUrl: string;
  partnerName: string;
  partnerEmail: string;
  otpCode: string;
  partnerSignedAt?: string;
  partnerSignatureDataUrl?: string;
}

export async function generateContractAuditAndPdf(
  session: ContractAuditInput,
  lang: Lang
): Promise<{ auditPngUrl: string; signedPdfUrl: string | null; signedPdfFile: File | null }> {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  canvas.width = 1240;
  canvas.height = 1650;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, canvas.width, 150);

  ctx.fillStyle = '#10b981';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('NOTARHASH · CERTIFICAT DE AUDIT ȘI SEMNĂTURĂ ELECTRONICĂ', 60, 68);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '20px sans-serif';
  ctx.fillText(
    `ID Contract: ${session.contractId} · Conform Regulamentului UE 910/2014 (eIDAS) & Legea 214/2024`,
    60,
    112
  );

  let y = 215;
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('1. DETALII DOCUMENT SEMNAT', 60, y);

  y += 42;
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#334155';
  ctx.fillText(`Titlu contract: ${session.title}`, 60, y);
  y += 34;
  ctx.fillText(`Fișier original: ${session.fileName} (${formatFileSize(session.fileSize, lang)})`, 60, y);
  y += 34;
  ctx.fillStyle = '#047857';
  ctx.font = 'bold 17px monospace';
  ctx.fillText(`Amprentă SHA-256: ${session.fileHash}`, 60, y);

  const loadSig = (src: string): Promise<HTMLImageElement> =>
    new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(img);
      img.src = src;
    });

  const [senderImg, partnerImg] = await Promise.all([
    loadSig(session.senderSignatureDataUrl),
    session.partnerSignatureDataUrl ? loadSig(session.partnerSignatureDataUrl) : Promise.resolve(null),
  ]);

  y += 80;
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('2. EXPEDITOR / INIȚIATOR CONTRACT', 60, y);

  y += 38;
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#334155';
  ctx.fillText(`Nume: ${session.senderName} (${session.senderEmail})`, 60, y);
  y += 34;
  ctx.fillText(`Semnat la (UTC): ${formatUtc(session.senderSignedAt, lang)}`, 60, y);

  y += 24;
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.strokeRect(60, y, 520, 170);
  if (senderImg && senderImg.width > 0) {
    ctx.drawImage(senderImg, 70, y + 10, 500, 150);
  }

  y += 235;
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('3. DESTINATAR / SEMNATAR PARTENER', 60, y);

  y += 38;
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#334155';
  ctx.fillText(`Nume: ${session.partnerName} (${session.partnerEmail})`, 60, y);
  y += 34;
  ctx.fillText(
    `Semnat la (UTC): ${session.partnerSignedAt ? formatUtc(session.partnerSignedAt, lang) : '-'}`,
    60,
    y
  );
  y += 34;
  ctx.fillStyle = '#047857';
  ctx.font = 'bold 19px sans-serif';
  ctx.fillText(`Autentificare: Cod OTP verificat (${session.otpCode})`, 60, y);

  y += 24;
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.strokeRect(60, y, 520, 170);
  if (partnerImg && partnerImg.width > 0) {
    ctx.drawImage(partnerImg, 70, y + 10, 500, 150);
  }

  y += 235;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(60, y, canvas.width - 120, 130);
  ctx.strokeStyle = '#cbd5e1';
  ctx.strokeRect(60, y, canvas.width - 120, 130);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('VERIFICARE ȘI INTEGRITATE CRIPTOGRAFICĂ', 85, y + 42);
  ctx.fillStyle = '#475569';
  ctx.font = '16px sans-serif';
  ctx.fillText(
    'Acest certificat atestă acordul electronic al părților asupra documentului identificat prin hash SHA-256.',
    85,
    y + 76
  );
  ctx.fillText(
    `Verificabil online la: https://notarhash.com (ID Contract: ${session.contractId})`,
    85,
    y + 104
  );

  const auditPngUrl = canvas.toDataURL('image/png');
  let signedPdfUrl: string | null = null;
  let signedPdfFile: File | null = null;

  try {
    if (session.fileDataUrl && session.fileDataUrl.startsWith('data:application/pdf')) {
      const pdfLibUrl = ['https://esm.sh', 'pdf-lib@1.17.1'].join('/');
      const { PDFDocument, rgb, StandardFonts } = await import(/* @vite-ignore */ pdfLibUrl);

      const pdfBytes = await fetch(session.fileDataUrl).then((r) => r.arrayBuffer());
      const pdfDoc = await PDFDocument.load(pdfBytes);
      const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const fontReg = await pdfDoc.embedFont(StandardFonts.Helvetica);

      const senderPng = await pdfDoc.embedPng(session.senderSignatureDataUrl);
      const partnerPng = session.partnerSignatureDataUrl
        ? await pdfDoc.embedPng(session.partnerSignatureDataUrl)
        : null;
      const auditPng = await pdfDoc.embedPng(auditPngUrl);

      const pages = pdfDoc.getPages();
      const totalPages = pages.length;

      pages.forEach((page, idx) => {
        const { width } = page.getSize();
        page.drawRectangle({
          x: 16,
          y: 10,
          width: width - 32,
          height: 42,
          color: rgb(0.96, 0.98, 0.97),
          borderColor: rgb(0.06, 0.72, 0.5),
          borderWidth: 0.8,
        });

        page.drawText(`NotarHash eIDAS · ID: ${session.contractId} · Pag. ${idx + 1}/${totalPages}`, {
          x: 24,
          y: 37,
          size: 7.5,
          font: fontBold,
          color: rgb(0.06, 0.09, 0.16),
        });
        page.drawText(
          `SHA-256: ${session.fileHash.slice(0, 36)}... · UTC: ${session.partnerSignedAt || session.senderSignedAt}`,
          { x: 24, y: 25, size: 6.5, font: fontReg, color: rgb(0.2, 0.25, 0.33) }
        );
        page.drawText(`Semnat: ${session.senderName} & ${session.partnerName} (OTP verificat)`, {
          x: 24,
          y: 14,
          size: 6.5,
          font: fontBold,
          color: rgb(0.02, 0.47, 0.34),
        });

        page.drawImage(senderPng, { x: width - 155, y: 14, width: 62, height: 32 });
        if (partnerPng) {
          page.drawImage(partnerPng, { x: width - 85, y: 14, width: 62, height: 32 });
        }
      });

      const auditPage = pdfDoc.addPage([595.28, 841.89]);
      auditPage.drawImage(auditPng, { x: 20, y: 20, width: 555, height: 740 });

      const signedPdfBytes = await pdfDoc.save();
      const blob = new Blob([signedPdfBytes], { type: 'application/pdf' });
      signedPdfUrl = URL.createObjectURL(blob);
      signedPdfFile = new File([blob], `Contract-Semnat-${session.contractId}.pdf`, {
        type: 'application/pdf',
      });
    }
  } catch {
    signedPdfUrl = null;
    signedPdfFile = null;
  }

  return { auditPngUrl, signedPdfUrl, signedPdfFile };
}
