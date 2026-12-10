import React, { useState, useRef, useEffect } from 'react';
import {
  Upload,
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
  Gift,
} from 'lucide-react';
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

function checkFreeTrialUsed(): boolean {
  try {
    if (localStorage.getItem('mvo_free_used') === '1') return true;
  } catch {
    // Ignoră
  }
  try {
    if (sessionStorage.getItem('mvo_free_used') === '1') return true;
  } catch {
    // Ignoră
  }
  try {
    if (document.cookie.split('; ').some((row) => row.startsWith('mvo_free_used=1'))) {
      return true;
    }
  } catch {
    // Ignoră
  }
  return false;
}

function markFreeTrialAsUsed(): void {
  try {
    localStorage.setItem('mvo_free_used', '1');
  } catch {
    // Ignoră
  }
  try {
    sessionStorage.setItem('mvo_free_used', '1');
  } catch {
    // Ignoră
  }
  try {
    document.cookie = 'mvo_free_used=1; path=/; max-age=31536000; SameSite=Lax';
  } catch {
    // Ignoră
  }
}

export default function Hero() {
  const { addCertificate } = useCertificates();

  const [isFreeTrialAvailable, setIsFreeTrialAvailable] = useState<boolean>(
    () => !checkFreeTrialUsed()
  );

  const [hasPaidCredit, setHasPaidCredit] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('nh_paid_credit') === '1' || !checkFreeTrialUsed();
    } catch {
      return !checkFreeTrialUsed();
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
  const [gpsHelpMessage, setGpsHelpMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get('stripe_session_id');
    const canceled = params.get('payment_canceled');

    if (canceled) {
      setPaymentMessage('Plata a fost anulată. Poți relua oricând dorești.');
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
              'Plata nu a putut fi confirmată încă. Dacă ai plătit, reîncarcă pagina.'
            );
          }
        })
        .catch(() => {
          setPaymentMessage('Eroare la verificarea plății Stripe.');
        })
        .finally(() => {
          setIsVerifyingPayment(false);
          window.history.replaceState({}, '', window.location.pathname);
        });
    }
  }, []);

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
      setPaymentMessage(data.error || 'Nu s-a putut iniția plata Stripe.');
    } catch {
      setPaymentMessage('Eroare de conexiune cu serverul de plată.');
    } finally {
      setIsRedirectingPayment(false);
    }
  };

  const requestGpsNow = (): Promise<string> => {
    return new Promise((resolve) => {
      try {
        if (typeof navigator === 'undefined' || !navigator.geolocation) {
          setGpsStatus('denied');
          resolve('Dispozitiv fără modul GPS');
          return;
        }
        setGpsStatus('searching');
        setGpsHelpMessage('');

        const onPositionSuccess = (pos: GeolocationPosition) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          const acc = Math.round(pos.coords.accuracy);
          const coords = `${lat.toFixed(6)}, ${lng.toFixed(6)} (±${acc}m)`;
          setCachedGps(coords);
          setGpsStatus('ok');
          setGpsHelpMessage('');
          resolve(coords);
        };

        // Treapta 1: GPS de mare precizie (10 secunde), apoi fallback automat pe Wi-Fi / rețea
        navigator.geolocation.getCurrentPosition(
          onPositionSuccess,
          (err) => {
            if (err.code === 1) {
              setGpsStatus('denied');
              setGpsHelpMessage(
                'Browserul are locația blocată pentru acest site. Apasă pe iconița din stânga adresei web (martorvizualonline.ro) -> Permisiuni -> Locație: Permite.'
              );
              resolve('Permisiune locație refuzată în browser');
              return;
            }
            // Treapta 2: Localizare rapidă prin rețea / Wi-Fi (ideală în interiorul clădirilor)
            navigator.geolocation.getCurrentPosition(
              onPositionSuccess,
              (fallbackErr) => {
                setGpsStatus('denied');
                if (fallbackErr.code === 1) {
                  setGpsHelpMessage(
                    'Browserul are locația blocată. Activează Permisiuni -> Locație: Permite din bara de sus.'
                  );
                  resolve('Permisiune locație refuzată în browser');
                } else {
                  setGpsHelpMessage(
                    'Semnal GPS slab în interior. Încearcă lângă o fereastră sau verifică dacă Locația telefonului este pornită.'
                  );
                  resolve('Semnal GPS indisponibil temporar');
                }
              },
              { enableHighAccuracy: false, timeout: 8000, maximumAge: 120000 }
            );
          },
          { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
        );
      } catch {
        setGpsStatus('denied');
        resolve('Locație indisponibilă');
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
      setStatusMessage('Se procesează fotografia HEIC/HEIF...');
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
      ctx.fillText(`MARTOR VIZUAL DIGITAL · ID: ${certId}`, padX, curY);

      curY += 36;
      ctx.fillStyle = '#f8fafc';
      ctx.font = '600 18px sans-serif';
      ctx.fillText(
        `Dată și oră certă: ${roTimeText} (RO) · ${formatUtc(origResult.timestampUtc)}`,
        padX,
        curY
      );

      curY += 30;
      ctx.fillStyle = '#7dd3fc';
      ctx.font = '600 18px sans-serif';
      ctx.fillText(`Coordonate GPS: ${gpsText}`, padX, curY);

      curY += 30;
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '16px sans-serif';
      ctx.fillText(
        `Fișier original: ${origResult.fileName} (${formatFileSize(origResult.fileSize)})`,
        padX,
        curY
      );

      curY += 32;
      ctx.fillStyle = '#94a3b8';
      ctx.font = '14px monospace';
      ctx.fillText(`SHA-256: ${origResult.hash}`, padX, curY);

      curY += 32;
      ctx.fillStyle = '#64748b';
      ctx.font = '13px sans-serif';
      ctx.fillText(
        'Verificabil public 24/7 pe martorvizualonline.ro · Conform Reg. UE 910/2014 (eIDAS) & CPC Art. 282-284',
        padX,
        curY
      );

      canvas.toBlob((blob) => {
        resolve(blob || new Blob());
      }, 'image/png');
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
      alert('Fotografia sau imaginea depășește limita maximă de 10 MB.');
      e.target.value = '';
      return;
    }

    setIsProcessing(true);
    if (certData?.stampedPreviewUrl) {
      URL.revokeObjectURL(certData.stampedPreviewUrl);
    }
    setCertData(null);
    setStatusMessage('Se calculează amprenta SHA-256, locația GPS și se aplică apostila vizuală...');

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

      // Marchează definitiv utilizarea creditului gratuit / plătit
      markFreeTrialAsUsed();
      setHasPaidCredit(false);
      setIsFreeTrialAvailable(false);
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
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 py-14 text-white sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold text-emerald-300 sm:text-sm">
            <ShieldCheck className="h-4 w-4" />
            Acceptată și recunoscută în instanță · Certificare Foto &amp; Imagine
          </span>
          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            Martor Vizual Instant Online
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-300 sm:text-lg">
            Încarcă orice fotografie sau imagine salvată în telefon (Android și iPhone) și transform-o într-o probă digitală cu dată certă, oră exactă, GPS și amprentă SHA-256 —{' '}
            <span className="font-bold text-emerald-400">Prima certificare GRATUITĂ</span>, apoi 10 LEI.
          </p>
        </div>

        <div className="mx-auto max-w-3xl rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-2xl sm:p-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2 text-sm font-bold text-emerald-400">
              <Upload className="h-5 w-5" />
              <span>
                {isFreeTrialAvailable
                  ? 'Prima certificare este GRATUITĂ · Testează acum'
                  : 'Încarcă fotografia salvată din telefon · 10 LEI'}
              </span>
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
                ? 'Se caută GPS...'
                : 'Activează locația GPS'}
            </button>
          </div>

          {gpsHelpMessage && (
            <div className="mb-4 rounded-xl border border-sky-500/40 bg-sky-500/10 p-3.5 text-center text-xs text-sky-200 sm:text-sm">
              {gpsHelpMessage}
            </div>
          )}

          {paymentMessage && (
            <div className="mb-4 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-center text-sm text-amber-200">
              {paymentMessage}
            </div>
          )}

          {isVerifyingPayment ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-emerald-500/30 bg-slate-950/70 p-8 text-center">
              <Loader2 className="h-10 w-10 animate-spin text-emerald-400" />
              <p className="mt-3 text-base font-bold text-white">
                Se confirmă plata de 10 LEI cu Stripe...
              </p>
            </div>
          ) : certData ? (
            <div className="space-y-4 rounded-xl border border-emerald-500/40 bg-slate-950 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  Certificat Emis · ID: {certData.certId}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setCertData(null);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-emerald-500/50 hover:text-white"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Certificare nouă (10 LEI)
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
                alt="Certificat Martor Vizual Online"
                className="mx-auto max-h-96 rounded-lg border border-slate-800"
              />

              <a
                href={certData.stampedPreviewUrl}
                download={`MartorVizual-Certificat-${certData.certId}.png`}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700"
              >
                <Download className="h-4 w-4" />
                Descarcă Imaginea Certificată (PNG)
              </a>
            </div>
          ) : !hasPaidCredit ? (
            <div className="flex flex-col items-center justify-center rounded-xl border-2 border-emerald-500/40 bg-slate-950/80 p-7 text-center sm:p-9">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
                <CreditCard className="h-7 w-7" />
              </div>
              <h2 className="mt-4 text-xl font-extrabold text-white sm:text-2xl">
                Pasul 1: Achită taxa unică de 10 LEI
              </h2>
              <p className="mt-2 max-w-lg text-sm text-slate-300">
                Plată securizată cu cardul, Apple Pay sau Google Pay. Imediat după confirmare se deblochează încărcarea fotografiei salvate din telefon.
              </p>
              <p className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-sky-500/30 bg-sky-500/10 px-3.5 py-2 text-xs font-semibold text-sky-300 sm:text-sm">
                <MapPin className="h-4 w-4 shrink-0 text-sky-400" />
                Important: Trebuie să ai Locația (GPS) activată pe telefon înainte de a încărca fotografia.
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
                Plătește 10 LEI și Încarcă Fotografia
              </button>
            </div>
          ) : (
            <label
              onClick={() => {
                if (!cachedGps && gpsStatus !== 'searching') {
                  void requestGpsNow();
                }
              }}
              className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-emerald-500/50 bg-slate-950/70 p-8 text-center transition hover:border-emerald-400 hover:bg-slate-950"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-10 w-10 animate-spin text-emerald-400" />
                  <p className="mt-3 text-sm font-semibold text-white">{statusMessage}</p>
                </>
              ) : (
                <>
                  <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
                    {isFreeTrialAvailable ? (
                      <>
                        <Gift className="h-3.5 w-3.5" />
                        Prima certificare este GRATUITĂ · 1 Credit gratuit pregătit
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Plată confirmată · 1 Certificare disponibilă
                      </>
                    )}
                  </span>
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
                    <Upload className="h-7 w-7" />
                  </div>
                  <p className="mt-4 text-base font-bold text-white sm:text-lg">
                    Încarcă fotografia sau imaginea salvată din galeria telefonului
                  </p>
                  <p className="mt-1 text-xs text-slate-400 sm:text-sm">
                    Selectează fișierul existent din Android / iPhone (JPG, PNG, HEIC) · max. 10 MB
                  </p>
                </>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.heic,.heif,image/jpeg,image/png,image/heic,image/heif"
                onChange={handleFileSelected}
                className="hidden"
              />
            </label>
          )}
        </div>

                <div className="mt-14">
          <h2 className="text-center text-xl font-extrabold text-white sm:text-2xl">
            Pentru ce poți folosi Martorul Vizual Instant Online:
          </h2>

          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
              <div className="flex items-center gap-3 text-amber-400">
                <Car className="h-6 w-6 shrink-0" />
                <h3 className="text-base font-bold text-white">Amenzi rutiere &amp; Accidente auto</h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-200">
                Documentează starea drumului, lipsa indicatoarelor rutiere, avariile vehiculului și locația GPS exactă imediat după incident.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
              <div className="flex items-center gap-3 text-rose-400">
                <AlertTriangle className="h-6 w-6 shrink-0" />
                <h3 className="text-base font-bold text-white">Daune &amp; Dosare de asigurare</h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-200">
                Oferă asigurătorilor dovezi vizuale imposibil de falsificat, cu data, ora exactă și locul producerii avariei.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
              <div className="flex items-center gap-3 text-sky-400">
                <HardHat className="h-6 w-6 shrink-0" />
                <h3 className="text-base font-bold text-white">Construcții &amp; Lucrări pe teren</h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-200">
                Certifică etapele lucrărilor, livrările de materiale și starea șantierului cu marcă temporală și coordonate GPS.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
              <div className="flex items-center gap-3 text-emerald-400">
                <Home className="h-6 w-6 shrink-0" />
                <h3 className="text-base font-bold text-white">Închirieri &amp; Predare-primire</h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-200">
                Consemnează starea exactă a unui apartament, spațiu comercial sau autoturism închiriat la predare și la returnare.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
              <div className="flex items-center gap-3 text-purple-400">
                <FileCheck2 className="h-6 w-6 shrink-0" />
                <h3 className="text-base font-bold text-white">Proprietate intelectuală &amp; Prototipuri</h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-200">
                Stabilește dovada incontestabilă a anteriorității și existenței pentru schițe, creații, produse și prototipuri.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
              <div className="flex items-center gap-3 text-teal-400">
                <Scale className="h-6 w-6 shrink-0" />
                <h3 className="text-base font-bold text-white">Probe juridice &amp; Contractuale</h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-200">
                Păstrează dovezi vizuale ale livrărilor, neconformităților sau afișărilor publice cu integritate criptografică SHA-256.
              </p>
            </div>
          </div>

          <div className="mt-7 rounded-2xl border border-emerald-500/40 bg-slate-900/95 p-6 sm:p-7">
            <div className="flex items-center gap-3 text-emerald-400">
              <Scale className="h-6 w-6 shrink-0" />
              <h3 className="text-base font-extrabold uppercase tracking-wider text-white sm:text-lg">
                Temeiul legal — Acceptată și recunoscută ca probă în instanță:
              </h3>
            </div>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-200 sm:text-base">
              <li>
                <strong className="text-emerald-300">
                  Regulamentul (UE) nr. 910/2014 (eIDAS) – Art. 46:
                </strong>{' '}
                „Unui document electronic nu i se refuză efectele juridice și admisibilitatea ca probă în procedurile judiciare doar din motivul că este în format electronic.”
              </li>
              <li>
                <strong className="text-emerald-300">
                  Legea nr. 214/2024 (România):
                </strong>{' '}
                Reglementează utilizarea semnăturii electronice, a mărcii temporale și a serviciilor de încredere, confirmând efectele juridice și utilizarea probelor electronice în fața instanțelor.
              </li>
              <li>
                <strong className="text-emerald-300">
                  Codul de Procedură Civilă (Art. 266, Art. 282–284 &amp; Art. 341) și Codul de Procedură Penală (Art. 97 &amp; Art. 198):
                </strong>{' '}
                Recunosc înscrisurile pe suport informatic și mijloacele materiale de probă (fotografii, date digitale) atunci când prezintă garanții serioase de integritate a conținutului (amprenta SHA-256, data/ora certă și coordonatele GPS), apreciate de instanță în ansamblul probelor.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

