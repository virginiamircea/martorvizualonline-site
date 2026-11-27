export interface HashResult {
  fileName: string;
  fileSize: number;
  hash: string;
  timestampUtc: string;
}

export function formatFileSize(bytes: number, lang: 'ro' | 'en'): string {
  const units = lang === 'ro' ? ['octeți', 'KB', 'MB', 'GB'] : ['bytes', 'KB', 'MB', 'GB'];
  if (bytes === 0) return `0 ${units[0]}`;
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), 3);
  const value = bytes / Math.pow(1024, i);
  const formatted = i === 0 ? String(bytes) : value.toFixed(2);
  return `${formatted} ${units[i]}`;
}

export function formatUtc(iso: string, lang: 'ro' | 'en'): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  const date = `${pad(d.getUTCDate())}.${pad(d.getUTCMonth() + 1)}.${d.getUTCFullYear()}`;
  const time = `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
  return lang === 'ro' ? `${date}, ora ${time} UTC` : `${date} at ${time} UTC`;
}

export async function computeSha256(file: File): Promise<HashResult> {
  const buffer = await file.arrayBuffer();
  const digest = await crypto.subtle.digest('SHA-256', buffer);
  const hash = Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return {
    fileName: file.name,
    fileSize: file.size,
    hash,
    timestampUtc: new Date().toISOString(),
  };
}

export function isValidSha256(input: string): boolean {
  return /^[a-fA-F0-9]{64}$/.test(input.trim());
}

export function generateCertificateId(): string {
  const year = new Date().getUTCFullYear();
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  const arr = new Uint8Array(6);
  crypto.getRandomValues(arr);
  for (let i = 0; i < 6; i++) suffix += chars[arr[i] % chars.length];
  return `NH-${year}-${suffix}`;
}

export const CERTIFICATE_LEGAL_NOTICE_RO =
  'NOTĂ JURIDICĂ PRIVIND VALOAREA PROBATORIE: Prezentul Certificat Digital atestă existența, integritatea și momentul exact al înregistrării amprentei criptografice unice (SHA-256) aferente fișierului digital identificat mai sus. Conform Regulamentului (UE) nr. 910/2014 (eIDAS) privind nediscriminarea datelor electronice și Art. 282-284 din Codul de Procedură Civilă, înscrisurile în formă electronică sunt admise ca mijloace de probă. Orice modificare a unui singur bit din fișierul original invalidează amprenta SHA-256. Fișierul original nu a fost transmis și nu este stocat pe serverele NotarHash.com. Serviciu privat de infrastructură criptografică; nu substituie actele autentice notariale conform Legii nr. 36/1995.';
