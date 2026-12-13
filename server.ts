import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const CATEGORY_LABELS: Record<string, string> = {
  panels: 'Saules paneļi',
  inverters: 'Invertori',
  mounting: 'Montāža un kabeļi',
  powerbanks: 'Saules Power Bankas',
  batteries: 'Baterijas un BESS',
  kits: 'Komplekti mājām un firmām',
};

const CATEGORY_PROMPTS: Record<string, string> = {
  all: 'Atrodi populārākos Eiropas vairumtirgotāju produktus visās 7 grupās (kopā 12 produktus — pa 1–2 katrā): 1) populārākie saules paneļi (Jinko, Longi, AIKO vai Trina), 2) populārākie invertori (Deye, Huawei SUN2000, Sungrow vai Fronius), 3) montāžas sistēmas un materiāli paneļu uzstādīšanai (alumīnija sliedes, skavas, jumta āķi, 6mm2 saules kabelis un MC4 savienotāji, DC aizsardzība), 4) portatīvās saules power bankas (EcoFlow, Bluetti vai Anker SOLIX), 5) mājas un lielās industriālās BESS baterijas tirgus balansēšanai (Huawei LUNA, BYD, Sungrow BESS konteiners 100kWh-2MWh), 6) gatavi komplekti privātmājām (10kW-15kW), 7) gatavi komerckomplekti firmām (30kW-100kW).',
  panels:
    'Atrodi 4 populārākos un pieprasītākos saules paneļu modeļus Eiropas vairumtirgotāju noliktavās (piem., Jinko Tiger Neo, Longi Hi-MO, AIKO Neostar, Trina Vertex S+ N-Type TOPCon/ABC 440W–600W).',
  inverters:
    'Atrodi 4 populārākos Eiropas tirgū sertificētos saules un hibrīdinvertoru modeļus vairumtirdzniecībā (piem., Deye SUN-12K, Huawei SUN2000, Fronius Symo GEN24, Sungrow SH10RT vai komercinvertors 50kW).',
  mounting:
    'Atrodi 4 būtiskākos montāžas sistēmu un piederumu produktus saules paneļu uzstādīšanai no Eiropas vairumtirgotājiem (piem., K2 Systems / Schletter alumīnija profilu komplekts jumtam, melnās vidus/gala skavas un nerūsējošā tērauda āķi, 100m 6mm2 saules DC kabelis ar Stäubli MC4 savienotājiem, DC/AC pārsprieguma aizsardzības sadales skapis).',
  powerbanks:
    'Atrodi 4 populārākās pārnēsājamās saules power bankas un portatīvās elektrostacijas ar saules paneļu atbalstu Eiropas vairumtirgotāju piedāvājumā (piem., EcoFlow DELTA 2 / Pro, Bluetti AC200MAX, Anker SOLIX, salokāms 200W-400W saules panelis).',
  bess:
    'Atrodi 4 aktuālas mājas un lielās industriālās BESS bateriju sistēmas, tostarp sistēmas dalībai tirgus balansēšanā (FCR/aFRR) no Eiropas vairumtirgotājiem (piem., Huawei LUNA2000, BYD Battery-Box HVM, Pylontech/Dyness, industriāls 100kWh-215kWh šķidrumdzeses BESS skapis vai 1MWh konteiners).',
  kits_private:
    'Atrodi 3 pilnus gatavus saules sistēmu komplektus privātmājām (piem., 6kW, 10kW ar hibrīdinvertoru un 10kWh bateriju, 15kW) balstoties uz reālām Eiropas vairumtirdzniecības komponentu cenām.',
  kits_business:
    'Atrodi 3 pilnus komerciālos saules staciju komplektus firmām, noliktavām un ražotnēm (piem., 30kW, 50kW un 100kW plakanā/slīpā jumta komplekti ar komercinvertoriem un montāžas konstrukcijām) balstoties uz Eiropas vairumtirdzniecības cenām.',
};

const VALID_CATEGORIES = new Set([
  'panels',
  'inverters',
  'mounting',
  'powerbanks',
  'batteries',
  'kits',
]);

const VALID_IMAGE_KEYS = new Set([
  'panel',
  'inverter',
  'mounting',
  'powerbank',
  'bess',
  'residential_kit',
  'commercial_kit',
]);

function slugifyId(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return `eu-${base || 'product'}-${Math.floor(100 + Math.random() * 900)}`;
}

function isBlockedPrivateUrl(rawUrl: string): boolean {
  try {
    const u = new URL(rawUrl);
    if (!['http:', 'https:'].includes(u.protocol)) return true;
    const host = u.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host.endsWith('.local') ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^169\.254\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host)
    ) {
      return true;
    }
    return false;
  } catch {
    return true;
  }
}

function parsePriceNumber(val: unknown): number | null {
  if (typeof val === 'number') {
    return Number.isFinite(val) && val > 0 ? val : null;
  }
  const str = String(val ?? '').trim();
  if (!str) return null;
  const cleaned = str.replace(/[^\d.,-]/g, '').replace(/\s+/g, '');
  if (!cleaned) return null;
  let normalized = cleaned;
  if (cleaned.includes(',') && cleaned.includes('.')) {
    normalized =
      cleaned.lastIndexOf(',') > cleaned.lastIndexOf('.')
        ? cleaned.replace(/\./g, '').replace(',', '.')
        : cleaned.replace(/,/g, '');
  } else if (cleaned.includes(',')) {
    normalized = cleaned.replace(',', '.');
  }
  const num = Number(normalized);
  return Number.isFinite(num) && num > 0 ? num : null;
}

function parseStockNumber(val: unknown): { qty?: number; note: string } {
  if (typeof val === 'number' && Number.isFinite(val)) {
    const qty = Math.max(0, Math.round(val));
    return {
      qty,
      note: qty > 0 ? `ES noliktavā (${qty} gab.)` : 'Pēc pasūtījuma ES bāzē',
    };
  }
  const raw = String(val ?? '').trim();
  if (!raw) return { note: 'ES noliktavā' };
  const lower = raw.toLowerCase();
  if (
    lower === 'out of stock' ||
    lower === 'out_of_stock' ||
    lower === 'unavailable' ||
    lower === 'nav'
  ) {
    return { qty: 0, note: 'Pēc pasūtījuma ES bāzē' };
  }
  if (lower === 'in stock' || lower === 'in_stock' || lower === 'available') {
    return { note: 'ES noliktavā' };
  }
  const digits = raw.match(/\d+/);
  if (digits) {
    const qty = Math.max(0, Number(digits[0]));
    return {
      qty,
      note: qty > 0 ? `ES noliktavā (${qty} gab.)` : 'Pēc pasūtījuma ES bāzē',
    };
  }
  return { note: raw.slice(0, 80) };
}

function classifyWholesaleCategory(
  rawCat: string,
  name: string
): {
  category: 'panels' | 'inverters' | 'mounting' | 'powerbanks' | 'batteries' | 'kits';
  imageKey: 'panel' | 'inverter' | 'mounting' | 'powerbank' | 'bess' | 'residential_kit' | 'commercial_kit';
} {
  const hay = `${rawCat} ${name}`.toLowerCase();
  if (
    /powerbank|power bank|power station|portable|ecoflow|bluetti|anker|jackery|portatīv/.test(
      hay
    )
  ) {
    return { category: 'powerbanks', imageKey: 'powerbank' };
  }
  if (/kit|komplekt|set|bundle|system|stacija/.test(hay)) {
    const isCommercial = /30\s*kw|50\s*kw|100\s*kw|komerc|b2b|noliktav/.test(hay);
    return {
      category: 'kits',
      imageKey: isCommercial ? 'commercial_kit' : 'residential_kit',
    };
  }
  if (/invert|hybrid|fronius|deye|sungrow|sun2000|growatt|sma|solis|victron/.test(hay)) {
    return { category: 'inverters', imageKey: 'inverter' };
  }
  if (/bess|baterij|battery|akkum|luna|pylontech|byd|dyness|kwh|mwh|lifepo4/.test(hay)) {
    return { category: 'batteries', imageKey: 'bess' };
  }
  if (
    /mount|rail|clamp|cable|kabel|mc4|hook|āķ|slied|stiprin|k2|schletter|spd|fuse|drošin/.test(
      hay
    )
  ) {
    return { category: 'mounting', imageKey: 'mounting' };
  }
  return { category: 'panels', imageKey: 'panel' };
}

function parseCsvRecords(text: string): Record<string, string>[] {
  const clean = text.replace(/^\uFEFF/, '').trim();
  if (!clean) return [];

  const firstLine = clean.split(/\r?\n/)[0] || '';
  const semiCount = (firstLine.match(/;/g) || []).length;
  const commaCount = (firstLine.match(/,/g) || []).length;
  const tabCount = (firstLine.match(/\t/g) || []).length;
  const delimiter =
    tabCount > Math.max(semiCount, commaCount)
      ? '\t'
      : semiCount > commaCount
        ? ';'
        : ',';

  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    const next = clean[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field.trim());
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field.trim());
      rows.push(row);
      row = [];
      field = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field.trim());
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    rows.push(row);
  }

  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim().toLowerCase());
  const records: Record<string, string>[] = [];

  for (let r = 1; r < rows.length; r++) {
    const cols = rows[r];
    if (cols.every((c) => !c)) continue;
    const rec: Record<string, string> = {};
    headers.forEach((h, idx) => {
      if (h) rec[h] = (cols[idx] || '').trim();
    });
    records.push(rec);
  }
  return records;
}

function decodeXmlEntities(s: string): string {
  return s
    .replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/i, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function parseXmlRecords(xml: string): Record<string, string>[] {
  const itemMatches =
    xml.match(/<(item|product|entry|offer|row)\b[^>]*>[\s\S]*?<\/\1>/gi) || [];
  const records: Record<string, string>[] = [];

  for (const block of itemMatches.slice(0, 500)) {
    const inner = block
      .replace(/^<[^>]+>/, '')
      .replace(/<\/[^>]+>$/, '');
    const rec: Record<string, string> = {};
    const tagRegex = /<([a-zA-Z0-9_:-]+)\b[^>]*>([\s\S]*?)<\/\1>/g;
    let m: RegExpExecArray | null;
    while ((m = tagRegex.exec(inner)) !== null) {
      const key = m[1].toLowerCase();
      const val = decodeXmlEntities(m[2]);
      if (val && !rec[key]) {
        rec[key] = val;
        if (key.includes(':')) {
          const shortKey = key.split(':')[1];
          if (shortKey && !rec[shortKey]) rec[shortKey] = val;
        }
      }
    }
    if (Object.keys(rec).length > 0) records.push(rec);
  }
  return records;
}

function pickField(rec: Record<string, unknown>, keys: string[]): string {
  for (const k of keys) {
    const v = rec[k];
    if (v !== undefined && v !== null && String(v).trim() !== '') {
      return String(v).trim();
    }
  }
  return '';
}

function normalizeRecordsKeys(
  rawRecords: unknown[]
): Record<string, unknown>[] {
  return rawRecords
    .filter((r): r is Record<string, unknown> => Boolean(r && typeof r === 'object'))
    .map((obj) => {
      const lowered: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(obj)) {
        lowered[k.trim().toLowerCase()] = v;
      }
      return lowered;
    });
}

function makeDeterministicId(sku: string, name: string): string {
  const raw = (sku || name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);
  return `wh-${raw || Math.floor(1000 + Math.random() * 9000)}`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '6mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/notify-application', async (req, res) => {
    try {
      const payload = (req.body || {}) as Record<string, unknown>;
      const ownerEmail =
        process.env.NOTIFICATION_EMAIL || 'ginsons767@gmail.com';
      const refNumber = String(payload.refNumber || 'NV-TEST');
      const trackTitle = String(payload.trackTitle || 'Pakalpojuma pieteikums');
      const clientName = String(payload.name || 'Klients');
      const phone = String(payload.phone || '-');
      const email = String(payload.email || '-');
      const location = String(payload.location || '-');
      const gridCapacity = String(payload.gridCapacity || '-');
      const mountType = String(payload.mountType || '-');
      const scopes = Array.isArray(payload.scopes)
        ? payload.scopes.join(', ')
        : String(payload.scopes || '-');
      const notes = String(payload.notes || '-');

      let deliveredVia = 'logged';

      const emailTextBody = [
        `Jauns klienta pieteikums #${refNumber}`,
        `Virziens: ${trackTitle}`,
        `Klients: ${clientName}`,
        `Tālrunis: ${phone}`,
        `E-pasts: ${email}`,
        `Objekta adrese: ${location}`,
        `Pieslēguma jauda: ${gridCapacity}`,
        `Novietojums: ${mountType}`,
        `Darbu apjoms: ${scopes}`,
        `Piezīmes / Iekārtas:\n${notes}`,
      ].join('\n');

      if (process.env.BREVO_API_KEY) {
        const senderEmail =
          process.env.BREVO_SENDER_EMAIL || ownerEmail;
        const senderName =
          process.env.BREVO_SENDER_NAME || 'NordVolt Enerģija';

        // 1. Vēstule jums uz Gmail (ginsons767@gmail.com)
        const brevoResp = await fetch('https://api.brevo.com/v3/smtp/email', {
          method: 'POST',
          headers: {
            'api-key': process.env.BREVO_API_KEY,
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            sender: {
              name: senderName,
              email: senderEmail,
            },
            to: [{ email: ownerEmail, name: 'NordVolt Admin' }],
            replyTo:
              email && email !== '-' ? { email, name: clientName } : undefined,
            subject: `Jauns pieteikums #${refNumber}: ${trackTitle} (${clientName})`,
            textContent: emailTextBody,
          }),
        });

        if (brevoResp.ok) {
          deliveredVia = 'brevo';
        }

        // 2. Apstiprinājuma vēstule klientam (klients redz sūtītāju kā info@saulesparks.lv, bet atbildes nāk uz jūsu Gmail)
        if (
          email &&
          email !== '-' &&
          email.includes('@') &&
          email.toLowerCase() !== ownerEmail.toLowerCase()
        ) {
          const clientConfirmationText = [
            `Labdien, ${clientName}!`,
            '',
            `Paldies par jūsu pieteikumu (#${refNumber}) virzienā "${trackTitle}".`,
            'Esam saņēmuši jūsu norādītos objekta parametrus un izvēlēto darbu apjomu. Mūsu inženieris pārbaudīs iekārtu pieejamību Eiropas noliktavā un sazināsies ar jums 1 darba dienas laikā.',
            '',
            'Jūsu pieteikuma kopsavilkums:',
            `- Pieteikuma numurs: #${refNumber}`,
            `- Izvēlētais virziens: ${trackTitle}`,
            `- Objekta atrašanās vieta: ${location}`,
            `- Pieslēguma jauda: ${gridCapacity}`,
            `- Novietojums: ${mountType}`,
            `- Darbu apjoms: ${scopes}`,
            notes && notes !== '-' ? `- Piezīmes / Iekārtas:\n${notes}` : '',
            '',
            'Ja vēlaties ko precizēt, vienkārši atbildiet uz šo e-pastu.',
            '',
            `Ar cieņu,`,
            `${senderName}`,
            `${senderEmail}`,
          ]
            .filter(Boolean)
            .join('\n');

          await fetch('https://api.brevo.com/v3/smtp/email', {
            method: 'POST',
            headers: {
              'api-key': process.env.BREVO_API_KEY,
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            body: JSON.stringify({
              sender: {
                name: senderName,
                email: senderEmail,
              },
              to: [{ email, name: clientName }],
              replyTo: {
                email: ownerEmail,
                name: senderName,
              },
              subject: `Jūsu pieteikums #${refNumber} ir saņemts (${trackTitle})`,
              textContent: clientConfirmationText,
            }),
          }).catch(() => {});
        }
      }

      if (deliveredVia === 'logged' && process.env.RESEND_API_KEY) {
        const resendResp = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: 'NordVolt Pieteikumi <onboarding@resend.dev>',
            to: [ownerEmail],
            reply_to: email !== '-' ? email : undefined,
            subject: `Jauns NordVolt pieteikums #${refNumber}: ${trackTitle} (${clientName})`,
            text: emailTextBody,
          }),
        });
        if (resendResp.ok) {
          deliveredVia = 'resend';
        }
      }

      if (process.env.NOTIFICATION_WEBHOOK_URL) {
        const whResp = await fetch(process.env.NOTIFICATION_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ownerEmail,
            refNumber,
            trackTitle,
            clientName,
            phone,
            email,
            location,
            gridCapacity,
            mountType,
            scopes,
            notes,
            timestamp: new Date().toISOString(),
          }),
        });
        if (whResp.ok) {
          deliveredVia = 'webhook';
        }
      }

      res.json({ ok: true, ownerEmail, deliveredVia });
    } catch (err) {
      console.error('Notify application error:', err);
      res.status(200).json({ ok: false });
    }
  });

  app.post('/api/wholesale/sync', async (req, res) => {
    try {
      const {
        feedUrl = '',
        feedFormat = 'auto',
        rawContent = '',
        markupPercent = 30,
        authHeaderName = '',
        authHeaderValue = '',
        onlyInStock = false,
      } = (req.body || {}) as {
        feedUrl?: string;
        feedFormat?: 'auto' | 'csv' | 'json' | 'xml';
        rawContent?: string;
        markupPercent?: number;
        authHeaderName?: string;
        authHeaderValue?: string;
        onlyInStock?: boolean;
      };

      const safeMarkup = Math.min(
        500,
        Math.max(0, Number.isFinite(Number(markupPercent)) ? Number(markupPercent) : 30)
      );

      let payloadText = String(rawContent || '').trim();
      let contentTypeHeader = '';

      if (!payloadText) {
        const cleanUrl = String(feedUrl || '').trim();
        if (!cleanUrl) {
          res.status(400).json({
            error:
              'Norādiet vairumtirgotāja Feed/API saiti (URL) vai augšupielādējiet CSV/JSON failu.',
          });
          return;
        }
        if (isBlockedPrivateUrl(cleanUrl)) {
          res.status(400).json({
            error:
              'Nederīga saite. Jānorāda publiska HTTPS vai HTTP vairumtirgotāja saite.',
          });
          return;
        }

        const headers: Record<string, string> = {
          Accept: 'application/json, text/csv, application/xml, text/xml, */*',
          'User-Agent': 'NordVolt-WholesaleSync/1.0',
        };
        if (authHeaderName.trim() && authHeaderValue.trim()) {
          headers[authHeaderName.trim()] = authHeaderValue.trim();
        }

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 15000);
        try {
          const upstream = await fetch(cleanUrl, {
            method: 'GET',
            headers,
            signal: controller.signal,
          });
          if (!upstream.ok) {
            res.status(502).json({
              error: `Vairumtirgotāja serveris atgrieza kļūdu (${upstream.status} ${upstream.statusText}). Pārbaudiet saiti vai API atslēgu.`,
            });
            return;
          }
          contentTypeHeader = (upstream.headers.get('content-type') || '').toLowerCase();
          payloadText = await upstream.text();
        } finally {
          clearTimeout(timeoutId);
        }
      }

      if (payloadText.length > 10 * 1024 * 1024) {
        res.status(413).json({
          error: 'Vairumtirgotāja fails pārsniedz 10 MB limitu.',
        });
        return;
      }

      let detectedFormat: 'csv' | 'json' | 'xml' = 'csv';
      if (feedFormat && feedFormat !== 'auto') {
        detectedFormat = feedFormat;
      } else if (
        contentTypeHeader.includes('json') ||
        payloadText.startsWith('[') ||
        payloadText.startsWith('{')
      ) {
        detectedFormat = 'json';
      } else if (
        contentTypeHeader.includes('xml') ||
        payloadText.startsWith('<')
      ) {
        detectedFormat = 'xml';
      } else {
        detectedFormat = 'csv';
      }

      let rawRecords: Record<string, unknown>[] = [];
      if (detectedFormat === 'json') {
        const parsed = JSON.parse(payloadText);
        if (Array.isArray(parsed)) {
          rawRecords = normalizeRecordsKeys(parsed);
        } else if (parsed && typeof parsed === 'object') {
          const obj = parsed as Record<string, unknown>;
          const arr =
            obj.products || obj.items || obj.data || obj.catalog || obj.records || [];
          if (Array.isArray(arr)) {
            rawRecords = normalizeRecordsKeys(arr);
          }
        }
      } else if (detectedFormat === 'xml') {
        rawRecords = parseXmlRecords(payloadText);
      } else {
        rawRecords = parseCsvRecords(payloadText);
      }

      let skippedCount = 0;
      const syncedProducts = [];

      for (const rec of rawRecords.slice(0, 300)) {
        const name = pickField(rec, [
          'name',
          'title',
          'product_name',
          'nosaukums',
          'g:title',
          'beschreibung',
          'model',
        ]);
        const sku = pickField(rec, [
          'sku',
          'code',
          'product_code',
          'artikuls',
          'mpn',
          'g:mpn',
          'ean',
          'id',
          'g:id',
        ]);
        const priceVal = pickField(rec, [
          'wholesale_price',
          'b2b_price',
          'net_price',
          'price_net',
          'wholesalepriceeur',
          'price',
          'cena',
          'preis',
          'g:price',
        ]);
        const wholesale = parsePriceNumber(priceVal);

        if (!name || !wholesale) {
          skippedCount++;
          continue;
        }

        const stockRaw =
          rec.stock_qty ??
          rec.stock ??
          rec.qty ??
          rec.quantity ??
          rec.stock_quantity ??
          rec.atlikums ??
          rec.availability ??
          rec['g:availability'];
        const stockInfo = parseStockNumber(stockRaw);

        if (onlyInStock && stockInfo.qty === 0) {
          skippedCount++;
          continue;
        }

        const rawCategory = pickField(rec, [
          'category',
          'kategorija',
          'product_type',
          'g:product_type',
          'type',
        ]);
        const { category, imageKey } = classifyWholesaleCategory(rawCategory, name);

        const manufacturer = pickField(rec, [
          'manufacturer',
          'brand',
          'vendor',
          'razotajs',
          'marke',
          'g:brand',
        ]).slice(0, 80);

        const rawImage = pickField(rec, [
          'image_url',
          'imageurl',
          'image_link',
          'g:image_link',
          'image',
          'photo',
          'picture',
          'thumbnail',
          'bilde',
        ]);
        const imageUrl = /^https?:\/\/.+/i.test(rawImage)
          ? rawImage.slice(0, 500)
          : '';

        const desc = pickField(rec, [
          'description',
          'short_description',
          'apraksts',
          'g:description',
        ]);
        const powerSpec = pickField(rec, [
          'power_spec',
          'power',
          'jauda',
          'wattage',
          'capacity',
        ]);
        const warranty = pickField(rec, ['warranty', 'garantija']);
        const deliveryDays = pickField(rec, ['delivery_days', 'delivery', 'piegade']);
        const sourceUrl = pickField(rec, ['url', 'link', 'product_url', 'g:link']);

        const retailPrice = Math.max(
          1,
          Math.round(wholesale * (1 + safeMarkup / 100))
        );

        const specs = [
          ...(manufacturer ? [{ label: 'Ražotājs', value: manufacturer }] : []),
          ...(sku ? [{ label: 'Artikuls (SKU)', value: sku.slice(0, 80) }] : []),
          { label: 'Pieejamība ES bāzē', value: stockInfo.note },
          {
            label: 'Piegāde uz Latviju',
            value: deliveryDays || '3–7 darba dienas',
          },
        ];

        const cleanDesc = (desc || `${name}${manufacturer ? ` (${manufacturer})` : ''} — pieejams no Eiropas vairumtirgotāja noliktavas ar piegādi 3–7 darba dienās.`)
          .replace(/<[^>]+>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();

        syncedProducts.push({
          id: makeDeterministicId(sku, name),
          sku: sku.slice(0, 80),
          name: name.slice(0, 160),
          manufacturer,
          category,
          categoryLabel: CATEGORY_LABELS[category] || 'Saules iekārtas',
          wholesalePriceEur: Math.round(wholesale * 100) / 100,
          markupPercent: safeMarkup,
          priceEur: retailPrice,
          unitLabel: pickField(rec, ['unit', 'unit_label']) || 'par 1 vienību',
          deliveryDays: (deliveryDays || '3–7 darba dienas').slice(0, 80),
          powerSpec: (
            powerSpec ||
            (sku ? `SKU: ${sku}` : manufacturer || 'ES B2B noliktava')
          ).slice(0, 140),
          warranty: (warranty || 'Ražotāja ES garantija').slice(0, 140),
          shortDesc: cleanDesc.slice(0, 380),
          fullDesc: cleanDesc.slice(0, 1800),
          specs,
          imageKey,
          imageUrl,
          stockQty: stockInfo.qty,
          stockNote: stockInfo.note,
          sourceUrl: /^https?:\/\/.+/i.test(sourceUrl)
            ? sourceUrl.slice(0, 400)
            : '',
        });
      }

      res.json({
        products: syncedProducts,
        totalParsed: rawRecords.length,
        skippedCount,
        formatDetected: detectedFormat,
        markupPercent: safeMarkup,
      });
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : 'Neizdevās sinhronizēt vairumtirgotāja datus.';
      console.error('Wholesale sync error:', error);
      res.status(500).json({ error: msg });
    }
  });

  app.post('/api/agent/source-products', async (req, res) => {
    try {
      const {
        category = 'all',
        markupPercent = 30,
        customQuery = '',
      } = (req.body || {}) as {
        category?: string;
        markupPercent?: number;
        customQuery?: string;
      };

      const safeMarkup = Math.min(
        500,
        Math.max(0, Number.isFinite(Number(markupPercent)) ? Number(markupPercent) : 30)
      );

      const ai = getAiClient();
      const baseTask =
        CATEGORY_PROMPTS[category] || CATEGORY_PROMPTS.all;
      const customExtra = customQuery.trim()
        ? ` Papildu lietotāja norāde: "${customQuery.trim()}".`
        : '';

      const prompt = `${baseTask}${customExtra}

Izmanto Google Search, lai atrastu reālus, Eiropas vairumtirgotājos (piemēram, Krannich Solar, Memodo, BayWa r.e., SegenSolar, Solar-Traders, Photovoltaik4all, Europe-SolarStore u.c.) šobrīd populārus modeļus un to orientējošās Eiropas vairumtirdzniecības (B2B) neto cenas EUR (bez PVN vai vairuma bāzes cenu).
Atgriez strukturētu JSON masīvu ar reāliem produktiem latviešu valodā.
Svarīgi:
- "wholesalePriceEur" ir vairumtirgotāja iepirkuma cena EUR (skaitlis > 0).
- "category" drīkst būt tikai viens no: "panels", "inverters", "mounting", "powerbanks", "batteries", "kits".
- "imageKey" drīkst būt tikai viens no: "panel", "inverter", "mounting", "powerbank", "bess", "residential_kit", "commercial_kit".
- "deliveryDays" norādi kā "3–5 darba dienas" vai "3–7 darba dienas".
- "stockNote" norādi kā "ES noliktavā".
- Visi apraksti ("shortDesc", "fullDesc", "warranty", "unitLabel", "specs") jāraksta profesionālā, uzticamā latviešu valodā.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'Tu esi profesionāls Eiropas saules enerģijas un BESS iekārtu iepirkumu aģents Baltijas tirgum. Vienmēr meklē reālus Eiropas vairumtirgotāju produktus un atgriez tikai tīru JSON atbilstoši shēmai.',
          tools: [{ googleSearch: {} }],
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                manufacturer: { type: Type.STRING },
                category: { type: Type.STRING },
                imageKey: { type: Type.STRING },
                wholesalePriceEur: { type: Type.NUMBER },
                unitLabel: { type: Type.STRING },
                deliveryDays: { type: Type.STRING },
                powerSpec: { type: Type.STRING },
                warranty: { type: Type.STRING },
                shortDesc: { type: Type.STRING },
                fullDesc: { type: Type.STRING },
                stockNote: { type: Type.STRING },
                sourceUrl: { type: Type.STRING },
                specs: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      label: { type: Type.STRING },
                      value: { type: Type.STRING },
                    },
                    required: ['label', 'value'],
                  },
                },
              },
              required: [
                'name',
                'manufacturer',
                'category',
                'imageKey',
                'wholesalePriceEur',
                'unitLabel',
                'deliveryDays',
                'powerSpec',
                'warranty',
                'shortDesc',
                'fullDesc',
                'stockNote',
                'specs',
              ],
            },
          },
        },
      });

      const rawText = (response.text || '[]')
        .trim()
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/```$/i, '')
        .trim();

      let parsed: unknown;
      try {
        parsed = JSON.parse(rawText);
      } catch {
        res.status(502).json({
          error: 'Aģents atgrieza nederīgu datu formātu. Lūdzu mēģiniet vēlreiz.',
        });
        return;
      }

      if (!Array.isArray(parsed)) {
        res.status(502).json({
          error: 'Aģenta atbilde nesatur produktu sarakstu.',
        });
        return;
      }

      const chunks =
        response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const groundingSources = chunks
        .map((c) => c.web)
        .filter((w): w is { uri: string; title?: string } => Boolean(w?.uri))
        .slice(0, 8)
        .map((w) => ({
          uri: w.uri,
          title: w.title || w.uri,
        }));

      const products = parsed.map((rawItem) => {
        const item = (rawItem || {}) as Record<string, unknown>;
        const rawCat = String(item.category || 'panels');
        const safeCategory = VALID_CATEGORIES.has(rawCat) ? rawCat : 'panels';
        const rawImgKey = String(item.imageKey || 'panel');
        const safeImageKey = VALID_IMAGE_KEYS.has(rawImgKey)
          ? rawImgKey
          : safeCategory === 'inverters'
            ? 'inverter'
            : safeCategory === 'mounting'
              ? 'mounting'
              : safeCategory === 'powerbanks'
                ? 'powerbank'
                : safeCategory === 'batteries'
                  ? 'bess'
                  : safeCategory === 'kits'
                    ? 'residential_kit'
                    : 'panel';

        const wholesale = Math.max(
          1,
          Math.round(Number(item.wholesalePriceEur || 100) * 100) / 100
        );
        const retailPrice = Math.max(
          1,
          Math.round(wholesale * (1 + safeMarkup / 100))
        );

        const rawSpecs = Array.isArray(item.specs) ? item.specs : [];
        const cleanSpecs = rawSpecs
          .slice(0, 8)
          .map((sp) => {
            const s = (sp || {}) as Record<string, unknown>;
            return {
              label: String(s.label || 'Specifikācija').slice(0, 80),
              value: String(s.value || '-').slice(0, 140),
            };
          })
          .filter((s) => s.label && s.value);

        if (cleanSpecs.length === 0) {
          cleanSpecs.push({
            label: 'Piegāde no ES bāzes',
            value: String(item.deliveryDays || '3–7 darba dienas'),
          });
        }

        const name = String(item.name || 'Saules enerģijas iekārta').slice(0, 160);

        return {
          id: slugifyId(name),
          name,
          manufacturer: String(item.manufacturer || '').slice(0, 80),
          category: safeCategory,
          categoryLabel: CATEGORY_LABELS[safeCategory] || 'Saules iekārtas',
          wholesalePriceEur: wholesale,
          markupPercent: safeMarkup,
          priceEur: retailPrice,
          unitLabel: String(item.unitLabel || 'par 1 vienību').slice(0, 80),
          deliveryDays: String(item.deliveryDays || '3–7 darba dienas').slice(0, 80),
          powerSpec: String(item.powerSpec || 'ES sertificēts').slice(0, 140),
          warranty: String(item.warranty || 'Ražotāja garantija').slice(0, 140),
          shortDesc: String(item.shortDesc || name).slice(0, 400),
          fullDesc: String(item.fullDesc || item.shortDesc || name).slice(0, 2000),
          specs: cleanSpecs,
          imageKey: safeImageKey,
          stockNote: String(item.stockNote || 'ES noliktavā').slice(0, 80),
          sourceUrl: String(
            item.sourceUrl || groundingSources[0]?.uri || ''
          ).slice(0, 400),
        };
      });

      res.json({
        products,
        markupPercent: safeMarkup,
        groundingSources,
      });
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : 'Neizdevās palaist iepirkumu aģentu.';
      console.error('Catalog agent error:', error);
      res.status(500).json({ error: msg });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NordVolt server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
