import { createContext, useContext, useState, type ReactNode } from 'react';

export type Lang = 'ro' | 'en';

export function isMartorVizualDomain(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname.toLowerCase();
  return host.includes('martorvizual');
}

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

const isMv = isMartorVizualDomain();
const brandName = isMv ? 'MartorVizualOnline.ro' : 'NotarHash';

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
  certSaved: `Înregistrat public în registrul de verificare ${brandName}.`,
  certExists: `Acest fișier este deja înregistrat în registrul ${brandName}.`,
  verifyTitle: 'Verifică un Document',
  verifySubtitle: `Încarcă fișierul original sau lipește amprenta SHA-256 pentru a confirma autenticitatea și integritatea sa împotriva registrului public ${brandName}.`,
  verifyDropTitle: 'Încarcă fișierul original',
  verifyDropSubtitle: 'amprenta va fi calculată local, în browserul tău',
  verifyOr: 'sau',
  verifyHashPlaceholder: 'Lipește aici amprenta SHA-256 (64 de caractere hexazecimale)…',
  verifyButton: 'Verifică integritatea',
  verifyDropHere: 'Trage fișierul aici',
  verifyMatched: 'DOCUMENT AUTENTIC ȘI NEMODIFICAT',
  verifyNotMatched: 'DOCUMENT NEDOVEDIT SAU MODIFICAT',
  verifyHashKnown: `Amprenta SHA-256 corespunde unei înregistrări certificate în registrul ${brandName}.`,
  verifyHashUnknown:
    'Amprenta SHA-256 NU corespunde niciunei înregistrări din registru. Documentul a fost modificat după certificare, nu a fost niciodată certificat, sau a fost certificat pe altă platformă.',
  verifyRecordedOn: 'Data înregistrării',
  verifyCertId: 'ID Certificat',
  verifyOriginalName: 'Nume fișier original',
  verifyNoMatchHint: 'Verifică dacă ai copiat amprenta complet, fără spații.',
  pricingBadge: 'Tarife transparente',
  pricingTitle: 'Alege planul potrivit',
  pricingSubtitle:
    'Fără costuri ascunse. Plătești per document sau pachet — fiecare certificare adună Puncte.',
  planFreeName: 'Gratuit (Test)',
  planFreePrice: '0 LEI',
  planFreeUnit: '',
  planFreeFeatures: [
    '1 certificare gratuită',
    '100 Puncte bonus',
    'Certificat PDF descărcabil',
    'Verificare publică inclusă',
  ],
  planPayName: '1 Certificare Martor',
  planPayPrice: '15 LEI',
  planPayUnit: '/ document',
  planPayFeatures: [
    'Certificat PDF instant',
    'Ancorare hash în registru',
    '50 Puncte per document',
    'Fără abonament, plătești la cerere',
  ],
  planProName: 'Pachet 20 Certificări',
  planProPrice: '250 LEI',
  planProUnit: '/ 20 certificări (reducere 50 lei)',
  planProFeatures: [
    '20 certificări incluse (12,50 lei / buc.)',
    'Valabile fără termen de expirare',
    '300 Puncte bonus',
    'Suport prioritar',
  ],
  planPopular: 'Cel mai avantajos',
  planCurrentPlan: 'Plan activ',
  planCta: 'Alege planul',
  pointsEarned: 'Puncte',
  checkoutTitle: 'Finalizare comandă',
  checkoutSubtitle: 'Plată securizată prin Stripe',
  checkoutOrderSummary: 'Sumar comandă',
  checkoutProduct: 'Produs',
  checkoutPoints: 'Puncte primite',
  checkoutTotal: 'Total de plată',
  checkoutCardLabel: 'Date card',
  checkoutCardPlaceholder: '4242 4242 4242 4242',
  checkoutExpiry: 'MM/AA',
  checkoutCvc: 'CVC',
  checkoutPay: 'Plătește',
  checkoutProcessing: 'Se procesează plata…',
  checkoutSuccess: 'Plată aprobată',
  checkoutSuccessMsg: 'Tranzacția a fost procesată cu succes.',
  checkoutClose: 'Închide',
  checkoutDemoNote: 'Plată procesată securizat prin Stripe · H & Q SATBOOK S.R.L.',
  dashboardTitle: 'Panou utilizator',
  dashboardSubtitle: 'Punctele și istoricul certificărilor tale.',
  dashboardPoints: 'Puncte disponibile',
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
  dashboardEarn2: '+300 puncte la pachetul de 20 certificări',
  dashboardEarn3: '+100 puncte bonus la înscriere',
  footerTagline:
    'Serviciu privat de infrastructură criptografică pentru dovada de existență și integritate a documentelor digitale.',
  footerProduct: 'Produs',
  footerLegal: 'Legal',
  footerCompany: 'Companie',
  footerTerms: 'Termeni și Condiții',
  footerPrivacy: 'Politica de Confidențialitate',
  footerCompliance: 'eIDAS · GDPR · CPC Art. 282-284',
  footerDisclaimer: `${brandName} este un serviciu privat de infrastructură criptografică operat de H & Q SATBOOK S.R.L. Nu constituie serviciu notarial sau de încredere calificat în sensul Legii nr. 214/2024.`,
  termsTitle: 'Termeni și Condiții',
  termsSections: [
    {
      title: '1. Obiectul serviciului',
      body: `${brandName}, operat de H & Q SATBOOK S.R.L, oferă un serviciu tehnic de generare a amprentelor criptografice SHA-256 și de înregistrare a mărcii temporale (dată certă electronică) conform Regulamentului (UE) nr. 910/2014 (eIDAS) și Art. 282-284 din Codul de Procedură Civilă.`,
    },
    {
      title: '2. Confidențialitate și procesare locală',
      body: 'Amprenta SHA-256 a fișierelor certificate este calculată local în browserul utilizatorului. Fișierul original nu este încărcat pe serverele noastre în cadrul certificării martor.',
    },
  ],
  privacyTitle: 'Politica de Confidențialitate (GDPR)',
  privacySections: [
    {
      title: '1. Operatorul de date',
      body: 'Datele sunt prelucrate de H & Q SATBOOK S.R.L în conformitate cu Regulamentul (UE) 2016/679 (GDPR).',
    },
    {
      title: '2. Date colectate',
      body: 'Registrul public stochează exclusiv amprenta criptografică SHA-256, marca temporală UTC și identificatorul certificatului, fără conținutul documentelor.',
    },
  ],
  close: 'Închide',
  switchTo: 'EN',
};

const en: Translations = {
  navHowItWorks: 'How it works',
  navVerify: 'Verify a document',
  navPricing: 'Pricing',
  heroBadge: 'eIDAS Compliant · EU Reg. 910/2014',
  heroTitle: 'Cryptographic timestamp and proof of integrity for your files,',
  heroTitleHighlight: 'in 10 seconds.',
  heroSubtitle:
    'Generate a Digital Certificate with a publicly verifiable SHA-256 fingerprint under EU eIDAS Regulation. Your file never leaves your device.',
  heroFeature1: '100% local processing',
  heroFeature2: 'Publicly verifiable anytime',
  heroFeature3: 'Instant PDF certificate',
  dropzoneTitle: 'Drop your file here',
  dropzoneSubtitle: 'or click to select any file',
  dropzoneBrowse: 'Select file',
  dropzonePrivacy: 'Your file never leaves your device.',
  computing: 'Computing cryptographic fingerprint…',
  fileName: 'File name',
  fileSize: 'File size',
  fileHash: 'SHA-256 Fingerprint',
  fileTimestamp: 'Recorded on (UTC)',
  generateCert: 'Generate Digital Certificate PDF',
  certGenerated: 'Digital certificate generated and downloaded.',
  certSaved: 'Publicly recorded in the NotarHash verification registry.',
  certExists: 'This file is already registered in the NotarHash registry.',
  verifyTitle: 'Verify a Document',
  verifySubtitle:
    'Upload the original file or paste its SHA-256 fingerprint to confirm authenticity and integrity against the public NotarHash registry.',
  verifyDropTitle: 'Upload original file',
  verifyDropSubtitle: 'fingerprint is computed locally in your browser',
  verifyOr: 'or',
  verifyHashPlaceholder: 'Paste SHA-256 fingerprint here (64 hex characters)…',
  verifyButton: 'Verify integrity',
  verifyDropHere: 'Drop file here',
  verifyMatched: 'AUTHENTIC & UNMODIFIED DOCUMENT',
  verifyNotMatched: 'UNVERIFIED OR MODIFIED DOCUMENT',
  verifyHashKnown: 'The SHA-256 fingerprint matches a certified record in the NotarHash registry.',
  verifyHashUnknown:
    'The SHA-256 fingerprint does NOT match any record in the registry. The document was modified after certification, was never certified, or was certified on another platform.',
  verifyRecordedOn: 'Recorded on',
  verifyCertId: 'Certificate ID',
  verifyOriginalName: 'Original file name',
  verifyNoMatchHint: 'Check that you copied the full hash with no extra spaces.',
  pricingBadge: 'Transparent pricing',
  pricingTitle: 'Choose your plan',
  pricingSubtitle:
    'No hidden fees. Pay per document or get a bundle — every certification earns points.',
  planFreeName: 'Free (Trial)',
  planFreePrice: '0 LEI',
  planFreeUnit: '',
  planFreeFeatures: [
    '1 free certification',
    '100 bonus points',
    'Downloadable PDF certificate',
    'Public verification included',
  ],
  planPayName: 'Pay-As-You-Go',
  planPayPrice: '15 LEI',
  planPayUnit: '/ document',
  planPayFeatures: [
    'Instant PDF certificate',
    'Public registry hash anchoring',
    '50 points per document',
    'No subscription, pay on demand',
  ],
  planProName: '20 Certifications Bundle',
  planProPrice: '250 LEI',
  planProUnit: '/ 20 certifications',
  planProFeatures: [
    '20 certifications included',
    'Never expires',
    '300 bonus points',
    'Priority support',
  ],
  planPopular: 'Best value',
  planCurrentPlan: 'Active plan',
  planCta: 'Choose plan',
  pointsEarned: 'Points',
  checkoutTitle: 'Checkout',
  checkoutSubtitle: 'Secure payment via Stripe',
  checkoutOrderSummary: 'Order summary',
  checkoutProduct: 'Product',
  checkoutPoints: 'Points earned',
  checkoutTotal: 'Total due',
  checkoutCardLabel: 'Card details',
  checkoutCardPlaceholder: '4242 4242 4242 4242',
  checkoutExpiry: 'MM/YY',
  checkoutCvc: 'CVC',
  checkoutPay: 'Pay',
  checkoutProcessing: 'Processing payment…',
  checkoutSuccess: 'Payment approved',
  checkoutSuccessMsg: 'Your transaction was processed successfully.',
  checkoutClose: 'Close',
  checkoutDemoNote: 'Payments securely processed via Stripe · H & Q SATBOOK S.R.L.',
  dashboardTitle: 'User Dashboard',
  dashboardSubtitle: 'Your loyalty points and certification history.',
  dashboardPoints: 'Available points',
  dashboardPointsValue: ' points',
  dashboardCertifications: 'Certifications',
  dashboardMemberSince: 'Member since',
  dashboardTier: 'Loyalty tier',
  dashboardTierName: 'Silver',
  dashboardHistory: 'Certification history',
  dashboardNoHistory: 'No certifications yet. Upload your first file above.',
  dashboardFreeCert: 'Free certification (Trial)',
  dashboardHowEarn: 'How to earn points',
  dashboardEarn1: '+50 points per paid document',
  dashboardEarn2: '+300 points with the 20-certification bundle',
  dashboardEarn3: '+100 bonus points on signup',
  footerTagline:
    'Private cryptographic infrastructure service for proof of existence and integrity of digital documents.',
  footerProduct: 'Product',
  footerLegal: 'Legal',
  footerCompany: 'Company',
  footerTerms: 'Terms & Conditions',
  footerPrivacy: 'Privacy Policy',
  footerCompliance: 'eIDAS · GDPR · Civil Procedure Code',
  footerDisclaimer:
    'NotarHash is a private cryptographic infrastructure service operated by H & Q SATBOOK S.R.L.',
  termsTitle: 'Terms & Conditions',
  termsSections: [
    {
      title: '1. Scope of service',
      body: 'NotarHash, operated by H & Q SATBOOK S.R.L, provides a technical service for generating SHA-256 cryptographic hashes and recording UTC timestamps under EU Regulation 910/2014 (eIDAS).',
    },
  ],
  privacyTitle: 'Privacy Policy (GDPR)',
  privacySections: [
    {
      title: '1. Data Controller',
      body: 'Data is processed by H & Q SATBOOK S.R.L in accordance with EU Regulation 2016/679 (GDPR).',
    },
  ],
  close: 'Close',
  switchTo: 'RO',
};

const dictionaries: Record<Lang, Translations> = { ro, en };

interface LanguageContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: Translations;
  lockedLang: boolean;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'ro',
  setLang: () => {},
  t: ro,
  lockedLang: false,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const lockedToRo = isMartorVizualDomain();
  const [lang, setLangState] = useState<Lang>(lockedToRo ? 'ro' : 'ro');

  const setLang = (newLang: Lang) => {
    if (lockedToRo) return;
    setLangState(newLang);
  };

  return (
    <LanguageContext.Provider
      value={{
        lang: lockedToRo ? 'ro' : lang,
        setLang,
        t: dictionaries[lockedToRo ? 'ro' : lang],
        lockedLang: lockedToRo,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

