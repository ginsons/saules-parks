import { useState, useCallback, useEffect } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ServicesSection } from './components/ServicesSection';
import { ShopSection } from './components/ShopSection';
import { ApplicationForm } from './components/ApplicationForm';
import { Footer } from './components/Footer';
import { CartDrawer, type CartItem } from './components/CartDrawer';
import { ProductModal } from './components/ProductModal';
import { AdminPanel } from './components/AdminPanel';
import { ErrorBoundary } from './components/ErrorBoundary';
import { type Product, type ProjectTrackId } from './data/catalog';

export default function App() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [inspectedProduct, setInspectedProduct] = useState<Product | null>(null);
  const [selectedTrackId, setSelectedTrackId] =
    useState<ProjectTrackId>('private-solar');
  const [preFilledNote, setPreFilledNote] = useState('');

  useEffect(() => {
    if (window.location.hash === '#admin') {
      setIsAdminOpen(true);
    }
  }, []);

  const scrollToApplication = useCallback(() => {
    const el = document.getElementById('pieteikties');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleSelectTrack = useCallback(
    (trackId: ProjectTrackId) => {
      setSelectedTrackId(trackId);
      scrollToApplication();
    },
    [scrollToApplication]
  );

  const handleAddToCart = useCallback((product: Product, quantity = 1) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
  }, []);

  const handleUpdateQuantity = useCallback((productId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const handleClearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const handleRequestInstallation = useCallback(
    (product: Product) => {
      let targetTrack: ProjectTrackId = 'private-solar';
      if (product.category === 'powerbanks') {
        targetTrack = 'powerbank-install';
      } else if (product.id === 'nv-bess-100kwh') {
        targetTrack = 'bess-balancing';
      } else if (product.category === 'batteries') {
        targetTrack = 'powerbank-install';
      }
      setCartItems((prev) => {
        if (prev.some((item) => item.product.id === product.id)) {
          return prev;
        }
        return [...prev, { product, quantity: 1 }];
      });
      setSelectedTrackId(targetTrack);
      setPreFilledNote('');
      scrollToApplication();
    },
    [scrollToApplication]
  );

  const handleProceedToApplication = useCallback(() => {
    setIsCartOpen(false);
    if (cartItems.length > 0) {
      setSelectedTrackId('hardware-delivery');
    }
    scrollToApplication();
  }, [cartItems.length, scrollToApplication]);

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <Header
          cartCount={totalCartCount}
          onOpenCart={() => setIsCartOpen(true)}
        />

        <main className="flex-1">
          <Hero onStartApplication={scrollToApplication} />

          <ServicesSection onSelectTrack={handleSelectTrack} />

          <ShopSection
            onAddToCart={handleAddToCart}
            onInspectProduct={setInspectedProduct}
          />

          <ApplicationForm
            selectedTrackId={selectedTrackId}
            onTrackChange={setSelectedTrackId}
            preFilledNote={preFilledNote}
            requestedItems={cartItems}
            onRemoveRequestedItem={handleRemoveItem}
            onClearRequestedItems={handleClearCart}
          />
        </main>

        <Footer onOpenAdmin={() => setIsAdminOpen(true)} />

        <ProductModal
          product={inspectedProduct}
          onClose={() => setInspectedProduct(null)}
          onAddToCart={(product, qty) => {
            handleAddToCart(product, qty);
            setIsCartOpen(true);
          }}
          onRequestInstallation={handleRequestInstallation}
        />

        <CartDrawer
          isOpen={isCartOpen}
          items={cartItems}
          onClose={() => setIsCartOpen(false)}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveItem={handleRemoveItem}
          onProceedToApplication={handleProceedToApplication}
        />

        <AdminPanel
          isOpen={isAdminOpen}
          onClose={() => setIsAdminOpen(false)}
        />
      </div>
    </ErrorBoundary>
  );
}
