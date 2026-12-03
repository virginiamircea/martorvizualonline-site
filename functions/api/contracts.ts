interface Env {
  CONTRACTS_KV: {
    get: (key: string) => Promise<string | null>;
    put: (key: string, value: string, options?: { expirationTtl?: number }) => Promise<void>;
  };
  RESEND_API_KEY?: string;
}

export const onRequestPost = async (context: { request: Request; env: Env }) => {
  const { request, env } = context;

  try {
    const body = (await request.json()) as any;
    const action = body?.action;

    if (!env.CONTRACTS_KV) {
      return new Response(
        JSON.stringify({ error: 'Baza de date CONTRACTS_KV nu este încă conectată în Cloudflare.' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 1. Creare contract de către expeditor
    if (action === 'create') {
      const session = body.session;
      if (!session?.contractId) {
        return new Response(JSON.stringify({ error: 'Date contract invalide.' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      // Salvăm în Cloudflare KV (păstrat 30 de zile)
      await env.CONTRACTS_KV.put(
        `contract:${session.contractId}`,
        JSON.stringify(session),
        { expirationTtl: 60 * 60 * 24 * 30 }
      );

      let emailSent = false;
      if (env.RESEND_API_KEY && session.partnerEmail) {
                const signUrl = `https://notarhash.com{session.contractId}`;
        const emailRes = await fetch('https://resend.com', {
        const signUrl = `https://notarhash.com{session.contractId}`;
        const emailRes = await fetch('https://resend.com', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${env.RESEND_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: 'NotarHash <onboarding@resend.dev>',
            to: [session.partnerEmail],
            subject: `Invitație semnare contract: ${session.title}`,
            html: `
              <div style="font-family: sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
                <h2 style="color: #0f172a; margin-top: 0;">Invitație la semnare electronică</h2>
                <p style="color: #334155;">Bună <strong>${session.partnerName}</strong>,</p>
                <p style="color: #334155;"><strong>${session.senderName}</strong> (${session.senderEmail}) ți-a trimis spre semnare documentul:</p>
                <div style="background: #f8fafc; padding: 14px; border-radius: 8px; margin: 16px 0;">
                  <strong>${session.title}</strong><br/>
                  <span style="font-size: 12px; color: #64748b;">Fișier: ${session.fileName}</span>
                </div>
                <p style="color: #334155;">Codul tău unic de securitate (OTP) este:</p>
                <div style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #059669; background: #ecfdf5; padding: 12px 20px; border-radius: 8px; display: inline-block;">
                  ${session.otpCode}
                </div>
                <p style="margin-top: 24px;">
                  <a href="${signUrl}" style="background: #10b981; color: #0f172a; text-decoration: none; font-weight: bold; padding: 14px 24px; border-radius: 8px; display: inline-block;">
                    Deschide și Semnează Documentul →
                  </a>
                </p>
                <p style="font-size: 12px; color: #64748b; margin-top: 24px;">
                  Semnătură electronică conformă Regulamentului UE 910/2014 (eIDAS) și Art. 282-284 Cod Procedură Civilă.
                </p>
              </div>
            `,
          }),
        });
        emailSent = emailRes.ok;
      }

      return new Response(JSON.stringify({ ok: true, emailSent }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // 2. Încărcare contract de către partener (de pe Android / alt PC)
    if (action === 'get') {
      const id = body.contractId;
      const raw = await env.CONTRACTS_KV.get(`contract:${id}`);
      if (!raw) {
        return new Response(JSON.stringify({ error: 'Contractul nu a fost găsit sau a expirat.' }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response(JSON.stringify({ ok: true, session: JSON.parse(raw) }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // 3. Semnare finală de către partener
    if (action === 'sign') {
      const { contractId, otpCode, partnerSignatureDataUrl } = body;
      const raw = await env.CONTRACTS_KV.get(`contract:${contractId}`);
      if (!raw) {
        return new Response(JSON.stringify({ error: 'Contractul nu a fost găsit.' }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      const session = JSON.parse(raw);
      if (String(otpCode).trim() !== String(session.otpCode).trim()) {
        return new Response(JSON.stringify({ error: 'Codul OTP introdus este incorect.' }), {
          status: 403,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      session.partnerSignedAt = new Date().toISOString();
      session.partnerSignatureDataUrl = partnerSignatureDataUrl;

      await env.CONTRACTS_KV.put(
        `contract:${contractId}`,
        JSON.stringify(session),
        { expirationTtl: 60 * 60 * 24 * 30 }
      );

      return new Response(JSON.stringify({ ok: true, session }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ error: 'Acțiune necunoscută.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err?.message || 'Eroare server.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
