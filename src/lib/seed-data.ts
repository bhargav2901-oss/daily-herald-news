import type { Article, PageViewEvent, SiteSettings } from '@/types/news';

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  siteName: 'THE DAILY HERALD',
  tagline: 'Independent Journalism & Public Knowledge',
  edition: 'India & Global Digital Edition',
  adsenseEnabled: true,
  adsenseClientId: 'ca-pub-0000000000000000',
  gaMeasurementId: '',
  adsTxtContent:
    '# Replace pub-0000000000000000 with your Google AdSense Publisher ID\ngoogle.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0\n',
  adSlots: {
    topLeaderboard: '1000000001',
    sidebarRect: '1000000002',
    sidebarSticky: '1000000003',
    inFeed: '1000000004',
    inArticle: '1000000005',
    mobileAnchor: '1000000006',
  },
};

export const SEED_PAGE_VIEWS: PageViewEvent[] = [
  {
    id: 'pv-1',
    visitorId: 'demo-v1',
    path: '/',
    device: 'Mobile',
    browser: 'Chrome',
    source: 'Google Search',
    country: 'IN',
    city: 'Ahmedabad',
    createdAt: '2026-12-13T08:15:00.000Z',
  },
  {
    id: 'pv-2',
    visitorId: 'demo-v1',
    path: '/article/india-expands-green-energy-grid-corridor-2026',
    articleSlug: 'india-expands-green-energy-grid-corridor-2026',
    articleTitle: 'India Expands Inter-State Green Energy Grid to Connect 120 GW of Solar and Wind Capacity',
    device: 'Mobile',
    browser: 'Chrome',
    source: 'Google Search',
    country: 'IN',
    city: 'Ahmedabad',
    createdAt: '2026-12-13T08:17:00.000Z',
  },
  {
    id: 'pv-3',
    visitorId: 'demo-v2',
    path: '/article/compound-interest-and-sip-basics-explained-gujarati',
    articleSlug: 'compound-interest-and-sip-basics-explained-gujarati',
    articleTitle: 'સરળ સમજૂતી: ચક્રવૃદ્ધિ વ્યાજ (Compounding) અને SIP કેવી રીતે નાની બચતને મોટા ફંડમાં બદલે છે?',
    device: 'Mobile',
    browser: 'Chrome',
    source: 'WhatsApp',
    country: 'IN',
    city: 'Surat',
    createdAt: '2026-12-13T07:50:00.000Z',
  },
  {
    id: 'pv-4',
    visitorId: 'demo-v3',
    path: '/article/how-inflation-repo-rate-and-home-loan-emis-connect-explained',
    articleSlug: 'how-inflation-repo-rate-and-home-loan-emis-connect-explained',
    articleTitle: 'Explained: How Inflation, Central Bank Repo Rates, and Your Monthly EMI Are Connected',
    device: 'Desktop',
    browser: 'Edge',
    source: 'Direct / Bookmark',
    country: 'IN',
    city: 'Mumbai',
    createdAt: '2026-12-12T17:20:00.000Z',
  },
  {
    id: 'pv-5',
    visitorId: 'demo-v4',
    path: '/article/small-language-models-run-offline-on-budget-smartphones',
    articleSlug: 'small-language-models-run-offline-on-budget-smartphones',
    articleTitle: 'Compact AI Models Bring Offline Voice Translation and Study Assistants to Budget Smartphones',
    device: 'Desktop',
    browser: 'Safari',
    source: 'X / Twitter',
    country: 'US',
    city: 'San Jose',
    createdAt: '2026-12-11T14:10:00.000Z',
  },
];

export const SEED_ARTICLES: Article[] = [
  {
    id: 'art-1',
    slug: 'india-expands-green-energy-grid-corridor-2026',
    title: 'India Expands Inter-State Green Energy Grid to Connect 120 GW of Solar and Wind Capacity',
    summary:
      'High-voltage transmission lines linking western solar parks to industrial demand hubs aim to cut curtailment losses and lower commercial power tariffs.',
    content: `## Building a Resilient National Grid

India's Ministry of Power has cleared the next phase of its inter-state Green Energy Corridor, adding 8,400 circuit kilometres of ultra-high-voltage transmission capacity across Rajasthan, Gujarat, Maharashtra, and Tamil Nadu.

Energy planners say generation capacity alone cannot sustain industrial decarbonisation unless transmission bottlenecks are solved in parallel. Over the past three years, afternoon solar surpluses in western states occasionally forced grid operators to curtail output while evening peak demand relied heavily on coal.

> "Transmission is the backbone of clean energy reliability. When power moves seamlessly from desert sun to coastal factories, both tariffs and emissions fall together." — National Grid Planning Review

### What Changes for Households and Industry

- **Lower peak deficits:** Battery storage paired with 765 kV lines will supply evening hours between 6 PM and 10 PM.
- **State DISCOM savings:** Distribution utilities gain predictable long-term renewable contracts instead of volatile short-term spot purchases.
- **Manufacturing boost:** Export-oriented electronics and textile clusters get certified green electricity needed for global supply chains.

[!TAKEAWAY] Key Learning: Renewable power requires matching grid transmission and storage. Without high-capacity lines, surplus daytime solar cannot reach evening demand centers efficiently.`,
    category: 'national',
    language: 'en',
    author: 'Raghavendra Iyer',
    coverImage: '/images/national-grid.svg',
    imageCaption: 'High-voltage renewable transmission corridors linking western solar parks to regional load centres.',
    tags: ['Energy', 'Infrastructure', 'Policy', 'India'],
    publishedAt: '2026-12-13T07:30:00.000Z',
    updatedAt: '2026-12-13T07:30:00.000Z',
    status: 'published',
    isFeatured: true,
    isBreaking: true,
    readingTimeMinutes: 3,
    views: 4820,
    seoDescription:
      'India clears 8,400 km expansion of the inter-state Green Energy Grid Corridor to carry 120 GW of solar and wind power cleanly.',
  },
  {
    id: 'art-2',
    slug: 'semiconductor-supply-chains-shift-towards-indo-pacific-alliances',
    title: 'Global Semiconductor Supply Chains Shift Toward Diversified Indo-Pacific Manufacturing Hubs',
    summary:
      'Chipmakers and packaging firms are spreading fabrication and assembly across Southeast Asia, India, and Europe to reduce single-region disruptions.',
    content: `## Beyond Single-Node Concentration

Global electronics manufacturers spent the last five years redesigning supply maps after pandemic-era chip shortages halted everything from automobiles to medical equipment. New trade compacts announced this quarter emphasise multi-country assembly, testing, and packaging ecosystems.

Economists tracking capital expenditure note that while leading-edge lithography remains concentrated in East Asia, mid-tier automotive chips, power electronics, and packaging hubs are expanding rapidly across Malaysia, Vietnam, and western India.

### Why Diversification Takes Patience

Building a reliable semiconductor ecosystem requires uninterrupted ultra-pure water, chemical logistics, customs speed, and thousands of specialised process engineers. Countries offering predictable multi-year tax rules and university research partnerships are winning the earliest investments.

[!TAKEAWAY] Key Insight: Semiconductor supply security depends not only on wafer fabrication plants, but equally on assembly, testing, packaging (ATMP), and skilled engineering talent.`,
    category: 'world',
    language: 'en',
    author: 'Meenakshi Sundaram',
    coverImage: '/images/world-diplomacy.svg',
    imageCaption: 'Indo-Pacific trade routes and diversified technology manufacturing corridors.',
    tags: ['Semiconductors', 'Geopolitics', 'Trade', 'World'],
    publishedAt: '2026-12-12T16:15:00.000Z',
    updatedAt: '2026-12-12T16:15:00.000Z',
    status: 'published',
    isFeatured: true,
    isBreaking: true,
    readingTimeMinutes: 2,
    views: 3190,
    seoDescription:
      'How global chipmakers are diversifying fabrication and assembly across Indo-Pacific manufacturing alliances.',
  },
  {
    id: 'art-3',
    slug: 'rbi-digital-rupee-cross-border-settlement-pilot',
    title: 'Central Banks Test Instant Cross-Border Trade Settlements Using Interoperable Digital Ledgers',
    summary:
      'New liquidity corridors aim to cut remittance and invoice settlement fees for small exporters from days to seconds.',
    content: `## Faster Settlements for Small Exporters

Small and medium exporters often lose up to 3% of cross-border invoice value to correspondent banking fees and currency settlement delays. A joint central-bank pilot connecting bilateral payment rails aims to settle verified trade invoices near-instantly.

Commercial treasury heads say transparent FX spreads and automated compliance checks could unlock working capital for textile, pharma, and engineering exporters who traditionally wait 48 to 72 hours for international wires to clear.

- **Lower transaction costs:** Direct bilateral settlement bypasses multiple intermediary banks.
- **Better cash flow:** MSMEs receive rupee liquidity faster after shipment verification.
- **Audit transparency:** Programmable compliance tags reduce documentation friction.`,
    category: 'business',
    language: 'en',
    author: 'Siddharth Deshmukh',
    coverImage: '/images/business-markets.svg',
    imageCaption: 'Cross-border trade settlement efficiency and capital flow indicators.',
    tags: ['Banking', 'Exports', 'Fintech', 'Markets'],
    publishedAt: '2026-12-12T10:40:00.000Z',
    updatedAt: '2026-12-12T10:40:00.000Z',
    status: 'published',
    isFeatured: false,
    isBreaking: true,
    readingTimeMinutes: 2,
    views: 2640,
    seoDescription:
      'Central bank digital settlement pilots aim to slash cross-border remittance delays and costs for exporters.',
  },
  {
    id: 'art-4',
    slug: 'small-language-models-run-offline-on-budget-smartphones',
    title: 'Compact AI Models Bring Offline Voice Translation and Study Assistants to Budget Smartphones',
    summary:
      'Quantised 3-billion-parameter models now run directly on mobile processors without cloud latency or monthly subscription costs.',
    content: `## AI Moves From Data Centres to Pocket Devices

For the past three years, using capable AI assistants required fast internet connections and expensive cloud inference. Advances in 4-bit model quantisation and neural processing units (NPUs) inside mid-range mobile chips have flipped that equation.

Students in rural districts can now run grammar tutors, science flashcards, and regional-language translation completely offline on devices priced under ₹15,000.

> "On-device AI solves both privacy and connectivity at once. Your notes and voice queries never have to leave your phone." — Mobile Systems Researcher

### Practical Applications Emerging Today

- **Offline language translation:** Instant speech-to-text across English, Gujarati, Hindi, Tamil, and Marathi.
- **Zero-data-cost study companions:** Local PDF summarisation and quiz practice for competitive exams.
- **Privacy-first health & farm logs:** Sensitive local records processed without third-party servers.

[!TAKEAWAY] What Readers Should Know: Model quantisation shrinks AI memory footprints by 4x, letting everyday smartphones run useful reasoning and translation tools offline.`,
    category: 'tech',
    language: 'en',
    author: 'Ananya Kulkarni',
    coverImage: '/images/tech-ai.svg',
    imageCaption: 'On-device neural accelerators enabling offline AI assistants.',
    tags: ['AI', 'Smartphones', 'EdTech', 'Technology'],
    publishedAt: '2026-12-11T14:00:00.000Z',
    updatedAt: '2026-12-11T14:00:00.000Z',
    status: 'published',
    isFeatured: true,
    isBreaking: false,
    readingTimeMinutes: 3,
    views: 5410,
    seoDescription:
      'How quantised compact AI models bring offline study tools and regional translation to affordable smartphones.',
  },
  {
    id: 'art-5',
    slug: 'how-inflation-repo-rate-and-home-loan-emis-connect-explained',
    title: 'Explained: How Inflation, Central Bank Repo Rates, and Your Monthly EMI Are Connected',
    summary:
      'A plain-English guide to understanding monetary policy, CPI inflation, and why interest rate cycles move bond yields and household loans.',
    content: `## Why One Percentage Number Affects Millions of Budgets

Whenever the Reserve Bank of India announces its bi-monthly Monetary Policy Committee (MPC) decision, headlines focus on a single phrase: the **repo rate**. Yet many readers wonder how a policy rate in Mumbai changes a home loan EMI or a fixed deposit return in another city.

### Step 1: What Is the Repo Rate?

The repo (repurchase) rate is the interest rate at which commercial banks borrow short-term funds from the central bank against government securities. Think of it as the wholesale cost of money for banks.

### Step 2: Why Does Inflation Drive Rate Hikes or Cuts?

When food, fuel, or service prices rise rapidly (high Consumer Price Index inflation), the central bank raises the repo rate. Borrowing becomes slightly costlier, cooling excess demand and stabilising prices. When inflation stays comfortably near the 4% target and growth slows, rates can be eased to encourage investment.

### Step 3: Impact on Everyday Citizens

- **Floating-rate borrowers:** Home and MSME loans linked to external benchmarks adjust within one to three months.
- **Savers & retirees:** Fixed deposit and small-savings yields tend to rise after rate hikes and soften after rate cuts.
- **Equity & bond markets:** Lower borrowing costs support corporate expansion and lift existing bond prices.

[!TAKEAWAY] Core Formula to Remember: High Inflation → Higher Repo Rate → Costlier Loans & Higher FD Returns. Controlled Inflation → Lower Repo Rate → Cheaper Credit & Growth Push.`,
    category: 'explained',
    language: 'en',
    author: 'Knowledge Desk',
    coverImage: '/images/explained-economy.svg',
    imageCaption: 'Visualizing the monetary policy transmission cycle from inflation to household budgets.',
    tags: ['Economics', 'Explained', 'Personal Finance', 'Learn'],
    publishedAt: '2026-12-10T09:00:00.000Z',
    updatedAt: '2026-12-10T09:00:00.000Z',
    status: 'published',
    isFeatured: false,
    isBreaking: false,
    readingTimeMinutes: 3,
    views: 6890,
    seoDescription:
      'Learn step by step how CPI inflation, RBI repo rates, bank lending rates, and household EMIs interact.',
  },
  {
    id: 'art-6',
    slug: 'why-public-libraries-and-open-archives-matter-in-the-ai-era',
    title: 'Editorial: Why Verified Public Archives Matter More Than Ever in the Age of Algorithmic Feeds',
    summary:
      'Fast social timelines reward outrage; curated, date-stamped archives preserve civic memory and help citizens verify facts over time.',
    content: `## Memory Is the Foundation of Informed Citizenship

Every morning, millions of readers scroll past headlines optimised for seconds of attention. Yet understanding public policy, economic shifts, or scientific progress requires context that stretches across years—not hours.

Independent newspapers and knowledge portals serve a dual civic role: reporting today's developments accurately while maintaining a clean, searchable archive of yesterday's promises, budgets, and outcomes.

> "A society without reliable archives argues in circles; a society with open records learns from evidence."

### Building Trust Reader by Reader

When digital publications separate news reporting from opinion, cite primary data clearly, and resist intrusive pop-ups that break reading focus, readers return deliberately rather than by accident. Long-term reader trust remains the healthiest foundation for sustainable journalism.`,
    category: 'opinion',
    language: 'en',
    author: 'The Editorial Board',
    coverImage: '/images/opinion-desk.svg',
    imageCaption: 'The Daily Herald Editorial Desk commentary on civic journalism.',
    tags: ['Editorial', 'Media Literacy', 'Public Knowledge'],
    publishedAt: '2026-12-09T06:00:00.000Z',
    updatedAt: '2026-12-09T06:00:00.000Z',
    status: 'published',
    isFeatured: false,
    isBreaking: false,
    readingTimeMinutes: 2,
    views: 2150,
    seoDescription:
      'Editorial perspective on why verifiable digital news archives and calm broadsheet journalism build lasting reader trust.',
  },
  {
    id: 'art-7',
    slug: 'gujarat-semiconductor-and-renewable-corridor-2026-gu',
    title: 'ગુજરાતમાં સોલાર અને સેમિકન્ડક્ટર ઇકોસિસ્ટમને વેગ: યુવાનો માટે ટેકનિકલ રોજગારીની નવી તકો',
    summary:
      'ધોલેરા અને સાણંદ ઔદ્યોગિક પટ્ટામાં નવા ઉત્પાદન અને ક્લીન-એનર્જી પ્રોજેક્ટ્સથી એન્જિનિયરિંગ અને ડિપ્લોમા વિદ્યાર્થીઓ માટે મોટી તક ઊભી થઈ રહી છે.',
    content: `## ઔદ્યોગિક વિકાસ અને કૌશલ્ય નિર્માણ

ગુજરાતના મુખ્ય ઔદ્યોગિક વિસ્તારોમાં સ્વચ્છ ઊર્જા (Green Energy) અને ઇલેક્ટ્રોનિક્સ મેન્યુફેક્ચરિંગનું રોકાણ ઝડપથી વધી રહ્યું છે. ખાસ કરીને સોલાર મોડ્યુલ ઉત્પાદન, બેટરી સ્ટોરેજ અને સેમિકન્ડક્ટર એસેમ્બલી યુનિટ્સને કારણે ટેકનિકલ સ્કિલની માંગ વધી છે.

### વિદ્યાર્થીઓ અને વાચકો માટે મહત્વની બાબતો

- **સ્કિલ ડેવલપમેન્ટ:** માત્ર ડિગ્રી ઉપરાંત VLSI, ઇન્ડસ્ટ્રિયલ ઓટોમેશન અને પાવર ઇલેક્ટ્રોનિક્સનું પ્રેક્ટિકલ જ્ઞાન જરૂરી બનશે.
- **MSME સપ્લાય ચેઇન:** મોટી ફેક્ટરીઓની આસપાસ સ્થાનિક નાના ઉદ્યોગોને લોજિસ્ટિક્સ, પેકેજિંગ અને મેઇન્ટેનન્સના કામ મળશે.
- **ટકાઉ ઊર્જા:** ફેક્ટરીઓમાં રૂફટોપ સોલાર અને ગ્રીન પાવરના ઉપયોગથી ઉત્પાદન ખર્ચમાં લાંબા ગાળે ઘટાડો થશે.

[!TAKEAWAY] મુખ્ય શીખ: ટેકનોલોજી અને ગ્રીન એનર્જી ક્ષેત્રમાં સફળતા માટે સતત નવી સ્કિલ્સ શીખતા રહેવું સૌથી વધુ મહત્વનું છે.`,
    category: 'business',
    language: 'gu',
    author: 'સંપાદકીય ડેસ્ક',
    coverImage: '/images/business-markets.svg',
    imageCaption: 'ગુજરાતના ઔદ્યોગિક અને ક્લીન-એનર્જી કોરિડોરનો વિકાસ.',
    tags: ['Gujarat', 'Jobs', 'Solar', 'Semiconductor'],
    publishedAt: '2026-12-08T11:30:00.000Z',
    updatedAt: '2026-12-08T11:30:00.000Z',
    status: 'published',
    isFeatured: false,
    isBreaking: false,
    readingTimeMinutes: 2,
    views: 3420,
    seoDescription:
      'ગુજરાતમાં સોલાર અને સેમિકન્ડક્ટર ઉદ્યોગોના વિકાસથી યુવાનો માટે ઊભી થતી નવી રોજગારી અને સ્કિલની તકો.',
  },
  {
    id: 'art-8',
    slug: 'compound-interest-and-sip-basics-explained-gujarati',
    title: 'સરળ સમજૂતી: ચક્રવૃદ્ધિ વ્યાજ (Compounding) અને SIP કેવી રીતે નાની બચતને મોટા ફંડમાં બદલે છે?',
    summary:
      'રોકાણની શરૂઆત કરનાર દરેક વ્યક્તિ માટે સમય, શિસ્ત અને વળતરના દરનું ગણિત સરળ ઉદાહરણ સાથે.',
    content: `## પૈસા કમાવાની સાથે પૈસાને કામે લગાડવાની કળા

ઘણા લોકો માને છે કે મોટી સંપત્તિ બનાવવા માટે શરૂઆતથી જ લાખો રૂપિયા હોવા જરૂરી છે, પરંતુ નાણાકીય નિષ્ણાતોના મતે **સમય (Time)** અને **નિયમિતતા (Consistency)** એ રકમ કરતાં વધુ શક્તિશાળી છે.

### ચક્રવૃદ્ધિ વ્યાજ એટલે શું?

જ્યારે તમે રોકેલા મૂળ નાણાં પર મળેલું વ્યાજ પાછું મૂળ રકમમાં ઉમેરાય અને તેના પર પણ વ્યાજ મળે, ત્યારે તેને Compounding કહેવાય છે. શરૂઆતના વર્ષોમાં વૃદ્ધિ ધીમી લાગે છે, પરંતુ 10-15 વર્ષ પછી ગ્રાફ ઝડપથી ઉપર જાય છે.

- **વહેલી શરૂઆત:** 25 વર્ષે શરૂ કરેલી નાની SIP, 35 વર્ષે શરૂ કરેલી મોટી SIP કરતાં ઘણી વાર વધુ ફંડ બનાવી આપે છે.
- **ઇમરજન્સી ફંડ પહેલાં:** રોકાણ શરૂ કરતા પહેલાં ઓછામાં ઓછા 6 મહિનાના ખર્ચ જેટલું ઇમરજન્સી ફંડ સુરક્ષિત રાખવું જોઈએ.
- **ધીરજ:** બજારના ટૂંકા ગાળાના ઉતાર-ચઢાવથી ડરીને રોકાણ બંધ ન કરવું જોઈએ.

[!TAKEAWAY] યાદ રાખવા જેવો નિયમ: રોકાણમાં "ક્યારે શરૂ કરવું" તે "કેટલું રોકવું" તેના કરતાં વધુ અસરકારક સાબિત થાય છે.`,
    category: 'explained',
    language: 'gu',
    author: 'નાણાકીય શિક્ષણ ડેસ્ક',
    coverImage: '/images/explained-economy.svg',
    imageCaption: 'લાંબા ગાળાના રોકાણ અને ચક્રવૃદ્ધિ વ્યાજની સરળ સમજૂતી.',
    tags: ['Finance', 'SIP', 'Gujarati', 'Learn'],
    publishedAt: '2026-12-06T08:15:00.000Z',
    updatedAt: '2026-12-06T08:15:00.000Z',
    status: 'published',
    isFeatured: false,
    isBreaking: false,
    readingTimeMinutes: 2,
    views: 4980,
    seoDescription:
      'ચક્રવૃદ્ધિ વ્યાજ અને SIP કેવી રીતે કામ કરે છે તેની ગુજરાતીમાં સરળ અને ઉપયોગી સમજૂતી.',
  },
  {
    id: 'art-9',
    slug: 'upi-and-digital-public-infrastructure-explained-hindi',
    title: 'सरल विश्लेषण: UPI और डिजिटल पब्लिक इंफ्रास्ट्रक्चर ने भारत में छोटे व्यापारियों का काम कैसे बदला?',
    summary:
      'जीरो-फीस इंस्टेंट पेमेंट और डिजिटल रिकॉर्ड ने करोड़ों छोटे दुकानदारों के लिए बैंकिंग और कर्ज लेना पहले से आसान बनाया है.',
    content: `## डिजिटल भुगतान से आगे की कहानी

भारत का यूनिफाइड पेमेंट्स इंटरफेस (UPI) आज केवल पैसे भेजने का जरिया नहीं रहा, बल्कि छोटे व्यापारियों के लिए एक भरोसेमंद डिजिटल खाता-बही बन चुका है।

### छोटे दुकानदारों को हुए तीन बड़े फायदे

- **तुरंत सेटलमेंट:** ग्राहक के स्कैन करते ही रकम सीधे बैंक खाते में पहुँचती है, जिससे नकद संभालने का जोखिम घटता है।
- **क्रेडिट हिस्ट्री:** नियमित डिजिटल लेनदेन का रिकॉर्ड होने से छोटे व्यवसायियों को बिना भारी कागजी कार्रवाई के वर्किंग कैपिटल लोन मिलना आसान हुआ है।
- **समय की बचत:** खुदरा व्यापार में छुट्टे पैसों की समस्या लगभग समाप्त हो गई है।

[!TAKEAWAY] मुख्य बात: डिजिटल पब्लिक इंफ्रास्ट्रक्चर तब सफल होता है जब वह आम नागरिक और छोटे व्यापारी के लिए मुफ्त, खुला और उपयोग में आसान हो।`,
    category: 'tech',
    language: 'hi',
    author: 'टेक्नोलॉजी डेस्क',
    coverImage: '/images/tech-ai.svg',
    imageCaption: 'भारत के डिजिटल भुगतान और पब्लिक इंफ्रास्ट्रक्चर का विस्तार।',
    tags: ['UPI', 'DPI', 'Hindi', 'Digital India'],
    publishedAt: '2026-12-05T12:00:00.000Z',
    updatedAt: '2026-12-05T12:00:00.000Z',
    status: 'published',
    isFeatured: false,
    isBreaking: false,
    readingTimeMinutes: 2,
    views: 2890,
    seoDescription:
      'UPI और डिजिटल पब्लिक इंफ्रास्ट्रक्चर ने भारत के छोटे व्यापारियों और आम नागरिकों को कैसे सशक्त बनाया।',
  },
  {
    id: 'art-10',
    slug: 'archive-2024-how-urban-metro-rail-networks-reshaped-commutes',
    title: 'Archive (2024): How Expanding Metro Rail Corridors Reshaped Urban Commutes Across Tier-2 Cities',
    summary:
      'From our 2024 archives: Examining ridership growth, last-mile feeder buses, and transit-oriented housing around new metro stations.',
    content: `## Looking Back at India's Urban Transit Shift

Originally published in our 2024 Special Report, this analysis examined how metro rail systems in cities such as Ahmedabad, Pune, Nagpur, and Kochi began moving beyond core corridors into suburban neighbourhoods.

Urban planners found that metro lines achieve strong daily ridership only when integrated with affordable feeder buses, safe footpaths, and common mobility cards.

### Lessons That Still Hold True

- **Last-mile connectivity decides ridership:** A station without shaded walkways or frequent feeder shuttles loses commuters to private two-wheelers.
- **Compact urban growth:** Allowing mixed-use housing near stations reduces city-wide commute distances.`,
    category: 'national',
    language: 'en',
    author: 'Urban Affairs Archive',
    coverImage: '/images/national-grid.svg',
    imageCaption: 'Archive report on urban metro connectivity and feeder transit systems.',
    tags: ['Archive', 'Urban Mobility', 'Metro Rail', 'Cities'],
    publishedAt: '2024-09-18T10:00:00.000Z',
    updatedAt: '2024-09-18T10:00:00.000Z',
    status: 'published',
    isFeatured: false,
    isBreaking: false,
    readingTimeMinutes: 2,
    views: 1840,
    seoDescription:
      'From the 2024 archive: how urban metro rail and last-mile feeder networks transformed city commutes.',
  },
  {
    id: 'art-11',
    slug: 'archive-2025-how-climate-insurance-protects-coastal-farmers',
    title: 'Archive (2025): Parametric Weather Insurance Offers Faster Relief to Smallholder Farmers',
    summary:
      'From our 2025 archives: Why satellite rainfall triggers settle crop losses in days instead of waiting months for manual field surveys.',
    content: `## Speeding Up Climate Resilience

In 2025, pilot programmes across coastal agricultural districts tested parametric insurance—policies that pay out automatically when verified weather station rainfall or heatwave thresholds are breached.

Unlike traditional indemnity claims that require lengthy inspections, parametric payouts reach farmer bank accounts within a week of an extreme weather event, helping families avoid high-interest emergency debt.`,
    category: 'world',
    language: 'en',
    author: 'Climate & Agriculture Desk',
    coverImage: '/images/world-diplomacy.svg',
    imageCaption: 'Archive feature on parametric weather insurance and rural resilience.',
    tags: ['Archive', 'Climate', 'Agriculture', 'Insurance'],
    publishedAt: '2025-07-11T08:00:00.000Z',
    updatedAt: '2025-07-11T08:00:00.000Z',
    status: 'published',
    isFeatured: false,
    isBreaking: false,
    readingTimeMinutes: 2,
    views: 1520,
    seoDescription:
      'From the 2025 archive: how parametric weather insurance delivers rapid financial relief after extreme weather.',
  },
];
