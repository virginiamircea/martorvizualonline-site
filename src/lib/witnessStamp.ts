import { formatFileSize, formatUtc, type HashResult } from './hash';
import type { Lang } from './i18n';

export function generateWitnessApostille(
  img: HTMLImageElement | null,
  certId: string,
  origResult: HashResult,
  gpsText: string,
  roTimeText: string,
  lang: Lang
): Promise<{ dataUrl: string; blob: Blob }> {
  const isRo = lang === 'ro';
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
      isRo ? `APOSTILĂ DIGITALĂ NOTARHASH · ID: ${certId}` : `NOTARHASH DIGITAL APOSTILLE · ID: ${certId}`,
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
    ctx.fillText(isRo ? `Locație GPS: ${gpsText}` : `GPS Location: ${gpsText}`, padX, curY);

    curY += 34;
    ctx.fillStyle = '#94a3b8';
    ctx.font = '17px monospace';
    ctx.fillText(`${origResult.fileName} (${formatFileSize(origResult.fileSize, lang)})`, padX, curY);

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
        isRo ? 'și Art. 282-284 Cod Procedură Civilă.' : 'and Art. 282-284 Civil Procedure Code.',
        '',
        isRo ? 'Verificare publică gratuită pe https://notarhash.com' : 'Free public verification at https://notarhash.com',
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
}
