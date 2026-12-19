import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'abhishekprajapati0744@gmail.com').trim().toLowerCase();
const ADMIN_PASSCODE_ENV = (process.env.ADMIN_PASSCODE || '').trim();
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const DB_FILE = path.resolve(DATA_DIR, 'db.json');
const AUTH_FILE = path.resolve(DATA_DIR, 'auth.json');
const DIST_DIR = path.resolve(ROOT_DIR, 'dist');

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

// Ensure storage directories exist
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

interface ProfileData {
  photoUrl: string;
  officeHoursHi: string;
  officeHoursEn: string;
  phonePrimary: string;
  phoneSecondary: string;
  email: string;
  whatsappNumber: string;
  chamberAddressHi: string;
  chamberAddressEn: string;
  bioHi: string;
  bioEn: string;
  updatedAt: string;
}

interface CaseUpdateRecord {
  id: string;
  titleHi: string;
  titleEn: string;
  caseNumber: string;
  courtNameHi: string;
  courtNameEn: string;
  category: string;
  summaryHi: string;
  summaryEn: string;
  statusHi: string;
  statusEn: string;
  statusType: 'hearing' | 'argument' | 'filed' | 'disposed' | 'order';
  updatedDate: string;
  createdAt: string;
}

interface ArticleRecord {
  id: string;
  titleHi: string;
  titleEn: string;
  category: string;
  excerptHi: string;
  excerptEn: string;
  bodyHi: string;
  bodyEn: string;
  author: string;
  publishedDate: string;
  readTimeMin: number;
  imageUrl?: string;
  createdAt: string;
}

interface GalleryItemRecord {
  id: string;
  titleHi: string;
  titleEn: string;
  captionHi: string;
  captionEn: string;
  category: 'chamber' | 'court' | 'advocate' | 'events' | 'documents';
  imageUrl: string;
  date: string;
  createdAt: string;
}

interface ContactMessageRecord {
  id: string;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt: string;
}

interface DatabaseSchema {
  profile: ProfileData;
  cases: CaseUpdateRecord[];
  articles: ArticleRecord[];
  gallery: GalleryItemRecord[];
  messages: ContactMessageRecord[];
}

interface AuthStore {
  email: string;
  salt: string;
  passwordHash: string;
  updatedAt: string;
}

interface ActiveSession {
  tokenHash: string;
  email: string;
  expiresAt: number;
}

const DEFAULT_DB: DatabaseSchema = {
  profile: {
    photoUrl: '',
    officeHoursHi: 'सोमवार – शनिवार: प्रातः 10:00 बजे से सायं 6:00 बजे तक',
    officeHoursEn: 'Monday – Saturday: 10:00 AM to 6:00 PM',
    phonePrimary: '8839086864',
    phoneSecondary: '9522326159',
    email: 'abhishekprajapati0744@gmail.com',
    whatsappNumber: '918839086864',
    chamberAddressHi: 'श्री हरि कमला लॉ चैम्बर, ग्राम – चौबारा, तहसील – खरगापुर, जिला – टीकमगढ़, मध्य प्रदेश।',
    chamberAddressEn: 'Shree Hari Kamla Law Chamber, Village – Chaubara, Tehsil – Khargapur, District – Tikamgarh, Madhya Pradesh.',
    bioHi:
      'अधिवक्ता अभिषेक प्रजापति जिला एवं सत्र न्यायालय, टीकमगढ़ (मध्य प्रदेश) में न्याय और नागरिक अधिकारों के संरक्षण हेतु समर्पित अधिवक्ता हैं। वे बार काउंसिल ऑफ मध्य प्रदेश से पंजीकृत एवं बार एसोसिएशन टीकमगढ़ के सदस्य हैं। श्री हरि कमला लॉ चैम्बर के माध्यम से वे सिविल, क्रिमिनल, राजस्व, संपत्ति विवाद, जमानत एवं संवैधानिक मामलों में पारदर्शी, तथ्यपरक और उत्तरदायी विधिक सेवाएँ प्रदान करते हैं।',
    bioEn:
      'Adv. Abhishek Prajapati practices at the District & Sessions Court, Tikamgarh, Madhya Pradesh, dedicated to upholding justice and safeguarding citizens’ legal rights. Enrolled with the Bar Council of Madhya Pradesh and a member of Bar Association Tikamgarh, he provides transparent, diligent, and principled representation through Shree Hari Kamla Law Chamber.',
    updatedAt: '2025-09-08',
  },
  cases: [
    {
      id: 'case-sample-1',
      titleHi: 'कृषि भूमि नामांतरण एवं बंटवारा संबंधी राजस्व प्रकरण',
      titleEn: 'Agricultural Land Mutation & Partition Revenue Matter',
      caseNumber: 'RCS / सार्वजनिक संदर्भ',
      courtNameHi: 'तहसील एवं राजस्व न्यायालय, टीकमगढ़',
      courtNameEn: 'Tehsil & Revenue Court, Tikamgarh',
      category: 'revenue',
      summaryHi:
        'पैतृक कृषि भूमि के सह-खातेदारों के मध्य वैधानिक बंटवारे एवं खसरा नामांतरण से संबंधित सामान्य सार्वजनिक अद्यतन। किसी भी पक्षकार का निजी विवरण सार्वजनिक नहीं किया गया है।',
      summaryEn:
        'General public update regarding statutory partition and khasra mutation of ancestral agricultural land among co-sharers. No confidential party information is disclosed.',
      statusHi: 'अभिलेख परीक्षण एवं आगामी सुनवाई प्रक्रियाधीन',
      statusEn: 'Record Verification & Next Hearing Scheduled',
      statusType: 'hearing',
      updatedDate: '2026-12-12',
      createdAt: '2026-12-12T10:00:00.000Z',
    },
    {
      id: 'case-sample-2',
      titleHi: 'संपत्ति स्वामित्व एवं स्थायी निषेधाज्ञा (सिविल वाद)',
      titleEn: 'Civil Suit for Title Declaration & Permanent Injunction',
      caseNumber: 'सार्वजनिक प्रविष्टि',
      courtNameHi: 'जिला एवं सत्र न्यायालय, टीकमगढ़',
      courtNameEn: 'District & Sessions Court, Tikamgarh',
      category: 'property',
      summaryHi:
        'आवासीय भूमि के कब्जे एवं वैधानिक अधिकारों की रक्षा हेतु प्रस्तुत दीवानी वाद। वर्तमान में दस्तावेजी साक्ष्य प्रस्तुत करने की कार्यवाही जारी है।',
      summaryEn:
        'Civil suit instituted for protection of lawful possession and property rights. Proceeding currently at the stage of documentary evidence submission.',
      statusHi: 'बहस / साक्ष्य स्तर पर लंबित',
      statusEn: 'Pending for Documentary Evidence & Arguments',
      statusType: 'argument',
      updatedDate: '2026-12-08',
      createdAt: '2026-12-08T10:00:00.000Z',
    },
    {
      id: 'case-sample-3',
      titleHi: 'उपभोक्ता सेवा त्रुटि शिकायत एवं क्षतिपूर्ति प्रकरण',
      titleEn: 'Consumer Service Deficiency & Compensation Matter',
      caseNumber: 'सार्वजनिक प्रविष्टि',
      courtNameHi: 'जिला उपभोक्ता विवाद प्रतितोष आयोग, टीकमगढ़',
      courtNameEn: 'District Consumer Disputes Redressal Commission, Tikamgarh',
      category: 'consumer',
      summaryHi:
        'अनुबंधित सेवा में त्रुटि एवं समयबद्ध समाधान न मिलने के कारण दायर उपभोक्ता शिकायत। संबंधित पक्षकारों को विधिसम्मत सूचना जारी की जा चुकी है।',
      summaryEn:
        'Consumer complaint filed for deficiency in contracted service and lack of timely resolution. Statutory notices have been duly served.',
      statusHi: 'नोटिस जारी / उत्तर प्रतीक्षित',
      statusEn: 'Notice Issued / Reply Awaited',
      statusType: 'filed',
      updatedDate: '2026-12-02',
      createdAt: '2026-12-02T10:00:00.000Z',
    },
  ],
  articles: [
    {
      id: 'art-sample-1',
      titleHi: 'जमीन खरीदने से पहले किन महत्वपूर्ण दस्तावेजों की जांच आवश्यक है?',
      titleEn: 'Essential Land Documents to Verify Before Purchasing Property',
      category: 'property',
      excerptHi:
        'नामांतरण, खसरा, खतौनी, नक्शा, भार-मुक्त प्रमाण पत्र (EC) और पिछले 30 वर्षों की टाइटल चेन की जांच से भूमि विवादों से सुरक्षित रहा जा सकता है।',
      excerptEn:
        'Verifying mutation records, khasra-khatauni, boundary maps, encumbrance certificates, and a 30-year title chain helps prevent costly property disputes.',
      bodyHi: `भूमि या आवासीय संपत्ति खरीदते समय केवल विक्रेता के आश्वासन पर भरोसा करना भविष्य में गंभीर दीवानी और राजस्व विवादों को जन्म दे सकता है। किसी भी रजिस्ट्री से पूर्व निम्न दस्तावेजों की विधिवत जांच अनिवार्य है:\n\n1. खसरा, खतौनी (B-1) एवं नक्शा: राजस्व अभिलेखों में विक्रेता का नाम, भूमि का क्षेत्रफल, भूमि का प्रकार (कृषि/आवासीय) और सीमाएँ सत्यापित करें।\n2. नामांतरण पंजी (Mutation Record): यह सुनिश्चित करें कि भूमि पूर्व में वैध प्रक्रिया द्वारा विक्रेता के नाम दर्ज हुई है या नहीं।\n3. भार-मुक्त प्रमाण पत्र (Encumbrance Certificate): जांच करें कि संपत्ति पर किसी बैंक ऋण, कुर्की या न्यायालयीन रोक (Stay Order) का भार तो नहीं है।\n4. सह-खातेदारों की सहमति: यदि संपत्ति पैतृक या संयुक्त परिवार की है, तो सभी वैध हिस्सेदारों की लिखित सहमति या पंजीकृत बंटवारा होना आवश्यक है।\n5. विधिक परामर्श: रजिस्ट्री से पूर्व किसी योग्य अधिवक्ता से दस्तावेजों का विधिक परीक्षण (Title Search Report) अवश्य कराएँ।\n\nयह लेख सामान्य जन-जागरूकता के उद्देश्य से प्रकाशित है। किसी विशेष प्रकरण में व्यक्तिगत विधिक परामर्श लें।`,
      bodyEn: `Purchasing agricultural or residential property without thorough due diligence can expose buyers to prolonged civil and revenue litigation. Before executing a sale deed, always verify the following records:\n\n1. Khasra, Khatauni (B-1) & Revenue Map: Confirm the seller's recorded ownership, exact area, land classification, and physical boundaries in official revenue records.\n\n2. Mutation Register: Verify that prior ownership transfers were validly mutated in accordance with Madhya Pradesh land revenue rules.\n\n3. Encumbrance Certificate: Confirm the property is free from bank mortgages, attachments, charges, or pending court injunctions.\n\n4. Co-sharers’ Consent: For ancestral or joint-family land, ensure written consent or a lawfully recorded partition among all legal heirs.\n\n5. Legal Title Search: Always have a qualified advocate examine the complete chain of title prior to final payment or registration.\n\nDisclaimer: This article is published for general public legal awareness and does not substitute specific legal advice.`,
      author: 'Adv. Abhishek Prajapati',
      publishedDate: '2026-12-10',
      readTimeMin: 4,
      createdAt: '2026-12-10T09:00:00.000Z',
    },
    {
      id: 'art-sample-2',
      titleHi: 'सूचना का अधिकार (RTI) अधिनियम 2005: आवेदन कैसे करें और आपके अधिकार',
      titleEn: 'Right to Information (RTI) Act 2005: How Citizens Can File Effectively',
      category: 'rti',
      excerptHi:
        'पारदर्शी शासन और सरकारी कार्यालयों से समयबद्ध जानकारी प्राप्त करने के लिए नागरिकों को RTI अधिनियम के अंतर्गत स्पष्ट अधिकार प्राप्त हैं।',
      excerptEn:
        'Understand how to draft a clear RTI application, applicable fee rules, statutory 30-day response timelines, and the first and second appeal process.',
      bodyHi: `सूचना का अधिकार अधिनियम, 2005 भारतीय नागरिकों को सार्वजनिक प्राधिकरणों से आवश्यक जानकारी प्राप्त करने का सशक्त माध्यम प्रदान करता है। एक प्रभावी RTI आवेदन दाखिल करने के मुख्य बिंदु:\n\n1. स्पष्ट और संक्षिप्त प्रश्न: एक ही आवेदन में अलग-अलग विभागों के बजाय किसी एक विषय से जुड़े सटीक प्रश्न पूछें।\n2. लोक सूचना अधिकारी (PIO) को संबोधन: आवेदन संबंधित विभाग के लोक सूचना अधिकारी के नाम प्रेषित करें और अपनी प्राप्ति रसीद सुरक्षित रखें।\n3. समय-सीमा: सामान्य मामलों में 30 दिनों के भीतर तथा जीवन या स्वतंत्रता से जुड़े मामलों में 48 घंटे के भीतर सूचना प्रदान की जानी चाहिए।\n4. प्रथम एवं द्वितीय अपील: समय पर सूचना न मिलने या असंतोषजनक उत्तर की स्थिति में प्रथम अपीलीय अधिकारी तथा तत्पश्चात राज्य/केंद्रीय सूचना आयोग में अपील की जा सकती है।\n\nयह जानकारी नागरिकों की विधिक जागरूकता हेतु साझा की गई है।`,
      bodyEn: `The Right to Information Act, 2005 empowers every Indian citizen to seek transparent records and public information from government departments. Key steps for an effective filing:\n\n1. Keep Questions Specific: Frame crisp, factual questions focused on a single department or subject rather than open-ended inquiries.\n\n2. Address the Public Information Officer (PIO): Submit the application to the designated PIO with the prescribed nominal fee and preserve the dated acknowledgement receipt.\n\n3. Statutory Timelines: Standard responses are mandated within 30 days, and matters concerning life or liberty must be answered within 48 hours.\n\n4. First & Second Appeals: If information is denied or delayed beyond 30 days, citizens may file a First Appeal before the Appellate Authority and subsequently approach the Information Commission.\n\nThis publication is intended solely for public legal literacy.`,
      author: 'Adv. Abhishek Prajapati',
      publishedDate: '2026-12-01',
      readTimeMin: 3,
      createdAt: '2026-12-01T09:00:00.000Z',
    },
    {
      id: 'art-sample-3',
      titleHi: 'कानूनी नोटिस मिलने पर घबराएँ नहीं: सही समय पर सही विधिक कदम',
      titleEn: 'Received a Legal Notice? Calm and Structured Legal Steps to Take',
      category: 'notice',
      excerptHi:
        'किसी भी कानूनी नोटिस को नजरअंदाज न करें। समय सीमा के भीतर तथ्यों की जांच और उचित अधिवक्ता के माध्यम से विधिसम्मत उत्तर आवश्यक है।',
      excerptEn:
        'Never ignore a formal legal notice. Reviewing deadlines, gathering supporting documents, and sending a measured advocate reply protects your legal standing.',
      bodyHi: `कई बार आम नागरिक कानूनी नोटिस प्राप्त होते ही चिंतित हो जाते हैं या उसे नजरअंदाज कर देते हैं। वास्तव में कानूनी नोटिस किसी न्यायालय का अंतिम आदेश नहीं होता, बल्कि एक औपचारिक विधिक संवाद होता है।\n\n1. तिथि और समय-सीमा पढ़ें: नोटिस प्राप्त होने की तारीख सुरक्षित रखें और उसमें दी गई उत्तर अवधि (जैसे 15 या 30 दिन) नोट करें।\n2. संबंधित दस्तावेज एकत्र करें: नोटिस में उल्लिखित लेनदेन, अनुबंध, रसीदें या संदेश क्रमबद्ध रखें।\n3. तुरंत विधिक परामर्श लें: बिना तथ्यों की समीक्षा किए सामने वाले पक्ष से असंगत लिखित या मौखिक पत्राचार न करें।\n4. विधिसम्मत उत्तर (Reply Notice): अधिवक्ता के माध्यम से सटीक, संतुलित और तथ्यपरक उत्तर समय पर प्रेषित करना न्यायालय में आपका पक्ष मजबूत बनाता है।`,
      bodyEn: `Receiving a legal notice often causes unnecessary panic, yet ignoring it can harm your position later. A legal notice is not a court decree—it is a formal legal communication giving an opportunity to address a dispute.\n\n1. Record Receipt Date & Deadline: Keep the postal envelope and note the stated reply period (typically 15 or 30 days).\n\n2. Assemble Relevant Records: Gather contracts, receipts, bank records, and prior correspondence referenced in the notice.\n\n3. Avoid Informal Admissions: Do not send hasty messages or unverified statements before consulting counsel.\n\n4. Timely Formal Reply: A calm, factual reply drafted through an advocate establishes your legal stand and can often resolve disputes before litigation.`,
      author: 'Adv. Abhishek Prajapati',
      publishedDate: '2026-11-22',
      readTimeMin: 3,
      createdAt: '2026-11-22T09:00:00.000Z',
    },
  ],
  gallery: [
    {
      id: 'gal-emblem',
      titleHi: 'श्री हरि कमला लॉ चैम्बर – आधिकारिक प्रतीक चिह्न',
      titleEn: 'Shree Hari Kamla Law Chamber – Official Emblem',
      captionHi: 'न्याय, निष्पक्षता और पेशेवर सत्यनिष्ठा का प्रतीक — टीकमगढ़, मध्य प्रदेश।',
      captionEn: 'Symbol of justice, impartiality, and professional integrity — Tikamgarh, Madhya Pradesh.',
      category: 'chamber',
      imageUrl: '/assets/aistudio/file_000000002b5c7206a632f271a6d3eefc_fa54bdb5.png',
      date: '2025-09-08',
      createdAt: '2025-09-08T10:00:00.000Z',
    },
  ],
  messages: [],
};

// --- Safe DB Read/Write ---
function loadDB(): DatabaseSchema {
  try {
    if (!fs.existsSync(DB_FILE)) {
      saveDB(DEFAULT_DB);
      return structuredClone(DEFAULT_DB);
    }
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
    return {
      profile: { ...DEFAULT_DB.profile, ...(parsed.profile || {}) },
      cases: Array.isArray(parsed.cases) ? parsed.cases : [],
      articles: Array.isArray(parsed.articles) ? parsed.articles : [],
      gallery: Array.isArray(parsed.gallery) ? parsed.gallery : [],
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
    };
  } catch {
    return structuredClone(DEFAULT_DB);
  }
}

function saveDB(db: DatabaseSchema): void {
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(tmpFile, DB_FILE);
}

// --- Safe Auth Storage (scrypt salted hash) ---
function hashPassword(password: string, existingSalt?: string): { salt: string; hash: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

function safeCompareStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function loadAuthStore(): AuthStore | null {
  try {
    if (!fs.existsSync(AUTH_FILE)) return null;
    const raw = fs.readFileSync(AUTH_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as AuthStore;
    if (!parsed || !parsed.salt || !parsed.passwordHash || !parsed.email) return null;
    return parsed;
  } catch {
    return null;
  }
}

function saveAuthStore(store: AuthStore): void {
  const tmpFile = `${AUTH_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(store, null, 2), 'utf-8');
  fs.renameSync(tmpFile, AUTH_FILE);
}

// --- Session Management (server-side memory + HMAC token hash) ---
const activeSessions = new Map<string, ActiveSession>();

function hashToken(token: string): string {
  return crypto.createHmac('sha256', SESSION_SECRET).update(token).digest('hex');
}

function createSession(email: string): string {
  const now = Date.now();
  // Prune expired sessions
  for (const [key, session] of activeSessions.entries()) {
    if (session.expiresAt <= now) activeSessions.delete(key);
  }
  const rawToken = crypto.randomBytes(32).toString('base64url');
  const tokenHash = hashToken(rawToken);
  activeSessions.set(tokenHash, {
    tokenHash,
    email,
    expiresAt: now + SESSION_TTL_MS,
  });
  return rawToken;
}

function verifyBearerToken(req: Request): ActiveSession | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const rawToken = authHeader.slice(7).trim();
  if (!rawToken || rawToken.length < 20) return null;
  const tokenHash = hashToken(rawToken);
  const session = activeSessions.get(tokenHash);
  if (!session) return null;
  if (session.expiresAt <= Date.now()) {
    activeSessions.delete(tokenHash);
    return null;
  }
  return session;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const session = verifyBearerToken(req);
  if (!session) {
    res.status(401).json({ error: 'Unauthorized. Please sign in as the authorized advocate.' });
    return;
  }
  next();
}

// --- Simple In-Memory Rate Limiting ---
const rateLimitBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = rateLimitBuckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    rateLimitBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= maxRequests) return false;
  bucket.count += 1;
  return true;
}

// --- Input Sanitization Helpers ---
function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function isSafeImageUrl(url: string): boolean {
  if (!url) return true;
  if (url.startsWith('/api/uploads/') || url.startsWith('/assets/aistudio/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function detectImageExtension(buffer: Buffer): { ext: string; mime: string } | null {
  if (buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: '.jpg', mime: 'image/jpeg' };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { ext: '.png', mime: 'image/png' };
  }
  // WEBP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: '.webp', mime: 'image/webp' };
  }
  return null;
}

function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string') return fwd.split(',')[0].trim();
  return req.socket.remoteAddress || 'unknown';
}

function deleteLocalUploadIfOwned(imageUrl?: string): void {
  if (!imageUrl || !imageUrl.startsWith('/api/uploads/')) return;
  const filename = path.basename(imageUrl);
  const resolved = path.resolve(UPLOADS_DIR, filename);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) return;
  if (fs.existsSync(resolved)) {
    try {
      fs.unlinkSync(resolved);
    } catch {
      // Ignore cleanup errors
    }
  }
}

// --- Express App ---
const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '8mb' }));

// Security headers
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

// Initialize default DB file on boot
loadDB();

// --- Public Data Route ---
app.get('/api/public/bootstrap', (_req, res) => {
  const db = loadDB();
  res.json({
    profile: db.profile,
    cases: db.cases,
    articles: db.articles,
    gallery: db.gallery,
  });
});

// --- Serve Uploaded Images Safely (Confinement + No-Sniff) ---
app.get('/api/uploads/:filename', (req, res) => {
  const rawName = req.params.filename;
  if (!/^[a-zA-Z0-9._-]+\.(jpg|jpeg|png|webp)$/.test(rawName)) {
    res.status(400).json({ error: 'Invalid file name.' });
    return;
  }
  const resolved = path.resolve(UPLOADS_DIR, rawName);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
    res.status(404).json({ error: 'Image not found.' });
    return;
  }
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.sendFile(resolved);
});

// --- Public Contact Form Submission ---
app.post('/api/contact', (req, res) => {
  const ip = getClientIp(req);
  if (!checkRateLimit(`contact:${ip}`, 6, 10 * 60 * 1000)) {
    res.status(429).json({ error: 'Too many requests. Please try again after a few minutes.' });
    return;
  }

  const name = cleanText(req.body?.name, 120);
  const phone = cleanText(req.body?.phone, 24);
  const email = cleanText(req.body?.email, 160);
  const subject = cleanText(req.body?.subject, 160);
  const message = cleanText(req.body?.message, 2500);

  if (name.length < 2) {
    res.status(400).json({ error: 'Please enter your full name.' });
    return;
  }
  if (!/^[0-9+\-\s()]{8,20}$/.test(phone)) {
    res.status(400).json({ error: 'Please enter a valid mobile number.' });
    return;
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (message.length < 5) {
    res.status(400).json({ error: 'Please briefly describe your legal inquiry.' });
    return;
  }

  const db = loadDB();
  const record: ContactMessageRecord = {
    id: `msg-${crypto.randomUUID()}`,
    name,
    phone,
    email,
    subject: subject || 'General Legal Consultation',
    message,
    read: false,
    createdAt: new Date().toISOString(),
  };
  db.messages.unshift(record);
  if (db.messages.length > 500) {
    db.messages = db.messages.slice(0, 500);
  }
  saveDB(db);
  res.status(201).json({ success: true, id: record.id });
});

// --- Auth Endpoints ---
app.get('/api/auth/status', (req, res) => {
  const authStore = loadAuthStore();
  const session = verifyBearerToken(req);
  const envOverride = ADMIN_PASSCODE_ENV.length > 0;
  res.json({
    setupRequired: !envOverride && !authStore,
    envOverride,
    adminEmail: ADMIN_EMAIL,
    authenticated: Boolean(session),
  });
});

// One-time atomic first-run admin password setup
app.post('/api/auth/setup', (req, res) => {
  const ip = getClientIp(req);
  if (!checkRateLimit(`setup:${ip}`, 10, 15 * 60 * 1000)) {
    res.status(429).json({ error: 'Too many setup attempts. Please wait and try again.' });
    return;
  }

  if (ADMIN_PASSCODE_ENV.length > 0) {
    res.status(403).json({ error: 'Admin passcode is configured via server environment.' });
    return;
  }
  if (loadAuthStore()) {
    res.status(403).json({ error: 'Admin account is already set up. Please sign in.' });
    return;
  }

  const email = cleanText(req.body?.email, 160).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const confirmPassword = typeof req.body?.confirmPassword === 'string' ? req.body.confirmPassword : '';

  if (email !== ADMIN_EMAIL) {
    res.status(403).json({ error: 'Only the authorized advocate email can initialize this account.' });
    return;
  }
  if (password.length < 8 || password.length > 128) {
    res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
    return;
  }
  if (password !== confirmPassword) {
    res.status(400).json({ error: 'Password and confirmation do not match.' });
    return;
  }

  const { salt, hash } = hashPassword(password);
  const store: AuthStore = {
    email: ADMIN_EMAIL,
    salt,
    passwordHash: hash,
    updatedAt: new Date().toISOString(),
  };
  saveAuthStore(store);

  const token = createSession(ADMIN_EMAIL);
  res.status(201).json({ token, adminEmail: ADMIN_EMAIL });
});

app.post('/api/auth/login', (req, res) => {
  const ip = getClientIp(req);
  if (!checkRateLimit(`login:${ip}`, 10, 15 * 60 * 1000)) {
    res.status(429).json({ error: 'Too many login attempts. Please wait 15 minutes and try again.' });
    return;
  }

  const email = cleanText(req.body?.email, 160).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }

  if (email !== ADMIN_EMAIL) {
    res.status(401).json({ error: 'Invalid credentials.' });
    return;
  }

  if (ADMIN_PASSCODE_ENV.length > 0) {
    if (!safeCompareStrings(password, ADMIN_PASSCODE_ENV)) {
      res.status(401).json({ error: 'Invalid credentials.' });
      return;
    }
    const token = createSession(ADMIN_EMAIL);
    res.json({ token, adminEmail: ADMIN_EMAIL });
    return;
  }

  const authStore = loadAuthStore();
  if (!authStore) {
    res.status(409).json({ error: 'Initial admin password setup is required.' });
    return;
  }

  const { hash } = hashPassword(password, authStore.salt);
  if (!safeCompareStrings(hash, authStore.passwordHash)) {
    res.status(401).json({ error: 'Invalid credentials.' });
    return;
  }

  const token = createSession(ADMIN_EMAIL);
  res.json({ token, adminEmail: ADMIN_EMAIL });
});

app.post('/api/auth/logout', (req, res) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const rawToken = authHeader.slice(7).trim();
    activeSessions.delete(hashToken(rawToken));
  }
  res.json({ success: true });
});

app.post('/api/auth/change-password', requireAdmin, (req, res) => {
  if (ADMIN_PASSCODE_ENV.length > 0) {
    res.status(400).json({ error: 'Password is managed by server environment variable.' });
    return;
  }
  const authStore = loadAuthStore();
  if (!authStore) {
    res.status(400).json({ error: 'No stored admin account found.' });
    return;
  }

  const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
  const confirmPassword = typeof req.body?.confirmPassword === 'string' ? req.body.confirmPassword : '';

  const currentCheck = hashPassword(currentPassword, authStore.salt);
  if (!safeCompareStrings(currentCheck.hash, authStore.passwordHash)) {
    res.status(401).json({ error: 'Current password is incorrect.' });
    return;
  }
  if (newPassword.length < 8 || newPassword.length > 128) {
    res.status(400).json({ error: 'New password must be between 8 and 128 characters.' });
    return;
  }
  if (newPassword !== confirmPassword) {
    res.status(400).json({ error: 'New passwords do not match.' });
    return;
  }

  const next = hashPassword(newPassword);
  saveAuthStore({
    email: ADMIN_EMAIL,
    salt: next.salt,
    passwordHash: next.hash,
    updatedAt: new Date().toISOString(),
  });
  activeSessions.clear();
  const newToken = createSession(ADMIN_EMAIL);
  res.json({ success: true, token: newToken });
});

// --- Protected Admin Routes ---
app.post('/api/admin/upload', requireAdmin, (req, res) => {
  const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
  const match = /^data:(image\/(jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match) {
    res.status(400).json({ error: 'Only valid JPEG, PNG, or WEBP images are allowed.' });
    return;
  }

  const buffer = Buffer.from(match[3], 'base64');
  if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
    res.status(400).json({ error: 'Image size must be under 5 MB.' });
    return;
  }

  const detected = detectImageExtension(buffer);
  if (!detected) {
    res.status(400).json({ error: 'Invalid image file signature.' });
    return;
  }

  const safeFilename = `img-${Date.now()}-${crypto.randomUUID().slice(0, 8)}${detected.ext}`;
  const targetPath = path.resolve(UPLOADS_DIR, safeFilename);
  if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
    res.status(400).json({ error: 'Invalid target path.' });
    return;
  }

  fs.writeFileSync(targetPath, buffer);
  res.status(201).json({ imageUrl: `/api/uploads/${safeFilename}`, mime: detected.mime });
});

// Update Advocate Profile
app.put('/api/admin/profile', requireAdmin, (req, res) => {
  const db = loadDB();
  const photoUrl = cleanText(req.body?.photoUrl, 300);
  if (!isSafeImageUrl(photoUrl)) {
    res.status(400).json({ error: 'Invalid photo URL.' });
    return;
  }

  if (db.profile.photoUrl && db.profile.photoUrl !== photoUrl) {
    deleteLocalUploadIfOwned(db.profile.photoUrl);
  }

  db.profile = {
    photoUrl,
    officeHoursHi: cleanText(req.body?.officeHoursHi, 200) || db.profile.officeHoursHi,
    officeHoursEn: cleanText(req.body?.officeHoursEn, 200) || db.profile.officeHoursEn,
    phonePrimary: cleanText(req.body?.phonePrimary, 24) || db.profile.phonePrimary,
    phoneSecondary: cleanText(req.body?.phoneSecondary, 24) || db.profile.phoneSecondary,
    email: cleanText(req.body?.email, 160) || db.profile.email,
    whatsappNumber: cleanText(req.body?.whatsappNumber, 20).replace(/[^0-9]/g, '') || db.profile.whatsappNumber,
    chamberAddressHi: cleanText(req.body?.chamberAddressHi, 300) || db.profile.chamberAddressHi,
    chamberAddressEn: cleanText(req.body?.chamberAddressEn, 300) || db.profile.chamberAddressEn,
    bioHi: cleanText(req.body?.bioHi, 2000) || db.profile.bioHi,
    bioEn: cleanText(req.body?.bioEn, 2000) || db.profile.bioEn,
    updatedAt: new Date().toISOString().slice(0, 10),
  };
  saveDB(db);
  res.json({ profile: db.profile });
});

// Case Updates CRUD
app.post('/api/admin/cases', requireAdmin, (req, res) => {
  const titleHi = cleanText(req.body?.titleHi, 220);
  const titleEn = cleanText(req.body?.titleEn, 220);
  if (!titleHi && !titleEn) {
    res.status(400).json({ error: 'Case title is required.' });
    return;
  }
  const allowedStatuses = new Set(['hearing', 'argument', 'filed', 'disposed', 'order']);
  const statusType = allowedStatuses.has(req.body?.statusType) ? req.body.statusType : 'hearing';

  const record: CaseUpdateRecord = {
    id: `case-${crypto.randomUUID()}`,
    titleHi: titleHi || titleEn,
    titleEn: titleEn || titleHi,
    caseNumber: cleanText(req.body?.caseNumber, 80),
    courtNameHi: cleanText(req.body?.courtNameHi, 180) || 'जिला एवं सत्र न्यायालय, टीकमगढ़',
    courtNameEn: cleanText(req.body?.courtNameEn, 180) || 'District & Sessions Court, Tikamgarh',
    category: cleanText(req.body?.category, 60) || 'civil',
    summaryHi: cleanText(req.body?.summaryHi, 1200),
    summaryEn: cleanText(req.body?.summaryEn, 1200),
    statusHi: cleanText(req.body?.statusHi, 140) || 'प्रक्रियाधीन',
    statusEn: cleanText(req.body?.statusEn, 140) || 'In Progress',
    statusType,
    updatedDate: cleanText(req.body?.updatedDate, 20) || new Date().toISOString().slice(0, 10),
    createdAt: new Date().toISOString(),
  };

  const db = loadDB();
  db.cases.unshift(record);
  saveDB(db);
  res.status(201).json({ item: record });
});

app.put('/api/admin/cases/:id', requireAdmin, (req, res) => {
  const db = loadDB();
  const idx = db.cases.findIndex((c) => c.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Case update not found.' });
    return;
  }
  const existing = db.cases[idx];
  const allowedStatuses = new Set(['hearing', 'argument', 'filed', 'disposed', 'order']);
  const statusType = allowedStatuses.has(req.body?.statusType) ? req.body.statusType : existing.statusType;

  db.cases[idx] = {
    ...existing,
    titleHi: cleanText(req.body?.titleHi, 220) || existing.titleHi,
    titleEn: cleanText(req.body?.titleEn, 220) || existing.titleEn,
    caseNumber: cleanText(req.body?.caseNumber, 80),
    courtNameHi: cleanText(req.body?.courtNameHi, 180) || existing.courtNameHi,
    courtNameEn: cleanText(req.body?.courtNameEn, 180) || existing.courtNameEn,
    category: cleanText(req.body?.category, 60) || existing.category,
    summaryHi: cleanText(req.body?.summaryHi, 1200),
    summaryEn: cleanText(req.body?.summaryEn, 1200),
    statusHi: cleanText(req.body?.statusHi, 140) || existing.statusHi,
    statusEn: cleanText(req.body?.statusEn, 140) || existing.statusEn,
    statusType,
    updatedDate: cleanText(req.body?.updatedDate, 20) || new Date().toISOString().slice(0, 10),
  };
  saveDB(db);
  res.json({ item: db.cases[idx] });
});

app.delete('/api/admin/cases/:id', requireAdmin, (req, res) => {
  const db = loadDB();
  const before = db.cases.length;
  db.cases = db.cases.filter((c) => c.id !== req.params.id);
  if (db.cases.length === before) {
    res.status(404).json({ error: 'Case update not found.' });
    return;
  }
  saveDB(db);
  res.json({ success: true });
});

// Articles CRUD
app.post('/api/admin/articles', requireAdmin, (req, res) => {
  const titleHi = cleanText(req.body?.titleHi, 240);
  const titleEn = cleanText(req.body?.titleEn, 240);
  if (!titleHi && !titleEn) {
    res.status(400).json({ error: 'Article title is required.' });
    return;
  }
  const imageUrl = cleanText(req.body?.imageUrl, 300);
  if (!isSafeImageUrl(imageUrl)) {
    res.status(400).json({ error: 'Invalid image URL.' });
    return;
  }

  const record: ArticleRecord = {
    id: `art-${crypto.randomUUID()}`,
    titleHi: titleHi || titleEn,
    titleEn: titleEn || titleHi,
    category: cleanText(req.body?.category, 60) || 'general',
    excerptHi: cleanText(req.body?.excerptHi, 400),
    excerptEn: cleanText(req.body?.excerptEn, 400),
    bodyHi: cleanText(req.body?.bodyHi, 15000),
    bodyEn: cleanText(req.body?.bodyEn, 15000),
    author: cleanText(req.body?.author, 100) || 'Adv. Abhishek Prajapati',
    publishedDate: cleanText(req.body?.publishedDate, 20) || new Date().toISOString().slice(0, 10),
    readTimeMin: Math.max(1, Math.min(30, Number(req.body?.readTimeMin) || 3)),
    imageUrl: imageUrl || undefined,
    createdAt: new Date().toISOString(),
  };

  const db = loadDB();
  db.articles.unshift(record);
  saveDB(db);
  res.status(201).json({ item: record });
});

app.put('/api/admin/articles/:id', requireAdmin, (req, res) => {
  const db = loadDB();
  const idx = db.articles.findIndex((a) => a.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Article not found.' });
    return;
  }
  const existing = db.articles[idx];
  const imageUrl = cleanText(req.body?.imageUrl, 300);
  if (!isSafeImageUrl(imageUrl)) {
    res.status(400).json({ error: 'Invalid image URL.' });
    return;
  }

  db.articles[idx] = {
    ...existing,
    titleHi: cleanText(req.body?.titleHi, 240) || existing.titleHi,
    titleEn: cleanText(req.body?.titleEn, 240) || existing.titleEn,
    category: cleanText(req.body?.category, 60) || existing.category,
    excerptHi: cleanText(req.body?.excerptHi, 400),
    excerptEn: cleanText(req.body?.excerptEn, 400),
    bodyHi: cleanText(req.body?.bodyHi, 15000),
    bodyEn: cleanText(req.body?.bodyEn, 15000),
    author: cleanText(req.body?.author, 100) || existing.author,
    publishedDate: cleanText(req.body?.publishedDate, 20) || existing.publishedDate,
    readTimeMin: Math.max(1, Math.min(30, Number(req.body?.readTimeMin) || existing.readTimeMin)),
    imageUrl: imageUrl || undefined,
  };
  saveDB(db);
  res.json({ item: db.articles[idx] });
});

app.delete('/api/admin/articles/:id', requireAdmin, (req, res) => {
  const db = loadDB();
  const target = db.articles.find((a) => a.id === req.params.id);
  if (!target) {
    res.status(404).json({ error: 'Article not found.' });
    return;
  }
  deleteLocalUploadIfOwned(target.imageUrl);
  db.articles = db.articles.filter((a) => a.id !== req.params.id);
  saveDB(db);
  res.json({ success: true });
});

// Gallery CRUD
app.post('/api/admin/gallery', requireAdmin, (req, res) => {
  const imageUrl = cleanText(req.body?.imageUrl, 300);
  if (!imageUrl || !isSafeImageUrl(imageUrl)) {
    res.status(400).json({ error: 'A valid uploaded photo is required.' });
    return;
  }
  const allowedCats = new Set(['chamber', 'court', 'advocate', 'events', 'documents']);
  const category = allowedCats.has(req.body?.category) ? req.body.category : 'advocate';

  const record: GalleryItemRecord = {
    id: `gal-${crypto.randomUUID()}`,
    titleHi: cleanText(req.body?.titleHi, 180) || 'अधिवक्ता गतिविधि',
    titleEn: cleanText(req.body?.titleEn, 180) || 'Advocate Activity',
    captionHi: cleanText(req.body?.captionHi, 500),
    captionEn: cleanText(req.body?.captionEn, 500),
    category,
    imageUrl,
    date: cleanText(req.body?.date, 20) || new Date().toISOString().slice(0, 10),
    createdAt: new Date().toISOString(),
  };

  const db = loadDB();
  db.gallery.unshift(record);
  saveDB(db);
  res.status(201).json({ item: record });
});

app.delete('/api/admin/gallery/:id', requireAdmin, (req, res) => {
  const db = loadDB();
  const target = db.gallery.find((g) => g.id === req.params.id);
  if (!target) {
    res.status(404).json({ error: 'Gallery item not found.' });
    return;
  }
  deleteLocalUploadIfOwned(target.imageUrl);
  db.gallery = db.gallery.filter((g) => g.id !== req.params.id);
  saveDB(db);
  res.json({ success: true });
});

// Messages Inbox
app.get('/api/admin/messages', requireAdmin, (_req, res) => {
  const db = loadDB();
  res.json({ messages: db.messages });
});

app.patch('/api/admin/messages/:id', requireAdmin, (req, res) => {
  const db = loadDB();
  const target = db.messages.find((m) => m.id === req.params.id);
  if (!target) {
    res.status(404).json({ error: 'Message not found.' });
    return;
  }
  target.read = Boolean(req.body?.read);
  saveDB(db);
  res.json({ item: target });
});

app.delete('/api/admin/messages/:id', requireAdmin, (req, res) => {
  const db = loadDB();
  db.messages = db.messages.filter((m) => m.id !== req.params.id);
  saveDB(db);
  res.json({ success: true });
});

// Backup Export (Excludes Auth Hashes & Secrets)
app.get('/api/admin/backup', requireAdmin, (_req, res) => {
  const db = loadDB();
  const timestamp = new Date().toISOString().slice(0, 10);
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="kanunmitra-backup-${timestamp}.json"`);
  res.send(
    JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        site: 'kanunmitraabhishek.in',
        data: db,
      },
      null,
      2
    )
  );
});

// --- Vite Dev / Production Static Handling ---
async function startServer(): Promise<void> {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    if (fs.existsSync(DIST_DIR)) {
      app.use(express.static(DIST_DIR));
      app.get('*', (req, res) => {
        if (req.path.startsWith('/api/')) {
          res.status(404).json({ error: 'API route not found.' });
          return;
        }
        res.sendFile(path.resolve(DIST_DIR, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Kanun Mitra server running on http://localhost:${PORT}`);
  });
}

startServer();
