import React, { useState, useRef } from 'react';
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

  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [certData, setCertData] = useState<CertData | null>(null);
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
          ? 'Probă digitală admisibilă în instanță · Reg. UE 910/2014 (eIDAS) Art. 46 & Art. 282-284 CPC · notarhash.com'
          : 'Admissible digital evidence in court · EU Reg. 910/2014 (eIDAS) Art. 46 · notarhash.com',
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
        // Nu blocăm fluxul dacă stocarea locală este plină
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
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold text-emerald-300">
            <ShieldCheck className="h-4 w-4" />
            {isRo
              ? 'Admisibil în Instanță · Reg. UE 910/2014 (eIDAS) Art. 46 · Art. 282-284 & 341 CPC'
              : 'Admissible in Court · EU Reg. 910/2014 (eIDAS) Art. 46 · Art. 282-284 & 341 CPC'}
          </span>
          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            {isRo ? 'Martor Vizual Instant Online' : 'Instant Online Visual Witness'}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-300 sm:text-lg">
            {isRo
              ? 'Transformă orice fotografie sau imagine într-o probă digitală cu dată certă, oră exactă, coordonate GPS și amprentă criptografică SHA-256 — tarif unic 10 LEI.'
              : 'Turn any photo or image into digital evidence with certified date, exact time, GPS coordinates, and SHA-256 fingerprint — single rate 2 EUR.'}
          </p>
        </div>

                <div className="mx-auto max-w-3xl rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-2xl sm:p-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2 text-sm font-bold text-emerald-400">
              <Camera className="h-5 w-5" />
              <span>{isRo ? 'Încarcă sau fotografiază acum · 10 LEI / imagine' : 'Upload or capture now · 2 EUR / image'}</span>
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

          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-emerald-500/40 bg-slate-950/70 p-8 text-center transition hover:border-emerald-400 hover:bg-slate-950">
            {isProcessing ? (
              <>
                <Loader2 className="h-10 w-10 animate-spin text-emerald-400" />
                <p className="mt-3 text-sm font-semibold text-white">{statusMessage}</p>
              </>
            ) : (
              <>
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
                  <Camera className="h-7 w-7" />
                </div>
                <p className="mt-4 text-base font-bold text-white">
                  {isRo ? 'Fă o fotografie sau alege o imagine din telefon / PC' : 'Take a photo or select an image from phone / PC'}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {isRo
                    ? 'Formate acceptate: JPG, PNG, HEIC, WEBP · Capacitate maximă: 10 MB'
                    : 'Accepted formats: JPG, PNG, HEIC, WEBP · Maximum size: 10 MB'}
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
                  {isRo ? 'Fotografie nouă' : 'New photo'}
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

                <div className="mt-12">
          <h2 className="text-center text-lg font-bold text-white sm:text-xl">
            {isRo
              ? 'La ce poți folosi Martorul Vizual Instant Online:'
              : 'What you can use the Instant Online Visual Witness for:'}
          </h2>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
              <div className="flex items-center gap-2.5 text-rose-400">
                <AlertTriangle className="h-5 w-5 shrink-0" />
                <h3 className="text-sm font-bold text-white">
                  {isRo ? 'Restricție de apropiere & Violență' : 'Restraining Order & Violence'}
                </h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                {isRo
                  ? 'Dovadă foto datată și geolocalizată (GPS) în caz de încălcare a ordinului de protecție, apropiere nepermisă, urme de agresiune sau distrugere de bunuri.'
                  : 'Dated and geolocated (GPS) photo evidence for restraining order violations, physical assault marks, or property damage.'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
              <div className="flex items-center gap-2.5 text-amber-400">
                <Car className="h-5 w-5 shrink-0" />
                <h3 className="text-sm font-bold text-white">
                  {isRo ? 'Contestații amenzi & Trafic auto' : 'Traffic Fines & Car Accidents'}
                </h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                {isRo
                  ? 'Proba stării drumului, indicatoare lipsă sau acoperite, poziția vehiculelor și avariile imediat după incident pentru Poliție, instanță și RCA/CASCO.'
                  : 'Proof of road conditions, missing/obstructed signs, vehicle positions, and damage right after an incident for Police, court, and insurance.'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
              <div className="flex items-center gap-2.5 text-sky-400">
                <HardHat className="h-5 w-5 shrink-0" />
                <h3 className="text-sm font-bold text-white">
                  {isRo ? 'Inspectoratul în Construcții (ISC)' : 'Construction Inspectorate & Sites'}
                </h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                {isRo
                  ? 'Consemnarea lucrărilor ascunse înainte de acoperire, vicii de execuție, neconformități pe șantier și recepția etapelor de construcție.'
                  : 'Documenting concealed works before covering, execution defects, site non-conformities, and construction milestones.'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
              <div className="flex items-center gap-2.5 text-emerald-400">
                <Home className="h-5 w-5 shrink-0" />
                <h3 className="text-sm font-bold text-white">
                  {isRo ? 'Predare-primire imobile & flote' : 'Property & Fleet Handovers'}
                </h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                {isRo
                  ? 'Starea locuinței sau a spațiului comercial la închiriere, indexul contoarelor și starea autovehiculelor la preluare sau predare.'
                  : 'Condition of apartments or commercial spaces at lease start/end, utility meter readings, and vehicle condition at handover.'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
              <div className="flex items-center gap-2.5 text-purple-400">
                <FileCheck2 className="h-5 w-5 shrink-0" />
                <h3 className="text-sm font-bold text-white">
                  {isRo ? 'Asigurări, daune & drepturi de autor' : 'Insurance Claims & Copyright'}
                </h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                {isRo
                  ? 'Pagube produse de intemperii, colete deteriorate la livrare sau dovada datei certe și anteriorității pentru schițe, design și creații originale.'
                  : 'Weather damage, damaged courier parcels, or proof of certified date and priority for sketches, designs, and original works.'}
              </p>
            </div>

            <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-5">
              <div className="flex items-center gap-2.5 text-emerald-400">
                <Scale className="h-5 w-5 shrink-0" />
                <h3 className="text-sm font-bold text-white">
                  {isRo ? 'Valoare probatorie în instanță' : 'Evidentiary Value in Court'}
                </h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-200">
                {isRo
                  ? 'Admisibilă ca probă conform Reg. (UE) 910/2014 (eIDAS) Art. 46, Codului de Procedură Civilă Art. 266, 282-284 & 341, Codului de Procedură Penală Art. 97 & 198 și Legii 214/2024.'
                  : 'Admissible as evidence under EU Reg. 910/2014 (eIDAS) Art. 46, Civil Procedure Code Art. 266, 282-284 & 341, Criminal Procedure Code Art. 97 & 198, and Law 214/2024.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

        <div className="mt-12">
          <h2 className="text-center text-lg font-bold text-white sm:text-xl">
            {isRo
              ? 'La ce poți folosi Martorul Vizual Instant Online:'
              : 'What you can use the Instant Online Visual Witness for:'}
          </h2>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
              <div className="flex items-center gap-2.5 text-rose-400">
                <AlertTriangle className="h-5 w-5 shrink-0" />
                <h3 className="text-sm font-bold text-white">
                  {isRo ? 'Restricție de apropiere & Violență' : 'Restraining Order & Violence'}
                </h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                {isRo
                  ? 'Dovadă foto datată și geolocalizată (GPS) în caz de încălcare a ordinului de protecție, apropiere nepermisă, urme de agresiune sau distrugere de bunuri.'
                  : 'Dated and geolocated (GPS) photo evidence for restraining order violations, physical assault marks, or property damage.'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
              <div className="flex items-center gap-2.5 text-amber-400">
                <Car className="h-5 w-5 shrink-0" />
                <h3 className="text-sm font-bold text-white">
                  {isRo ? 'Contestații amenzi & Trafic auto' : 'Traffic Fines & Car Accidents'}
                </h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                {isRo
                  ? 'Proba stării drumului, indicatoare lipsă sau acoperite, poziția vehiculelor și avariile imediat după incident pentru Poliție, instanță și RCA/CASCO.'
                  : 'Proof of road conditions, missing/obstructed signs, vehicle positions, and damage right after an incident for Police, court, and insurance.'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
              <div className="flex items-center gap-2.5 text-sky-400">
                <HardHat className="h-5 w-5 shrink-0" />
                <h3 className="text-sm font-bold text-white">
                  {isRo ? 'Inspectoratul în Construcții (ISC)' : 'Construction Inspectorate & Sites'}
                </h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                {isRo
                  ? 'Consemnarea lucrărilor ascunse înainte de acoperire, vicii de execuție, neconformități pe șantier și recepția etapelor de construcție.'
                  : 'Documenting concealed works before covering, execution defects, site non-conformities, and construction milestones.'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
              <div className="flex items-center gap-2.5 text-emerald-400">
                <Home className="h-5 w-5 shrink-0" />
                <h3 className="text-sm font-bold text-white">
                  {isRo ? 'Predare-primire imobile & flote' : 'Property & Fleet Handovers'}
                </h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                {isRo
                  ? 'Starea locuinței sau a spațiului comercial la închiriere, indexul contoarelor și starea autovehiculelor la preluare sau predare.'
                  : 'Condition of apartments or commercial spaces at lease start/end, utility meter readings, and vehicle condition at handover.'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
              <div className="flex items-center gap-2.5 text-purple-400">
                <FileCheck2 className="h-5 w-5 shrink-0" />
                <h3 className="text-sm font-bold text-white">
                  {isRo ? 'Asigurări, daune & drepturi de autor' : 'Insurance Claims & Copyright'}
                </h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                {isRo
                  ? 'Pagube produse de intemperii, colete deteriorate la livrare sau dovada datei certe și anteriorității pentru schițe, design și creații originale.'
                  : 'Weather damage, damaged courier parcels, or proof of certified date and priority for sketches, designs, and original works.'}
              </p>
            </div>

            <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-5">
              <div className="flex items-center gap-2.5 text-emerald-400">
                <Scale className="h-5 w-5 shrink-0" />
                <h3 className="text-sm font-bold text-white">
                  {isRo ? 'Acceptată și recunoscută în instanță' : 'Accepted & Recognized in Court'}
                </h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-200">
                {isRo
                  ? 'Admisibilă ca mijloc material de probă și înscris pe suport informatic; instanța nu îi poate refuza admisibilitatea doar pentru că este în format electronic.'
                  : 'Admissible as material evidence and electronic record; courts cannot deny admissibility solely because it is in electronic form.'}
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-emerald-500/30 bg-slate-900/90 p-6">
            <div className="flex items-center gap-2.5 text-emerald-400">
              <Scale className="h-5 w-5 shrink-0" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-white sm:text-base">
                {isRo
                  ? 'Temeiul legal — Acceptată și recunoscută ca probă în instanță:'
                  : 'Legal Basis — Accepted and Recognized as Evidence in Court:'}
              </h3>
            </div>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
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

