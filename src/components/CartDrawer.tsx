import { useEffect } from 'react';
import { X, Plus, Minus, Trash2, Truck, ArrowRight } from 'lucide-react';
import { IMAGE_BY_KEY, type Product } from '../data/catalog';
import { ResilientImage } from './ResilientImage';

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onProceedToApplication: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToApplication,
}: CartDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.priceEur * item.quantity,
    0
  );
  const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Izvēlētās iekārtas pieprasījumam"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white h-full flex flex-col border-l border-slate-200 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Izvēlētās iekārtas ({totalCount})
            </h2>
            <p className="text-xs text-slate-500">
              Nosūtiet kopā ar pieteikuma anketu piedāvājuma saņemšanai
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Aizvērt sarakstu"
            className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {items.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-base font-medium text-slate-900 mb-2">
                Pieprasījumu saraksts pašlaik ir tukšs
              </p>
              <p className="text-sm text-slate-500 mb-6">
                Izvēlieties saules paneļus, invertorus, power bankas vai komplektus katalogā,
                vai aizpildiet pieteikuma anketu tieši.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <a
                  href="#veikals"
                  onClick={onClose}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors"
                >
                  <span>Apskatīt iekārtas</span>
                </a>
                <button
                  type="button"
                  onClick={onProceedToApplication}
                  className="inline-flex items-center gap-2 px-5 py-2.5 border border-slate-300 text-slate-900 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <span>Atvērt anketu</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="flex gap-4 p-4 border border-slate-200 rounded-xl bg-white"
                >
                  <div className="w-20 h-20 rounded-lg overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
                    <ResilientImage
                      src={product.image}
                      fallbackSrc={product.imageKey ? IMAGE_BY_KEY[product.imageKey] : undefined}
                      alt={product.name}
                      className={`w-full h-full ${
                        product.imageUrl ? 'object-contain bg-white p-1' : 'object-cover'
                      }`}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900 leading-snug">
                        {product.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(product.id)}
                        aria-label={`Izņemt ${product.name}`}
                        className="text-slate-400 hover:text-red-600 p-1 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 mb-3">
                      Piegāde: {product.deliveryDays}
                    </p>

                    <div className="flex items-center justify-between gap-2">
                      <div className="inline-flex items-center border border-slate-200 rounded-md">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(product.id, -1)}
                          aria-label="Samazināt skaitu"
                          className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center font-mono text-xs tabular-nums">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(product.id, 1)}
                          aria-label="Palielināt skaitu"
                          className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                        €{(product.priceEur * quantity).toLocaleString('lv-LV')}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-start gap-3 text-xs text-slate-600">
                <Truck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  Pēc pieteikuma anketas iesniegšanas mēs pārbaudīsim aktuālo pieejamību
                  Eiropas noliktavā, apstiprināsim 3–7 dienu piegādi uz jūsu adresi un
                  nosūtīsim precīzu piedāvājumu (ar vai bez uzstādīšanas).
                </span>
              </div>
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 border-t border-slate-200 bg-slate-50 space-y-4">
            <div className="flex justify-between text-base font-semibold text-slate-900">
              <span>Orientējošā iekārtu summa</span>
              <span className="font-mono tabular-nums">
                €{subtotal.toLocaleString('lv-LV')}
              </span>
            </div>

            <button
              type="button"
              onClick={onProceedToApplication}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
            >
              <span>Turpināt uz pieteikuma anketu</span>
              <ArrowRight className="w-4 h-4 text-amber-400" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
