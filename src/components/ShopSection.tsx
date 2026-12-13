import { useState, useMemo, useEffect } from 'react';
import { Plus, Search, Truck } from 'lucide-react';
import { collection, query, where, onSnapshot, doc } from 'firebase/firestore';
import {
  PRODUCTS,
  PRODUCT_CATEGORIES,
  IMAGE_BY_KEY,
  type Product,
  type ProductCategory,
} from '../data/catalog';
import { db, type StoredProduct, type PublicStoreSettings } from '../firebase';
import { ResilientImage } from './ResilientImage';

interface ShopSectionProps {
  onAddToCart: (product: Product, quantity?: number) => void;
  onInspectProduct: (product: Product) => void;
}

export function ShopSection({ onAddToCart, onInspectProduct }: ShopSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const [dbProducts, setDbProducts] = useState<Product[]>([]);
  const [hideDemoCatalog, setHideDemoCatalog] = useState(false);

  useEffect(() => {
    const unsubSettings = onSnapshot(
      doc(db, 'settings', 'public'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as PublicStoreSettings;
          setHideDemoCatalog(Boolean(data.hideDemoCatalog));
        }
      },
      () => {
        // Keep default fallback when settings doc is absent
      }
    );

    const q = query(
      collection(db, 'products'),
      where('published', '==', true)
    );
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const mapped: Product[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data() as StoredProduct;
          const fallbackImg = IMAGE_BY_KEY[data.imageKey] || IMAGE_BY_KEY.panel;
          return {
            id: data.id || docSnap.id,
            sku: data.sku,
            name: data.name,
            category: data.category,
            categoryLabel: data.categoryLabel,
            priceEur: data.priceEur,
            wholesalePriceEur: data.wholesalePriceEur,
            markupPercent: data.markupPercent,
            manufacturer: data.manufacturer,
            unitLabel: data.unitLabel,
            deliveryDays: data.deliveryDays,
            powerSpec: data.powerSpec,
            warranty: data.warranty,
            shortDesc: data.shortDesc,
            fullDesc: data.fullDesc,
            specs: data.specs || [],
            image: data.imageUrl || fallbackImg,
            imageUrl: data.imageUrl,
            imageKey: data.imageKey,
            stockQty: data.stockQty,
            stockNote: data.stockNote || 'ES noliktavā',
            sourceUrl: data.sourceUrl,
            isFromDatabase: true,
          };
        });
        setDbProducts(mapped);
      },
      (err) => {
        console.error('ShopSection products listener error:', err);
      }
    );

    return () => {
      unsubSettings();
      unsub();
    };
  }, []);

  const allProducts = useMemo(() => {
    if (hideDemoCatalog) {
      return dbProducts;
    }
    const seenIds = new Set(dbProducts.map((p) => p.id));
    return [...dbProducts, ...PRODUCTS.filter((p) => !seenIds.has(p.id))];
  }, [dbProducts, hideDemoCatalog]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allProducts.filter((product) => {
      const matchesCategory =
        selectedCategory === 'all' || product.category === selectedCategory;
      const matchesQuery =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.shortDesc.toLowerCase().includes(q) ||
        product.powerSpec.toLowerCase().includes(q) ||
        (product.sku || '').toLowerCase().includes(q) ||
        (product.manufacturer || '').toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [allProducts, selectedCategory, searchQuery]);

  const handleQuickAdd = (product: Product) => {
    onAddToCart(product, 1);
    setRecentlyAddedId(product.id);
    window.setTimeout(() => {
      setRecentlyAddedId((curr) => (curr === product.id ? null : curr));
    }, 1200);
  };

  return (
    <section id="veikals" className="py-16 lg:py-24 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-amber-700 mb-2">
              Tiešā tirdzniecība no Eiropas bāzes
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-semibold text-slate-900 tracking-tight mb-3"
              style={{ textWrap: 'balance' }}
            >
              Saules paneļi, invertori, montāža, power bankas un BESS
            </h2>
            <p className="text-base text-slate-600">
              Izvēlieties iekārtas vai komplektus un pievienojiet tos pieprasījumam —
              pārbaudīsim aktuālo pieejamību Eiropas bāzē un sagatavosim precīzu piedāvājumu
              ar piegādi 3–7 darba dienās.
            </p>
          </div>

          <div className="flex items-center gap-2.5 text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 shrink-0">
            <Truck className="w-4 h-4 text-amber-600 shrink-0" />
            <span>Piegāde no ES noliktavas: 3–7 darba dienas</span>
          </div>
        </div>

        {/* Filtri un meklēšana */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-8 mb-8 border-b border-slate-200">
          <div
            role="tablist"
            aria-label="Produktu kategorijas"
            className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg"
          >
            {PRODUCT_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-2 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Meklēt pēc jaudas vai modeļa..."
              aria-label="Meklēt produktus"
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900 focus:bg-white transition-colors"
            />
          </div>
        </div>

        {/* Produktu režģis */}
        {filteredProducts.length === 0 ? (
          <div className="py-16 text-center bg-slate-50 border border-slate-200 rounded-xl px-6">
            <p className="text-base font-medium text-slate-900 mb-2">
              {hideDemoCatalog && dbProducts.length === 0
                ? 'Preču katalogs tiek sagatavots sinhronizācijai ar vairumtirgotāju.'
                : 'Netika atrasts neviens produkts pēc jūsu meklēšanas kritērijiem.'}
            </p>
            {hideDemoCatalog && dbProducts.length === 0 ? (
              <a
                href="#pieteikties"
                className="inline-flex mt-3 px-5 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors"
              >
                Pieteikt individuālu piedāvājumu anketā
              </a>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setSearchQuery('');
                }}
                className="mt-2 px-4 py-2 text-sm font-medium text-slate-900 underline underline-offset-4 cursor-pointer"
              >
                Attiestatīt filtrus
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {filteredProducts.map((product) => {
              const isAdded = recentlyAddedId === product.id;
              const studioFallback = product.imageKey
                ? IMAGE_BY_KEY[product.imageKey]
                : undefined;
              const usesExternalPhoto = Boolean(product.imageUrl);
              return (
                <article
                  key={product.id}
                  className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5 hover:border-slate-300"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => onInspectProduct(product)}
                      className={`block w-full aspect-[4/3] overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${
                        usesExternalPhoto ? 'bg-white border-b border-slate-100 p-4' : 'bg-slate-100'
                      }`}
                    >
                      <ResilientImage
                        src={product.image}
                        fallbackSrc={studioFallback}
                        alt={product.name}
                        fallbackTitle={product.name}
                        className={`w-full h-full transition-transform duration-300 group-hover:scale-[1.02] ${
                          usesExternalPhoto ? 'object-contain' : 'object-cover'
                        }`}
                      />
                    </button>

                    <div className="p-5 sm:p-6">
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                        <span className="truncate">
                          {product.manufacturer
                            ? `${product.manufacturer} · ${product.categoryLabel}`
                            : product.categoryLabel}
                        </span>
                        <span className="font-mono text-slate-500 whitespace-nowrap shrink-0">
                          {product.deliveryDays}
                        </span>
                      </div>

                      <h3 className="font-display text-lg font-semibold text-slate-900 leading-snug mb-1.5">
                        <button
                          type="button"
                          onClick={() => onInspectProduct(product)}
                          className="text-left hover:text-amber-700 transition-colors cursor-pointer"
                        >
                          {product.name}
                        </button>
                      </h3>

                      <p className="font-mono text-xs text-amber-700 tabular-nums mb-3">
                        {product.powerSpec}
                      </p>

                      <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                        {product.shortDesc}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                    <div>
                      <div className="font-mono text-xl font-semibold text-slate-900 tabular-nums">
                        €{product.priceEur.toLocaleString('lv-LV')}
                      </div>
                      <div className="text-xs text-slate-500">{product.unitLabel}</div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onInspectProduct(product)}
                        className="px-3 py-2 min-h-[40px] text-xs font-medium text-slate-700 hover:text-slate-900 border border-slate-200 hover:border-slate-400 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Detaļas
                      </button>

                      <button
                        type="button"
                        onClick={() => handleQuickAdd(product)}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isAdded
                            ? 'bg-emerald-700 text-white'
                            : 'bg-slate-900 hover:bg-slate-800 text-white'
                        }`}
                      >
                        {!isAdded && <Plus className="w-3.5 h-3.5" />}
                        <span>{isAdded ? 'Pievienots!' : 'Pieprasīt'}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
