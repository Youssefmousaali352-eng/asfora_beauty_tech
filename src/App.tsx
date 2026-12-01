import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Search, ShoppingBag } from 'lucide-react';
import { MotionConfig } from 'motion/react';
import CartDrawer, { type CartItem } from './components/CartDrawer';
import Footer from './components/Footer';
import Header from './components/Header';
import Hero from './components/Hero';
import ProductCard from './components/ProductCard';
import ProductDetailModal from './components/ProductDetailModal';
import ProductManagerModal from './components/ProductManagerModal';
import SalonGuaranteeSection from './components/SalonGuaranteeSection';
import WelcomeSplash from './components/WelcomeSplash';
import type { PartnerBrandId } from './components/PartnerBrandMarks';
import {
  buildGeneralInquiryMessage,
  buildWhatsAppUrl,
  WhatsAppIcon,
} from './utils/whatsapp';
import {
  CATEGORIES,
  formatPrice,
  PRODUCTS,
  type Product,
  type ProductCategory,
  type ProductVariant,
} from './data/products';
import { auth, OWNER_EMAIL } from './firebase';
import {
  subscribeOrders,
  subscribeProducts,
  type StoreOrder,
} from './services/firestoreStore';

type SortOption = 'popular' | 'price-asc' | 'price-desc';

const CART_STORAGE_KEY = 'asfora_cart_v1';
const WELCOME_SESSION_KEY = 'asfora_welcomed_v1';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [firestoreProducts, setFirestoreProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<StoreOrder[]>([]);

  const [selectedCategory, setSelectedCategory] = useState<'all' | ProductCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isManagerOpen, setIsManagerOpen] = useState(false);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const [showWelcome, setShowWelcome] = useState(() => {
    try {
      return window.sessionStorage.getItem(WELCOME_SESSION_KEY) !== '1';
    } catch {
      return true;
    }
  });

  const handleEnterStore = () => {
    setShowWelcome(false);
    try {
      window.sessionStorage.setItem(WELCOME_SESSION_KEY, '1');
    } catch {
      // Ignore storage error
    }
  };

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const handleQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  const isOwner = Boolean(
    user && user.emailVerified && user.email === OWNER_EMAIL
  );

  // Subscribe to public storefront products in Firestore
  useEffect(() => {
    const unsubscribe = subscribeProducts(
      (list) => setFirestoreProducts(list),
      (err) => console.error(err)
    );
    return () => unsubscribe();
  }, []);

  // Subscribe to customer orders ONLY when verified owner is signed in
  useEffect(() => {
    if (!authReady || !isOwner) {
      setOrders([]);
      return;
    }
    const unsubscribe = subscribeOrders(
      (list) => setOrders(list),
      (err) => console.error(err)
    );
    return () => unsubscribe();
  }, [authReady, isOwner]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  const activeCatalog = firestoreProducts.length > 0 ? firestoreProducts : PRODUCTS;

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = activeCatalog.filter((p) => {
      const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.highlight.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      return b.popularityScore - a.popularityScore;
    });
  }, [activeCatalog, selectedCategory, searchQuery, sortBy]);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cartItems.reduce(
    (sum, item) => sum + (item.product.price + item.variant.priceDelta) * item.quantity,
    0
  );

  const handleAddToCart = (
    product: Product,
    variant: ProductVariant = product.variants[0],
    quantity = 1,
    openCart = false
  ) => {
    const key = `${product.id}__${variant.id}`;
    setCartItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [...prev, { key, product, variant, quantity }];
    });

    if (openCart) {
      setIsCartOpen(true);
    }
  };

  const handleUpdateQuantity = (key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#FAF9F7] text-[#18181B]">
      {mapsQuotaExceeded && (
        <div
          dir="ltr"
          className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm"
        >
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Header
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onSelectCategoryNav={(cat) => setSelectedCategory(cat)}
      />

      <main className="flex-1">
        <Hero
          onExploreCatalog={() =>
            document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })
          }
          onJumpToGuarantee={() =>
            document.getElementById('guarantee')?.scrollIntoView({ behavior: 'smooth' })
          }
          onSelectBrand={(brand: PartnerBrandId) => {
            const q = brand.toLowerCase();
            const hasMatch = activeCatalog.some(
              (p) =>
                p.brand.toLowerCase().includes(q) ||
                p.name.toLowerCase().includes(q) ||
                p.sku.toLowerCase().includes(q)
            );
            setSelectedCategory('all');
            setSearchQuery(hasMatch ? brand : '');
            document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        {/* Featured Catalog Section */}
        <section id="catalog" className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div>
              <p className="text-xs font-medium text-[#9A3412] mb-2">
                الكتالوج الاحترافي
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900">
                تشكيلة أجهزة الحلاقة والتصفيف
              </h2>
            </div>

            {cartCount > 0 && (
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="inline-flex items-center gap-2.5 self-start md:self-auto px-4 py-2.5 min-h-[42px] bg-[#F2EFEA] hover:bg-[#E7E2DA] border border-stone-300/80 rounded-lg text-xs font-medium text-zinc-900 transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4 text-[#9A3412]" aria-hidden="true" />
                <span>
                  في السلة: <strong className="font-mono-num">{cartCount}</strong> منتجات (
                  <span className="font-mono-num">{formatPrice(cartSubtotal)}</span>) — عرض وإرسال الطلب
                </span>
              </button>
            )}
          </div>

          {/* Interactive Filter Tabs, Search & Sort Controls */}
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 pb-8 mb-8 border-b border-stone-200/80">
            <div
              className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F0EDE7] rounded-lg self-start"
              role="tablist"
              aria-label="تصفية حسب الفئة"
            >
              {CATEGORIES.map((category) => {
                const isActive = selectedCategory === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`px-4 py-2 min-h-[40px] text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    {category.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative flex-1 sm:w-64">
                <Search
                  className="w-4 h-4 text-zinc-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث باسم الجهاز أو الموديل..."
                  aria-label="ابحث باسم الجهاز أو الموديل"
                  className="w-full pr-10 pl-3.5 py-2 min-h-[42px] bg-white border border-stone-200 rounded-lg text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900"
                />
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="ترتيب المنتجات"
                className="px-3.5 py-2 min-h-[42px] bg-white border border-stone-200 rounded-lg text-sm text-zinc-700 focus:outline-none focus:border-zinc-900 cursor-pointer"
              >
                <option value="popular">الأكثر طلباً</option>
                <option value="price-asc">السعر: من الأقل للأعلى</option>
                <option value="price-desc">السعر: من الأعلى للأقل</option>
              </select>
            </div>
          </div>

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="py-16 text-center bg-[#F2EFEA] rounded-xl border border-stone-200">
              <p className="font-display text-lg font-semibold text-zinc-900 mb-2">
                لا توجد أجهزة مطابقة لبحثك
              </p>
              <p className="text-sm text-zinc-600 mb-5">
                جرب البحث بكلمة أخرى أو استعراض جميع الفئات المتاحة.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setSearchQuery('');
                }}
                className="px-5 py-2.5 min-h-[42px] bg-zinc-900 text-white text-sm font-medium rounded-lg hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                عرض جميع الأجهزة
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {filteredProducts.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  index={index}
                  onSelectProduct={(p) => setActiveProduct(p)}
                  onQuickAdd={(p) => handleAddToCart(p, p.variants[0], 1, false)}
                />
              ))}
            </div>
          )}
        </section>

        <SalonGuaranteeSection />
      </main>

      <Footer
        onSelectCategory={(cat) => setSelectedCategory(cat)}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenProductManager={() => setIsManagerOpen(true)}
      />

      <ProductDetailModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />

      <ProductManagerModal
        isOpen={isManagerOpen}
        user={user}
        authReady={authReady}
        isOwner={isOwner}
        firestoreProducts={firestoreProducts}
        orders={orders}
        onClose={() => setIsManagerOpen(false)}
      />

      <WelcomeSplash isOpen={showWelcome} onEnterStore={handleEnterStore} />

      {!isCartOpen && !activeProduct && !isManagerOpen && !showWelcome && (
        <a
          href={buildWhatsAppUrl(buildGeneralInquiryMessage())}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="تواصل واطلب سريعاً عبر واتساب"
          className="fixed bottom-4 left-4 z-30 inline-flex items-center justify-center gap-2 w-12 h-12 sm:w-auto sm:px-4 sm:h-12 bg-[#15803D] hover:bg-[#166534] text-white text-sm font-medium rounded-full shadow-lg border border-emerald-700/60 transition-transform hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
        >
          <WhatsAppIcon className="w-5 h-5 shrink-0" />
          <span className="hidden sm:inline whitespace-nowrap">طلب سريع واتساب</span>
        </a>
      )}
      </div>
    </MotionConfig>
  );
}
