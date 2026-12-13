import heroSolarImg from '../assets/images/hero_solar_architecture_1794651539191.jpg';
import panelProductImg from '../assets/images/product_solar_panel_1794651538555.jpg';
import powerbankProductImg from '../assets/images/product_solar_powerbank_1794651539256.jpg';
import bessServiceImg from '../assets/images/service_bess_balancing_1794651540331.jpg';
import parkServiceImg from '../assets/images/service_solar_park_1794651539692.jpg';
import inverterProductImg from '../assets/images/product_solar_inverter_1794923499577.jpg';
import mountingProductImg from '../assets/images/product_mounting_hardware_1794923501448.jpg';
import commercialKitImg from '../assets/images/product_commercial_kit_1794923500185.jpg';

export const MEDIA_ASSETS = {
  heroSolar: heroSolarImg,
  panelProduct: panelProductImg,
  powerbankProduct: powerbankProductImg,
  bessService: bessServiceImg,
  parkService: parkServiceImg,
  inverterProduct: inverterProductImg,
  mountingProduct: mountingProductImg,
  commercialKit: commercialKitImg,
};

export type ImageKey =
  | 'panel'
  | 'inverter'
  | 'mounting'
  | 'powerbank'
  | 'bess'
  | 'residential_kit'
  | 'commercial_kit';

export const IMAGE_BY_KEY: Record<ImageKey, string> = {
  panel: panelProductImg,
  inverter: inverterProductImg,
  mounting: mountingProductImg,
  powerbank: powerbankProductImg,
  bess: bessServiceImg,
  residential_kit: heroSolarImg,
  commercial_kit: commercialKitImg,
};

export type ProductCategory =
  | 'all'
  | 'panels'
  | 'inverters'
  | 'mounting'
  | 'powerbanks'
  | 'batteries'
  | 'kits';

export interface Product {
  id: string;
  name: string;
  category: Exclude<ProductCategory, 'all'>;
  categoryLabel: string;
  priceEur: number;
  wholesalePriceEur?: number;
  markupPercent?: number;
  manufacturer?: string;
  sku?: string;
  unitLabel: string;
  deliveryDays: string;
  powerSpec: string;
  warranty: string;
  shortDesc: string;
  fullDesc: string;
  specs: { label: string; value: string }[];
  image: string;
  imageUrl?: string;
  imageKey?: ImageKey;
  stockQty?: number;
  stockNote: string;
  sourceUrl?: string;
  isFromDatabase?: boolean;
}

export const PRODUCT_CATEGORIES: { id: ProductCategory; label: string }[] = [
  { id: 'all', label: 'Visi produkti' },
  { id: 'panels', label: 'Saules paneļi' },
  { id: 'inverters', label: 'Invertori' },
  { id: 'mounting', label: 'Montāža un kabeļi' },
  { id: 'powerbanks', label: 'Saules Power Bankas' },
  { id: 'batteries', label: 'Baterijas un BESS' },
  { id: 'kits', label: 'Komplekti mājām un firmām' },
];

export const PRODUCTS: Product[] = [
  {
    id: 'nv-panel-440-ab',
    sku: 'JKM440N-54HL4R-B',
    manufacturer: 'JinkoSolar',
    name: 'Jinko Tiger Neo 440W N-Type All-Black',
    category: 'panels',
    categoryLabel: 'Saules paneļi',
    priceEur: 118,
    unitLabel: 'par 1 paneli (ar PVN)',
    deliveryDays: '3–5 darba dienas',
    powerSpec: '440 Wp · N-Type TOPCon · 22.5% efektivitāte',
    warranty: '25 gadu produkta / 30 gadu lineārā jaudas garantija',
    shortDesc:
      'Estētisks, pilnībā melns N-Type monokristāliskais saules panelis privātmāju jumtiem ar paaugstinātu izstrādi apmākušās dienās.',
    fullDesc:
      'JinkoSolar Tiger Neo N-Type TOPCon tehnoloģija nodrošina zemāku ikgadējo degradāciju (tikai 0.40% gadā) un augstāku enerģijas izstrādi rīta, vakara un ziemas izkliedētajā gaismā salīdzinājumā ar standarta PERC paneļiem. Melnais anodētais rāmis un tumšā pamatne vizuāli saplūst ar tumšiem dakstiņu, valcprofila vai bitumena šindeļu jumtiem. Sertificēts 5400 Pa sniega un 2400 Pa vēja slodzei Baltijas klimatā.',
    specs: [
      { label: 'Artikuls / Modelis', value: 'JKM440N-54HL4R-B (Full Black)' },
      { label: 'Nominālā jauda (STC)', value: '440 Wp (22.52% lietderība)' },
      { label: 'Šūnu tehnoloģija', value: 'N-Type Mono-crystalline TOPCon (108 šūnas)' },
      { label: 'Mehāniskā izturība', value: '5400 Pa sniega / 2400 Pa vēja slodze' },
      { label: 'Izmēri un svars', value: '1762 × 1134 × 30 mm · 21.5 kg' },
      { label: 'Piegāde no ES bāzes', value: '3–5 darba dienas (no 1 gab. līdz paletei 36 gab.)' },
    ],
    image: panelProductImg,
    imageKey: 'panel',
    stockNote: 'ES noliktavā',
  },
  {
    id: 'nv-inv-deye12',
    sku: 'SUN-12K-SG04LP3-EU',
    manufacturer: 'Deye',
    name: 'Deye SUN-12K-SG04LP3 3-Fāzu Hibrīdinvertors (On-Grid / Off-Grid)',
    category: 'inverters',
    categoryLabel: 'Invertori',
    priceEur: 2190,
    unitLabel: 'komplekts ar Smart Meter',
    deliveryDays: '3–5 darba dienas',
    powerSpec: '12 kW · 3-fāzu · 4 ms UPS rezerves izeja · Ģeneratora ieeja',
    warranty: '10 gadu Eiropas ražotāja garantija',
    shortDesc:
      'Universāls 3-fāzu hibrīdinvertors darbam tīklā un pilnīgā Off-grid režīmā ar 100% nesimetrisku fāžu slodzi un dīzeļģeneratora vadību.',
    fullDesc:
      'Viens no pieprasītākajiem hibrīdinvertoriem Baltijā gan privātmājām ar Sadales tīkla pieslēgumu, gan pilnībā autonomām Off-grid viensētām. Atbalsta līdz 100% nesimetrisku jaudas sadali pa fāzēm (piemēram, 4 kW vienā fāzē), automātisku pārslēgšanos uz rezerves barošanu 4 milisekundēs un atsevišķu programmējamu portu dīzeļa vai benzīna ģeneratora automātiskai palaišanai ziemas mēnešos.',
    specs: [
      { label: 'Artikuls / Modelis', value: 'SUN-12K-SG04LP3-EU' },
      { label: 'Nominālā AC jauda', value: '12 000 W (3-fāzu 400V, 100% asimetrija)' },
      { label: 'Maks. saules paneļu ieeja', value: '15 600 Wp (2 neatkarīgi MPPT trekeri)' },
      { label: 'Bateriju savietojamība', value: '48V LiFePO4 (līdz 240A uzlādes/izlādes strāva)' },
      { label: 'Off-grid un rezerves režīms', value: 'UPS pārslēgšanās < 4 ms + ģeneratora ieeja' },
      { label: 'Sertifikācija', value: 'EN 50549-1 (iekļauts Sadales tīkls sarakstā)' },
    ],
    image: inverterProductImg,
    imageKey: 'inverter',
    stockNote: 'ES noliktavā',
  },
  {
    id: 'nv-pb-2048',
    sku: 'NV-PRO-2048LFP',
    manufacturer: 'NordVolt / EcoFlow klase',
    name: 'ProStation 2048Wh LiFePO4 Saules Power Banka + 2400W AC',
    category: 'powerbanks',
    categoryLabel: 'Saules Power Bankas',
    priceEur: 1340,
    unitLabel: 'portatīvā stacija (ar PVN)',
    deliveryDays: '3–6 darba dienas',
    powerSpec: '2048 Wh · 2400 W Pure Sine (pīķis 4800 W) · 1000 W Solar MPPT',
    warranty: '5 gadu garantija (4000+ LiFePO4 cikli)',
    shortDesc:
      'Augstas jaudas portatīvā elektrostacija ar 10 ms UPS funkciju apkures katliem, ūdens sūkņiem, elektroinstrumentiem un izbraukumiem.',
    fullDesc:
      'Aprīkota ar ilgmūžīgām automobiļu klases LiFePO4 šūnām (vairāk nekā 10 gadu kalpošanas laiks pie ikdienas lietošanas). Iebūvētais 2400 W tīras sinusoīdas invertors droši darbina jutīgu elektroniku, cirkulācijas sūkņus, granulu katlus, ledusskapjus un celtniecības instrumentus. Pieslēdzot portatīvos vai stacionāros saules paneļus (līdz 1000 W ieeja), pilna uzlāde saulainā dienā aizņem tikai 2.5 stundas.',
    specs: [
      { label: 'Baterijas kapacitāte', value: '2048 Wh LiFePO4 (paplašināma līdz 6144 Wh)' },
      { label: 'Maiņstrāvas (AC) izejas', value: '4 × 230V Pure Sine Wave (2400 W / pīķis 4800 W)' },
      { label: 'Saules uzlāde (MPPT)', value: '11–100V DC, līdz 1000 W (uzlāde ~2.5 h)' },
      { label: 'Tīkla ātrā uzlāde', value: '0% līdz 80% 55 minūtēs (1800 W AC ieeja)' },
      { label: 'UPS rezerves režīms', value: 'Automātiska pārslēgšanās < 10 ms' },
      { label: 'Piegāde no ES bāzes', value: '3–6 darba dienas ar kurjeru līdz durvīm' },
    ],
    image: powerbankProductImg,
    imageKey: 'powerbank',
    stockNote: 'ES noliktavā',
  },
  {
    id: 'nv-bess-15kwh',
    sku: 'LUNA2000-15-S0',
    manufacturer: 'Huawei',
    name: 'Huawei LUNA2000 15 kWh Moduļu Enerģijas Uzkrāšanas Sistēma',
    category: 'batteries',
    categoryLabel: 'Baterijas un BESS',
    priceEur: 6450,
    unitLabel: 'pilns 15 kWh tornis ar BMS',
    deliveryDays: '4–7 darba dienas',
    powerSpec: '15.0 kWh (100% DoD) · LiFePO4 · IP66 āra/iekštelpu izpildījums',
    warranty: '10 gadu ražotāja garantija',
    shortDesc:
      'Augstsprieguma moduļu baterija privātmājām un birojiem NordPool biržas tarifu optimizācijai, nakts patēriņam un rezerves barošanai.',
    fullDesc:
      'Sistēma sastāv no jaudas vadības moduļa (BMS) un trim 5 kWh LiFePO4 enerģijas blokiem ar 100% izlādes dziļumu (DoD). Katrā modulī ir iebūvēts neatkarīgs enerģijas optimizators un iekšējais ugunsdrošības slāpētājs. Inteliģentā vadība ļauj automātiski uzlādēt bateriju dienas vidū no saules vai naktī, kad NordPool biržas cena ir tuvu nullei, un izmantot uzkrāto enerģiju rīta un vakara dārgajās stundās.',
    specs: [
      { label: 'Artikuls / Konfigurācija', value: 'Huawei LUNA2000-15-S0 (BMS + 3 × 5 kWh)' },
      { label: 'Izmantojamā enerģija', value: '15.0 kWh (100% Depth of Discharge)' },
      { label: 'Maks. izejas jauda', value: '7.5 kW nepārtraukta / 10.0 kW pīķa (10 s)' },
      { label: 'Drošība un aizsardzība', value: 'LiFePO4 šūnas · IP66 korpuss · 5 līmeņu aizsardzība' },
      { label: 'Darba temperatūra', value: '-20°C līdz +55°C (ar iekšējo pašuzsildi)' },
      { label: 'Valsts atbalsts', value: 'Atbilst EKII / Altum grantu prasībām' },
    ],
    image: bessServiceImg,
    imageKey: 'bess',
    stockNote: 'ES noliktavā',
  },
  {
    id: 'nv-mount-roof10',
    sku: 'K2-SOLIDRAIL-12P',
    manufacturer: 'K2 Systems',
    name: 'K2 Systems Alumīnija Montāžas Komplekts (12 paneļiem)',
    category: 'mounting',
    categoryLabel: 'Montāža un kabeļi',
    priceEur: 540,
    unitLabel: 'pilns stiprinājumu komplekts',
    deliveryDays: '3–5 darba dienas',
    powerSpec: 'EN AW-6063 T66 alumīnijs · A2-70 nerūsējošais tērauds',
    warranty: '12 gadu K2 konstrukciju garantija',
    shortDesc:
      'Sertificēts Vācijas ražotāja K2 Systems montāžas komplekts 12 saules paneļiem uz slīpā jumta: profili, melnās skavas, stiprinājumi un skrūves.',
    fullDesc:
      'K2 Systems konstrukcijas ir projektētas atbilstoši Eurocode 1 vēja un sniega slodžu standartiem Ziemeļeiropā. Komplektā ietilpst pastiprinātas alumīnija nesošās sliedes, melni anodētas vidus un gala skavas (30–35 mm paneļu rāmim), jumta segumam pielāgoti nerūsējošā tērauda kronšteini vai šarnīrskrūves ar EPDM hidroizolācijas blīvējumu.',
    specs: [
      { label: 'Komplekta ietilpība', value: '12 saules paneļiem (līdz 1150 mm platumam)' },
      { label: 'Nesošais profils', value: 'K2 SolidRail / SingleRail anodēts alumīnijs (28 m)' },
      { label: 'Skavas un stiprinājumi', value: '16 × vidus skavas + 8 × gala skavas (melnas)' },
      { label: 'Jumta stiprinājumi', value: '28 × A2-70 nerūsējošā tērauda āķi / skrūves ar EPDM' },
      { label: 'Slodzes sertifikāts', value: 'EN 1090-1 · Eurocode sniega un vēja noturība' },
    ],
    image: mountingProductImg,
    imageKey: 'mounting',
    stockNote: 'ES noliktavā',
  },
  {
    id: 'nv-kit-home10kw',
    sku: 'NV-KIT-10KW-HYB',
    manufacturer: 'Jinko + Deye + K2',
    name: 'Pilns 10.5 kW Mājas vai Off-Grid Gatavs Saules Komplekts',
    category: 'kits',
    categoryLabel: 'Komplekti mājām un firmām',
    priceEur: 4650,
    unitLabel: 'pilns iekārtu komplekts',
    deliveryDays: '4–7 darba dienas',
    powerSpec: '10.56 kWp · 24 × 440W N-Type + 10kW Hibrīdinvertors + Montāža',
    warranty: '25 gadi paneļiem / 10 gadi invertoram / 12 gadi konstrukcijai',
    shortDesc:
      'Pilnībā nokomplektēta 10.56 kW saules elektrostacija privātmājai: 24 melnie N-Type paneļi, 3-fāzu hibrīdinvertors, K2 konstrukcija un DC/AC aizsardzība.',
    fullDesc:
      'Inženieru salāgots komplekts, kurā visas komponentes ir 100% savietojamas gan pieslēgumam Sadales tīklā (mikroģenerācija un Neto norēķinu sistēma), gan vēlākai bateriju vai Off-grid rezerves pievienošanai. Gada prognozētā izstrāde Latvijā: 9 800 – 11 200 kWh. Pieejams ar tiešo piegādi uz objektu vai ar mūsu pilno montāžu un dokumentu sakārtošanu.',
    specs: [
      { label: 'Saules moduļi', value: '24 × Jinko Tiger Neo 440W N-Type All-Black (10.56 kWp)' },
      { label: 'Hibrīdinvertors', value: '10 kW 3-fāzu hibrīdinvertors + viedais skaitītājs' },
      { label: 'Jumta konstrukcija', value: 'Pilns K2 Systems alumīnija sliežu un skavu komplekts' },
      { label: 'Kabeļi un aizsardzība', value: '100m 6mm² H1Z2Z2-K saules kabelis + MC4 + DC/AC SPD' },
      { label: 'Prognozētā izstrāde', value: '~10 200 kWh gadā Latvijas klimatiskajos apstākļos' },
    ],
    image: heroSolarImg,
    imageKey: 'residential_kit',
    stockNote: 'ES noliktavā',
  },
  {
    id: 'nv-kit-biz30kw',
    sku: 'NV-KIT-30KW-B2B',
    manufacturer: 'Longi + Sungrow + K2',
    name: '30.4 kW Komercobjekta Saules Elektrostacijas Komplekts (B2B)',
    category: 'kits',
    categoryLabel: 'Komplekti mājām un firmām',
    priceEur: 12890,
    unitLabel: 'pilns B2B komplekts',
    deliveryDays: '5–7 darba dienas',
    powerSpec: '30.42 kWp · 52 × 585W Bifacial + 30kW Invertors + Konstrukcija',
    warranty: '30 gadi paneļiem / 10 gadi invertoram',
    shortDesc:
      'Rūpnieciskas klases 30.4 kW saules stacijas komplekts ražotnēm, noliktavām, lauksaimniecībām un biroju ēkām dienas pašpatēriņa segšanai.',
    fullDesc:
      'Projektēts uzņēmumiem ar aktīvu dienas elektroenerģijas patēriņu (dzesēšanas iekārtas, darbgaldi, ventilācija, biroji). Divpusējie (Bifacial) 585W stikls-stikls paneļi uz plakaniem vai zemas slīpuma jumtiem dod līdz +12% papildu jaudu no atstarotās gaismas. Tipiskais atmaksāšanās periods komercobjektā: 3.2 – 4.5 gadi.',
    specs: [
      { label: 'Saules moduļi', value: '52 × Longi Hi-MO 7 585W Bifacial Dual-Glass (30.42 kWp)' },
      { label: 'Komercinvertors', value: '30 kW 3-fāzu invertors (3 MPPT, AFCI loka aizsardzība)' },
      { label: 'Montāžas sistēma', value: 'Aerodinamiskā balasta (10°/15°) vai trapecprofila sistēma' },
      { label: 'Elektroinstalācija', value: '200m 6mm² saules kabelis, Stäubli MC4, Type I+II SPD' },
      { label: 'Prognozētā izstrāde', value: '~31 500 kWh gadā (ar Bifacial pieaugumu)' },
    ],
    image: commercialKitImg,
    imageKey: 'commercial_kit',
    stockNote: 'ES noliktavā',
  },
  {
    id: 'nv-panel-585-bf',
    sku: 'LR5-72HGD-585M',
    manufacturer: 'LONGi Solar',
    name: 'LONGi Hi-MO 7 585W Bifacial Dual-Glass (Komerc / Parki)',
    category: 'panels',
    categoryLabel: 'Saules paneļi',
    priceEur: 149,
    unitLabel: 'par 1 paneli (ar PVN)',
    deliveryDays: '3–7 darba dienas',
    powerSpec: '585 Wp (+ līdz 15% aizmugure) · HPDC Dual-Glass',
    warranty: '30 gadu lineārā jaudas garantija',
    shortDesc:
      'Divpusējs rūpnieciskās klases stikls-stikls saules modulis komercobjektu jumtiem, zemes konstrukcijām un saules parkiem.',
    fullDesc:
      'LONGi Hi-MO 7 sērijas HPDC divpusējais (Bifacial) modulis ražo elektroenerģiju no abām pusēm — gan no tiešajiem saules stariem priekšpusē, gan no zemes, šķembu, sniega vai gaišā jumta seguma atstarotās gaismas aizmugurē. Dubultā rūdītā stikla (2.0 + 2.0 mm) uzbūve nodrošina nulles PID degradāciju un maksimālu ugunsdrošības klasi (Class A).',
    specs: [
      { label: 'Artikuls / Modelis', value: 'LONGi LR5-72HGD-585M (Hi-MO 7)' },
      { label: 'Priekšpuses jauda', value: '585 Wp (22.6% moduļa efektivitāte)' },
      { label: 'Bifacial koeficients', value: '80 ± 5% (līdz +15% papildu izstrāde)' },
      { label: 'Konstrukcija', value: 'Dual-Glass (2.0 mm + 2.0 mm rūdīts stikls), IP68' },
      { label: 'Izmēri un svars', value: '2278 × 1134 × 30 mm · 31.8 kg' },
      { label: 'Maks. sistēmas spriegums', value: '1500V DC (IEC / TÜV sertificēts)' },
    ],
    image: panelProductImg,
    imageKey: 'panel',
    stockNote: 'ES noliktavā',
  },
  {
    id: 'nv-bess-100kwh',
    sku: 'NV-BESS-100K-50KW',
    manufacturer: 'NordVolt Industrial / Sungrow klase',
    name: 'Industriālais BESS Skapis 100 kWh / 50 kW (Tirgus Balansēšanai)',
    category: 'batteries',
    categoryLabel: 'Baterijas un BESS',
    priceEur: 34900,
    unitLabel: 'pilns āra BESS skapis ar PCS un EMS',
    deliveryDays: '5–7 darba dienas (no ES bāzes)',
    powerSpec: '100 kWh · 50 kW divvirzienu PCS · FCR / aFRR / mFRR gatavs',
    warranty: '10 gadu vai 6000 ciklu garantija',
    shortDesc:
      'Rūpnieciska „All-in-One” āra bateriju sistēma ar šķidruma dzesēšanu dalībai Baltijas frekvences balansēšanas tirgū un pīķa slodžu segšanai.',
    fullDesc:
      'Pilnībā integrēts āra izpildījuma (IP55) enerģijas uzkrāšanas skapis, kurā apvienoti LiFePO4 bateriju moduļi, 50 kW divvirzienu invertors (PCS), aktīvā šķidruma termoregulācijas sistēma, aerosola ugunsdzēsības modulis un EMS vadības kontrolieris. Gatavs pieslēgšanai Baltijas balansēšanas tirgus agregatoriem (FCR, aFRR, mFRR) un NordPool biržas cenu arbitrāžai. Paralēli savienojams līdz vairāku MWh jaudai.',
    specs: [
      { label: 'Nominālā kapacitāte / Jauda', value: '100 kWh / 50 kW AC (mērogojams līdz 2+ MWh)' },
      { label: 'Reakcijas laiks (FCR/aFRR)', value: '< 20 ms pilnas jaudas pārslēgšana' },
      { label: 'Termovadība un drošība', value: 'Šķidruma dzesēšana/apsilde + NFPA 855 ugunsdrošība' },
      { label: 'Komunikācijas protokoli', value: 'IEC 60870-5-104, Modbus TCP, SunSpec, REST API' },
      { label: 'Tīkla dokumentācija', value: 'Nodrošinām AST / Sadales tīkls projektu un testus' },
    ],
    image: bessServiceImg,
    imageKey: 'bess',
    stockNote: 'ES noliktavā',
  },
  {
    id: 'nv-mount-cables',
    sku: 'NV-DC-KIT-100M',
    manufacturer: 'Lapp / Stäubli / Phoenix',
    name: 'Saules Kabelis 6mm² (100m) + Stäubli MC4 + DC Pārsprieguma Sadale',
    category: 'mounting',
    categoryLabel: 'Montāža un kabeļi',
    priceEur: 310,
    unitLabel: 'pilns elektrodrošības komplekts',
    deliveryDays: '3–5 darba dienas',
    powerSpec: 'H1Z2Z2-K 1500V DC · Type I+II DC SPD · IP65',
    warranty: '10 gadu garantija',
    shortDesc:
      'Sertificēts līdzstrāvas (DC) pieslēguma un zibensaizsardzības komplekts saules paneļu drošai savienošanai ar invertoru.',
    fullDesc:
      'Ietver 50 metrus sarkanā un 50 metrus melnā Vācijā ražotā H1Z2Z2-K 6.0 mm² alvotā vara saules kabeļa (dubultā UV, ozona un grauzēju izturīgā izolācija), oriģinālos Stäubli Multi-Contact MC4 savienotājus (zemākā pārejas pretestība tirgū) un nokomplektētu IP65 2-stringu DC aizsardzības skapi ar 1000V Type I+II pārsprieguma novadītājiem un gPV drošinātājiem.',
    specs: [
      { label: 'Saules DC kabelis', value: '100 m (50m sarkans + 50m melns) 6.0 mm² H1Z2Z2-K' },
      { label: 'Savienotāji', value: '6 pāri oriģinālo Stäubli MC4 Evo 2 (IP68)' },
      { label: 'Aizsardzības sadale', value: '2 MPPT ieejas · Type I+II DC SPD · 16A gPV drošinātāji' },
      { label: 'Standartu atbilstība', value: 'EN 50618 / IEC 62930 (kalpošanas laiks > 25 gadi)' },
    ],
    image: mountingProductImg,
    imageKey: 'mounting',
    stockNote: 'ES noliktavā',
  },
  {
    id: 'nv-pb-1250',
    sku: 'NV-FIELD-1250-200W',
    manufacturer: 'NordVolt',
    name: 'Field 1250Wh Saules Power Banka + Salokāms 200W Saules Panelis',
    category: 'powerbanks',
    categoryLabel: 'Saules Power Bankas',
    priceEur: 890,
    unitLabel: 'komplekts ar 200W paneli',
    deliveryDays: '3–5 darba dienas',
    powerSpec: '1250 Wh LiFePO4 · 1800 W AC izeja + 200W IP67 panelis',
    warranty: '5 gadu garantija (3500+ cikli)',
    shortDesc:
      'Gatavs mobilās autonomijas komplekts: 1250 Wh LiFePO4 elektrostacija kopā ar salokāmu 200 W monokristālisko saules paneli somā.',
    fullDesc:
      'Ideāls risinājums ārkārtas situācijām mājās, lauku īpašumos bez elektrības, kemperos vai būvlaukumos. Komplektā iekļautais salokāmais 200 W ETFE saules panelis ar regulējamām atbalsta kājām pilnībā uzlādē staciju 6–7 saules stundās. Stacija vienlaikus var barot līdz 9 ierīcēm (230V rozetes, 100W USB-C PD klēpjdatoriem, 12V auto izeja).',
    specs: [
      { label: 'Stacijas kapacitāte', value: '1250 Wh LiFePO4 (3500+ cikli līdz 80%)' },
      { label: '230V AC izejas jauda', value: '1800 W nepārtraukta (3600 W starta pīķis)' },
      { label: 'Komplekta saules panelis', value: 'Salokāms 200 W Monocrystalline ETFE (IP67)' },
      { label: 'Līdzstrāvas porti', value: '2 × USB-C 100W PD, 2 × USB-A QC3.0, 12V/10A' },
      { label: 'Svars', value: '14.2 kg stacija + 6.8 kg salokāmais panelis' },
    ],
    image: powerbankProductImg,
    imageKey: 'powerbank',
    stockNote: 'Ātrā piegāde',
  },
];

export type ProjectTrackId =
  | 'private-solar'
  | 'off-grid'
  | 'powerbank-install'
  | 'commercial-solar'
  | 'bess-balancing'
  | 'solar-park'
  | 'hardware-delivery';

export interface ProjectTrack {
  id: ProjectTrackId;
  code: string;
  title: string;
  subtitle: string;
  typicalScale: string;
  documentationIncluded: string;
  description: string;
  deliverables: string[];
}

export const PROJECT_TRACKS: ProjectTrack[] = [
  {
    id: 'private-solar',
    code: '01',
    title: 'Privātmāju saules sistēmas',
    subtitle: 'Mikroģenerācija · Jumta un zemes stacijas ar Neto norēķinu sistēmu',
    typicalScale: '5 kW – 20 kW',
    documentationIncluded:
      'Sadales tīkls mikroģeneratora atļauja, BIS būvvaldes paskaidrojuma raksts, mērījumu akti un EKII atbalsta dokumenti',
    description:
      'Pilna cikla saules elektrostacijas izbūve privātmājai — no jumta slodzes novērtējuma un ēnojumu simulācijas līdz K2 konstrukciju montāžai, hibrīdinvertora iestatīšanai un oficiālai nodošanai Sadales tīklā.',
    deliverables: [
      'N-Type TOPCon melnie paneļi un 3-fāzu hibrīdinvertors (Deye / Huawei / Fronius)',
      'Sertificēta montāža uz dakstiņu, valcprofila, trapeces vai plakanā jumta',
      '100% nokārtota dokumentācija ar Sadales tīklu un valsts grantu programmām',
    ],
  },
  {
    id: 'off-grid',
    code: '02',
    title: 'Off-grid sistēmas (neatkarīgas no tīkla)',
    subtitle: '100% autonomija · Viensētas, meža īpašumi un objekti bez elektrotīkla',
    typicalScale: '3 kW – 50 kW + LiFePO4',
    documentationIncluded:
      'Autonomās elektroapgādes tehniskais projekts, zemējuma kontūra mērījumi un drošības shēmas (nav nepieciešama ST atļauja)',
    description:
      'Pilnībā neatkarīgas saules un LiFePO4 akumulatoru stacijas īpašumiem, kur Sadales tīkla pieslēgums nav pieejams vai tā izbūve izmaksā desmitiem tūkstošu eiro. Aprīkotas ar automātisku rezerves ģeneratora palaidi ziemas periodam.',
    deliverables: [
      'Augstas jaudas Off-grid / hibrīdinvertori (Victron Energy / Deye) ar tīru 230V/400V sinusoīdu',
      'Zemsprieguma vai augstsprieguma LiFePO4 bateriju bankas 2–4 dienu autonomijai',
      'Automātiskā dīzeļģeneratora starta (ATS) integrācija ziemas mēnešu rezervei',
    ],
  },
  {
    id: 'powerbank-install',
    code: '03',
    title: 'Power banku un mājas bateriju uzstādīšana',
    subtitle: 'Nepārtraukta rezerves barošana (UPS) · NordPool biržas cenu optimizācija',
    typicalScale: '2 kWh – 60 kWh',
    documentationIncluded:
      'Rezerves barošanas (Backup) līniju pārbūve sadales skapī, automātiskā pārslēguma (ATS) shēma un ST saskaņojums',
    description:
      'Integrējam portatīvās saules power bankas un stacionārās mājas baterijas jūsu ēkas elektroinstalācijā, lai tīkla avārijas brīdī apkures katls, ūdens sūknis, internets un apgaismojums turpinātu darboties bez pārrāvuma (< 10 ms).',
    deliverables: [
      'Kritisko patērētāju (apkure, sūkņi, vārti, serveri) izdalīšana atsevišķā UPS rezerves līnijā',
      'Automātiska akumulatoru uzlāde lētākajās NordPool biržas stundās un no saules',
      'Esošo saules paneļu sistēmu papildināšana ar LiFePO4 akumulatoriem',
    ],
  },
  {
    id: 'commercial-solar',
    code: '04',
    title: 'Komercobjektu saules stacijas (B2B)',
    subtitle: 'Ražotnes, noliktavas, lauksaimniecības, biroju ēkas un veikali',
    typicalScale: '30 kW – 1 MW',
    documentationIncluded:
      'ST tehniskie noteikumi, pilns būvprojekts BIS sistēmā, būvekspertīze, elektroietaises akts un nodošana ekspluatācijā',
    description:
      'Projektējam un izbūvējam B2B saules elektrostacijas uzņēmumu dienas elektroenerģijas patēriņa segšanai un jaudas maksas samazināšanai. Tipiskā investīciju atdeve (ROI) komercobjektos ir 3 līdz 4.5 gadi.',
    deliverables: [
      'Aerodinamiskās Austrumu-Rietumu balasta sistēmas plakaniem jumtiem bez jumta membrānas urbšanas',
      'Divpusējie (Bifacial) 585W+ moduļi un rūpnieciskie invertori ar AFCI ugunsdrošību',
      'Pilna būvprojekta vadība, Altum / CFLA līdzfinansējuma piesaistes tehniskā dokumentācija',
    ],
  },
  {
    id: 'bess-balancing',
    code: '05',
    title: 'Lielās baterijas tirgus balansēšanai (BESS)',
    subtitle: 'FCR, aFRR, mFRR frekvences tirgus · NordPool biržas arbitrāža',
    typicalScale: '100 kWh – 20+ MWh',
    documentationIncluded:
      'AST / Sadales tīkls pieslēguma līgumi, SCADA/EMS telemetrijas integrācija, tīkla koda testi un agregatora pieslēgums',
    description:
      'Piegādājam un uzstādām rūpnieciskas šķidrumdzeses konteineru un skapju BESS sistēmas, kas ģenerē regulāru naudas plūsmu Baltijas elektrotīkla frekvences balansēšanas tirgū (FCR, aFRR, mFRR) un biržas cenu svārstību arbitrāžā.',
    deliverables: [
      'Rūpnieciskie LFP bateriju konteineri ar divvirzienu PCS invertoriem un šķidruma termovadību',
      'Tieša EMS integrācija ar Baltijas balansēšanas agregatoriem (< 20 ms reakcijas laiks)',
      'Pīķa slodžu nogriešana (Peak Shaving) ražotnēm ar ierobežotu tīkla pieslēguma jaudu',
    ],
  },
  {
    id: 'solar-park',
    code: '06',
    title: 'Lielo saules parku izveide (EPC)',
    subtitle: 'Industriālie zemes saules parki un vidējā sprieguma (20 kV) apakšstacijas',
    typicalScale: '1 MW – 50+ MW',
    documentationIncluded:
      'Ģeotehniskā izpēte, būvatļauja, VVD tehniskie noteikumi, 20 kV apakšstacijas projekts, AST/ST testi un nodošana',
    description:
      'Pilna cikla EPC (Engineering, Procurement, Construction) ģenerāluzņēmēja pakalpojums zemes saules un hibrīdparku (Saule + BESS) attīstītājiem un investīciju fondiem visā Baltijā.',
    deliverables: [
      'Ģeotehniskā urbšana, cinkota tērauda pāļu dzīšana un Bifacial galdu vai trakeru montāža',
      'Vidējā sprieguma (20 kV) kabeļlīniju un transformatoru apakšstaciju izbūve',
      'Ilgtermiņa O&M tehniskā apkope, termogrāfijas dronu inspekcijas un 24/7 SCADA uzraudzība',
    ],
  },
  {
    id: 'hardware-delivery',
    code: '07',
    title: 'Iekārtu piegāde no Eiropas bāzes',
    subtitle: 'Tiešā vairumtirdzniecības un mazumtirdzniecības piegāde 3–7 darba dienās',
    typicalScale: 'No 1 vienības līdz pilnām kravām',
    documentationIncluded:
      'ES CE sertifikāti, EN 50549-1 atbilstības deklarācijas, ražotāja garantijas taloni un PVN pavadzīmes',
    description:
      'Piegādājam sertificētus saules paneļus, invertorus, montāžas konstrukcijas, saules power bankas un BESS sistēmas tieši no Eiropas centrālajām noliktavām uz jūsu mājām vai būvobjektu.',
    deliverables: [
      'A-klases Tier-1 ražotāju oriģinālās iekārtas ar pilnu Eiropas garantiju',
      'Apdrošināts kravas transports ar hidraulisko liftu tieši līdz jūsu adresei Latvijā',
      'Inženiera konsultācija komponenšu savietojamības pārbaudei pirms pasūtījuma',
    ],
  },
];
