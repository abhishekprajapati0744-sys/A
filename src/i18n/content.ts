import type { CaseStatusType, GalleryCategory, Language, PageRoute } from '../types';

export const CHAMBER_LOGO_URL =
  '/assets/aistudio/file_000000002b5c7206a632f271a6d3eefc_fa54bdb5.png';

export const SITE_BRAND = 'कानून मित्र – Adv. Abhishek Prajapati';
export const SITE_DOMAIN = 'kanunmitraabhishek.in';

export interface ServiceItem {
  id: string;
  index: string;
  titleHi: string;
  titleEn: string;
  descHi: string;
  descEn: string;
  category: 'litigation' | 'property' | 'public' | 'advisory';
}

export const LEGAL_SERVICES: ServiceItem[] = [
  {
    id: 'civil-criminal',
    index: '01',
    titleHi: 'सिविल एवं क्रिमिनल मामले',
    titleEn: 'Civil & Criminal Matters',
    descHi: 'जिला एवं सत्र न्यायालय में दीवानी वाद, वसूली, घोषणात्मक वाद एवं फौजदारी मामलों में प्रभावी पैरवी व विधिक मार्गदर्शन।',
    descEn: 'Effective representation and strategic counsel in civil suits, recovery, declaratory actions, and criminal trials before District & Sessions Court.',
    category: 'litigation',
  },
  {
    id: 'land-property',
    index: '02',
    titleHi: 'जमीन एवं संपत्ति विवाद',
    titleEn: 'Land & Property Disputes',
    descHi: 'कब्जा विवाद, सीमांकन, टाइटल जांच, निषेधाज्ञा, रजिस्ट्री एवं पैतृक संपत्ति से संबंधित सभी विवादों का समाधान।',
    descEn: 'Legal remedies for possession disputes, boundary demarcation, title verification, permanent injunctions, and ancestral property claims.',
    category: 'property',
  },
  {
    id: 'partition-mutation',
    index: '03',
    titleHi: 'बंटवारा एवं नामांतरण',
    titleEn: 'Partition & Mutation',
    descHi: 'कृषि एवं आवासीय भूमि का आपसी या न्यायिक बंटवारा, फौती एवं विक्रय नामांतरण तथा खसरा-खतौनी अभिलेख सुधार।',
    descEn: 'Statutory partition of agricultural and residential holdings, inheritance/sale mutation proceedings, and khasra-khatauni record corrections.',
    category: 'property',
  },
  {
    id: 'revenue-tehsil',
    index: '04',
    titleHi: 'राजस्व एवं तहसील संबंधी कार्य',
    titleEn: 'Revenue & Tehsil Matters',
    descHi: 'नायब तहसीलदार, तहसीलदार, SDM एवं कमिश्नर न्यायालय में सीमांकन, अपील, डायवर्सन एवं राजस्व प्रकरण।',
    descEn: 'Proceedings and appeals before Naib Tehsildar, Tehsildar, SDM, and Commissioner courts including demarcation and land revenue disputes.',
    category: 'property',
  },
  {
    id: 'family',
    index: '05',
    titleHi: 'पारिवारिक विवाद',
    titleEn: 'Family Disputes',
    descHi: 'भरण-पोषण, दाम्पत्य अधिकार, आपसी सहमति से विवाद समाधान, संरक्षकता एवं घरेलू हिंसा से संबंधित मामलों में संवेदनशील सहायता।',
    descEn: 'Compassionate and confidential counsel for maintenance, matrimonial matters, mediation, guardianship, and domestic protection proceedings.',
    category: 'litigation',
  },
  {
    id: 'bail',
    index: '06',
    titleHi: 'जमानत संबंधी मामले',
    titleEn: 'Bail Matters',
    descHi: 'नियमित जमानत, अग्रिम जमानत, सत्र एवं मजिस्ट्रेट न्यायालयों में त्वरित जमानत याचिकाएँ एवं विधिक पैरवी।',
    descEn: 'Prompt preparation and argument of regular bail, anticipatory bail, and remand matters before Magistrate and Sessions Courts.',
    category: 'litigation',
  },
  {
    id: 'notice-affidavit',
    index: '07',
    titleHi: 'कानूनी नोटिस एवं शपथ पत्र',
    titleEn: 'Legal Notices & Affidavits',
    descHi: 'प्रामाणिक कानूनी नोटिस, नोटिस का उत्तर, अनुबंध पत्र, घोषणा-पत्र, शपथ पत्र एवं पंजीकृत दस्तावेजों का प्रारूपण।',
    descEn: 'Drafting and issuance of formal legal notices, replies, agreements, declarations, sworn affidavits, and legal documentation.',
    category: 'advisory',
  },
  {
    id: 'consumer',
    index: '08',
    titleHi: 'उपभोक्ता संरक्षण',
    titleEn: 'Consumer Protection',
    descHi: 'वस्तु या सेवा में त्रुटि, बीमा दावा अस्वीकृति, बैंकिंग एवं अनुचित व्यापार प्रथा के विरुद्ध उपभोक्ता आयोग में वाद।',
    descEn: 'Consumer complaints for deficient services, defective goods, rejected insurance claims, banking disputes, and unfair trade practices.',
    category: 'public',
  },
  {
    id: 'rti',
    index: '09',
    titleHi: 'RTI (सूचना का अधिकार)',
    titleEn: 'RTI (Right to Information)',
    descHi: 'सरकारी विभागों से प्रामाणिक सूचना प्राप्त करने हेतु RTI आवेदन, प्रथम अपील एवं राज्य सूचना आयोग में द्वितीय अपील।',
    descEn: 'Drafting targeted RTI applications, First Appeals before Appellate Authorities, and Second Appeals before Information Commissions.',
    category: 'public',
  },
  {
    id: 'railway-claim',
    index: '10',
    titleHi: 'रेलवे क्लेम',
    titleEn: 'Railway Claims',
    descHi: 'रेल दुर्घटना क्षतिपूर्ति, अनहोनी घटना, सामान नुकसान एवं रेलवे दावा अधिकरण से संबंधित विधिक मार्गदर्शन व आवेदन।',
    descEn: 'Representation and filing guidance for railway accident compensation, untoward incidents, and goods/luggage claim petitions.',
    category: 'public',
  },
  {
    id: 'high-court',
    index: '11',
    titleHi: 'हाईकोर्ट याचिका एवं अपील',
    titleEn: 'High Court Petitions & Appeals',
    descHi: 'मध्य प्रदेश उच्च न्यायालय के समक्ष रिट याचिका, प्रथम/द्वितीय अपील, पुनरीक्षण एवं जमानत आवेदनों की तैयारी व समन्वय।',
    descEn: 'Drafting and coordination for writ petitions, criminal/civil appeals, revisions, and bail applications before the High Court of Madhya Pradesh.',
    category: 'litigation',
  },
];

export const ADVOCATE_CREDENTIALS = {
  nameHi: 'अधिवक्ता अभिषेक प्रजापति',
  nameEn: 'Adv. Abhishek Prajapati',
  chamberHi: 'श्री हरि कमला लॉ चैम्बर',
  chamberEn: 'Shree Hari Kamla Law Chamber',
  courtHi: 'जिला एवं सत्र न्यायालय, टीकमगढ़, मध्य प्रदेश',
  courtEn: 'District & Sessions Court, Tikamgarh, Madhya Pradesh',
  enrollmentNumber: 'MP/7273/2025',
  enrollmentDate: '08/09/2025',
  barCouncilHi: 'बार काउंसिल ऑफ मध्य प्रदेश',
  barCouncilEn: 'Bar Council of Madhya Pradesh',
  barAssociationHi: 'बार एसोसिएशन टीकमगढ़',
  barAssociationEn: 'Bar Association Tikamgarh',
  education: [
    {
      degree: 'LL.B.',
      institutionHi: 'भोपाल विश्वविद्यालय',
      institutionEn: 'Bhopal University',
      noteHi: 'विधि स्नातक (Bachelor of Laws)',
      noteEn: 'Bachelor of Laws',
    },
    {
      degree: 'M.A.',
      institutionHi: 'छतरपुर विश्वविद्यालय',
      institutionEn: 'Chhatarpur University',
      noteHi: 'स्नातकोत्तर (Master of Arts)',
      noteEn: 'Master of Arts',
    },
    {
      degree: 'B.A.',
      institutionHi: 'छतरपुर विश्वविद्यालय',
      institutionEn: 'Chhatarpur University',
      noteHi: 'स्नातक (Bachelor of Arts)',
      noteEn: 'Bachelor of Arts',
    },
  ],
};

export const NAV_ITEMS: { route: PageRoute; labelHi: string; labelEn: string }[] = [
  { route: 'home', labelHi: 'होम', labelEn: 'Home' },
  { route: 'about', labelHi: 'परिचय', labelEn: 'About' },
  { route: 'services', labelHi: 'सेवाएँ', labelEn: 'Services' },
  { route: 'cases', labelHi: 'केस अपडेट', labelEn: 'Cases' },
  { route: 'gallery', labelHi: 'गैलरी', labelEn: 'Gallery' },
  { route: 'news', labelHi: 'कानूनी लेख', labelEn: 'Articles' },
  { route: 'contact', labelHi: 'संपर्क', labelEn: 'Contact' },
];

export function formatCategoryLabel(category: string, lang: Language): string {
  const map: Record<string, { hi: string; en: string }> = {
    civil: { hi: 'सिविल मामला', en: 'Civil' },
    criminal: { hi: 'क्रिमिनल मामला', en: 'Criminal' },
    property: { hi: 'भूमि एवं संपत्ति', en: 'Property' },
    revenue: { hi: 'राजस्व एवं तहसील', en: 'Revenue' },
    family: { hi: 'पारिवारिक विवाद', en: 'Family' },
    bail: { hi: 'जमानत मामला', en: 'Bail' },
    notice: { hi: 'नोटिस एवं शपथ पत्र', en: 'Notice & Affidavit' },
    consumer: { hi: 'उपभोक्ता संरक्षण', en: 'Consumer' },
    rti: { hi: 'RTI', en: 'RTI' },
    railway: { hi: 'रेलवे क्लेम', en: 'Railway Claim' },
    highcourt: { hi: 'हाईकोर्ट याचिका', en: 'High Court' },
    general: { hi: 'विधिक जागरूकता', en: 'Legal Awareness' },
  };
  return map[category]?.[lang] || category;
}

export function formatGalleryCategory(category: GalleryCategory, lang: Language): string {
  const map: Record<GalleryCategory, { hi: string; en: string }> = {
    chamber: { hi: 'लॉ चैम्बर', en: 'Chamber' },
    court: { hi: 'न्यायालय परिसर', en: 'Court' },
    advocate: { hi: 'अधिवक्ता', en: 'Advocate' },
    events: { hi: 'कार्यक्रम एवं गतिविधि', en: 'Events' },
    documents: { hi: 'विधिक साहित्य', en: 'Legal Desk' },
  };
  return map[category][lang];
}

export function formatCaseStatusTone(statusType: CaseStatusType): string {
  switch (statusType) {
    case 'disposed':
    case 'order':
      return 'text-[#1E5631]';
    case 'argument':
      return 'text-[#7B5416]';
    case 'filed':
      return 'text-[#3F2A17]';
    default:
      return 'text-[#7B5416]';
  }
}

export function formatDisplayDate(dateStr: string, lang: Language): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  try {
    return d.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

export const COPY = {
  hi: {
    sloganLine1: 'आपके अधिकार, हमारी जिम्मेदारी।',
    sloganLine2: 'न्याय के लिए सदैव आपके साथ।',
    adminLogin: 'एडमिन लॉगिन',
    adminDashboard: 'एडमिन डैशबोर्ड',
    bookConsultation: 'परामर्श लें',
    whatsappChat: 'WhatsApp पर संपर्क करें',
    callNow: 'कॉल करें',
    viewAllServices: 'सभी 11 सेवाएँ देखें',
    viewAllCases: 'सभी केस अपडेट देखें',
    readArticle: 'पूरा लेख पढ़ें',
    close: 'बंद करें',
    privacyBanner:
      'गोपनीयता सूचना: इस पृष्ठ पर केवल सामान्य सार्वजनिक जानकारी प्रकाशित की जाती है। किसी भी क्लाइंट का निजी विवरण, व्यक्तिगत दस्तावेज या गोपनीय सूचना सार्वजनिक नहीं की जाती।',
  },
  en: {
    sloganLine1: 'Your Rights, Our Responsibility.',
    sloganLine2: 'Always With You for Justice.',
    adminLogin: 'Admin Login',
    adminDashboard: 'Admin Dashboard',
    bookConsultation: 'Consult Now',
    whatsappChat: 'Chat on WhatsApp',
    callNow: 'Call Now',
    viewAllServices: 'View All 11 Services',
    viewAllCases: 'View All Case Updates',
    readArticle: 'Read Full Article',
    close: 'Close',
    privacyBanner:
      'Privacy Notice: Only general public information is displayed on this page. No confidential client details, private records, or sensitive documents are ever published.',
  },
} as const;
