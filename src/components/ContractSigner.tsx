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

export default function ContractSigner() {
  const { lang } = useLanguage();
  const isRo = lang === 'ro';

  const [step, setStep] = useState<'loading' | 'create' | 'sent' | 'partner_sign' | 'completed'>('create');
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
  const [emailAutoSent, setEmailAutoSent] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [finalAuditUrl, setFinalAuditUrl] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef(false);
  const hasDrawnRef = useRef(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const signId = params.get('sign');
    if (!signId) return;

    setStep('loading');
    fetch('/api/contracts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'get', contractId: signId }),
    })
      .then((res) => res.json())
      .then(async (data) => {
        if (data?.ok && data.session) {
          setSession(data.session);
          if (data.session.partnerSignedAt) {
            await buildAuditCertificate(data.session);
            setStep('completed');
          } else {
            setStep('partner_sign');
          }
        } else {
          setOtpError(data?.error || (isRo ? 'Contractul nu a fost găsit.' : 'Contract not found.'));
          setStep('create');
        }
      })
      .catch(() => {
        setStep('create');
      });
  }, []);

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
    if (step === 'create' || step === 'partner_sign') {
      setTimeout(initCanvas, 60);
    }
  }, [step]);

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

      setEmailAutoSent(Boolean(data.emailSent));
      setSession(newSession);
      setStep('sent');
    } finally {
      setIsSubmitting(false);
    }
  };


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
        img.src = src;
      });

    const [sig1, sig2] = await Promise.all([
      loadSig(completedSession.senderSignatureDataUrl),
      loadSig(completedSession.partnerSignatureDataUrl!),
    ]);

    y += 80;
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('2. EXPEDITOR (PARTEA 1)', 60, y);

    y += 38;
    ctx.font = '20px sans-serif';
    ctx.fillStyle = '#334155';
    ctx.fillText(`Nume: ${completedSession.senderName} · Email: ${completedSession.senderEmail}`, 60, y);
    y += 34;
    ctx.fillText(`Semnat la (UTC): ${formatUtc(completedSession.senderSignedAt, lang)}`, 60, y);

    y += 24;
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.strokeRect(60, y, 520, 170);
    ctx.drawImage(sig1, 65, y + 5, 510, 160);

    y += 235;
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('3. PARTENER SEMNATAR (PARTEA 2 — VALIDAT OTP)', 60, y);

    y += 38;
    ctx.font = '20px sans-serif';
    ctx.fillStyle = '#334155';
    ctx.fillText(`Nume: ${completedSession.partnerName} · Email: ${completedSession.partnerEmail}`, 60, y);
    y += 34;
    ctx.fillText(
      `Semnat la (UTC): ${formatUtc(completedSession.partnerSignedAt!, lang)} · Cod OTP verificat: ${completedSession.otpCode}`,
      60,
      y
    );

    y += 24;
    ctx.strokeRect(60, y, 520, 170);
    ctx.drawImage(sig2, 65, y + 5, 510, 160);

    y += 240;
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(60, y, 1120, 140);
    ctx.fillStyle = '#475569';
    ctx.font = '18px sans-serif';
    ctx.fillText(
      'Acest Certificat de Audit atestă consimțământul electronic al părților și integritatea criptografică a fișierului',
      85,
      y + 45
    );
    ctx.fillText(
      'conform Art. 25 alin. (1) Regulamentul UE 910/2014 (eIDAS) și Art. 282-284 Cod Procedură Civilă.',
      85,
      y + 80
    );
    ctx.fillText('Verificabil 24/7 pe https://notarhash.com', 85, y + 115);

    setFinalAuditUrl(canvas.toDataURL('image/png', 0.95));
  };

  const handlePartnerComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    if (!hasDrawnRef.current) {
      setOtpError(isRo ? 'Te rugăm să desenezi semnătura în caseta albă.' : 'Please draw your signature.');
      return;
    }

    setIsSubmitting(true);
    setOtpError('');
    try {
      const sigData = canvasRef.current!.toDataURL('image/png');
      const res = await fetch('/api/contracts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'sign',
          contractId: session.contractId,
          otpCode: otpInput.trim(),
          partnerSignatureDataUrl: sigData,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        setOtpError(data?.error || (isRo ? 'Cod OTP incorect.' : 'Invalid OTP code.'));
        return;
      }

      setSession(data.session);
      await buildAuditCertificate(data.session);
      setStep('completed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const shareUrl = session ? `https://notarhash.com{session.contractId}` : '';

  const copyShareDetails = () => {
    if (!session) return;
    const text = isRo
      ? `Bună ${session.partnerName}, te rog să semnezi contractul "${session.title}" pe NotarHash:\nLink: ${shareUrl}\nCod securitate OTP: ${session.otpCode}`
      : `Hi ${session.partnerName}, please sign "${session.title}" on NotarHash:\nLink: ${shareUrl}\nOTP Security Code: ${session.otpCode}`;
    navigator.clipboard.writeText(text);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  if (step === 'loading') {
    return (
      <div className="mt-8 flex items-center justify-center gap-3 py-10 text-amber-400">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span>{isRo ? 'Se încarcă contractul securizat...' : 'Loading secure contract...'}</span>
      </div>
    );
  }

  if (step === 'partner_sign' && session) {
      return (
    <form onSubmit={handleCreateAndSend} className="mt-6 space-y-5">
      <div>
        <label className="block text-xs font-semibold text-slate-300">
          {isRo ? '1. Încarcă contractul (PDF, DOCX, JPG — max 10 MB)' : '1. Upload contract (PDF, DOCX, JPG — max 10 MB)'}
        </label>
        <label className="mt-2 flex cursor-pointer items-center justify-center gap-3 rounded-xl border-2 border-dashed border-amber-500/60 bg-amber-500/10 p-5 text-sm font-semibold text-white hover:bg-amber-500/20">
          <Upload className="h-5 w-5 text-amber-400" />
          <span>
            {fileResult
              ? `${fileResult.fileName} (${formatFileSize(fileResult.fileSize, lang)})`
              : isRo
              ? 'Alege fișierul contractului'
              : 'Choose contract file'}
          </span>
          <input type="file" accept=".pdf,.doc,.docx,image/*" onChange={handleContractFile} required className="hidden" />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-slate-300">
            {isRo ? 'Numele tău / Firma (Expeditor)' : 'Your Name / Company (Sender)'}
          </label>
          <input
            type="text"
            required
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
            placeholder={isRo ? 'Ex: SC Exemplu SRL' : 'Ex: Acme Corp'}
            className="mt-1 w-full rounded-xl border border-slate-600 bg-slate-900 px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-300">
            {isRo ? 'Emailul tău' : 'Your Email'}
          </label>
          <input
            type="email"
            required
            value={senderEmail}
            onChange={(e) => setSenderEmail(e.target.value)}
            placeholder="office@firma.ro"
            className="mt-1 w-full rounded-xl border border-slate-600 bg-slate-900 px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-300">
            {isRo ? 'Nume Partener (Semnatar 2)' : 'Partner Name (Signer 2)'}
          </label>
          <input
            type="text"
            required
            value={partnerName}
            onChange={(e) => setPartnerName(e.target.value)}
            placeholder={isRo ? 'Ex: Ion Popescu' : 'Ex: John Doe'}
            className="mt-1 w-full rounded-xl border border-slate-600 bg-slate-900 px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-300">
            {isRo ? 'Email Partener' : 'Partner Email'}
          </label>
          <input
            type="email"
            required
            value={partnerEmail}
            onChange={(e) => setPartnerEmail(e.target.value)}
            placeholder="partener@client.ro"
            className="mt-1 w-full rounded-xl border border-slate-600 bg-slate-900 px-3.5 py-2.5 text-sm text-white"
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-slate-300">
            {isRo ? '2. Semnătura ta (desenează cu mouse-ul sau degetul):' : '2. Your signature (draw with mouse or finger):'}
          </label>
          <button
            type="button"
            onClick={initCanvas}
            className="inline-flex items-center gap-1 text-xs text-amber-400 hover:underline"
          >
            <Eraser className="h-3.5 w-3.5" />
            {isRo ? 'Șterge' : 'Clear'}
          </button>
        </div>
        <canvas
          ref={canvasRef}
          width={560}
          height={160}
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={endDraw}
          onMouseLeave={endDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={endDraw}
          className="mt-2 w-full cursor-crosshair touch-none rounded-xl border-2 border-amber-500/60 bg-white"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-6 py-4 text-base font-bold text-slate-950 shadow-lg hover:bg-amber-400"
      >
        <Send className="h-5 w-5" />
        {isSubmitting
          ? isRo
            ? 'Se salvează și se pregătește invitația...'
            : 'Saving and preparing invitation...'
          : isRo
          ? 'SEMNEAZĂ ȘI GENEREAZĂ INVITAȚIA PE EMAIL'
          : 'SIGN & GENERATE EMAIL INVITATION'}
      </button>
    </form>
  );
}
