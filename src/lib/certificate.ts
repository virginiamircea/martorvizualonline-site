import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import { CERTIFICATE_LEGAL_NOTICE_RO, formatFileSize, formatUtc, type HashResult } from './hash';

const ROBOTO_REGULAR_URL =
  'https://cdn.jsdelivr.net/gh/googlefonts/roboto-2@main/src/hinted/Roboto-Regular.ttf';
const ROBOTO_BOLD_URL =
  'https://cdn.jsdelivr.net/gh/googlefonts/roboto-2@main/src/hinted/Roboto-Bold.ttf';

async function fetchFontAsBase64(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Font request failed (${response.status})`);
  }
  const buffer = await response.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

async function embedRoboto(doc: jsPDF): Promise<{ family: string; embedded: boolean }> {
  try {
    const regular = await fetchFontAsBase64(ROBOTO_REGULAR_URL);
    const bold = await fetchFontAsBase64(ROBOTO_BOLD_URL);
    doc.addFileToVFS('Roboto-Regular.ttf', regular);
    doc.addFont('Roboto-Regular.ttf', 'Roboto', 'normal');
    doc.addFileToVFS('Roboto-Bold.ttf', bold);
    doc.addFont('Roboto-Bold.ttf', 'Roboto', 'bold');
    return { family: 'Roboto', embedded: true };
  } catch {
    return { family: 'helvetica', embedded: false };
  }
}

export async function generateCertificatePdf(result: HashResult, certificateId: string): Promise<void> {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;

  const { family } = await embedRoboto(doc);

  const navy: [number, number, number] = [10, 31, 61];
  const gold: [number, number, number] = [176, 141, 64];
  const slate: [number, number, number] = [71, 85, 105];

  doc.setFillColor(...navy);
  doc.rect(0, 0, pageWidth, 42, 'F');
  doc.setFillColor(...gold);
  doc.rect(0, 42, pageWidth, 1.2, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont(family, 'bold');
  doc.setFontSize(16);
  doc.text('NOTARHASH.COM', margin, 16);
  doc.setFontSize(10.5);
  doc.setFont(family, 'normal');
  doc.text('CERTIFICAT DIGITAL DE INTEGRITATE ȘI DATĂ CERTĂ', margin, 25);
  doc.setFontSize(8);
  doc.text(
    'Cryptographic Integrity & Certified Timestamp — eIDAS (UE) 910/2014 · CPC Art. 282-284',
    margin,
    33
  );

  doc.setFont(family, 'bold');
  doc.setFontSize(11);
  doc.text(certificateId, pageWidth - margin, 16, { align: 'right' });
  doc.setFont(family, 'normal');
  doc.setFontSize(8);
  doc.setTextColor(203, 213, 225);
  doc.text('ID UNIC / UNIQUE ID', pageWidth - margin, 21, { align: 'right' });

  // Gold seal — top-right, outside the 120mm title column
  const sealX = pageWidth - margin - 14;
  const sealY = 60;
  const sealRadius = 12;
  doc.setDrawColor(...gold);
  doc.setLineWidth(0.8);
  doc.circle(sealX, sealY, sealRadius, 'S');
  doc.setFont(family, 'bold');
  doc.setFontSize(6.5);
  doc.setTextColor(...navy);
  doc.text('NOTARHASH', sealX, sealY - 2, { align: 'center' });
  doc.text('SHA-256', sealX, sealY + 2, { align: 'center' });
  doc.text('VERIFIED', sealX, sealY + 6, { align: 'center' });

  // Title — capped at 120mm so it can never reach the seal
  doc.setFont(family, 'bold');
  doc.setFontSize(15);
  doc.setTextColor(...navy);
  const titleLines = doc.splitTextToSize(
    'Certificat Digital de Integritate și Dată Certă',
    120
  ) as string[];
  let y = 56;
  titleLines.forEach((line, i) => {
    doc.text(line, margin, y + i * 7);
  });
  y += titleLines.length * 7 + 3;

  doc.setFont(family, 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...slate);
  doc.text(
    'Prezent document atestă înregistrarea următoarei amprente criptografice:',
    margin,
    y
  );
  y += 10;

  const rows: [string, string][] = [
    ['Nume fișier / File name', result.fileName],
    ['Dimensiune / File size', formatFileSize(result.fileSize, 'ro')],
    ['Algoritm criptografic / Algorithm', 'SHA-256 (Web Crypto API, FIPS 180-4)'],
    ['Data înregistrării / Registered at', formatUtc(result.timestampUtc, 'ro')],
  ];

  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.3);
  rows.forEach(([label, value]) => {
    doc.setFont(family, 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...slate);
    doc.text(label.toUpperCase(), margin, y);
    doc.setFont(family, 'normal');
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    const valueLines = doc.splitTextToSize(value, contentWidth - 8) as string[];
    doc.text(valueLines, margin + 2, y + 5);
    doc.line(margin, y + 10, pageWidth - margin, y + 10);
    y += 16;
  });

  // Hash block
  y += 2;
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(margin, y, contentWidth, 24, 1.5, 1.5, 'F');
  doc.setFont(family, 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...slate);
  doc.text('AMPRENTĂ CRIPTOGRAFICĂ SHA-256 / SHA-256 FINGERPRINT', margin + 4, y + 6);
  doc.setFont('courier', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...navy);
  const hashChunks = result.hash.match(/.{1,32}/g) ?? [];
  hashChunks.forEach((chunk, i) => {
    doc.text(chunk, margin + 4, y + 12 + i * 6);
  });
  y += 30;

  // Verification block + QR code
  const verifyUrl = `https://notarhash.com/verify?hash=${result.hash}`;
  const qrSize = 34;
  const qrX = pageWidth - margin - qrSize;
  const textColumnWidth = contentWidth - qrSize - 10;

  doc.setFont(family, 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...slate);
  const verifyLines = doc.splitTextToSize(
    'Verificare publică: orice parte poate confirma integritatea fișierului ' +
      're-calculând amprenta SHA-256 a fișierului original sau scanând codul QR de alături.',
    textColumnWidth
  ) as string[];
  doc.text(verifyLines, margin, y);
  const urlLines = doc.splitTextToSize(verifyUrl, textColumnWidth) as string[];
  doc.text(urlLines, margin, y + verifyLines.length * 4.2 + 2);

  const qrDataUrl = await QRCode.toDataURL(verifyUrl, {
    width: 240,
    margin: 1,
    color: { dark: '#0a1f3d', light: '#ffffff' },
  });
  doc.addImage(qrDataUrl, 'PNG', qrX, y - 2, qrSize, qrSize);

  const captionY = y - 2 + qrSize + 5;
  doc.setFont(family, 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...navy);
  const captionLines = doc.splitTextToSize('SCANEAZĂ PENTRU VERIFICARE', qrSize + 6) as string[];
  captionLines.forEach((line, i) => {
    doc.text(line, qrX + qrSize / 2, captionY + i * 3.6, { align: 'center' });
  });

  y += Math.max(qrSize + 6 + captionLines.length * 3.6, verifyLines.length * 4.2 + urlLines.length * 4.2 + 4) + 6;

  // Legal notice box — text wrapped with wide inner padding, nothing clipped
  const noticePadding = 6;
  const noticeTextWidth = contentWidth - noticePadding * 2;
  const noticeLines = doc.splitTextToSize(CERTIFICATE_LEGAL_NOTICE_RO, noticeTextWidth) as string[];
  const noticeLineHeight = 3.9;
  const noticeHeight = noticeLines.length * noticeLineHeight + noticePadding * 2;
  doc.setFillColor(254, 252, 232);
  doc.setDrawColor(...gold);
  doc.setLineWidth(0.4);
  doc.roundedRect(margin, y, contentWidth, noticeHeight, 1.5, 1.5, 'FD');
  doc.setFont(family, 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(60, 45, 10);
  doc.text(noticeLines, margin + noticePadding, y + noticePadding + 3, {
    lineHeightFactor: noticeLineHeight / 2.75,
  });

  // Footer
  const footerY = pageHeight - 14;
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, footerY - 5, pageWidth - margin, footerY - 5);
  doc.setFont(family, 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(148, 163, 184);
  doc.text(`Emis de NotarHash.com · ${certificateId}`, margin, footerY);
  doc.text(`Semnătură registru: SHA-256/${result.hash.slice(0, 16)}…`, pageWidth - margin, footerY, {
    align: 'right',
  });

  doc.save(`NotarHash-${certificateId}.pdf`);
}
