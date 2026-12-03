// === START CONTRACT 1 DIN 5 ===
import React, { useState, useRef, useEffect } from 'react';
import {
  FileSignature,
  Upload,
  Send,
  CheckCircle2,
  Copy,
  Check,
  Eraser,
  Download,
  KeyRound,
  Mail,
  Loader2,
  FileText,
  MessageCircle,
  ShieldCheck,
  Search,
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import {
  computeSha256,
  formatFileSize,
  formatUtc,
  generateCertificateId,
  type HashResult,
} from '@/lib/hash';

interface ContractSession {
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

export default function ContractSigner({ initialMode = 'create' }: { initialMode?: 'create' | 'lookup' }) {
  const { lang } = useLanguage();
  const isRo = lang === 'ro';

  const isSemneazaPath =
    initialMode === 'lookup' ||
    (typeof window !== 'undefined' &&
      (window.location.pathname.startsWith('/semneaza') || window.location.pathname.startsWith('/sign')));

  const [step, setStep] = useState<'loading' | 'lookup' | 'create' | 'sent' | 'partner_sign' | 'completed'>(
    isSemneazaPath ? 'lookup' : 'create'
  );
  const [lookupId, setLookupId] = useState('');
  const [fileResult, setFileResult] = useState<HashResult | null>(null);
  const [fileDataUrl, setFileDataUrl] = useState<string | null>(null);
  const [contractTitle, setContractTitle] = useState('');
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [partnerName, setPartnerName] = useState('');
  const [partnerEmail, setPartnerEmail] = useState('');
  const [session, setSession] = useState<ContractSession | null>(null);
  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [hasReadDocument, setHasReadDocument] = useState(false);
  const [finalAuditUrl, setFinalAuditUrl] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef(false);
  const hasDrawnRef = useRef(false);

  const loadContractById = async (contractIdToLoad: string) => {
    const cleanId = contractIdToLoad.trim();
    if (!cleanId) return;
    setOtpError('');
    setStep('loading');
    try {
      const res = await fetch('/api/contracts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'get', contractId: cleanId }),
      });
      const data = await res.json();
      if (data?.ok && data.session) {
        setSession(data.session);
        if (data.session.partnerSignedAt) {
          await buildAuditCertificate(data.session);
          setStep('completed');
        } else {
          setStep('partner_sign');
        }
      } else {
        setOtpError(
          data?.error ||
            (isRo
              ? 'Contractul nu a fost găsit. Verifică ID-ul primit de la expeditor.'
              : 'Contract not found. Check the ID received from sender.')
        );
        setStep(isSemneazaPath ? 'lookup' : 'create');
      }
    } catch {
      setOtpError(isRo ? 'Eroare de conexiune la încărcarea contractului.' : 'Connection error loading contract.');
      setStep(isSemneazaPath ? 'lookup' : 'create');
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const pathMatch = window.location.pathname.match(/\/(?:semneaza|sign)\/([^/]+)/);
    const hashMatch = window.location.hash.match(/(?:sign|id)=([^&]+)/);
    const signId = params.get('id') || params.get('sign') || pathMatch?.[1] || hashMatch?.[1];
    if (signId) {
      setLookupId(signId);
      loadContractById(signId);
    } else if (isSemneazaPath) {
      setStep('lookup');
    }
  }, [initialMode]);
// === SFARSIT CONTRACT 1 DIN 5 ===

// === START CONTRACT 2 DIN 5 ===
  const initCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    hasDrawnRef.current = false;
  };

  useEffect(() => {
    if (step === 'create' || (step === 'partner_sign' && hasReadDocument)) {
      setTimeout(initCanvas, 60);
    }
  }, [step, hasReadDocument]);

  const getCoords = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    if ('touches' in e) {
      const touch = e.touches[0];
      return {
        x: (touch.clientX - rect.left) * scaleX,
        y: (touch.clientY - rect.top) * scaleY,
      };
    }
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
    isDrawingRef.current = true;
    hasDrawnRef.current = true;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const endDraw = () => {
    isDrawingRef.current = false;
  };

  const handleContractFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      alert(isRo ? 'Fișierul depășește limita de 10 MB.' : 'File exceeds 10 MB limit.');
      return;
    }
    const res = await computeSha256(file);
    setFileResult(res);
    if (!contractTitle) {
      setContractTitle(file.name.replace(/\.[^/.]+$/, ''));
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFileDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateAndSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileResult || !senderName || !senderEmail || !partnerName || !partnerEmail) return;
    if (!hasDrawnRef.current) {
      alert(isRo ? 'Te rugăm să desenezi semnătura ta în caseta albă.' : 'Please draw your signature first.');
      return;
    }

    setIsSubmitting(true);
    try {
      const contractId = generateCertificateId();
      const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
      const senderSig = canvasRef.current!.toDataURL('image/png');

      const newSession: ContractSession = {
        contractId,
        title: contractTitle || fileResult.fileName,
        fileName: fileResult.fileName,
        fileSize: fileResult.fileSize,
        fileHash: fileResult.hash,
        fileDataUrl: fileDataUrl || undefined,
        senderName,
        senderEmail,
        senderSignedAt: new Date().toISOString(),
        senderSignatureDataUrl: senderSig,
        partnerName,
        partnerEmail,
        otpCode,
      };

      const res = await fetch('/api/contracts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'create', session: newSession }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        alert(data?.error || (isRo ? 'Eroare la salvarea contractului.' : 'Error saving contract.'));
        return;
      }

      setSession(newSession);
      setStep('sent');
    } finally {
      setIsSubmitting(false);
    }
  };
// === SFARSIT CONTRACT 2 DIN 5 ===
  // === START BUCATA A ===
  const [finalSignedPdfUrl, setFinalSignedPdfUrl] = useState<string | null>(null);

  const buildAuditCertificate = async (completedSession: ContractSession) => {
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
      `ID Contract: ${completedSession.contractId} · Conform Regulamentului UE 910/2014 (eIDAS) & Legea 214/2024`,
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
    ctx.fillText(`Titlu contract: ${completedSession.title}`, 60, y);
    y += 34;
    ctx.fillText(
      `Fișier original: ${completedSession.fileName} (${formatFileSize(completedSession.fileSize, lang)})`,
      60,
      y
    );
    y += 34;
    ctx.fillStyle = '#047857';
    ctx.font = 'bold 17px monospace';
    ctx.fillText(`Amprentă SHA-256: ${completedSession.fileHash}`, 60, y);

    const loadSig = (src: string): Promise<HTMLImageElement> =>
      new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(img);
        img.src = src;
      });

    const [senderImg, partnerImg] = await Promise.all([
      loadSig(completedSession.senderSignatureDataUrl),
      completedSession.partnerSignatureDataUrl
        ? loadSig(completedSession.partnerSignatureDataUrl)
        : Promise.resolve(null),
    ]);

    y += 80;
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('2. EXPEDITOR / INIȚIATOR CONTRACT', 60, y);

    y += 38;
    ctx.font = '20px sans-serif';
    ctx.fillStyle = '#334155';
    ctx.fillText(`Nume: ${completedSession.senderName} (${completedSession.senderEmail})`, 60, y);
    y += 34;
    ctx.fillText(`Semnat la (UTC): ${formatUtc(completedSession.senderSignedAt, lang)}`, 60, y);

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
    ctx.fillText(`Nume: ${completedSession.partnerName} (${completedSession.partnerEmail})`, 60, y);
    y += 34;
    ctx.fillText(
      `Semnat la (UTC): ${
        completedSession.partnerSignedAt ? formatUtc(completedSession.partnerSignedAt, lang) : '-'
      }`,
      60,
      y
    );
    y += 34;
    ctx.fillStyle = '#047857';
    ctx.font = 'bold 19px sans-serif';
    ctx.fillText(`Autentificare: Cod OTP verificat (${completedSession.otpCode})`, 60, y);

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
      `Verificabil online la: https://notarhash.com (ID Contract: ${completedSession.contractId})`,
      85,
      y + 104
    );

    const auditPngDataUrl = canvas.toDataURL('image/png');
    setFinalAuditUrl(auditPngDataUrl);
// === SFARSIT BUCATA A ===

  // === START BUCATA B ===
    try {
      if (completedSession.fileDataUrl && completedSession.fileDataUrl.startsWith('data:application/pdf')) {
        const pdfLibUrl = 'https://esm.sh';
        const { PDFDocument, rgb, StandardFonts } = await import(/* @vite-ignore */ pdfLibUrl);

        const pdfBytes = await fetch(completedSession.fileDataUrl).then((r) => r.arrayBuffer());
        const pdfDoc = await PDFDocument.load(pdfBytes);
        const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
        const fontReg = await pdfDoc.embedFont(StandardFonts.Helvetica);

        const senderPng = await pdfDoc.embedPng(completedSession.senderSignatureDataUrl);
        const partnerPng = completedSession.partnerSignatureDataUrl
          ? await pdfDoc.embedPng(completedSession.partnerSignatureDataUrl)
          : null;
        const auditPng = await pdfDoc.embedPng(auditPngDataUrl);

        const pages = pdfDoc.getPages();
        const totalPages = pages.length;

        pages.forEach((page, idx) => {
          const { width } = page.getSize();
          const barH = 42;
          page.drawRectangle({
            x: 16,
            y: 10,
            width: width - 32,
            height: barH,
            color: rgb(0.96, 0.98, 0.97),
            borderColor: rgb(0.06, 0.72, 0.5),
            borderWidth: 0.8,
          });

          page.drawText(
            `NotarHash eIDAS · ID: ${completedSession.contractId} · Pag. ${idx + 1}/${totalPages}`,
            { x: 24, y: 37, size: 7.5, font: fontBold, color: rgb(0.06, 0.09, 0.16) }
          );
          page.drawText(
            `SHA-256: ${completedSession.fileHash.slice(0, 36)}... · UTC: ${completedSession.partnerSignedAt || completedSession.senderSignedAt}`,
            { x: 24, y: 25, size: 6.5, font: fontReg, color: rgb(0.2, 0.25, 0.33) }
          );
          page.drawText(
            `Semnat: ${completedSession.senderName} & ${completedSession.partnerName} (OTP verificat)`,
            { x: 24, y: 14, size: 6.5, font: fontBold, color: rgb(0.02, 0.47, 0.34) }
          );

          page.drawImage(senderPng, { x: width - 155, y: 14, width: 62, height: 32 });
          if (partnerPng) {
            page.drawImage(partnerPng, { x: width - 85, y: 14, width: 62, height: 32 });
          }
        });

        const auditPage = pdfDoc.addPage([595.28, 841.89]);
        auditPage.drawImage(auditPng, { x: 20, y: 20, width: 555, height: 740 });

        const signedPdfBytes = await pdfDoc.save();
        const blob = new Blob([signedPdfBytes], { type: 'application/pdf' });
        setFinalSignedPdfUrl(URL.createObjectURL(blob));
      }
    } catch {
      setFinalSignedPdfUrl(null);
    }
  };

  const handlePartnerSign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    setOtpError('');

    if (!otpInput.trim()) {
      setOtpError(isRo ? 'Introdu codul OTP primit de la expeditor.' : 'Please enter the OTP code.');
      return;
    }

    if (!hasDrawnRef.current) {
      setOtpError(isRo ? 'Te rugăm să desenezi semnătura în caseta albă.' : 'Please draw your signature first.');
      return;
    }

    setIsSubmitting(true);
    try {
      const partnerSig = canvasRef.current!.toDataURL('image/png');
      const res = await fetch('/api/contracts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'sign',
          contractId: session.contractId,
          otpCode: otpInput.trim(),
          partnerSignatureDataUrl: partnerSig,
        }),
      });
      const data = await res.json();

      if (!res.ok || !data?.ok) {
        setOtpError(data?.error || (isRo ? 'Cod OTP invalid sau eroare la semnare.' : 'Invalid OTP or signing error.'));
        return;
      }

      const updatedSession: ContractSession = data.session || {
        ...session,
        partnerSignedAt: new Date().toISOString(),
        partnerSignatureDataUrl: partnerSig,
      };
      setSession(updatedSession);
      await buildAuditCertificate(updatedSession);
      setStep('completed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyInviteDetails = () => {
    if (!session) return;
    const text = isRo
      ? `Bună ${session.partnerName},\n\nTe rog să semnezi documentul "${session.title}" pe NotarHash:\n1. Intră pe https://notarhash.com\n2. Apasă "Am primit un Contract de Semnat (Introdu ID)"\n3. ID Contract: ${session.contractId}\n4. Cod OTP de securitate: ${session.otpCode}`
      : `Hello ${session.partnerName},\n\nPlease sign the document "${session.title}" on NotarHash:\n1. Open https://notarhash.com\n2. Click "Received a Contract to Sign (Enter ID)"\n3. Contract ID: ${session.contractId}\n4. Security OTP Code: ${session.otpCode}`;
    navigator.clipboard.writeText(text);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const getWhatsAppUrl = () => {
    if (!session) return '#';
    const text = isRo
      ? `Bună ${session.partnerName}, intră pe https://notarhash.com -> apasă "Am primit un Contract de Semnat (Introdu ID)" -> ID Contract: ${session.contractId} · Cod OTP: ${session.otpCode}`
      : `Hello ${session.partnerName}, open https://notarhash.com -> click "Received a Contract to Sign (Enter ID)" -> Contract ID: ${session.contractId} · OTP Code: ${session.otpCode}`;
    return `https://wa.me{encodeURIComponent(text)}`;
  };

  const getGmailUrl = () => {
    if (!session) return '#';
    const subject = isRo
      ? `Invitație semnare contract: ${session.title}`
      : `Contract signature request: ${session.title}`;
    const body = isRo
      ? `Bună ${session.partnerName},\n\n${session.senderName} te invită să semnezi electronic documentul "${session.title}".\n\n1. Intră pe https://notarhash.com\n2. Apasă butonul "Am primit un Contract de Semnat (Introdu ID)"\n3. Introdu ID Contract: ${session.contractId}\n4. Introdu codul OTP: ${session.otpCode}\n5. Desenează semnătura și descarcă Contractul PDF semnat.\n\nMulțumim,\nEchipa NotarHash`
      : `Hello ${session.partnerName},\n\n${session.senderName} invited you to sign "${session.title}".\n\n1. Open https://notarhash.com\n2. Click "Received a Contract to Sign (Enter ID)"\n3. Enter Contract ID: ${session.contractId}\n4. Enter OTP code: ${session.otpCode}\n5. Draw your signature and download the signed PDF.\n\nThank you,\nNotarHash`;
    return `https://google.com{encodeURIComponent(
      session.partnerEmail
    )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };
// === SFARSIT BUCATA B ===
// === START BUCATA C ===
  return (
    <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl sm:p-8">
      {step === 'loading' && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Loader2 className="h-10 w-10 animate-spin text-emerald-600" />
          <p className="mt-4 text-base font-medium text-slate-700">
            {isRo ? 'Se încarcă sesiunea de semnare...' : 'Loading signing session...'}
          </p>
        </div>
      )}

      {step === 'lookup' && (
        <div className="space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900">
                {isRo ? 'Deschide Contractul pentru Semnare' : 'Open Contract for Signing'}
              </h3>
              <p className="text-sm text-slate-500">
                {isRo
                  ? 'Introdu ID-ul Contractului primit pe email sau WhatsApp.'
                  : 'Enter the Contract ID received via email or WhatsApp.'}
              </p>
            </div>
          </div>

          {otpError && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{otpError}</div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadContractById(lookupId);
            }}
            className="space-y-4"
          >
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                {isRo ? 'ID Contract (ex: NH-2026-...)' : 'Contract ID (e.g. NH-2026-...)'}
              </label>
              <input
                type="text"
                value={lookupId}
                onChange={(e) => setLookupId(e.target.value)}
                placeholder="NH-..."
                className="w-full rounded-xl border border-slate-300 px-4 py-3 font-mono text-base focus:border-emerald-500 focus:outline-none"
                required
              />
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-base font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700"
            >
              <Search className="h-5 w-5" />
              {isRo ? 'Deschide Documentul' : 'Open Document'}
            </button>
          </form>
        </div>
      )}

      {step === 'create' && (
        <form onSubmit={handleCreateAndSend} className="space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <FileSignature className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900">
                {isRo ? 'Semnare Contract în 2 Părți (eIDAS)' : '2-Party Contract Signing (eIDAS)'}
              </h3>
              <p className="text-sm text-slate-500">
                {isRo
                  ? 'Încarcă documentul, semnează și trimite ID-ul și codul OTP partenerului.'
                  : 'Upload document, sign, and send the Contract ID and OTP code to your partner.'}
              </p>
            </div>
          </div>

          {otpError && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{otpError}</div>
          )}

          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                {isRo ? '1. Încarcă Documentul (PDF recomandat, max 10 MB)' : '1. Upload Document (PDF recommended, max 10 MB)'}
              </label>
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 transition hover:border-emerald-500 hover:bg-emerald-50/40">
                <Upload className="h-7 w-7 text-emerald-600" />
                <span className="mt-2 text-sm font-medium text-slate-700">
                  {fileResult ? fileResult.fileName : isRo ? 'Selectează fișierul contractului' : 'Select contract file'}
                </span>
                {fileResult && (
                  <span className="mt-1 font-mono text-xs text-emerald-700">
                    SHA-256: {fileResult.hash.slice(0, 20)}... ({formatFileSize(fileResult.fileSize, lang)})
                  </span>
                )}
                <input type="file" onChange={handleContractFile} className="hidden" required />
              </label>
              <label className="mt-3 mb-1.5 block text-sm font-semibold text-slate-700">
                {isRo ? 'Titlu Contract' : 'Contract Title'}
              </label>
              <input
                type="text"
                value={contractTitle}
                onChange={(e) => setContractTitle(e.target.value)}
                placeholder={isRo ? 'Ex: Contract Prestări Servicii #12' : 'e.g. Service Agreement #12'}
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {isRo ? 'Datele Tale (Expeditor)' : 'Your Details (Sender)'}
              </p>
              <input
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder={isRo ? 'Numele tău complet' : 'Your full name'}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                required
              />
              <input
                type="email"
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                placeholder={isRo ? 'Email-ul tău' : 'Your email'}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                required
              />
            </div>

            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {isRo ? 'Date Partener (Destinatar)' : 'Partner Details (Recipient)'}
              </p>
              <input
                type="text"
                value={partnerName}
                onChange={(e) => setPartnerName(e.target.value)}
                placeholder={isRo ? 'Nume partener' : 'Partner full name'}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                required
              />
              <input
                type="email"
                value={partnerEmail}
                onChange={(e) => setPartnerEmail(e.target.value)}
                placeholder={isRo ? 'Email partener' : 'Partner email'}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                required
              />
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-sm font-semibold text-slate-700">
                {isRo ? '2. Semnătura Ta Olografă Digitală' : '2. Your Digital Handwritten Signature'}
              </label>
              <button
                type="button"
                onClick={initCanvas}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800"
              >
                <Eraser className="h-3.5 w-3.5" />
                {isRo ? 'Șterge' : 'Clear'}
              </button>
            </div>
            <canvas
              ref={canvasRef}
              width={600}
              height={180}
              onMouseDown={startDraw}
              onMouseMove={draw}
              onMouseUp={endDraw}
              onMouseLeave={endDraw}
              onTouchStart={startDraw}
              onTouchMove={draw}
              onTouchEnd={endDraw}
              className="h-40 w-full cursor-crosshair touch-none rounded-xl border-2 border-slate-300 bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-base font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:opacity-60"
          >
            {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
            {isRo ? 'Semnează și Generează Invitația' : 'Sign & Generate Invitation'}
          </button>
        </form>
      )}

      {step === 'sent' && session && (
        <div className="space-y-6">
          <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
            <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
            <div>
              <p className="font-bold">
                {isRo ? 'Contract pregătit și semnat de tine!' : 'Contract prepared and signed by you!'}
              </p>
              <p className="text-sm text-emerald-800">
                {isRo


// === START CONTRACT 3A ===
  const [finalSignedPdfUrl, setFinalSignedPdfUrl] = useState<string | null>(null);

  const buildAuditCertificate = async (completedSession: ContractSession) => {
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
      `ID Contract: ${completedSession.contractId} · Conform Regulamentului UE 910/2014 (eIDAS) & Legea 214/2024`,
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
    ctx.fillText(`Titlu contract: ${completedSession.title}`, 60, y);
    y += 34;
    ctx.fillText(
      `Fișier original: ${completedSession.fileName} (${formatFileSize(completedSession.fileSize, lang)})`,
      60,
      y
    );
    y += 34;
    ctx.fillStyle = '#047857';
    ctx.font = 'bold 17px monospace';
    ctx.fillText(`Amprentă SHA-256: ${completedSession.fileHash}`, 60, y);

    const loadSig = (src: string): Promise<HTMLImageElement> =>
      new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(img);
        img.src = src;
      });

    const [senderImg, partnerImg] = await Promise.all([
      loadSig(completedSession.senderSignatureDataUrl),
      completedSession.partnerSignatureDataUrl
        ? loadSig(completedSession.partnerSignatureDataUrl)
        : Promise.resolve(null),
    ]);

    y += 80;
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('2. EXPEDITOR / INIȚIATOR CONTRACT', 60, y);

    y += 38;
    ctx.font = '20px sans-serif';
    ctx.fillStyle = '#334155';
    ctx.fillText(`Nume: ${completedSession.senderName} (${completedSession.senderEmail})`, 60, y);
    y += 34;
    ctx.fillText(`Semnat la (UTC): ${formatUtc(completedSession.senderSignedAt, lang)}`, 60, y);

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
    ctx.fillText(`Nume: ${completedSession.partnerName} (${completedSession.partnerEmail})`, 60, y);
    y += 34;
    ctx.fillText(
      `Semnat la (UTC): ${
        completedSession.partnerSignedAt ? formatUtc(completedSession.partnerSignedAt, lang) : '-'
      }`,
      60,
      y
    );
    y += 34;
    ctx.fillStyle = '#047857';
    ctx.font = 'bold 19px sans-serif';
    ctx.fillText(`Autentificare: Cod OTP verificat (${completedSession.otpCode})`, 60, y);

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
      `Verificabil online la: https://notarhash.com (ID Contract: ${completedSession.contractId})`,
      85,
      y + 104
    );

    const auditPngDataUrl = canvas.toDataURL('image/png');
    setFinalAuditUrl(auditPngDataUrl);
// === SFARSIT CONTRACT 3A ===

    // === START BUCATA B ===
    try {
      if (completedSession.fileDataUrl && completedSession.fileDataUrl.startsWith('data:application/pdf')) {
        const pdfLibUrl = 'https://esm.sh';
        const { PDFDocument, rgb, StandardFonts } = await import(/* @vite-ignore */ pdfLibUrl);

        const pdfBytes = await fetch(completedSession.fileDataUrl).then((r) => r.arrayBuffer());
        const pdfDoc = await PDFDocument.load(pdfBytes);
        const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
        const fontReg = await pdfDoc.embedFont(StandardFonts.Helvetica);

        const senderPng = await pdfDoc.embedPng(completedSession.senderSignatureDataUrl);
        const partnerPng = completedSession.partnerSignatureDataUrl
          ? await pdfDoc.embedPng(completedSession.partnerSignatureDataUrl)
          : null;
        const auditPng = await pdfDoc.embedPng(auditPngDataUrl);

        const pages = pdfDoc.getPages();
        const totalPages = pages.length;

        pages.forEach((page, idx) => {
          const { width } = page.getSize();
          const barH = 42;
          page.drawRectangle({
            x: 16,
            y: 10,
            width: width - 32,
            height: barH,
            color: rgb(0.96, 0.98, 0.97),
            borderColor: rgb(0.06, 0.72, 0.5),
            borderWidth: 0.8,
          });

          page.drawText(
            `NotarHash eIDAS · ID: ${completedSession.contractId} · Pag. ${idx + 1}/${totalPages}`,
            { x: 24, y: 37, size: 7.5, font: fontBold, color: rgb(0.06, 0.09, 0.16) }
          );
          page.drawText(
            `SHA-256: ${completedSession.fileHash.slice(0, 36)}... · UTC: ${completedSession.partnerSignedAt || completedSession.senderSignedAt}`,
            { x: 24, y: 25, size: 6.5, font: fontReg, color: rgb(0.2, 0.25, 0.33) }
          );
          page.drawText(
            `Semnat: ${completedSession.senderName} & ${completedSession.partnerName} (OTP verificat)`,
            { x: 24, y: 14, size: 6.5, font: fontBold, color: rgb(0.02, 0.47, 0.34) }
          );

          page.drawImage(senderPng, { x: width - 155, y: 14, width: 62, height: 32 });
          if (partnerPng) {
            page.drawImage(partnerPng, { x: width - 85, y: 14, width: 62, height: 32 });
          }
        });

        const auditPage = pdfDoc.addPage([595.28, 841.89]);
        auditPage.drawImage(auditPng, { x: 20, y: 20, width: 555, height: 740 });

        const signedPdfBytes = await pdfDoc.save();
        const blob = new Blob([signedPdfBytes], { type: 'application/pdf' });
        setFinalSignedPdfUrl(URL.createObjectURL(blob));
      }
    } catch {
      setFinalSignedPdfUrl(null);
    }
  };

  const handlePartnerSign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    setOtpError('');

    if (!otpInput.trim()) {
      setOtpError(isRo ? 'Introdu codul OTP primit de la expeditor.' : 'Please enter the OTP code.');
      return;
    }

    if (!hasDrawnRef.current) {
      setOtpError(isRo ? 'Te rugăm să desenezi semnătura în caseta albă.' : 'Please draw your signature first.');
      return;
    }

    setIsSubmitting(true);
    try {
      const partnerSig = canvasRef.current!.toDataURL('image/png');
      const res = await fetch('/api/contracts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'sign',
          contractId: session.contractId,
          otpCode: otpInput.trim(),
          partnerSignatureDataUrl: partnerSig,
        }),
      });
      const data = await res.json();

      if (!res.ok || !data?.ok) {
        setOtpError(data?.error || (isRo ? 'Cod OTP invalid sau eroare la semnare.' : 'Invalid OTP or signing error.'));
        return;
      }

      const updatedSession: ContractSession = data.session || {
        ...session,
        partnerSignedAt: new Date().toISOString(),
        partnerSignatureDataUrl: partnerSig,
      };
      setSession(updatedSession);
      await buildAuditCertificate(updatedSession);
      setStep('completed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyInviteDetails = () => {
    if (!session) return;
    const text = isRo
      ? `Bună ${session.partnerName},\n\nTe rog să semnezi documentul "${session.title}" pe NotarHash:\n1. Intră pe https://notarhash.com\n2. Apasă "Am primit un Contract de Semnat (Introdu ID)"\n3. ID Contract: ${session.contractId}\n4. Cod OTP de securitate: ${session.otpCode}`
      : `Hello ${session.partnerName},\n\nPlease sign the document "${session.title}" on NotarHash:\n1. Open https://notarhash.com\n2. Click "Received a Contract to Sign (Enter ID)"\n3. Contract ID: ${session.contractId}\n4. Security OTP Code: ${session.otpCode}`;
    navigator.clipboard.writeText(text);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const getWhatsAppUrl = () => {
    if (!session) return '#';
    const text = isRo
      ? `Bună ${session.partnerName}, intră pe https://notarhash.com -> apasă "Am primit un Contract de Semnat (Introdu ID)" -> ID Contract: ${session.contractId} · Cod OTP: ${session.otpCode}`
      : `Hello ${session.partnerName}, open https://notarhash.com -> click "Received a Contract to Sign (Enter ID)" -> Contract ID: ${session.contractId} · OTP Code: ${session.otpCode}`;
    return `https://wa.me{encodeURIComponent(text)}`;
  };

  const getGmailUrl = () => {
    if (!session) return '#';
    const subject = isRo
      ? `Invitație semnare contract: ${session.title}`
      : `Contract signature request: ${session.title}`;
    const body = isRo
      ? `Bună ${session.partnerName},\n\n${session.senderName} te invită să semnezi electronic documentul "${session.title}".\n\n1. Intră pe https://notarhash.com\n2. Apasă butonul "Am primit un Contract de Semnat (Introdu ID)"\n3. Introdu ID Contract: ${session.contractId}\n4. Introdu codul OTP: ${session.otpCode}\n5. Desenează semnătura și descarcă Contractul PDF semnat.\n\nMulțumim,\nEchipa NotarHash`
      : `Hello ${session.partnerName},\n\n${session.senderName} invited you to sign "${session.title}".\n\n1. Open https://notarhash.com\n2. Click "Received a Contract to Sign (Enter ID)"\n3. Enter Contract ID: ${session.contractId}\n4. Enter OTP code: ${session.otpCode}\n5. Draw your signature and download the signed PDF.\n\nThank you,\nNotarHash`;
    return `https://google.com{encodeURIComponent(
      session.partnerEmail
    )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };
// === SFARSIT BUCATA B ===
// === START BUCATA C ===
  return (
    <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl sm:p-8">
      {step === 'loading' && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Loader2 className="h-10 w-10 animate-spin text-emerald-600" />
          <p className="mt-4 text-base font-medium text-slate-700">
            {isRo ? 'Se încarcă sesiunea de semnare...' : 'Loading signing session...'}
          </p>
        </div>
      )}

      {step === 'lookup' && (
        <div className="space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900">
                {isRo ? 'Deschide Contractul pentru Semnare' : 'Open Contract for Signing'}
              </h3>
              <p className="text-sm text-slate-500">
                {isRo
                  ? 'Introdu ID-ul Contractului primit pe email sau WhatsApp.'
                  : 'Enter the Contract ID received via email or WhatsApp.'}
              </p>
            </div>
          </div>

          {otpError && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{otpError}</div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadContractById(lookupId);
            }}
            className="space-y-4"
          >
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                {isRo ? 'ID Contract (ex: NH-2026-...)' : 'Contract ID (e.g. NH-2026-...)'}
              </label>
              <input
                type="text"
                value={lookupId}
                onChange={(e) => setLookupId(e.target.value)}
                placeholder="NH-..."
                className="w-full rounded-xl border border-slate-300 px-4 py-3 font-mono text-base focus:border-emerald-500 focus:outline-none"
                required
              />
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-base font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700"
            >
              <Search className="h-5 w-5" />
              {isRo ? 'Deschide Documentul' : 'Open Document'}
            </button>
          </form>
        </div>
      )}

      {step === 'create' && (
        <form onSubmit={handleCreateAndSend} className="space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <FileSignature className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900">
                {isRo ? 'Semnare Contract în 2 Părți (eIDAS)' : '2-Party Contract Signing (eIDAS)'}
              </h3>
              <p className="text-sm text-slate-500">
                {isRo
                  ? 'Încarcă documentul, semnează și trimite ID-ul și codul OTP partenerului.'
                  : 'Upload document, sign, and send the Contract ID and OTP code to your partner.'}
              </p>
            </div>
          </div>

          {otpError && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{otpError}</div>
          )}

          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                {isRo ? '1. Încarcă Documentul (PDF recomandat, max 10 MB)' : '1. Upload Document (PDF recommended, max 10 MB)'}
              </label>
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 transition hover:border-emerald-500 hover:bg-emerald-50/40">
                <Upload className="h-7 w-7 text-emerald-600" />
                <span className="mt-2 text-sm font-medium text-slate-700">
                  {fileResult ? fileResult.fileName : isRo ? 'Selectează fișierul contractului' : 'Select contract file'}
                </span>
                {fileResult && (
                  <span className="mt-1 font-mono text-xs text-emerald-700">
                    SHA-256: {fileResult.hash.slice(0, 20)}... ({formatFileSize(fileResult.fileSize, lang)})
                  </span>
                )}
                <input type="file" onChange={handleContractFile} className="hidden" required />
              </label>
              <label className="mt-3 mb-1.5 block text-sm font-semibold text-slate-700">
                {isRo ? 'Titlu Contract' : 'Contract Title'}
              </label>
              <input
                type="text"
                value={contractTitle}
                onChange={(e) => setContractTitle(e.target.value)}
                placeholder={isRo ? 'Ex: Contract Prestări Servicii #12' : 'e.g. Service Agreement #12'}
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {isRo ? 'Datele Tale (Expeditor)' : 'Your Details (Sender)'}
              </p>
              <input
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder={isRo ? 'Numele tău complet' : 'Your full name'}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                required
              />
              <input
                type="email"
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                placeholder={isRo ? 'Email-ul tău' : 'Your email'}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                required
              />
            </div>

            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {isRo ? 'Date Partener (Destinatar)' : 'Partner Details (Recipient)'}
              </p>
              <input
                type="text"
                value={partnerName}
                onChange={(e) => setPartnerName(e.target.value)}
                placeholder={isRo ? 'Nume partener' : 'Partner full name'}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                required
              />
              <input
                type="email"
                value={partnerEmail}
                onChange={(e) => setPartnerEmail(e.target.value)}
                placeholder={isRo ? 'Email partener' : 'Partner email'}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                required
              />
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-sm font-semibold text-slate-700">
                {isRo ? '2. Semnătura Ta Olografă Digitală' : '2. Your Digital Handwritten Signature'}
              </label>
              <button
                type="button"
                onClick={initCanvas}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800"
              >
                <Eraser className="h-3.5 w-3.5" />
                {isRo ? 'Șterge' : 'Clear'}
              </button>
            </div>
            <canvas
              ref={canvasRef}
              width={600}
              height={180}
              onMouseDown={startDraw}
              onMouseMove={draw}
              onMouseUp={endDraw}
              onMouseLeave={endDraw}
              onTouchStart={startDraw}
              onTouchMove={draw}
              onTouchEnd={endDraw}
              className="h-40 w-full cursor-crosshair touch-none rounded-xl border-2 border-slate-300 bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-base font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:opacity-60"
          >
            {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
            {isRo ? 'Semnează și Generează Invitația' : 'Sign & Generate Invitation'}
          </button>
        </form>
      )}

      {step === 'sent' && session && (
        <div className="space-y-6">
          <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
            <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
            <div>
              <p className="font-bold">
                {isRo ? 'Contract pregătit și semnat de tine!' : 'Contract prepared and signed by you!'}
              </p>
              <p className="text-sm text-emerald-800">
                {isRo

                  // === START BUCATA D1 ===
      {step === 'partner_sign' && session && (
        <div className="space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900">
                {isRo ? 'Invitație la Semnare Electronică' : 'Electronic Signature Invitation'}
              </h3>
              <p className="text-sm text-slate-500">
                {isRo
                  ? `Inițiat de ${session.senderName} (${session.senderEmail})`
                  : `Initiated by ${session.senderName} (${session.senderEmail})`}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                {isRo ? 'Pasul 1 din 2 · Citește Documentul' : 'Step 1 of 2 · Read Document'}
              </span>
              {hasReadDocument && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  {isRo ? 'Document citit' : 'Document read'}
                </span>
              )}
            </div>

            <p className="mt-2 text-lg font-bold text-slate-900">{session.title}</p>
            <p className="mt-1 text-xs text-slate-600">
              {session.fileName} · {formatFileSize(session.fileSize, lang)}
            </p>
            <p className="mt-1 break-all font-mono text-[11px] text-emerald-700">SHA-256: {session.fileHash}</p>

            {session.fileDataUrl && (
              <div className="mt-4 space-y-3">
                {(session.fileDataUrl.startsWith('data:application/pdf') ||
                  session.fileDataUrl.startsWith('data:image/')) && (
                  <iframe
                    src={session.fileDataUrl}
                    title={session.title}
                    className="h-72 w-full rounded-lg border border-slate-300 bg-white"
                  />
                )}

                <div className="flex flex-wrap gap-3">
                  <a
                    href={session.fileDataUrl}
                    download={session.fileName}
                    onClick={() => setHasReadDocument(true)}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 shadow-sm transition hover:bg-slate-100"
                  >
                    <FileText className="h-4 w-4 text-emerald-600" />
                    {isRo ? 'Descarcă / Deschide Documentul' : 'Download / Open Document'}
                  </a>
                </div>
              </div>
            )}

            {!hasReadDocument && (
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => setHasReadDocument(true)}
                  className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800"
                >
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  {isRo ? 'Am citit documentul · Mergi la Semnare' : 'I have read the document · Proceed to Sign'}
                </button>
              </div>
            )}
          </div>

          {hasReadDocument && (
            <form onSubmit={handlePartnerSign} className="space-y-5 rounded-xl border-2 border-emerald-200 bg-white p-5">
              <span className="block text-xs font-bold uppercase tracking-wider text-emerald-700">
                {isRo ? 'Pasul 2 din 2 · Semnează, Certifică și Expediază' : 'Step 2 of 2 · Sign, Certify & Send'}
              </span>

              {otpError && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{otpError}</div>
              )}

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                  <KeyRound className="h-4 w-4 text-emerald-600" />
                  {isRo ? 'Introdu Codul OTP de Securitate' : 'Enter Security OTP Code'}
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value)}
                  placeholder="123456"
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 font-mono text-lg tracking-widest focus:border-emerald-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-sm font-semibold text-slate-700">
                    {isRo
                      ? 'Semnătura Ta (Desenează cu degetul sau mouse-ul)'
                      : 'Your Signature (Draw with finger or mouse)'}
                  </label>
                  <button
                    type="button"
                    onClick={initCanvas}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800"
                  >
                    <Eraser className="h-3.5 w-3.5" />
                    {isRo ? 'Șterge' : 'Clear'}
                  </button>
                </div>
                <canvas
                  ref={canvasRef}
                  width={600}
                  height={180}
                  onMouseDown={startDraw}
                  onMouseMove={draw}
                  onMouseUp={endDraw}
                  onMouseLeave={endDraw}
                  onTouchStart={startDraw}
                  onTouchMove={draw}
                  onTouchEnd={endDraw}
                  className="h-40 w-full cursor-crosshair touch-none rounded-xl border-2 border-slate-300 bg-white"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-base font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:opacity-60"
              >
                {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <CheckCircle2 className="h-5 w-5" />}
                {isRo ? 'Semnează, Certifică și Finalizează' : 'Sign, Certify & Complete'}
              </button>
            </form>
          )}
        </div>
      )}
// === SFARSIT BUCATA D1 ===

               // === START BUCATA D2 ===
      {step === 'completed' && session && (
        <div className="space-y-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-slate-900">
              {isRo ? 'Contract Semnat de Ambele Părți!' : 'Contract Signed by Both Parties!'}
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              {isRo
                ? 'Fiecare pagină a fost certificată cu ID-ul contractului, hash SHA-256 și ambele semnături.'
                : 'Every page has been certified with Contract ID, SHA-256 hash, and both signatures.'}
            </p>
          </div>

          <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            {finalSignedPdfUrl && (
              <a
                href={finalSignedPdfUrl}
                download={`Contract-Semnat-${session.contractId}.pdf`}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-base font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700"
              >
                <Download className="h-5 w-5" />
                {isRo ? 'Descarcă Contractul PDF Semnat (Toate Paginile)' : 'Download Signed PDF Contract (All Pages)'}
              </a>
            )}

            {finalAuditUrl && (
              <a
                href={finalAuditUrl}
                download={`Certificat-Audit-${session.contractId}.png`}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-bold text-slate-800 transition hover:bg-slate-50"
              >
                <Download className="h-4 w-4 text-emerald-600" />
                {isRo ? 'Descarcă Certificat Audit (PNG)' : 'Download Audit Certificate (PNG)'}
              </a>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-left">
            <p className="text-xs font-bold uppercase text-slate-500">
              {isRo ? 'Trimite confirmarea către expeditor' : 'Notify sender of completion'}
            </p>
            <div className="mt-3 flex flex-wrap gap-3">
              <a
                href={`https://wa.me{encodeURIComponent(
                  isRo
                    ? `Bună ${session.senderName}, am semnat contractul "${session.title}" (ID: ${session.contractId}) pe NotarHash! Îl poți descărca și tu de pe https://notarhash.com introducând ID-ul ${session.contractId}.`
                    : `Hello ${session.senderName}, I signed the contract "${session.title}" (ID: ${session.contractId}) on NotarHash! You can download it at https://notarhash.com with ID ${session.contractId}.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-xs font-bold text-white hover:bg-green-700"
              >
                <MessageCircle className="h-4 w-4" />
                {isRo ? 'Anunță Expeditorul pe WhatsApp' : 'Notify Sender on WhatsApp'}
              </a>
              <button
                type="button"
                onClick={() =>
                  window.open(
                    `https://google.com{encodeURIComponent(
                      session.senderEmail
                    )}&su=${encodeURIComponent(
                      isRo ? `Contract semnat: ${session.title}` : `Contract signed: ${session.title}`
                    )}&body=${encodeURIComponent(
                      isRo
                        ? `Bună ${session.senderName},\n\nAm semnat electronic contractul "${session.title}" (ID: ${session.contractId}).\nPoți descărca exemplarul final semnat pe fiecare pagină direct de pe https://notarhash.com -> "Am primit un Contract de Semnat (Introdu ID)" -> ${session.contractId}.\n\nMulțumesc,\n${session.partnerName}`
                        : `Hello ${session.senderName},\n\nI electronically signed "${session.title}" (ID: ${session.contractId}).\nYou can download the final signed PDF at https://notarhash.com using ID ${session.contractId}.\n\nThank you,\n${session.partnerName}`
                    )}`,
                    '_blank',
                    'noopener,noreferrer'
                  )
                }
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700"
              >
                <Mail className="h-4 w-4" />
                {isRo ? 'Anunță Expeditorul pe Gmail' : 'Notify Sender on Gmail'}
              </button>
            </div>
          </div>

          {finalAuditUrl && (
            <img
              src={finalAuditUrl}
              alt="Certificat de Audit NotarHash"
              className="mx-auto max-h-96 rounded-xl border border-slate-200 shadow-md"
            />
          )}
        </div>
      )}
    </div>
  );
}
// === SFARSIT BUCATA D2 ===
 
