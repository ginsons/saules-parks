import { useState, useEffect } from 'react';
import { X, Plus, Minus, Truck, ShieldCheck, Wrench } from 'lucide-react';
import { IMAGE_BY_KEY, type Product } from '../data/catalog';
import { ResilientImage } from './ResilientImage';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onRequestInstallation: (product: Product) => void;
}

export function ProductModal({
  product,
  onClose,
  onAddToCart,
  onRequestInstallation,
}: ProductModalProps) {
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
          <div className="text-xs text-slate-500">
            <span>{product.categoryLabel}</span>
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            <span>{product.stockNote}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Aizvērt produkta logu"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5">
            <div
              className={`aspect-[4/3] rounded-lg overflow-hidden border border-slate-200 mb-4 ${
                product.imageUrl ? 'bg-white p-4' : 'bg-slate-100'
              }`}
            >
              <ResilientImage
                src={product.image}
                fallbackSrc={product.imageKey ? IMAGE_BY_KEY[product.imageKey] : undefined}
                alt={product.name}
                fallbackTitle={product.name}
                className={`w-full h-full ${
                  product.imageUrl ? 'object-contain' : 'object-cover'
                }`}
              />
            </div>

            <div className="space-y-2.5 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-4">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Piegāde no Eiropas bāzes: {product.deliveryDays}</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{product.warranty}</span>
              </div>
            </div>
          </div>

          <div className="md:col-span-7 flex flex-col justify-between">
            <div>
              <h2
                id="pdp-title"
                className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight mb-2"
              >
                {product.name}
              </h2>
              <p className="font-mono text-sm text-amber-700 mb-4">{product.powerSpec}</p>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6">
                {product.fullDesc}
              </p>

              <div className="border-t border-slate-200 pt-4 mb-6">
                <h3 className="text-xs font-semibold text-slate-900 mb-3">
                  Tehniskā specifikācija
                </h3>
                <dl className="divide-y divide-slate-100 text-sm">
                  {product.specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="py-2 flex items-center justify-between gap-4"
                    >
                      <dt className="text-slate-500">{spec.label}</dt>
                      <dd className="font-mono text-xs sm:text-sm text-slate-900 text-right tabular-nums">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            <div className="pt-5 border-t border-slate-200 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                    €{(product.priceEur * quantity).toLocaleString('lv-LV')}
                  </div>
                  <div className="text-xs text-slate-500">
                    €{product.priceEur.toLocaleString('lv-LV')} {product.unitLabel} (ar PVN)
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="inline-flex items-center border border-slate-300 rounded-lg bg-white">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Samazināt skaitu"
                      className="w-10 h-10 flex items-center justify-center text-slate-700 hover:bg-slate-50 rounded-l-lg cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-10 text-center font-mono text-sm font-medium tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => q + 1)}
                      aria-label="Palielināt skaitu"
                      className="w-10 h-10 flex items-center justify-center text-slate-700 hover:bg-slate-50 rounded-r-lg cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onAddToCart(product, quantity);
                      onClose();
                    }}
                    className="px-6 py-2.5 min-h-[42px] bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Pievienot pieprasījumam
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onRequestInstallation(product);
                  onClose();
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-slate-200 hover:border-slate-400 text-slate-700 hover:text-slate-900 text-xs font-medium rounded-lg transition-colors cursor-pointer"
              >
                <Wrench className="w-3.5 h-3.5 text-amber-600" />
                <span>Pieteikt uzreiz anketā (ar vai bez uzstādīšanas)</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
