import React, { useState, useRef, useEffect } from 'react';
import {
  FileSignature,
  Upload,
  Send,
  CheckCircle2,
  Copy,
  Check,
  Eraser,
  Loader2,
  ShieldCheck,
  Search,
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import {
  computeSha256,
  formatFileSize,
  generateCertificateId,
  type HashResult,
} from '@/lib/hash';
import type { ContractAuditInput } from '@/lib/contractPdf';
import ContractPartnerView from './ContractPartnerView';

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
  const [pdfPageCount, setPdfPageCount] = useState<number | null>(null);
  const [contractTitle, setContractTitle] = useState('');
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [partnerName, setPartnerName] = useState('');
  const [partnerEmail, setPartnerEmail] = useState('');
  const [session, setSession] = useState<ContractAuditInput | null>(null);
  const [otpError, setOtpError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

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
        setStep(data.session.partnerSignedAt ? 'completed' : 'partner_sign');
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
    if (step === 'create') {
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

  const handleContractFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      alert(
        isRo
          ? 'Fișierul depășește limita maximă de 15 MB (până la 150 pagini PDF).'
          : 'File exceeds the 15 MB maximum limit (up to 150 PDF pages).'
      );
      return;
    }
    const res = await computeSha256(file);
    setFileResult(res);
    setPdfPageCount(null);
    if (!contractTitle) {
      setContractTitle(file.name.replace(/\.[^/.]+$/, ''));
    }
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        const dataUrl = reader.result;
        if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
          try {
            const pdfLibUrl = ['https://esm.sh', 'pdf-lib@1.17.1'].join('/');
            const { PDFDocument } = await import(/* @vite-ignore */ pdfLibUrl);
            const pdfBytes = await fetch(dataUrl).then((r) => r.arrayBuffer());
            const pdfDoc = await PDFDocument.load(pdfBytes);
            const pages = pdfDoc.getPageCount();
            if (pages > 150) {
              alert(
                isRo
                  ? `Acest PDF are ${pages} pagini. Limita maximă este de 150 de pagini (Pachet Caiet de Sarcini / Extins · 179 LEI). Te rugăm să împarți documentul.`
                  : `This PDF has ${pages} pages. Maximum limit is 150 pages (Extended Plan · 179 LEI). Please split the document.`
              );
              setFileResult(null);
              setFileDataUrl(null);
              setPdfPageCount(null);
              return;
            }
            setPdfPageCount(pages);
          } catch {
            setPdfPageCount(null);
          }
        }
        setFileDataUrl(dataUrl);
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

      const newSession: ContractAuditInput = {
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

  const copyInviteDetails = () => {
    if (!session) return;
    const text = isRo
      ? `Bună ${session.partnerName},\n\nTe rog să semnezi electronic documentul "${session.title}" pe NotarHash:\n1. Intră pe https://notarhash.com\n2. Apasă butonul „Am primit un Contract de Semnat (Introdu ID)”\n3. Introdu ID Contract: ${session.contractId}\n4. Citește documentul și introdu Codul OTP: ${session.otpCode}\n5. Desenează semnătura și salvează Contractul PDF semnat pe fiecare pagină.`
      : `Hello ${session.partnerName},\n\nPlease electronically sign "${session.title}" on NotarHash:\n1. Open https://notarhash.com\n2. Click "Received a Contract to Sign (Enter ID)"\n3. Enter Contract ID: ${session.contractId}\n4. Read the document and enter OTP Code: ${session.otpCode}\n5. Draw your signature and save the signed PDF contract.`;
    navigator.clipboard.writeText(text);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 3000);
  };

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
                  ? 'Încarcă documentul PDF (până la 150 pagini / max. 15 MB), semnează și trimite codul OTP.'
                  : 'Upload PDF document (up to 150 pages / max. 15 MB), sign, and send OTP code.'}
              </p>
            </div>
          </div>

          {otpError && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{otpError}</div>
          )}

          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                {isRo
                  ? '1. Încarcă Documentul PDF (max. 150 pagini · 15 MB)'
                  : '1. Upload PDF Document (max. 150 pages · 15 MB)'}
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
                {pdfPageCount !== null && (
                  <span className="mt-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
                    {isRo
                      ? `${pdfPageCount} pagini detectate · Pachet aplicabil: ${
                          pdfPageCount <= 15
                            ? 'Contract Standard (39 LEI · max. 15 pag.)'
                            : pdfPageCount <= 50
                            ? 'Contract Business (89 LEI · max. 50 pag.)'
                            : 'Caiet de Sarcini / Extins (179 LEI · max. 150 pag.)'
                        }`
                      : `${pdfPageCount} pages detected · Applicable plan: ${
                          pdfPageCount <= 15
                            ? 'Standard Contract (39 LEI · max. 15 pages)'
                            : pdfPageCount <= 50
                            ? 'Business Contract (89 LEI · max. 50 pages)'
                            : 'Extended Document (179 LEI · max. 150 pages)'
                        }`}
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
                  ? `Copiază datele de mai jos și trimite-le către ${session.partnerName} pe email, WhatsApp sau SMS.`
                  : `Copy the details below and send them to ${session.partnerName} via email, WhatsApp, or SMS.`}
              </p>
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2.5">
                <span className="text-xs font-semibold text-slate-600">
                  {isRo ? 'ID Contract:' : 'Contract ID:'}
                </span>
                <span className="font-mono text-sm font-bold text-slate-900">{session.contractId}</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5">
                <span className="text-xs font-semibold text-amber-900">
                  {isRo ? 'Cod OTP:' : 'OTP Code:'}
                </span>
                <span className="font-mono text-base font-extrabold tracking-widest text-amber-900">
                  {session.otpCode}
                </span>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-3.5 text-xs leading-relaxed text-slate-700">
              <p className="mb-1.5 font-bold text-slate-900">
                {isRo ? 'Cum semnează destinatarul (3 pași simpli):' : 'How the recipient signs (3 simple steps):'}
              </p>
              <ol className="list-decimal space-y-1 pl-4">
                <li>
                  {isRo
                    ? 'Intră pe https://notarhash.com și apasă butonul „Am primit un Contract de Semnat (Introdu ID)”.'
                    : 'Opens https://notarhash.com and clicks "Received a Contract to Sign (Enter ID)".'}
                </li>
                <li>
                  {isRo
                    ? `Introduce ID-ul Contractului (${session.contractId}), citește documentul și apasă „Mergi la Semnare”.`
                    : `Enters the Contract ID (${session.contractId}), reads the document, and clicks "Proceed to Sign".`}
                </li>
                <li>
                  {isRo
                    ? `Introduce Codul OTP (${session.otpCode}), desenează semnătura și salvează Contractul PDF semnat pe fiecare pagină.`
                    : `Enters the OTP Code (${session.otpCode}), draws their signature, and saves the signed PDF contract.`}
                </li>
              </ol>
            </div>
          </div>

          <button
            type="button"
            onClick={copyInviteDetails}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-4 text-base font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700"
          >
            {copiedLink ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
            {copiedLink
              ? isRo
                ? 'Instrucțiunile + ID + OTP au fost copiate! Lipește-le în email sau WhatsApp'
                : 'Instructions + ID + OTP copied! Paste them in email or WhatsApp'
              : isRo
              ? 'Copiază Instrucțiunile + ID Contract + Cod OTP'
              : 'Copy Instructions + Contract ID + OTP Code'}
          </button>
        </div>
      )}

      {(step === 'partner_sign' || step === 'completed') && session && (
        <ContractPartnerView session={session} initialCompleted={step === 'completed'} />
      )}
    </div>
  );
}

