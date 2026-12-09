import { createContext, useContext, type ReactNode } from 'react';

export type Lang = 'en';

export function isMartorVizualDomain(): boolean {
  return false;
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

const en: Translations = {
  navHowItWorks: 'How it works',
  navVerify: 'Verify an image',
  navPricing: 'Pricing',
  heroBadge: 'eIDAS Compliant · EU Reg. 910/2014',
  heroTitle: 'Certified timestamp and cryptographic proof for your photos,',
  heroTitleHighlight: 'in 10 seconds.',
  heroSubtitle:
    'Generate a Digital Witness Certificate with a publicly verifiable SHA-256 fingerprint, UTC timestamp, and GPS metadata under EU eIDAS Regulation. Your photo never leaves your device.',
  heroFeature1: '100% local processing',
  heroFeature2: 'Publicly verifiable 24/7',
  heroFeature3: 'Instant Digital Apostille',
  dropzoneTitle: 'Drop your photo or image here',
  dropzoneSubtitle: 'or click to select an image (HEIC, JPG, PNG · max. 10 MB)',
  dropzoneBrowse: 'Select photo / image',
  dropzonePrivacy: 'Your photo never leaves your device.',
  computing: 'Computing cryptographic SHA-256 fingerprint…',
  fileName: 'Image name',
  fileSize: 'File size',
  fileHash: 'SHA-256 Fingerprint',
  fileTimestamp: 'Recorded on (UTC)',
  generateCert: 'Certify Photo — €2',
  certGenerated: 'Digital Witness Certificate generated and downloaded.',
  certSaved: 'Publicly recorded in the NotarHash verification registry.',
  certExists: 'This image is already registered in the NotarHash registry.',
  verifyTitle: 'Verify a Certified Photo',
  verifySubtitle:
    'Upload the original photo or paste its SHA-256 fingerprint to confirm authenticity and integrity against the public NotarHash registry.',
  verifyDropTitle: 'Upload original photo / image',
  verifyDropSubtitle: 'fingerprint is computed locally in your browser',
  verifyOr: 'or',
  verifyHashPlaceholder: 'Paste SHA-256 fingerprint here (64 hex characters)…',
  verifyButton: 'Verify integrity',
  verifyDropHere: 'Drop image here',
  verifyMatched: 'AUTHENTIC & UNMODIFIED IMAGE',
  verifyNotMatched: 'UNVERIFIED OR MODIFIED IMAGE',
  verifyHashKnown: 'The SHA-256 fingerprint matches a certified record in the NotarHash registry.',
  verifyHashUnknown:
    'The SHA-256 fingerprint does NOT match any record in the registry. The image was modified after certification, was never certified, or was certified on another platform.',
  verifyRecordedOn: 'Recorded on',
  verifyCertId: 'Certificate ID',
  verifyOriginalName: 'Original file name',
  verifyNoMatchHint: 'Check that you copied the full hash with no extra spaces.',

    pricingBadge: 'Simple, transparent pricing',
  pricingTitle: 'Single Certification Fee',
  pricingSubtitle:
    'One clear price. No subscriptions, no bundles, no hidden fees — pay €2 per certified photo or image.',
  planFreeName: 'Single Photo Certification',
  planFreePrice: '€2',
  planFreeUnit: '/ photo or image',
  planFreeFeatures: [
    'Instant Digital Apostille certificate',
    'SHA-256 hash, UTC time & GPS coordinates',
    '24/7 public registry verification',
    'Single payment · No subscription',
  ],
  planPayName: 'Digital Witness Certificate',
  planPayPrice: '€2',
  planPayUnit: '/ photo or image',
  planPayFeatures: [
    'Instant Digital Apostille certificate',
    'SHA-256 hash, UTC time & GPS coordinates',
    '24/7 public registry verification',
    'Single payment · No subscription',
  ],
  planProName: 'Digital Witness Certificate',
  planProPrice: '€2',
  planProUnit: '/ photo or image',
  planProFeatures: [
    'Instant Digital Apostille certificate',
    'SHA-256 hash, UTC time & GPS coordinates',
    '24/7 public registry verification',
    'Single payment · No subscription',
  ],
  planPopular: 'Single Rate',
  planCurrentPlan: 'Standard Service',
  planCta: 'Certify Now — €2',
  pointsEarned: '',
  checkoutTitle: 'Checkout',
  checkoutSubtitle: 'Secure payment via Stripe',
  checkoutOrderSummary: 'Order summary',
  checkoutProduct: 'Digital Witness Certificate (1 Photo/Image)',
  checkoutPoints: 'Format',
  checkoutTotal: 'Total due',
  checkoutCardLabel: 'Card details',
  checkoutCardPlaceholder: '4242 4242 4242 4242',
  checkoutExpiry: 'MM/YY',
  checkoutCvc: 'CVC',
  checkoutPay: 'Pay €2',
  checkoutProcessing: 'Processing payment…',
  checkoutSuccess: 'Payment approved',
  checkoutSuccessMsg: 'Your €2 payment was processed successfully.',
  checkoutClose: 'Close',
  checkoutDemoNote: 'Payments securely processed via Stripe · H & Q SATBOOK S.R.L.',
  dashboardTitle: 'Your Certificates',
  dashboardSubtitle: 'History of your certified photos and images.',
  dashboardPoints: 'Total Certified',
  dashboardPointsValue: '',
  dashboardCertifications: 'Certifications',
  dashboardMemberSince: 'Active since',
  dashboardTier: 'Service',
  dashboardTierName: 'Standard (€2)',
  dashboardHistory: 'Certification history',
  dashboardNoHistory: 'No certifications yet. Upload your first photo above.',
  dashboardFreeCert: 'Certified Photo (€2)',
  dashboardHowEarn: 'Service details',
  dashboardEarn1: '€2 flat fee per photo or image',
  dashboardEarn2: 'Supports HEIC, JPG, PNG up to 10 MB',
  dashboardEarn3: '24/7 public verification included',
  footerTagline:
    'Private cryptographic infrastructure service for proof of existence and integrity of digital photos and images.',
  footerProduct: 'Product',
  footerLegal: 'Legal',
  footerCompany: 'Company',
  footerTerms: 'Terms & Conditions',
  footerPrivacy: 'Privacy Policy',
  footerCompliance: 'eIDAS · GDPR',
  footerDisclaimer:
    'NotarHash is a private cryptographic infrastructure service operated by H & Q SATBOOK S.R.L. It does not constitute a qualified trust service or notarial act.',
  termsTitle: 'Terms & Conditions',
  termsSections: [
    {
      title: '1. Scope of service',
      body: 'NotarHash, operated by H & Q SATBOOK S.R.L, provides a technical service for generating SHA-256 cryptographic hashes and recording UTC timestamps for digital photos and images under EU Regulation No. 910/2014 (eIDAS).',
    },
    {
      title: '2. Privacy & local processing',
      body: 'The SHA-256 fingerprint of certified images is computed locally in your browser. Your original photo is never uploaded to our servers.',
    },
  ],
  privacyTitle: 'Privacy Policy (GDPR)',
  privacySections: [
    {
      title: '1. Data Controller',
      body: 'Data is processed by H & Q SATBOOK S.R.L in accordance with EU Regulation 2016/679 (GDPR).',
    },
    {
      title: '2. Data Collected',
      body: 'The public registry stores exclusively the SHA-256 cryptographic fingerprint, UTC timestamp, and certificate identifier, without storing the image itself.',
    },
  ],
  close: 'Close',
  switchTo: 'EN',
};

interface LanguageContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: Translations;
  lockedLang: boolean;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => {},
  t: en,
  lockedLang: true,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  return (
    <LanguageContext.Provider
      value={{
        lang: 'en',
        setLang: () => {},
        t: en,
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

