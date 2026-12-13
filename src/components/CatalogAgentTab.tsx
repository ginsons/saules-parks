import { useState, useEffect, type ChangeEvent } from 'react';
import {
  Search,
  Check,
  ExternalLink,
  Trash2,
  RefreshCw,
  Upload,
  Link2,
  FileSpreadsheet,
  Download,
  ChevronDown,
  ChevronUp,
  EyeOff,
} from 'lucide-react';
import { doc, onSnapshot } from 'firebase/firestore';
import {
  IMAGE_BY_KEY,
  type ImageKey,
  type ProductCategory,
} from '../data/catalog';
import {
  db,
  publishProductToFirestore,
  deleteStoreProduct,
  updateStoreProductPrice,
  savePublicStoreSettings,
  saveWholesaleSyncSettings,
  type StoredProduct,
  type PublicStoreSettings,
  type WholesaleSyncSettings,
} from '../firebase';
import { ResilientImage } from './ResilientImage';

interface GroundingSource {
  uri: string;
  title: string;
}

interface SourcedProductDraft {
  id: string;
  sku?: string;
  name: string;
  manufacturer: string;
  category: Exclude<ProductCategory, 'all'>;
  categoryLabel: string;
  wholesalePriceEur: number;
  markupPercent: number;
  priceEur: number;
  unitLabel: string;
  deliveryDays: string;
  powerSpec: string;
  warranty: string;
  shortDesc: string;
  fullDesc: string;
  specs: { label: string; value: string }[];
  imageKey: ImageKey;
  imageUrl?: string;
  stockQty?: number;
  stockNote: string;
  sourceUrl?: string;
}

interface CatalogAgentTabProps {
  publishedProducts: StoredProduct[];
}

const AGENT_CATEGORIES = [
  { id: 'all', label: 'Visas kategorijas (Pilns sortiments)' },
  { id: 'panels', label: 'Saules paneļi (populārākie modeļi)' },
  { id: 'inverters', label: 'Invertori (hibrīda un tīkla)' },
  { id: 'mounting', label: 'Montāžas konstrukcijas, sliedes, kabeļi' },
  { id: 'powerbanks', label: 'Saules Power Bankas' },
  { id: 'bess', label: 'Mājas un lielās BESS sistēmas' },
  { id: 'kits_private', label: 'Komplekti privātmājām' },
  { id: 'kits_business', label: 'Komplekti firmām un komercobjektiem' },
];

const CSV_TEMPLATE_CONTENT = [
  'sku,name,category,manufacturer,wholesale_price,stock,image_url,power_spec,warranty,description',
  'JKM440N-54HL4R-B,Jinko Tiger Neo 440W All-Black,panels,JinkoSolar,78.00,240,https://example.com/jinko-440w.jpg,440 W N-Type,25 gadi,Pilnībā melns N-Type monokristāliskais saules panelis privātmājām.',
  'SUN-12K-SG04LP3,Deye 12kW 3-Fāzu Hibrīdinvertors,inverters,Deye,1580.00,18,https://example.com/deye-12k.jpg,12 kW 3-Phase Hybrid,10 gadi,Universāls 3-fāzu hibrīdinvertors ar rezerves izeju un bateriju atbalstu.',
  'DELTA2-MAX-EU,EcoFlow DELTA 2 Max 2048Wh Power Banka,powerbanks,EcoFlow,1090.00,12,https://example.com/ecoflow-delta2.jpg,2048 Wh LiFePO4,5 gadi,Portatīvā saules power banka ar ātro uzlādi un UPS režīmu.',
].join('\n');

export function CatalogAgentTab({ publishedProducts }: CatalogAgentTabProps) {
  // Tiešās vairumtirgotāja sinhronizācijas stāvoklis
  const [syncMode, setSyncMode] = useState<'url' | 'file'>('url');
  const [feedUrl, setFeedUrl] = useState('');
  const [feedFormat, setFeedFormat] = useState<'auto' | 'csv' | 'json' | 'xml'>('auto');
  const [authHeaderName, setAuthHeaderName] = useState('');
  const [authHeaderValue, setAuthHeaderValue] = useState('');
  const [onlyInStock, setOnlyInStock] = useState(true);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [uploadedContent, setUploadedContent] = useState('');
  const [markupPercent, setMarkupPercent] = useState(30);

  const [hideDemoCatalog, setHideDemoCatalog] = useState(false);
  const [lastSyncInfo, setLastSyncInfo] = useState<{
    at?: string;
    count?: number;
  }>({});

  const [isSyncingFeed, setIsSyncingFeed] = useState(false);
  const [syncMetaText, setSyncMetaText] = useState('');

  // AI meklēšanas aģenta stāvoklis (sekundārs rīks)
  const [showAiAgent, setShowAiAgent] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [customQuery, setCustomQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  // Kopīgais draftu un publicēšanas stāvoklis
  const [agentError, setAgentError] = useState('');
  const [drafts, setDrafts] = useState<SourcedProductDraft[]>([]);
  const [groundingSources, setGroundingSources] = useState<GroundingSource[]>([]);
  const [publishedIds, setPublishedIds] = useState<Set<string>>(new Set());
  const [publishingId, setPublishingId] = useState<string | null>(null);
  const [isBulkPublishing, setIsBulkPublishing] = useState(false);
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [editingPriceValue, setEditingPriceValue] = useState('');

  useEffect(() => {
    const unsubPublic = onSnapshot(
      doc(db, 'settings', 'public'),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data() as PublicStoreSettings;
          setHideDemoCatalog(Boolean(d.hideDemoCatalog));
        }
      },
      () => {}
    );

    const unsubSync = onSnapshot(
      doc(db, 'settings', 'wholesale_sync'),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data() as WholesaleSyncSettings;
          if (d.feedUrl) setFeedUrl(d.feedUrl);
          if (d.feedFormat) setFeedFormat(d.feedFormat);
          if (typeof d.markupPercent === 'number') setMarkupPercent(d.markupPercent);
          if (d.authHeaderName) setAuthHeaderName(d.authHeaderName);
          if (d.lastSyncAt || typeof d.lastSyncedCount === 'number') {
            setLastSyncInfo({ at: d.lastSyncAt, count: d.lastSyncedCount });
          }
        }
      },
      () => {}
    );

    return () => {
      unsubPublic();
      unsubSync();
    };
  }, []);

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      setUploadedContent(typeof reader.result === 'string' ? reader.result : '');
    };
    reader.readAsText(file);
  };

  const handleDownloadTemplate = () => {
    const blob = new Blob([CSV_TEMPLATE_CONTENT], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'nordvolt-vairumtirgotaja-paraugs.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSyncWholesale = async () => {
    setAgentError('');
    setSyncMetaText('');
    setIsSyncingFeed(true);
    setPublishedIds(new Set());

    try {
      const response = await fetch('/api/wholesale/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          feedUrl: syncMode === 'url' ? feedUrl.trim() : '',
          feedFormat,
          rawContent: syncMode === 'file' ? uploadedContent : '',
          markupPercent,
          authHeaderName: syncMode === 'url' ? authHeaderName.trim() : '',
          authHeaderValue: syncMode === 'url' ? authHeaderValue.trim() : '',
          onlyInStock,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Neizdevās nolasīt vairumtirgotāja datus.');
      }

      const loaded: SourcedProductDraft[] = Array.isArray(data.products)
        ? data.products
        : [];
      setDrafts(loaded);
      setGroundingSources([]);
      setSyncMetaText(
        `Nolasītas ${loaded.length} preces (${String(
          data.formatDetected || feedFormat
        ).toUpperCase()}${
          data.skippedCount ? `, izlaistas ${data.skippedCount}` : ''
        }). Pārskatiet zemāk un spiediet „Sinhronizēt veikalā”.`
      );

      if (syncMode === 'url' && feedUrl.trim()) {
        await saveWholesaleSyncSettings({
          feedUrl: feedUrl.trim(),
          feedFormat,
          markupPercent,
          authHeaderName: authHeaderName.trim() || undefined,
        });
      }
    } catch (err) {
      setAgentError(
        err instanceof Error ? err.message : 'Kļūda sinhronizējot datus.'
      );
    } finally {
      setIsSyncingFeed(false);
    }
  };

  const handleRunAgent = async () => {
    setAgentError('');
    setSyncMetaText('');
    setIsSearching(true);
    setPublishedIds(new Set());

    try {
      const response = await fetch('/api/agent/source-products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: selectedCategory,
          markupPercent,
          customQuery,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Neizdevās saņemt datus no aģenta.');
      }

      setDrafts(Array.isArray(data.products) ? data.products : []);
      setGroundingSources(
        Array.isArray(data.groundingSources) ? data.groundingSources : []
      );
    } catch (err) {
      setAgentError(
        err instanceof Error ? err.message : 'Kļūda aģenta darbībā.'
      );
    } finally {
      setIsSearching(false);
    }
  };

  const handleMarkupChangeOnDraft = (id: string, nextRetailPrice: number) => {
    setDrafts((prev) =>
      prev.map((d) =>
        d.id === id
          ? { ...d, priceEur: Math.max(1, Math.round(nextRetailPrice)) }
          : d
      )
    );
  };

  const handlePublishOne = async (draft: SourcedProductDraft) => {
    setPublishingId(draft.id);
    setAgentError('');
    try {
      await publishProductToFirestore({
        ...draft,
        published: true,
      });
      setPublishedIds((prev) => new Set(prev).add(draft.id));
    } catch (err) {
      setAgentError(
        err instanceof Error ? err.message : 'Neizdevās publicēt produktu.'
      );
    } finally {
      setPublishingId(null);
    }
  };

  const handlePublishAll = async () => {
    const unpublished = drafts.filter((d) => !publishedIds.has(d.id));
    if (unpublished.length === 0) return;
    setIsBulkPublishing(true);
    setAgentError('');

    let syncedNow = 0;
    try {
      for (const draft of unpublished) {
        await publishProductToFirestore({
          ...draft,
          published: true,
        });
        syncedNow++;
        setPublishedIds((prev) => new Set(prev).add(draft.id));
      }

      await saveWholesaleSyncSettings({
        feedUrl: feedUrl.trim() || undefined,
        feedFormat,
        markupPercent,
        authHeaderName: authHeaderName.trim() || undefined,
        lastSyncAt: new Date().toLocaleString('lv-LV'),
        lastSyncedCount: syncedNow,
      });
    } catch (err) {
      setAgentError(
        err instanceof Error ? err.message : 'Kļūda saglabājot produktus veikalā.'
      );
    } finally {
      setIsBulkPublishing(false);
    }
  };

  const handleToggleHideDemo = async () => {
    const nextVal = !hideDemoCatalog;
    setHideDemoCatalog(nextVal);
    await savePublicStoreSettings(nextVal);
  };

  return (
    <div className="space-y-6">
      {/* 1. Tiešā vairumtirgotāja API / Feed sinhronizācija */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Tiešā sinhronizācija ar Eiropas vairumtirgotāju (+{markupPercent}%)
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
              Pieslēdziet sava B2B vairumtirgotāja produktu plūsmu (XML / CSV / JSON saite
              vai eksporta fails). Kods automātiski ielādēs preces, attēlus, noliktavas
              atlikumus, piemēros +{markupPercent}% uzcenojumu un atjaunos cenas veikalā pēc SKU.
            </p>
          </div>

          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-300 hover:border-slate-900 text-slate-800 text-xs font-medium rounded-lg transition-colors cursor-pointer shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Lejupielādēt CSV paraugu</span>
          </button>
        </div>

        {/* Režīma pārslēdzējs: URL vai Fails */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex items-center p-1 bg-slate-200/70 rounded-lg">
            <button
              type="button"
              onClick={() => setSyncMode('url')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                syncMode === 'url'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>Feed / API saite (URL)</span>
            </button>
            <button
              type="button"
              onClick={() => setSyncMode('file')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                syncMode === 'file'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>CSV / JSON / XML fails</span>
            </button>
          </div>

          {lastSyncInfo.at && (
            <span className="text-xs font-mono text-slate-500">
              Pēdējā sinhronizācija: {lastSyncInfo.at}
              {typeof lastSyncInfo.count === 'number'
                ? ` (${lastSyncInfo.count} preces)`
                : ''}
            </span>
          )}
        </div>

        {syncMode === 'url' ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-6">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Vairumtirgotāja Feed vai API adrese (CSV / XML / JSON URL)
              </label>
              <input
                type="url"
                value={feedUrl}
                onChange={(e) => setFeedUrl(e.target.value)}
                placeholder="https://partner.vairumtirgotajs.eu/export/products.xml"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Formāts
              </label>
              <select
                value={feedFormat}
                onChange={(e) =>
                  setFeedFormat(e.target.value as 'auto' | 'csv' | 'json' | 'xml')
                }
                className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900"
              >
                <option value="auto">Automātiski</option>
                <option value="xml">XML</option>
                <option value="csv">CSV</option>
                <option value="json">JSON</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Uzcenojums (%)
              </label>
              <input
                type="number"
                min={0}
                max={500}
                value={markupPercent}
                onChange={(e) =>
                  setMarkupPercent(Math.max(0, Number(e.target.value) || 0))
                }
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Auth galvene (neoblig.)
              </label>
              <input
                type="text"
                value={authHeaderName}
                onChange={(e) => setAuthHeaderName(e.target.value)}
                placeholder="X-Api-Key"
                className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900"
              />
            </div>

            {authHeaderName.trim() !== '' && (
              <div className="md:col-span-12">
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  API atslēga / Token (netiek saglabāta publiski)
                </label>
                <input
                  type="password"
                  value={authHeaderValue}
                  onChange={(e) => setAuthHeaderValue(e.target.value)}
                  placeholder="Bearer ... vai jūsu partnera API atslēga"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900"
                />
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-7">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Augšupielādēt cenu un preču eksportu no vairumtirgotāja (.csv, .json, .xml)
              </label>
              <input
                type="file"
                accept=".csv,.json,.xml,.txt"
                onChange={handleFileUpload}
                className="block w-full text-xs text-slate-700 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-900 file:text-white hover:file:bg-slate-800 bg-white border border-slate-300 rounded-lg p-1.5 cursor-pointer"
              />
              {uploadedFileName && (
                <p className="text-xs text-emerald-700 mt-1 font-mono">
                  Ielādēts fails: {uploadedFileName}
                </p>
              )}
            </div>

            <div className="md:col-span-3">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Formāts
              </label>
              <select
                value={feedFormat}
                onChange={(e) =>
                  setFeedFormat(e.target.value as 'auto' | 'csv' | 'json' | 'xml')
                }
                className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900"
              >
                <option value="auto">Automātiski</option>
                <option value="csv">CSV</option>
                <option value="json">JSON</option>
                <option value="xml">XML</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Uzcenojums (%)
              </label>
              <input
                type="number"
                min={0}
                max={500}
                value={markupPercent}
                onChange={(e) =>
                  setMarkupPercent(Math.max(0, Number(e.target.value) || 0))
                }
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900"
              />
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyInStock}
              onChange={(e) => setOnlyInStock(e.target.checked)}
              className="w-4 h-4 accent-slate-900 rounded cursor-pointer"
            />
            <span>Importēt tikai preces ar pozitīvu noliktavas atlikumu (ja norādīts)</span>
          </label>

          <button
            type="button"
            disabled={isSyncingFeed}
            onClick={handleSyncWholesale}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
          >
            <RefreshCw
              className={`w-4 h-4 text-amber-400 ${isSyncingFeed ? 'animate-spin' : ''}`}
            />
            <span>
              {isSyncingFeed
                ? 'Sinhronizē un rēķina cenas...'
                : 'Ielādēt preces no vairumtirgotāja'}
            </span>
          </button>
        </div>

        {/* Slēdzis parauga preču paslēpšanai */}
        <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2.5 text-xs sm:text-sm text-slate-800 font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={hideDemoCatalog}
              onChange={handleToggleHideDemo}
              className="w-4 h-4 accent-slate-900 rounded cursor-pointer"
            />
            <EyeOff className="w-4 h-4 text-slate-500 shrink-0" />
            <span>
              Veikalā slēpt sākotnējās parauga preces (rādīt tikai datubāzē sinhronizētās)
            </span>
          </label>
          <span className="text-xs text-slate-500">
            {hideDemoCatalog
              ? 'Publiskajā veikalā rādās tikai sinhronizētās preces'
              : 'Rādās sinhronizētās + sākotnējais paraugu katalogs'}
          </span>
        </div>

        {syncMetaText && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-900">
            {syncMetaText}
          </div>
        )}

        {agentError && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
            {agentError}
          </div>
        )}
      </div>

      {/* 2. Ielādētie produkti pārskatīšanai un saglabāšanai veikalā */}
      {drafts.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="font-display text-base font-semibold text-slate-900">
                Sagatavotās preces sinhronizācijai ({drafts.length})
              </h4>
              {groundingSources.length > 0 && (
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1">
                  <span>Avoti:</span>
                  {groundingSources.slice(0, 3).map((src) => (
                    <a
                      key={src.uri}
                      href={src.uri}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-slate-700 hover:text-slate-900 underline underline-offset-2"
                    >
                      <span className="truncate max-w-[160px]">{src.title}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              disabled={
                isBulkPublishing || drafts.every((d) => publishedIds.has(d.id))
              }
              onClick={handlePublishAll}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 text-sm font-semibold rounded-lg transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>
                {isBulkPublishing
                  ? 'Sinhronizē veikalā...'
                  : `Sinhronizēt visus veikalā (${
                      drafts.filter((d) => !publishedIds.has(d.id)).length
                    })`}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {drafts.map((draft) => {
              const isPublished = publishedIds.has(draft.id);
              const fallbackImg = IMAGE_BY_KEY[draft.imageKey] || IMAGE_BY_KEY.panel;
              const imgSrc = draft.imageUrl || fallbackImg;
              return (
                <div
                  key={draft.id}
                  className="border border-slate-200 rounded-xl p-4 bg-white flex flex-col justify-between gap-4"
                >
                  <div className="flex gap-4">
                    <div className="w-24 h-20 rounded-lg overflow-hidden bg-white border border-slate-200 shrink-0 p-1">
                      <ResilientImage
                        src={imgSrc}
                        fallbackSrc={fallbackImg}
                        alt={draft.name}
                        className={`w-full h-full ${
                          draft.imageUrl ? 'object-contain' : 'object-cover rounded'
                        }`}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs text-slate-500 mb-0.5">
                        {draft.categoryLabel}
                        {draft.manufacturer ? ` · ${draft.manufacturer}` : ''}
                        {draft.sku ? ` · SKU: ${draft.sku}` : ''}
                      </div>
                      <h5 className="font-display text-sm font-semibold text-slate-900 leading-snug mb-1">
                        {draft.name}
                      </h5>
                      <p className="font-mono text-xs text-slate-600">
                        {draft.stockNote}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                    {draft.shortDesc}
                  </p>

                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="text-xs text-slate-500 font-mono tabular-nums">
                        ES vairums: €{draft.wholesalePriceEur.toLocaleString('lv-LV')} +{' '}
                        {draft.markupPercent}%
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-medium text-slate-700">
                          Veikala cena €
                        </span>
                        <input
                          type="number"
                          min={1}
                          value={draft.priceEur}
                          onChange={(e) =>
                            handleMarkupChangeOnDraft(
                              draft.id,
                              Number(e.target.value) || 1
                            )
                          }
                          className="w-24 px-2 py-1 text-sm font-mono font-semibold text-slate-900 border border-slate-300 rounded"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isPublished || publishingId === draft.id}
                      onClick={() => handlePublishOne(draft)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                        isPublished
                          ? 'bg-emerald-700 text-white'
                          : 'bg-slate-900 hover:bg-slate-800 text-white'
                      }`}
                    >
                      {isPublished && <Check className="w-3.5 h-3.5" />}
                      <span>
                        {isPublished
                          ? 'Sinhronizēts'
                          : publishingId === draft.id
                            ? 'Saglabā...'
                            : 'Saglabāt veikalā'}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. Sekundārais rīks: AI meklēšanas aģents (ja vēl nav Feed saites) */}
      <div className="border border-slate-200 rounded-xl bg-white overflow-hidden">
        <button
          type="button"
          onClick={() => setShowAiAgent((v) => !v)}
          className="w-full px-5 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <div>
            <span className="text-sm font-semibold text-slate-900 block">
              AI produktu meklētājs (papildu rīks, ja vēl nav Feed saites)
            </span>
            <span className="text-xs text-slate-500">
              Varat izmantot publisku ES vairumtirdzniecības modeļu un orientējošo cenu atlasei
            </span>
          </div>
          {showAiAgent ? (
            <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
          )}
        </button>

        {showAiAgent && (
          <div className="p-5 border-t border-slate-200 bg-slate-50 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-6">
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Kategorija
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900"
                >
                  {AGENT_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-6">
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Papildu norāde (piem. Deye, Victron Off-grid, EcoFlow)
                </label>
                <input
                  type="text"
                  value={customQuery}
                  onChange={(e) => setCustomQuery(e.target.value)}
                  placeholder="Piem.: Victron MultiPlus off-grid komplekts..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-slate-900"
                />
              </div>
            </div>

            <button
              type="button"
              disabled={isSearching}
              onClick={handleRunAgent}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
            >
              {isSearching ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Search className="w-3.5 h-3.5 text-amber-400" />
              )}
              <span>
                {isSearching
                  ? 'Meklē...'
                  : `Atrast populārākos modeļus (+${markupPercent}%)`}
              </span>
            </button>
          </div>
        )}
      </div>

      {/* 4. Pašlaik datubāzē publicētie produkti */}
      <div className="pt-2 space-y-3">
        <h4 className="font-display text-base font-semibold text-slate-900">
          Datubāzē sinhronizētās veikala preces ({publishedProducts.length})
        </h4>

        {publishedProducts.length === 0 ? (
          <p className="text-xs text-slate-500">
            Datubāzē vēl nav sinhronizētu preču. Pieslēdziet vairumtirgotāja Feed saiti
            vai augšupielādējiet CSV/JSON/XML failu augstāk.
          </p>
        ) : (
          <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white">
            {publishedProducts.map((prod) => {
              const fallbackImg = IMAGE_BY_KEY[prod.imageKey] || IMAGE_BY_KEY.panel;
              return (
                <div
                  key={prod.id}
                  className="p-4 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-10 rounded overflow-hidden bg-white border border-slate-200 shrink-0 p-0.5">
                      <ResilientImage
                        src={prod.imageUrl || fallbackImg}
                        fallbackSrc={fallbackImg}
                        alt={prod.name}
                        className={`w-full h-full ${
                          prod.imageUrl ? 'object-contain' : 'object-cover'
                        }`}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 truncate max-w-md">
                        {prod.name}
                      </div>
                      <div className="text-xs text-slate-500 font-mono tabular-nums">
                        {prod.categoryLabel}
                        {prod.sku ? ` · SKU: ${prod.sku}` : ''} · Vairums €
                        {prod.wholesalePriceEur} (+{prod.markupPercent}%)
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {editingPriceId === prod.id ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min={1}
                          value={editingPriceValue}
                          onChange={(e) => setEditingPriceValue(e.target.value)}
                          className="w-24 px-2 py-1 text-xs font-mono border border-slate-300 rounded"
                        />
                        <button
                          type="button"
                          onClick={async () => {
                            const num = Number(editingPriceValue);
                            if (num > 0) {
                              await updateStoreProductPrice(prod, num);
                            }
                            setEditingPriceId(null);
                          }}
                          className="px-2.5 py-1 bg-slate-900 text-white text-xs rounded cursor-pointer"
                        >
                          Saglabāt
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPriceId(prod.id);
                          setEditingPriceValue(String(prod.priceEur));
                        }}
                        className="font-mono text-sm font-semibold text-slate-900 hover:text-amber-700 px-2.5 py-1 border border-slate-200 rounded cursor-pointer tabular-nums"
                      >
                        €{prod.priceEur.toLocaleString('lv-LV')}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => deleteStoreProduct(prod.id)}
                      aria-label={`Dzēst ${prod.name}`}
                      className="p-2 text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
