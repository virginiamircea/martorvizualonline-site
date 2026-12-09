import { createContext, useContext, type ReactNode } from 'react';

export type Lang = 'ro';

export function isMartorVizualDomain(): boolean {
  return true;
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

const ro: Translations = {
  navHowItWorks: 'Cum funcționează',
  navVerify: 'Verifică o imagine',
  navPricing: 'Tarif',
  heroBadge: 'Conform eIDAS · Art. 282-284 CPC',
  heroTitle: 'Dată certă și dovadă criptografică pentru fotografiile tale,',
  heroTitleHighlight: 'în 10 secunde.',
  heroSubtitle:
    'Generează un Certificat Martor Digital cu amprentă SHA-256 verificabilă public, dată/oră certă și coordonate GPS conform Regulamentului UE eIDAS și Codului de Procedură Civilă. Fotografia ta nu părăsește niciodată telefonul.',
  heroFeature1: 'Procesare 100% locală',
  heroFeature2: 'Verificabil public 24/7',
  heroFeature3: 'Apostilă Digitală instant',
  dropzoneTitle: 'Încarcă fotografia din telefon aici',
  dropzoneSubtitle: 'sau apasă pentru a selecta o imagine salvată (HEIC, JPG, PNG · max. 10 MB)',
  dropzoneBrowse: 'Selectează fotografia / imaginea',
  dropzonePrivacy: 'Fotografia ta nu părăsește niciodată dispozitivul.',
  computing: 'Se calculează amprenta criptografică SHA-256…',
  fileName: 'Nume imagine',
  fileSize: 'Dimensiune fișier',
  fileHash: 'Amprentă SHA-256',
  fileTimestamp: 'Data înregistrării (UTC)',
  generateCert: 'Certifică Fotografia — 10 LEI',
  certGenerated: 'Certificat Martor Digital generat și descărcat.',
  certSaved: 'Înregistrat public în registrul de verificare MartorVizualOnline.ro.',
  certExists: 'Această imagine este deja înregistrată în registrul MartorVizualOnline.ro.',
  verifyTitle: 'Verifică o Fotografie Certificată',
  verifySubtitle:
    'Încarcă fotografia originală din telefon sau lipește amprenta SHA-256 pentru a confirma autenticitatea și integritatea acesteia.',
  verifyDropTitle: 'Încarcă fotografia / imaginea originală',
  verifyDropSubtitle: 'amprenta se calculează local în browserul tău',
  verifyOr: 'sau',
  verifyHashPlaceholder: 'Lipește amprenta SHA-256 aici (64 de caractere hexazecimale)…',
  verifyButton: 'Verifică integritatea',
  verifyDropHere: 'Lasă imaginea aici',
  verifyMatched: 'FOTOGRAFIE / IMAGINE AUTENTICĂ ȘI NEMODIFICATĂ',
  verifyNotMatched: 'IMAGINE NEDOVEDITĂ SAU MODIFICATĂ',
  verifyHashKnown: 'Amprenta SHA-256 corespunde unei înregistrări certificate pe MartorVizualOnline.ro.',
  verifyHashUnknown:
    'Amprenta SHA-256 NU corespunde. Imaginea a fost modificată după certificare sau codul introdus conține o eroare.',
  verifyRecordedOn: 'Data înregistrării',
  verifyCertId: 'ID Certificat',
  verifyOriginalName: 'Nume fișier original',
  verifyNoMatchHint: 'Verifică dacă ai copiat amprenta complet, fără spații.',

    pricingBadge: 'Tarif unic, transparent',
  pricingTitle: 'Cost Unic per Certificare',
  pricingSubtitle:
    'Un singur preț clar. Fără abonamente, fără pachete, fără costuri ascunse — plătești 10 LEI per fotografie sau imagine certificată.',
  planFreeName: 'Certificat Martor Digital',
  planFreePrice: '10 LEI',
  planFreeUnit: '/ fotografie sau imagine',
  planFreeFeatures: [
    'Certificat Martor Digital instant (PNG)',
    'Amprentă SHA-256, dată/oră certă și GPS',
    'Verificare publică 24/7 pe martorvizualonline.ro',
    'Plată unică · Fără abonament',
  ],
  planPayName: 'Certificat Martor Digital',
  planPayPrice: '10 LEI',
  planPayUnit: '/ fotografie sau imagine',
  planPayFeatures: [
    'Certificat Martor Digital instant (PNG)',
    'Amprentă SHA-256, dată/oră certă și GPS',
    'Verificare publică 24/7 pe martorvizualonline.ro',
    'Plată unică · Fără abonament',
  ],
  planProName: 'Certificat Martor Digital',
  planProPrice: '10 LEI',
  planProUnit: '/ fotografie sau imagine',
  planProFeatures: [
    'Certificat Martor Digital instant (PNG)',
    'Amprentă SHA-256, dată/oră certă și GPS',
    'Verificare publică 24/7 pe martorvizualonline.ro',
    'Plată unică · Fără abonament',
  ],
  planPopular: 'Tarif Unic',
  planCurrentPlan: 'Serviciu Standard',
  planCta: 'Certifică Acum — 10 LEI',
  pointsEarned: '',
  checkoutTitle: 'Finalizare comandă',
  checkoutSubtitle: 'Plată securizată prin Stripe',
  checkoutOrderSummary: 'Sumar comandă',
  checkoutProduct: 'Certificat Martor Digital (1 Fotografie/Imagine)',
  checkoutPoints: 'Format',
  checkoutTotal: 'Total de plată',
  checkoutCardLabel: 'Date card',
  checkoutCardPlaceholder: '4242 4242 4242 4242',
  checkoutExpiry: 'MM/AA',
  checkoutCvc: 'CVC',
  checkoutPay: 'Plătește 10 LEI',
  checkoutProcessing: 'Se procesează plata…',
  checkoutSuccess: 'Plată aprobată',
  checkoutSuccessMsg: 'Plata de 10 LEI a fost procesată cu succes.',
  checkoutClose: 'Închide',
  checkoutDemoNote: 'Plăți procesate securizat prin Stripe · H & Q SATBOOK S.R.L.',
  dashboardTitle: 'Certificatele Tale',
  dashboardSubtitle: 'Istoricul fotografiilor și imaginilor tale certificate.',
  dashboardPoints: 'Total Certificate',
  dashboardPointsValue: '',
  dashboardCertifications: 'Certificări',
  dashboardMemberSince: 'Activ din',
  dashboardTier: 'Serviciu',
  dashboardTierName: 'Standard (10 LEI)',
  dashboardHistory: 'Istoric certificări',
  dashboardNoHistory: 'Nicio certificare încă. Încarcă prima fotografie din telefon mai sus.',
  dashboardFreeCert: 'Fotografie Certificată (10 LEI)',
  dashboardHowEarn: 'Detalii serviciu',
  dashboardEarn1: 'Tarif unic 10 LEI per fotografie sau imagine',
  dashboardEarn2: 'Suportă HEIC, JPG, PNG până la 10 MB',
  dashboardEarn3: 'Verificare publică 24/7 inclusă',
  footerTagline:
    'Serviciu privat de infrastructură criptografică pentru dovada de existență și integritate a fotografiilor și imaginilor digitale.',
  footerProduct: 'Produs',
  footerLegal: 'Legal',
  footerCompany: 'Companie',
  footerTerms: 'Termeni și Condiții',
  footerPrivacy: 'Politica de Confidențialitate',
  footerCompliance: 'eIDAS · GDPR · CPC Art. 282-284',
  footerDisclaimer:
    'MartorVizualOnline.ro este un serviciu privat de infrastructură criptografică operat de H & Q SATBOOK S.R.L. Nu constituie serviciu notarial sau de încredere calificat în sensul Legii nr. 214/2024.',
  termsTitle: 'Termeni și Condiții',
  termsSections: [
    {
      title: '1. Obiectul serviciului',
      body: 'MartorVizualOnline.ro, operat de H & Q SATBOOK S.R.L, oferă un serviciu tehnic de generare a amprentelor criptografice SHA-256 și de înregistrare a mărcii temporale (dată certă electronică) pentru fotografii și imagini digitale conform Regulamentului (UE) nr. 910/2014 (eIDAS) și Art. 282–284 din Codul de Procedură Civilă.',
    },
    {
      title: '2. Confidențialitate și procesare locală',
      body: 'Amprenta SHA-256 a imaginilor certificate este calculată local în browserul utilizatorului. Fotografia originală nu este încărcată pe serverele noastre.',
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
      body: 'Registrul public stochează exclusiv amprenta criptografică SHA-256, marca temporală UTC și identificatorul certificatului, fără conținutul imaginilor.',
    },
  ],
  close: 'Închide',
  switchTo: 'RO',
};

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
  lockedLang: true,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  return (
    <LanguageContext.Provider
      value={{
        lang: 'ro',
        setLang: () => {},
        t: ro,
        lockedLang: true,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

