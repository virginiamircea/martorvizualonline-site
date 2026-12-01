import { createContext, useContext, useState, type ReactNode } from 'react';

export type Lang = 'ro' | 'en';

export interface Translations {
  navHowItWorks: string;
  navVerify: string;
  navPricing: string;
  heroBadge: string;
  heroTitle: string;
  heroTitleHighlight: string;
  heroSubtitle: string;
  heroFeature1: string;
  heroFeature2: string;
  heroFeature3: string;
  dropzoneTitle: string;
  dropzoneSubtitle: string;
  dropzoneBrowse: string;
  dropzonePrivacy: string;
  computing: string;
  fileName: string;
  fileSize: string;
  fileHash: string;
  fileTimestamp: string;
  generateCert: string;
  certGenerated: string;
  certSaved: string;
  certExists: string;
  verifyTitle: string;
  verifySubtitle: string;
  verifyDropTitle: string;
  verifyDropSubtitle: string;
  verifyOr: string;
  verifyHashPlaceholder: string;
  verifyButton: string;
  verifyDropHere: string;
  verifyMatched: string;
  verifyNotMatched: string;
  verifyHashKnown: string;
  verifyHashUnknown: string;
  verifyRecordedOn: string;
  verifyCertId: string;
  verifyOriginalName: string;
  verifyNoMatchHint: string;
  pricingBadge: string;
  pricingTitle: string;
  pricingSubtitle: string;
  planFreeName: string;
  planFreePrice: string;
  planFreeUnit: string;
  planFreeFeatures: string[];
  planPayName: string;
  planPayPrice: string;
  planPayUnit: string;
  planPayFeatures: string[];
  planProName: string;
  planProPrice: string;
  planProUnit: string;
  planProFeatures: string[];
  planPopular: string;
  planCurrentPlan: string;
  planCta: string;
  pointsEarned: string;
  checkoutTitle: string;
  checkoutSubtitle: string;
  checkoutOrderSummary: string;
  checkoutProduct: string;
  checkoutPoints: string;
  checkoutTotal: string;
  checkoutCardLabel: string;
  checkoutCardPlaceholder: string;
  checkoutExpiry: string;
  checkoutCvc: string;
  checkoutPay: string;
  checkoutProcessing: string;
  checkoutSuccess: string;
  checkoutSuccessMsg: string;
  checkoutClose: string;
  checkoutDemoNote: string;
  dashboardTitle: string;
  dashboardSubtitle: string;
  dashboardPoints: string;
  dashboardPointsValue: string;
  dashboardCertifications: string;
  dashboardMemberSince: string;
  dashboardTier: string;
  dashboardTierName: string;
  dashboardHistory: string;
  dashboardNoHistory: string;
  dashboardFreeCert: string;
  dashboardHowEarn: string;
  dashboardEarn1: string;
  dashboardEarn2: string;
  dashboardEarn3: string;
  footerTagline: string;
  footerProduct: string;
  footerLegal: string;
  footerCompany: string;
  footerTerms: string;
  footerPrivacy: string;
  footerCompliance: string;
  footerDisclaimer: string;
  termsTitle: string;
  termsSections: { title: string; body: string }[];
  privacyTitle: string;
  privacySections: { title: string; body: string }[];
  close: string;
  switchTo: string;
}

const ro: Translations = {
  navHowItWorks: 'Cum funcționează',
  navVerify: 'Verifică un document',
  navPricing: 'Tarife',
  heroBadge: 'Conform eIDAS · Art. 282-284 CPC',
  heroTitle: 'Dată certă și dovadă criptografică pentru documentele tale,',
  heroTitleHighlight: 'în 10 secunde.',
  heroSubtitle:
    'Generează un Certificat Digital cu amprentă SHA-256 verificabilă conform Regulamentului UE eIDAS și Codului de Procedură Civilă. Fișierul tău nu părăsește niciodată dispozitivul.',
  heroFeature1: 'Procesare 100% locală',
  heroFeature2: 'Verificabil public, oricând',
  heroFeature3: 'Certificat PDF instant',
  dropzoneTitle: 'Trage fișierul aici',
  dropzoneSubtitle: 'sau fă clic pentru a selecta orice fișier',
  dropzoneBrowse: 'Selectează fișier',
  dropzonePrivacy: 'Fișierul tău nu părăsește niciodată dispozitivul.',
  computing: 'Se calculează amprenta criptografică…',
  fileName: 'Nume fișier',
  fileSize: 'Dimensiune',
  fileHash: 'Amprentă SHA-256',
  fileTimestamp: 'Data înregistrării (UTC)',
  generateCert: 'Generează Certificat Digital PDF',
  certGenerated: 'Certificat digital generat și descărcat.',
  certSaved: 'Înregistrat public în registrul de verificare NotarHash.',
  certExists: 'Acest fișier este deja înregistrat în registrul NotarHash.',
  verifyTitle: 'Verifică un Document',
  verifySubtitle:
    'Încarcă fișierul original sau lipește amprenta SHA-256 pentru a confirma autenticitatea și integritatea sa împotriva registrului public NotarHash.',
  verifyDropTitle: 'Încarcă fișierul original',
  verifyDropSubtitle: 'amprenta va fi calculată local, în browserul tău',
  verifyOr: 'sau',
  verifyHashPlaceholder: 'Lipește aici amprenta SHA-256 (64 de caractere hexazecimale)…',
  verifyButton: 'Verifică integritatea',
  verifyDropHere: 'Trage fișierul aici',
  verifyMatched: 'DOCUMENT AUTENTIC ȘI NEMODIFICAT',
  verifyNotMatched: 'DOCUMENT NEDOVCIT SAU MODIFICAT',
  verifyHashKnown: 'Amprenta SHA-256 corespunde unei înregistrări certificate în registrul NotarHash.',
  verifyHashUnknown:
    'Amprenta SHA-256 NU corespunde niciunei înregistrări din registru. Documentul a fost modificat după certificare, nu a fost niciodată certificat, sau a fost certificat pe altă platformă.',
  verifyRecordedOn: 'Data înregistrării',
  verifyCertId: 'ID Certificat',
  verifyOriginalName: 'Nume fișier original',
  verifyNoMatchHint: 'Verifică dacă ai copiat amprenta complet, fără spații.',
  pricingBadge: 'Tarife transparente',
  pricingTitle: 'Alege planul potrivit',
  pricingSubtitle:
    'Fără costuri ascunse. Plătești per document sau te abonezi — fiecare certificare adună Puncte NH.',
  planFreeName: 'Gratuit (Test)',
  planFreePrice: '0 LEI',
  planFreeUnit: '',
  planFreeFeatures: [
    '1 certificare gratuită',
    '100 Puncte NH bonus',
    'Certificat PDF descărcabil',
    'Verificare publică inclusă',
  ],
  planPayName: 'Pay-As-You-Go',
  planPayPrice: '15 LEI',
  planPayUnit: '/ document',
  planPayFeatures: [
    'Certificat PDF instant',
    'Ancorare hash în registru',
    '50 Puncte NH per document',
    'Fără abonament, plătești la cerere',
  ],
  planProName: 'Pro Abonament',
  planProPrice: '60 LEI',
  planProUnit: '/ lună',
  planProFeatures: [
    '20 certificări incluse / lună',
    'Arhivă istoric complet',
    '300 Puncte NH / lună',
    'Suport prioritar',
  ],
  planPopular: 'Cel mai ales',
  planCurrentPlan: 'Plan activ',
  planCta: 'Alege planul',
  pointsEarned: 'Puncte NH',
  checkoutTitle: 'Finalizare comandă',
  checkoutSubtitle: 'Plată securizată prin Stripe',
  checkoutOrderSummary: 'Sumar comandă',
  checkoutProduct: 'Produs',
  checkoutPoints: 'Puncte NH primite',
  checkoutTotal: 'Total de plată',
  checkoutCardLabel: 'Date card',
  checkoutCardPlaceholder: '4242 4242 4242 4242',
  checkoutExpiry: 'MM/AA',
  checkoutCvc: 'CVC',
  checkoutPay: 'Plătește',
  checkoutProcessing: 'Se procesează plata…',
  checkoutSuccess: 'Plată aprobată',
  checkoutSuccessMsg: 'Tranzacția a fost procesată cu succes. Punctele NH au fost adăugate în contul tău.',
  checkoutClose: 'Închide',
  checkoutDemoNote: 'Previzualizare interfață Stripe — nu se procesează plăți reale.',
  dashboardTitle: 'Panou utilizator',
  dashboardSubtitle: 'Punctele de fidelitate NH și istoricul certificărilor tale.',
  dashboardPoints: 'Puncte NH disponibile',
  dashboardPointsValue: ' puncte',
  dashboardCertifications: 'Certificări',
  dashboardMemberSince: 'Membru din',
  dashboardTier: 'Nivel fidelitate',
  dashboardTierName: 'Argint',
  dashboardHistory: 'Istoric certificări',
  dashboardNoHistory: 'Nicio certificare încă. Încarcă primul tău fișier mai sus.',
  dashboardFreeCert: 'Certificare gratuită (Test)',
  dashboardHowEarn: 'Cum acumulezi puncte',
  dashboardEarn1: '+50 puncte per document plătit',
  dashboardEarn2: '+300 puncte lunar cu abonamentul Pro',
  dashboardEarn3: '+100 puncte bonus la înscriere',
  footerTagline:
    'Serviciu privat de infrastructură criptografică pentru dovada de existență și integritate a documentelor digitale.',
  footerProduct: 'Produs',
  footerLegal: 'Legal',
  footerCompany: 'Companie',
  footerTerms: 'Termeni și Condiții',
  footerPrivacy: 'Politica de Confidențialitate',
  footerCompliance: 'eIDAS · GDPR · CPC Art. 282-284',
  footerDisclaimer:
    'NotarHash este un serviciu privat de infrastructură criptografică. Nu substituie actele autentice notariale conform Legii nr. 36/1995.',
  termsTitle: 'Termeni și Condiții',
  termsSections: [
    {
      title: '1. Despre NotarHash',
      body: 'NotarHash.com este un serviciu privat de infrastructură criptografică care oferă amprentare criptografică SHA-256 și certificare digitală a datei de înregistrare. NotarHash NU este un notar public și nu prestează servicii notariale conform Legii nr. 36/1995 privind notarii publici și activitatea notarială. Serviciul nu substituie actele autentice notariale.',
    },
    {
      title: '2. Natura punctelor NH',
      body: 'Punctele NH reprezintă unități de fidelitate NON-MONETARE acordate utilizatorilor ca beneficiu de loialitate. Punctele NH NU constituie instrumente financiare în sensul Regulamentului (UE) 2023/1114 (MiCA), nu sunt cripto-active, nu sunt monedă electronică, NU pot fi cumpărate, vândute, schimbate între utilizatori sau convertite în bani. Punctele NH acordă doar reduceri și beneficii asupra serviciilor NotarHash și expiră la 12 luni de la acordare.',
    },
    {
      title: '3. Valoarea probatorie',
      body: 'Certificatul Digital emis de NotarHash atestă existența, integritatea și momentul înregistrării amprentei criptografice aferente unui fișier digital. Conform Regulamentului (UE) nr. 910/2014 (eIDAS), datele electronice nu pot fi refăcute ca probă doar din motivul că sunt în formă electronică. Conform Art. 282-284 din Codul de Procedură Civilă, înscrisurile în formă electronică sunt admise ca mijloace de probă. NotarHash nu garantează valoarea probatorie pe care instanța i-o va acorda într-un caz concret.',
    },
    {
      title: '4. Zero cunoștințe (Zero-Knowledge)',
      body: 'Fișierele utilizatorilor NU sunt transmise, stocate sau cunoscute de NotarHash. Toate calculele criptografice au loc exclusiv în browserul utilizatorului. NotarHash stochează doar amprenta SHA-256 (ireversibilă), numele și dimensiunea fișierului, precum și momentul înregistrării. Deoarece funcția hash este unilaterală, NotarHash nu poate reconstrui conținutul fișierului original.',
    },
    {
      title: '5. Limitarea răspunderii',
      body: 'Serviciul este oferit „ca atare" (as is). NotarHash nu răspunde pentru pierderi cauzate de utilizarea serviciului, pentru deciziile juridice luate pe baza certificatelor emise sau pentru imposibilitatea temporară de acces. Utilizatorul este singurul responsabil pentru veridicitatea datelor introduse și pentru păstrarea fișierului original.',
    },
    {
      title: '6. Legea aplicabilă',
      body: 'Prezenta aplica Legile României. Orice dispută va fi soluționată de instanțele competente din România. NotarHash își rezervă dreptul de a modifica acești termeni, notificând utilizatorii cu 30 de zile înainte.',
    },
  ],
  privacyTitle: 'Politica de Confidențialitate (Zero-Knowledge GDPR)',
  privacySections: [
    {
      title: '1. Principiul Zero-Knowledge',
      body: 'NotarHash funcționează pe principiul „zero-knowledge by design": nu putem accesa conținutul documentelor tale pentru că acesta nu ne este transmis niciodată. Calculul amprentei SHA-256 are loc integral în browserul tău, prin intermediul Web Crypto API. Fișierul nu părăsește dispozitivul tău.',
    },
    {
      title: '2. Ce date colectăm',
      body: 'Colectăm exclusiv: (a) amprenta criptografică SHA-256 a fișierului — un șir de 64 de caractere hexazecimale din care conținutul original NU poate fi reconstruit; (b) numele fișierului, dacă alegi să-l afișezi în certificat; (c) dimensiunea fișierului în octeți; (d) momentul exact (UTC) al înregistrării. Nu colectăm adresa IP a vizitatorului în scopuri de identificare, nu folosim cookie-uri de urmărire și nu vindem date către terți.',
    },
    {
      title: '3. Baza juridică (GDPR)',
      body: 'Prelucrarea datelor menționate mai sus se bazează pe art. 6 (1) (b) GDPR — executarea contractului la cererea utilizatorului — și pe art. 6 (1) (f) GDPR — interesul legitim de a menține un registru public de verificare a integrității. Fiind date tehnice ireversibile, nu permit identificarea conținutului documentelor.',
    },
    {
      title: '4. Drepturile tale',
      body: 'Conform GDPR ai dreptul de acces, rectificare, ștergere („dreptul de a fi uitat"), restricționare, portabilitate și opoziție. Pentru orice cerere legată de datele tale, scrie-ne la privacy@notarhash.com. Răspundem în maximum 30 de zile. Poți depune plângere la Autoritatea Națională de Supraveghere a Prelucrării Datelor cu Caracter Personal (ANSPDCP).',
    },
    {
      title: '5. Stocarea datelor',
      body: 'Înregistrările de certificate sunt stocate pe servere situate în Uniunea Europeană, protejate prin politici de acces la nivel de rând (RLS). Fișierele originale NU sunt stocate niciodată. Nu folosim subprocesori terți pentru conținutul documentelor — acesta nu ajunge niciodată la noi.',
    },
  ],
  close: 'Închide',
  switchTo: 'EN',
};

const en: Translations = {
  navHowItWorks: 'How it works',
  navVerify: 'Verify a document',
  navPricing: 'Pricing',
  heroBadge: 'eIDAS compliant · CPC Art. 282-284',
  heroTitle: 'Certified date and cryptographic proof for your documents,',
  heroTitleHighlight: 'in 10 seconds.',
  heroSubtitle:
    'Generate a Digital Certificate with a verifiable SHA-256 fingerprint in accordance with the EU eIDAS Regulation and the Civil Procedure Code. Your file never leaves your device.',
  heroFeature1: '100% local processing',
  heroFeature2: 'Publicly verifiable, anytime',
  heroFeature3: 'Instant PDF certificate',
  dropzoneTitle: 'Drop your file here',
  dropzoneSubtitle: 'or click to select any file',
  dropzoneBrowse: 'Select file',
  dropzonePrivacy: 'Your file never leaves your device.',
  computing: 'Computing cryptographic fingerprint…',
  fileName: 'File name',
  fileSize: 'Size',
  fileHash: 'SHA-256 Fingerprint',
  fileTimestamp: 'Registration date (UTC)',
  generateCert: 'Generate Digital Certificate PDF',
  certGenerated: 'Digital certificate generated and downloaded.',
  certSaved: 'Recorded publicly in the NotarHash verification registry.',
  certExists: 'This file is already registered in the NotarHash registry.',
  verifyTitle: 'Verify a Document',
  verifySubtitle:
    'Upload the original file or paste the SHA-256 fingerprint to confirm its authenticity and integrity against the public NotarHash registry.',
  verifyDropTitle: 'Upload the original file',
  verifyDropSubtitle: 'the fingerprint is computed locally, in your browser',
  verifyOr: 'or',
  verifyHashPlaceholder: 'Paste the SHA-256 fingerprint here (64 hexadecimal characters)…',
  verifyButton: 'Verify integrity',
  verifyDropHere: 'Drop file here',
  verifyMatched: 'DOCUMENT AUTHENTIC AND UNMODIFIED',
  verifyNotMatched: 'DOCUMENT UNPROVEN OR MODIFIED',
  verifyHashKnown: 'The SHA-256 fingerprint matches a certified record in the NotarHash registry.',
  verifyHashUnknown:
    'The SHA-256 fingerprint does NOT match any registry record. The document was modified after certification, was never certified, or was certified on another platform.',
  verifyRecordedOn: 'Recorded on',
  verifyCertId: 'Certificate ID',
  verifyOriginalName: 'Original file name',
  verifyNoMatchHint: 'Check that you copied the full fingerprint, without extra spaces.',
  pricingBadge: 'Transparent pricing',
  pricingTitle: 'Choose the right plan',
  pricingSubtitle:
    'No hidden costs. Pay per document or subscribe — every certification earns NH Points.',
  planFreeName: 'Free (Test)',
  planFreePrice: '0 EUR',
  planFreeUnit: '',
  planFreeFeatures: [
    '1 free certification',
    '100 bonus NH Points',
    'Downloadable PDF certificate',
    'Public verification included',
  ],
  planPayName: 'Pay-As-You-Go',
  planPayPrice: '3 EUR',
  planPayUnit: ' / document',
  planPayFeatures: [
    'Instant PDF certificate',
    'Hash anchoring in registry',
    '50 NH Points per document',
    'No subscription, pay on demand',
  ],
  planProName: 'Pro Subscription',
  planProPrice: '12 EUR',
  planProUnit: ' / month',
  planProFeatures: [
    '20 certifications included / month',
    'Full history archive',
    '300 NH Points / month',
    'Priority support',
  ],
  planPopular: 'Most popular',
  planCurrentPlan: 'Active plan',
  planCta: 'Choose plan',
  pointsEarned: 'NH Points',
  checkoutTitle: 'Checkout',
  checkoutSubtitle: 'Secure payment via Stripe',
  checkoutOrderSummary: 'Order summary',
  checkoutProduct: 'Product',
  checkoutPoints: 'NH Points received',
  checkoutTotal: 'Total due',
  checkoutCardLabel: 'Card details',
  checkoutCardPlaceholder: '4242 4242 2424 4242',
  checkoutExpiry: 'MM/YY',
  checkoutCvc: 'CVC',
  checkoutPay: 'Pay',
  checkoutProcessing: 'Processing payment…',
  checkoutSuccess: 'Payment approved',
  checkoutSuccessMsg: 'The transaction was processed successfully. NH Points were added to your account.',
  checkoutClose: 'Close',
  checkoutDemoNote: 'Stripe interface preview — no real payments are processed.',
  dashboardTitle: 'User dashboard',
  dashboardSubtitle: 'Your NH loyalty points and certification history.',
  dashboardPoints: 'Available NH Points',
  dashboardPointsValue: ' points',
  dashboardCertifications: 'Certifications',
  dashboardMemberSince: 'Member since',
  dashboardTier: 'Loyalty tier',
  dashboardTierName: 'Silver',
  dashboardHistory: 'Certification history',
  dashboardNoHistory: 'No certifications yet. Upload your first file above.',
  dashboardFreeCert: 'Free certification (Test)',
  dashboardHowEarn: 'How you earn points',
  dashboardEarn1: '+50 points per paid document',
  dashboardEarn2: '+300 points monthly with the Pro plan',
  dashboardEarn3: '+100 bonus points at signup',
  footerTagline:
    'Private cryptographic infrastructure service for proof of existence and integrity of digital documents.',
  footerProduct: 'Product',
  footerLegal: 'Legal',
  footerCompany: 'Company',
  footerTerms: 'Terms and Conditions',
  footerPrivacy: 'Privacy Policy',
  footerCompliance: 'eIDAS · GDPR · CPC Art. 282-284',
  footerDisclaimer:
    'NotarHash is a private cryptographic infrastructure service. It does not substitute authentic notarial deeds under Law no. 36/1995.',
  termsTitle: 'Terms and Conditions',
  termsSections: [
    {
      title: '1. About NotarHash',
      body: 'NotarHash.com is a private cryptographic infrastructure service providing SHA-256 cryptographic timestamping and digital certification of registration dates. NotarHash is NOT a public notary and does not provide notarial services under Law no. 36/1995 on public notaries. The service does not substitute authentic notarial deeds.',
    },
    {
      title: '2. Nature of NH Points',
      body: 'NH Points are NON-MONETARY loyalty units granted to users as a loyalty benefit. NH Points do NOT constitute financial instruments within the meaning of Regulation (EU) 2023/1114 (MiCA), are not crypto-assets, are not electronic money, cannot be bought, sold, exchanged between users or converted into money. NH Points only grant discounts and benefits on NotarHash services and expire 12 months after being granted.',
    },
    {
      title: '3. Evidentiary value',
      body: "The Digital Certificate issued by NotarHash attests to the existence, integrity and registration moment of the cryptographic fingerprint of a digital file. Under Regulation (EU) No 910/2014 (eIDAS), electronic data must not be denied legal effect solely because it is in electronic form. Under Art. 282-284 of the Civil Procedure Code, documents in electronic form are admitted as means of evidence. NotarHash does not guarantee the evidentiary weight a court will assign to its certificates in a specific case.",
    },
    {
      title: '4. Zero-Knowledge',
      body: 'User files are NOT transmitted, stored or known to NotarHash. All cryptographic computations take place exclusively in the user\'s browser. NotarHash stores only the SHA-256 fingerprint (irreversible), the file name and size, and the registration moment. Because the hash function is one-way, NotarHash cannot reconstruct the content of the original file.',
    },
    {
      title: '5. Limitation of liability',
      body: 'The service is provided "as is". NotarHash is not liable for losses caused by use of the service, for legal decisions taken based on issued certificates, or for temporary unavailability. The user is solely responsible for the truthfulness of the data entered and for keeping the original file.',
    },
    {
      title: '6. Governing law',
      body: 'These terms are governed by the laws of Romania. Any dispute will be resolved by the competent courts of Romania. NotarHash may amend these terms with 30 days notice to users.',
    },
  ],
  privacyTitle: 'Privacy Policy (Zero-Knowledge GDPR)',
  privacySections: [
    {
      title: '1. The Zero-Knowledge principle',
      body: 'NotarHash operates on a "zero-knowledge by design" principle: we cannot access the content of your documents because it is never transmitted to us. The SHA-256 fingerprint is computed entirely in your browser via the Web Crypto API. The file never leaves your device.',
    },
    {
      title: '2. What data we collect',
      body: 'We collect exclusively: (a) the SHA-256 cryptographic fingerprint of the file — a 64-character hexadecimal string from which the original content CANNOT be reconstructed; (b) the file name, if you choose to display it on the certificate; (c) the file size in bytes; (d) the exact moment (UTC) of registration. We do not collect visitor IP addresses for identification, we use no tracking cookies and we do not sell data to third parties.',
    },
    {
      title: '3. Legal basis (GDPR)',
      body: 'Processing of the above data is based on Art. 6 (1) (b) GDPR — performance of the contract requested by the user — and Art. 6 (1) (f) GDPR — legitimate interest in maintaining a public integrity verification registry. As irreversible technical data, they do not allow identification of document content.',
    },
    {
      title: '4. Your rights',
      body: 'Under the GDPR you have the right of access, rectification, erasure ("right to be forgotten"), restriction, portability and objection. For any request regarding your data, write to privacy@notarhash.com. We respond within 30 days. You may lodge a complaint with your national data protection authority.',
    },
    {
      title: '5. Data storage',
      body: 'Certificate records are stored on servers located in the European Union, protected by row-level access policies. Original files are NEVER stored. We use no third-party sub-processors for document content — it never reaches us.',
    },
  ],
  close: 'Close',
  switchTo: 'EN',
};

const dictionaries: Record<Lang, Translations> = { ro, en };

interface LangContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: Translations;
}

const LangContext = createContext<LangContextValue>({
  lang: 'ro',
  setLang: () => {},
  t: ro,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>('ro');
  return (
    <LangContext.Provider value={{ lang, setLang, t: dictionaries[lang] }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LangContext);
}
