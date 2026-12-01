import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Download,
  Lock,
  LogOut,
  Package,
  Pencil,
  Plus,
  ShoppingBag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { formatPrice, type Product, type ProductCategory } from '../data/products';
import { OWNER_EMAIL, signInWithGoogle, signOutAccount } from '../firebase';
import {
  createProductInFirestore,
  deleteProductInFirestore,
  seedStarterCatalogInFirestore,
  updateOrderStatusInFirestore,
  updateProductInFirestore,
  type OrderStatus,
  type ProductInput,
  type StoreOrder,
} from '../services/firestoreStore';
import { getPaymentMethodLabel } from './PaymentMethodMarks';

interface ProductManagerModalProps {
  isOpen: boolean;
  user: User | null;
  authReady: boolean;
  isOwner: boolean;
  firestoreProducts: Product[];
  orders: StoreOrder[];
  onClose: () => void;
}

const DEFAULT_IMAGE_BY_CATEGORY: Record<ProductCategory, string> = {
  clippers: '/src/assets/images/product_clipper_cordless_1795821530068.jpg',
  dryers: '/src/assets/images/product_dryer_ionic_1795821530973.jpg',
  irons: '/src/assets/images/product_iron_titanium_1795821530907.jpg',
};

const CATEGORY_LABELS: Record<ProductCategory, string> = {
  clippers: 'مكن حلاقة',
  dryers: 'استشوارات',
  irons: 'مكاوي شعر',
};

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  new: 'طلب جديد',
  confirmed: 'تم التأكيد',
  shipped: 'جاري الشحن',
  completed: 'مكتمل',
  cancelled: 'ملغي',
};

function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 720;
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas not supported'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL('image/jpeg', 0.72);
        if (compressed.length > 340000) {
          resolve(canvas.toDataURL('image/jpeg', 0.52));
        } else {
          resolve(compressed);
        }
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export default function ProductManagerModal({
  isOpen,
  user,
  authReady,
  isOwner,
  firestoreProducts,
  orders,
  onClose,
}: ProductManagerModalProps) {
  const [activeTab, setActiveTab] = useState<'products' | 'orders'>('products');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState<ProductCategory>('clippers');
  const [price, setPrice] = useState('');
  const [oldPrice, setOldPrice] = useState('');
  const [highlight, setHighlight] = useState('');
  const [description, setDescription] = useState('');
  const [stockStatus, setStockStatus] = useState<'متوفر في المخزون' | 'كمية محدودة'>(
    'متوفر في المخزون'
  );
  const [imageData, setImageData] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [authError, setAuthError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const resetForm = () => {
    setEditingProduct(null);
    setName('');
    setBrand('');
    setCategory('clippers');
    setPrice('');
    setOldPrice('');
    setHighlight('');
    setDescription('');
    setStockStatus('متوفر في المخزون');
    setImageData('');
    setErrorMsg('');
  };

  const startEdit = (p: Product) => {
    setEditingProduct(p);
    setName(p.name);
    setBrand(p.brand);
    setCategory(p.category);
    setPrice(String(p.price));
    setOldPrice(p.oldPrice ? String(p.oldPrice) : '');
    setHighlight(p.highlight);
    setDescription(p.description);
    setStockStatus(p.stockStatus);
    setImageData(p.image || '');
    setErrorMsg('');
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      if (compressed.length > 350000) {
        setErrorMsg('حجم الصورة كبير جداً حتى بعد الضغط، يرجى اختيار صورة أصغر.');
        return;
      }
      setImageData(compressed);
      setErrorMsg('');
    } catch {
      setErrorMsg('تعذر قراءة ملف الصورة، يرجى اختيار صورة بصيغة JPG أو PNG.');
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? 'تعذر إتمام تسجيل الدخول بحساب Google. تأكد من السماح بالنوافذ المنبثقة.'
          : 'حدث خطأ أثناء تسجيل الدخول.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSeedDefaults = async () => {
    if (!user) return;
    setBusy(true);
    setErrorMsg('');
    try {
      await seedStarterCatalogInFirestore(user.uid);
    } catch {
      setErrorMsg('تعذر استيراد الأجهزة الافتراضية، يرجى المحاولة مرة أخرى.');
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isOwner) return;

    const trimmedName = name.trim();
    const numericPrice = Number(price);
    const numericOldPrice = oldPrice.trim() ? Number(oldPrice) : undefined;

    if (trimmedName.length < 2) {
      setErrorMsg('يرجى كتابة اسم المنتج.');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0 || numericPrice > 500000) {
      setErrorMsg('يرجى إدخال سعر صحيح بين 1 و 500,000 ج.م.');
      return;
    }

    const finalImage = imageData.trim() || DEFAULT_IMAGE_BY_CATEGORY[category];
    const finalBrand = brand.trim() || 'Asfora Pro';
    const finalHighlight =
      highlight.trim() || `${CATEGORY_LABELS[category]} احترافي · ضمان عامين`;
    const finalDescription =
      description.trim() ||
      `${trimmedName} — جهاز احترافي أصلي متوفر لدى Asfora beauty tech.`;

    const payload: ProductInput = {
      sku: editingProduct?.sku || `ASF-${Math.floor(1000 + Math.random() * 9000)}`,
      name: trimmedName,
      brand: finalBrand,
      category,
      categoryLabel: CATEGORY_LABELS[category],
      price: numericPrice,
      oldPrice: numericOldPrice,
      stockStatus,
      warrantyMonths: editingProduct?.warrantyMonths ?? 24,
      highlight: finalHighlight,
      description: finalDescription,
      image: finalImage,
      isSvgIllustration: false,
      popularityScore: editingProduct?.popularityScore ?? 95,
      variants: editingProduct?.variants || [
        { id: 'standard', label: 'الإصدار القياسي الأصلي', priceDelta: 0 },
      ],
      specs: editingProduct?.specs || [
        { label: 'الفئة', value: CATEGORY_LABELS[category] },
        { label: 'الضمان', value: '24 شهر استبدال' },
        { label: 'التوفر', value: stockStatus },
      ],
      boxContents: editingProduct?.boxContents || [
        'الجهاز الأصلي في العبوة المغلقة',
        'الملحقات القياسية',
        'شهادة ضمان عامين',
      ],
    };

    setBusy(true);
    setErrorMsg('');
    try {
      if (editingProduct) {
        await updateProductInFirestore(editingProduct.id, payload);
      } else {
        await createProductInFirestore(payload, user.uid);
      }
      resetForm();
    } catch {
      setErrorMsg('تعذر حفظ المنتج. تأكد من اتصالك بالإنترنت وصلاحيات حساب المالك.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    setBusy(true);
    setErrorMsg('');
    try {
      await deleteProductInFirestore(productId);
      if (editingProduct?.id === productId) {
        resetForm();
      }
    } catch {
      setErrorMsg('تعذر حذف المنتج.');
    } finally {
      setBusy(false);
    }
  };

  const handleOrderStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    try {
      await updateOrderStatusInFirestore(orderId, nextStatus);
    } catch {
      setErrorMsg('تعذر تحديث حالة الطلب.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-zinc-950/65 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pm-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-[#FAF9F7] rounded-2xl border border-stone-200 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 px-6 py-4 bg-white border-b border-stone-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Lock className="w-5 h-5 text-[#9A3412] shrink-0" aria-hidden="true" />
            <div>
              <h2 id="pm-title" className="font-display text-base sm:text-lg font-bold text-zinc-900">
                لوحة إدارة المتجر (خاصة بالمالك)
              </h2>
              {isOwner && user?.email && (
                <p className="text-xs text-zinc-500">
                  مسجل الدخول: <span dir="ltr" className="font-mono-num">{user.email}</span>
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {user && (
              <button
                type="button"
                onClick={() => signOutAccount()}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] text-xs font-medium text-zinc-700 hover:text-zinc-900 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>تسجيل الخروج</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق لوحة الإدارة"
              className="w-10 h-10 flex items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-stone-100 cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Auth Gate: Not Signed In */}
        {!authReady ? (
          <div className="p-12 text-center text-sm text-zinc-600">
            جاري التحقق من حالة الحساب...
          </div>
        ) : !user ? (
          <div className="p-8 sm:p-12 max-w-md mx-auto text-center space-y-5">
            <div className="w-14 h-14 rounded-full bg-[#F2EFEA] flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6 text-[#9A3412]" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-zinc-900 mb-2">
                دخول مالك المتجر فقط
              </h3>
              <p className="text-sm text-zinc-600 leading-relaxed">
                سجّل الدخول بحساب Google الخاص بالمالك (<span dir="ltr" className="font-mono-num font-medium">{OWNER_EMAIL}</span>) لتتمكن من إضافة وتعديل المنتجات ومتابعة طلبات العملاء.
              </p>
            </div>

            {authError && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                {authError}
              </p>
            )}

            <button
              type="button"
              disabled={busy}
              onClick={handleGoogleSignIn}
              className="w-full py-3.5 min-h-[46px] bg-zinc-900 hover:bg-zinc-800 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
            >
              {busy ? 'جاري فتح نافذة الدخول...' : 'تسجيل الدخول بحساب Google للمالك'}
            </button>
          </div>
        ) : !isOwner ? (
          /* Auth Gate: Wrong Google Account */
          <div className="p-8 sm:p-12 max-w-md mx-auto text-center space-y-5">
            <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6 text-red-700" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-zinc-900 mb-2">
                حساب غير مصرح له
              </h3>
              <p className="text-sm text-zinc-600 leading-relaxed">
                الحساب الحالي (<span dir="ltr" className="font-mono-num">{user.email}</span>) لا يملك صلاحية إدارة متجر <strong>Asfora beauty tech</strong>. يرجى تسجيل الدخول بحساب المالك المعتمد فقط.
              </p>
            </div>
            <button
              type="button"
              onClick={() => signOutAccount()}
              className="px-6 py-3 min-h-[44px] bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
            >
              تبديل الحساب
            </button>
          </div>
        ) : (
          /* Verified Owner Dashboard */
          <div className="p-6 space-y-6">
            {/* Tabs */}
            <div className="flex items-center gap-2 p-1 bg-[#EFECE6] rounded-lg self-start w-fit">
              <button
                type="button"
                onClick={() => setActiveTab('products')}
                className={`inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs sm:text-sm font-medium rounded-md transition-colors cursor-pointer ${
                  activeTab === 'products'
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                <Package className="w-4 h-4" aria-hidden="true" />
                <span>المنتجات ({firestoreProducts.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('orders')}
                className={`inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs sm:text-sm font-medium rounded-md transition-colors cursor-pointer ${
                  activeTab === 'orders'
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                <span>الطلبات الواردة ({orders.length})</span>
              </button>
            </div>

            {activeTab === 'products' ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Add / Edit Form */}
                <form
                  onSubmit={handleSubmitProduct}
                  className="lg:col-span-5 bg-white rounded-xl border border-stone-200 p-5 space-y-4 self-start"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                    <h3 className="font-display text-sm font-bold text-zinc-900">
                      {editingProduct ? 'تعديل المنتج' : 'نشر منتج جديد للعملاء'}
                    </h3>
                    {editingProduct && (
                      <button
                        type="button"
                        onClick={resetForm}
                        className="text-xs text-[#9A3412] hover:underline cursor-pointer"
                      >
                        إلغاء التعديل
                      </button>
                    )}
                  </div>

                  <div>
                    <label htmlFor="pm-name" className="block text-xs font-semibold text-zinc-800 mb-1">
                      اسم المنتج *
                    </label>
                    <input
                      id="pm-name"
                      type="text"
                      required
                      maxLength={160}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="مثال: مكنة حلاقة VGR 001 احترافية"
                      className="w-full px-3 py-2 min-h-[40px] bg-[#FAF9F7] border border-stone-300 rounded-lg text-sm focus:outline-none focus:border-zinc-900"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="pm-cat" className="block text-xs font-semibold text-zinc-800 mb-1">
                        الفئة *
                      </label>
                      <select
                        id="pm-cat"
                        value={category}
                        onChange={(e) => setCategory(e.target.value as ProductCategory)}
                        className="w-full px-3 py-2 min-h-[40px] bg-[#FAF9F7] border border-stone-300 rounded-lg text-sm focus:outline-none focus:border-zinc-900"
                      >
                        <option value="clippers">مكن حلاقة</option>
                        <option value="dryers">استشوارات</option>
                        <option value="irons">مكاوي شعر</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="pm-brand" className="block text-xs font-semibold text-zinc-800 mb-1">
                        الماركة
                      </label>
                      <input
                        id="pm-brand"
                        type="text"
                        maxLength={80}
                        value={brand}
                        onChange={(e) => setBrand(e.target.value)}
                        placeholder="VGR / Kemei / BaByliss"
                        className="w-full px-3 py-2 min-h-[40px] bg-[#FAF9F7] border border-stone-300 rounded-lg text-sm focus:outline-none focus:border-zinc-900"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="pm-price" className="block text-xs font-semibold text-zinc-800 mb-1">
                        السعر (ج.م) *
                      </label>
                      <input
                        id="pm-price"
                        type="number"
                        min={1}
                        max={500000}
                        required
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder="1500"
                        className="w-full px-3 py-2 min-h-[40px] bg-[#FAF9F7] border border-stone-300 rounded-lg text-sm font-mono-num focus:outline-none focus:border-zinc-900"
                      />
                    </div>

                    <div>
                      <label htmlFor="pm-old-price" className="block text-xs font-semibold text-zinc-800 mb-1">
                        السعر قبل الخصم
                      </label>
                      <input
                        id="pm-old-price"
                        type="number"
                        min={1}
                        max={500000}
                        value={oldPrice}
                        onChange={(e) => setOldPrice(e.target.value)}
                        placeholder="اختياري"
                        className="w-full px-3 py-2 min-h-[40px] bg-[#FAF9F7] border border-stone-300 rounded-lg text-sm font-mono-num focus:outline-none focus:border-zinc-900"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="pm-highlight" className="block text-xs font-semibold text-zinc-800 mb-1">
                      أبرز ميزة (سطر مختصر)
                    </label>
                    <input
                      id="pm-highlight"
                      type="text"
                      maxLength={240}
                      value={highlight}
                      onChange={(e) => setHighlight(e.target.value)}
                      placeholder="مثال: شاشة رقمية · شحن USB-C · بطارية 2000mAh"
                      className="w-full px-3 py-2 min-h-[40px] bg-[#FAF9F7] border border-stone-300 rounded-lg text-sm focus:outline-none focus:border-zinc-900"
                    />
                  </div>

                  <div>
                    <label htmlFor="pm-desc" className="block text-xs font-semibold text-zinc-800 mb-1">
                      الوصف الكامل
                    </label>
                    <textarea
                      id="pm-desc"
                      rows={2}
                      maxLength={2000}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="تفاصيل الجهاز ومميزاته..."
                      className="w-full px-3 py-2 bg-[#FAF9F7] border border-stone-300 rounded-lg text-sm focus:outline-none focus:border-zinc-900"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3 items-end">
                    <div>
                      <label htmlFor="pm-stock" className="block text-xs font-semibold text-zinc-800 mb-1">
                        حالة التوفر
                      </label>
                      <select
                        id="pm-stock"
                        value={stockStatus}
                        onChange={(e) =>
                          setStockStatus(e.target.value as 'متوفر في المخزون' | 'كمية محدودة')
                        }
                        className="w-full px-3 py-2 min-h-[40px] bg-[#FAF9F7] border border-stone-300 rounded-lg text-xs focus:outline-none focus:border-zinc-900"
                      >
                        <option value="متوفر في المخزون">متوفر في المخزون</option>
                        <option value="كمية محدودة">كمية محدودة</option>
                      </select>
                    </div>

                    <label className="inline-flex items-center justify-center gap-2 px-3 py-2 min-h-[40px] bg-[#F2EFEA] hover:bg-[#E7E2DA] border border-stone-300 rounded-lg text-xs font-medium text-zinc-900 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{imageData ? 'تغيير الصورة' : 'رفع صورة الجهاز'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {imageData && (
                    <div className="flex items-center justify-between gap-3 p-2 bg-[#FAF9F7] rounded-lg border border-stone-200">
                      <img
                        src={imageData}
                        alt="معاينة الصورة"
                        className="w-12 h-12 rounded object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setImageData('')}
                        className="text-xs text-red-700 hover:underline cursor-pointer"
                      >
                        إزالة الصورة
                      </button>
                    </div>
                  )}

                  {errorMsg && (
                    <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-2.5">
                      {errorMsg}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 min-h-[44px] bg-zinc-900 hover:bg-zinc-800 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {busy
                        ? 'جاري الحفظ...'
                        : editingProduct
                        ? 'حفظ التعديلات في الموقع'
                        : 'نشر المنتج للعملاء الآن'}
                    </span>
                  </button>
                </form>

                {/* Live Firestore Catalog List */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-display text-sm font-bold text-zinc-900">
                      المنتجات المنشورة للعملاء
                    </h3>

                    {firestoreProducts.length === 0 && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={handleSeedDefaults}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] bg-[#9A3412] hover:bg-[#7C2D12] text-white rounded-lg text-xs font-medium cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>استيراد النماذج الافتراضية للتعديل عليها</span>
                      </button>
                    )}
                  </div>

                  {firestoreProducts.length === 0 ? (
                    <div className="bg-white rounded-xl border border-stone-200 p-8 text-center space-y-2">
                      <p className="text-sm font-semibold text-zinc-900">
                        لم تقم بنشر منتجاتك الخاصة بعد
                      </p>
                      <p className="text-xs text-zinc-500 leading-relaxed">
                        أضف أول منتج من النموذج المجاور، أو استورد النماذج الافتراضية لتعديل أسعارها وصورها. يظهر للعملاء حالياً الكتالوج التعريفي حتى تنشر أول منتج.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {firestoreProducts.map((product) => (
                        <div
                          key={product.id}
                          className="flex items-center justify-between gap-3 p-3 bg-white rounded-xl border border-stone-200"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-14 h-12 rounded-lg bg-[#EFECE6] overflow-hidden shrink-0 flex items-center justify-center">
                              {product.image ? (
                                <img
                                  src={product.image}
                                  alt={product.name}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <span className="font-mono-num text-[10px] text-zinc-500">
                                  {product.sku}
                                </span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-zinc-900 truncate">
                                {product.name}
                              </p>
                              <p className="text-xs text-zinc-500">
                                {product.categoryLabel} ·{' '}
                                <span className="font-mono-num font-medium text-zinc-800">
                                  {formatPrice(product.price)}
                                </span>
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => startEdit(product)}
                              aria-label={`تعديل ${product.name}`}
                              className="p-2 rounded-lg text-zinc-600 hover:text-zinc-900 hover:bg-stone-100 cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleDeleteProduct(product.id)}
                              aria-label={`حذف ${product.name}`}
                              className="p-2 rounded-lg text-zinc-500 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Orders Tab */
              <div className="space-y-4">
                <h3 className="font-display text-sm font-bold text-zinc-900">
                  طلبات العملاء المستلمة
                </h3>
                {orders.length === 0 ? (
                  <div className="bg-white rounded-xl border border-stone-200 p-10 text-center text-sm text-zinc-500">
                    لا توجد طلبات واردة حتى الآن.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {orders.map((order) => (
                      <div
                        key={order.id}
                        className="bg-white rounded-xl border border-stone-200 p-5 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-3 pb-3 border-b border-stone-100">
                          <div>
                            <span className="font-mono-num text-xs font-bold text-[#9A3412]">
                              #{order.orderNumber}
                            </span>
                            <h4 className="text-sm font-bold text-zinc-900 mt-0.5">
                              {order.customerName}
                            </h4>
                          </div>

                          <select
                            value={order.status}
                            onChange={(e) =>
                              handleOrderStatusChange(order.id, e.target.value as OrderStatus)
                            }
                            aria-label={`تغيير حالة الطلب ${order.orderNumber}`}
                            className="px-2.5 py-1.5 bg-[#FAF9F7] border border-stone-300 rounded-lg text-xs font-medium text-zinc-900"
                          >
                            {Object.entries(ORDER_STATUS_LABELS).map(([val, label]) => (
                              <option key={val} value={val}>
                                {label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1 text-xs text-zinc-600">
                          <p>
                            الموبايل:{' '}
                            <a
                              href={`tel:${order.phone}`}
                              dir="ltr"
                              className="font-mono-num font-medium text-zinc-900 underline"
                            >
                              {order.phone}
                            </a>
                          </p>
                          <p>
                            العنوان: {order.governorate} — {order.address}
                          </p>
                          <p>
                            طريقة الدفع:{' '}
                            <span className="font-semibold text-zinc-900">
                              {getPaymentMethodLabel(order.paymentMethod)}
                            </span>
                          </p>
                          {order.notes && <p>ملاحظات: {order.notes}</p>}
                        </div>

                        <div className="pt-2 border-t border-stone-100 space-y-1 text-xs">
                          {order.items.map((item, idx) => (
                            <div key={`${order.id}-${idx}`} className="flex justify-between gap-2">
                              <span className="text-zinc-700">
                                {item.productName} × {item.quantity}
                              </span>
                              <span className="font-mono-num text-zinc-900">
                                {formatPrice(item.unitPrice * item.quantity)}
                              </span>
                            </div>
                          ))}
                          <div className="pt-1.5 flex justify-between text-sm font-bold text-zinc-900">
                            <span>الإجمالي</span>
                            <span className="font-mono-num">{formatPrice(order.total)}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
