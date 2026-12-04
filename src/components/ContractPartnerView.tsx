import React, { useState, useRef, useEffect } from 'react';
import {
  CheckCircle2,
  Copy,
  Check,
  Eraser,
  Download,
  KeyRound,
  Loader2,
  FileText,
  ShieldCheck,
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { formatFileSize } from '@/lib/hash';
import { generateContractAuditAndPdf, type ContractAuditInput } from '@/lib/contractPdf';

interface PartnerViewProps {
  session: ContractAuditInput;
  initialCompleted?: boolean;
}

export default function ContractPartnerView({ session: initialSession, initialCompleted = false }: PartnerViewProps) {
  const { lang } = useLanguage();
  const isRo = lang === 'ro';

  const [session, setSession] = useState<ContractAuditInput>(initialSession);
  const [completed, setCompleted] = useState(initialCompleted);
  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedConfirm, setCopiedConfirm] = useState(false);
  const [hasReadDocument, setHasReadDocument] = useState(false);
  const [finalAuditUrl, setFinalAuditUrl] = useState<string | null>(null);
  const [finalSignedPdfUrl, setFinalSignedPdfUrl] = useState<string | null>(null);
  const [finalSignedPdfFile, setFinalSignedPdfFile] = useState<File | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef(false);
  const hasDrawnRef = useRef(false);

  const buildOutputs = async (targetSession: ContractAuditInput) => {
    const { auditPngUrl, signedPdfUrl, signedPdfFile } = await generateContractAuditAndPdf(targetSession, lang);
    setFinalAuditUrl(auditPngUrl);
    setFinalSignedPdfUrl(signedPdfUrl);
    setFinalSignedPdfFile(signedPdfFile);
  };

  useEffect(() => {
    if (initialCompleted) {
      buildOutputs(initialSession);
    }
  }, [initialCompleted]);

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
    if (!completed && hasReadDocument) {
      setTimeout(initCanvas, 60);
    }
  }, [completed, hasReadDocument]);

  const getCoords = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    if ('touches' in e) {
      const touch = e.touches[0];
      return { x: (touch.clientX - rect.left) * scaleX, y: (touch.clientY - rect.top) * scaleY };
    }
    return { x: (e.clientX - rect.left) * scaleX, y: (e.clientY - rect.top) * scaleY };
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

  const handleSavePdfOnDevice = async () => {
    if (
      finalSignedPdfFile &&
      typeof navigator !== 'undefined' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [finalSignedPdfFile] })
    ) {
      try {
        await navigator.share({
          files: [finalSignedPdfFile],
          title: `Contract-Semnat-${session.contractId}.pdf`,
        });
        return;
      } catch {
        // Fallback la descărcare clasică
      }
    }
    if (finalSignedPdfUrl) {
      const a = document.createElement('a');
      a.href = finalSignedPdfUrl;
      a.download = `Contract-Semnat-${session.contractId}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const handlePartnerSign = async (e: React.FormEvent) => {
    e.preventDefault();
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

      const updated: ContractAuditInput = data.session || {
        ...session,
        partnerSignedAt: new Date().toISOString(),
        partnerSignatureDataUrl: partnerSig,
      };
      setSession(updated);
      await buildOutputs(updated);
      setCompleted(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyCompletionDetails = () => {
    const text = isRo
      ? `Bună ${session.senderName},\n\nAm semnat electronic contractul "${session.title}" (ID: ${session.contractId}) pe NotarHash.\nPoți descărca exemplarul final (certificat pe fiecare pagină + Certificatul de Audit) intrând pe https://notarhash.com -> „Am primit un Contract de Semnat (Introdu ID)” -> ${session.contractId}.\n\nMulțumesc,\n${session.partnerName}`
      : `Hello ${session.senderName},\n\nI electronically signed "${session.title}" (ID: ${session.contractId}) on NotarHash.\nYou can download the final signed PDF at https://notarhash.com using ID ${session.contractId}.\n\nThank you,\n${session.partnerName}`;
    navigator.clipboard.writeText(text);
    setCopiedConfirm(true);
    setTimeout(() => setCopiedConfirm(false), 3000);
  };

  if (completed) {
    return (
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
            <button
              type="button"
              onClick={handleSavePdfOnDevice}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-base font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700"
            >
              <Download className="h-5 w-5" />
              {isRo ? 'Salvează Contractul PDF Semnat (Toate Paginile)' : 'Save Signed PDF Contract (All Pages)'}
            </button>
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

        <button
          type="button"
          onClick={copyCompletionDetails}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-5 py-3.5 text-sm font-bold text-emerald-900 transition hover:bg-emerald-100"
        >
          {copiedConfirm ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4 text-emerald-600" />}
          {copiedConfirm
            ? isRo
              ? 'Confirmarea + ID Contract au fost copiate! Trimite-le expeditorului'
              : 'Confirmation + Contract ID copied! Send to sender'
            : isRo
            ? 'Copiază Confirmarea + ID Contract pentru Expeditor'
            : 'Copy Confirmation + Contract ID for Sender'}
        </button>

        {finalAuditUrl && (
          <img
            src={finalAuditUrl}
            alt="Certificat de Audit NotarHash"
            className="mx-auto max-h-96 rounded-xl border border-slate-200 shadow-md"
          />
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-slate-900">
            {isRo ? 'Invitație la Semnare Electronică' : 'Electronic Signature Invitation'}
          </h3>
