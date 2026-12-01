import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Copy,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  formatPrice,
  GOVERNORATES,
  type Product,
  type ProductVariant,
} from '../data/products';
import { submitOrderToFirestore } from '../services/firestoreStore';
import {
  buildCartWhatsAppMessage,
  buildWhatsAppUrl,
  WhatsAppIcon,
} from '../utils/whatsapp';
import {
  getPaymentMethodLabel,
  InstaPayMark,
  PaymentMethodsRow,
  STORE_PAYMENT_NUMBER,
  VodafoneCashMark,
  type PaymentMethod,
} from './PaymentMethodMarks';

export interface CartItem {
  key: string;
  product: Product;
  variant: ProductVariant;
  quantity: number;
}

interface SubmittedOrder {
  orderNumber: string;
  customerName: string;
  phone: string;
  governorate: string;
  address: string;
  notes: string;
  paymentMethod: PaymentMethod;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
  createdAt: string;
}

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
}

const FREE_SHIPPING_THRESHOLD = 2500;
const STANDARD_SHIPPING_FEE = 65;

export default function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmed'>('cart');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [governorate, setGovernorate] = useState('الإسكندرية');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<SubmittedOrder | null>(null);
  const [copiedReceipt, setCopiedReceipt] = useState(false);
  const [copiedPaymentNumber, setCopiedPaymentNumber] = useState(false);

  const handleCopyPaymentNumber = () => {
    navigator.clipboard?.writeText(STORE_PAYMENT_NUMBER);
    setCopiedPaymentNumber(true);
    window.setTimeout(() => setCopiedPaymentNumber(false), 2000);
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && items.length === 0 && step === 'checkout') {
      setStep('cart');
    }
  }, [isOpen, items.length, step]);

  const subtotal = items.reduce(
    (sum, item) => sum + (item.product.price + item.variant.priceDelta) * item.quantity,
    0
  );
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const total = subtotal + shipping;
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = customerName.trim();
    const trimmedPhone = phone.trim();
    const trimmedAddress = address.trim();

    if (trimmedName.length < 3) {
      setFormError('يرجى إدخال الاسم الكامل بشكل صحيح.');
      return;
    }
    if (!/^01[0125][0-9]{8}$/.test(trimmedPhone)) {
      setFormError('يرجى إدخال رقم موبايل مصري صحيح مكون من 11 رقم (مثال: 01012345678).');
      return;
    }
    if (trimmedAddress.length < 6) {
      setFormError('يرجى كتابة العنوان بالتفصيل (الشارع، رقم العقار، علامة مميزة).');
      return;
    }

    setFormError('');
    setIsSubmitting(true);
    const orderNumber = `NS-${Math.floor(1040 + Math.random() * 8900)}`;

    try {
      await submitOrderToFirestore({
        orderNumber,
        customerName: trimmedName,
        phone: trimmedPhone,
        governorate,
        address: trimmedAddress,
        notes: notes.trim(),
        paymentMethod,
        items: items.map((item) => ({
          productId: item.product.id,
          productName: item.product.name,
          variantLabel: item.variant.label,
          unitPrice: item.product.price + item.variant.priceDelta,
          quantity: item.quantity,
        })),
        subtotal,
        shipping,
        total,
      });

      const orderRecord: SubmittedOrder = {
        orderNumber,
        customerName: trimmedName,
        phone: trimmedPhone,
        governorate,
        address: trimmedAddress,
        notes: notes.trim(),
        paymentMethod,
        items: [...items],
        subtotal,
        shipping,
        total,
        createdAt: new Date().toLocaleTimeString('ar-EG', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      setConfirmedOrder(orderRecord);
      onClearCart();
      setStep('confirmed');
    } catch {
      setFormError('تعذر إرسال الطلب حالياً. يرجى المحاولة مرة أخرى أو الاتصال على 01033427909.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopySummary = () => {
    if (!confirmedOrder) return;
    const lines = [
      `طلب جديد #${confirmedOrder.orderNumber} - Asfora beauty tech`,
      `الاسم: ${confirmedOrder.customerName}`,
      `الموبايل: ${confirmedOrder.phone}`,
      `العنوان: ${confirmedOrder.governorate} - ${confirmedOrder.address}`,
      `طريقة الدفع: ${getPaymentMethodLabel(confirmedOrder.paymentMethod)}`,
      'المنتجات:',
      ...confirmedOrder.items.map(
        (i) =>
          `- ${i.product.name} (${i.variant.label}) × ${i.quantity} = ${formatPrice(
            (i.product.price + i.variant.priceDelta) * i.quantity
          )}`
      ),
      `الإجمالي النهائي: ${formatPrice(confirmedOrder.total)}`,
    ];
    navigator.clipboard?.writeText(lines.join('\n'));
    setCopiedReceipt(true);
    window.setTimeout(() => setCopiedReceipt(false), 2000);
  };

  const handleResetAndClose = () => {
    setStep('cart');
    setConfirmedOrder(null);
    setCustomerName('');
    setPhone('');
    setAddress('');
    setNotes('');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex justify-end bg-zinc-950/50 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="سلة المشتريات وإرسال الطلب"
          onClick={onClose}
        >
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-md bg-[#FAF9F7] h-full flex flex-col border-r border-stone-200 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
        {/* Drawer Header */}
        <div className="px-6 py-4 bg-white border-b border-stone-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="العودة إلى السلة"
                className="p-1.5 rounded-lg text-zinc-600 hover:bg-stone-100 cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-display text-base font-bold text-zinc-900">
              {step === 'cart' && 'سلة المشتريات'}
              {step === 'checkout' && 'ملخص الطلب وبيانات التواصل'}
              {step === 'confirmed' && 'تأكيد استلام الطلب'}
            </h2>
          </div>

          <button
            type="button"
            onClick={step === 'confirmed' ? handleResetAndClose : onClose}
            aria-label="إغلاق السلة"
            className="w-10 h-10 flex items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-stone-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step 1: Cart Items */}
        {step === 'cart' && (
          <>
            {/* Free Shipping Progress */}
            {items.length > 0 && (
              <div className="px-6 py-3 bg-[#F2EFEA] border-b border-stone-200 text-xs">
                {remainingForFreeShipping > 0 ? (
                  <p className="text-zinc-700">
                    أضف منتجات بقيمة{' '}
                    <span className="font-mono-num font-semibold text-[#9A3412]">
                      {formatPrice(remainingForFreeShipping)}
                    </span>{' '}
                    للحصول على شحن مجاني.
                  </p>
                ) : (
                  <p className="text-emerald-800 font-medium">
                    مبروك، طلبك مؤهل للشحن المجاني لجميع المحافظات.
                  </p>
                )}
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-14 h-14 rounded-full bg-[#F2EFEA] flex items-center justify-center mb-4">
                    <ShoppingBag className="w-6 h-6 text-zinc-500" aria-hidden="true" />
                  </div>
                  <p className="font-display text-base font-semibold text-zinc-900 mb-1.5">
                    سلة المشتريات فارغة حالياً
                  </p>
                  <p className="text-sm text-zinc-500 max-w-xs mb-6">
                    تصفح ماكينات الحلاقة والاستشوارات ومكاوي الشعر وأضف ما يناسبك لإرسال طلبك مباشرة.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-5 py-2.5 min-h-[42px] bg-zinc-900 text-white text-sm font-medium rounded-lg hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    تصفح الأجهزة
                  </button>
                </div>
              ) : (
                items.map((item) => {
                  const unitPrice = item.product.price + item.variant.priceDelta;
                  return (
                    <div
                      key={item.key}
                      className="flex gap-4 p-4 bg-white rounded-xl border border-stone-200/80"
                    >
                      <div className="w-20 h-20 rounded-lg bg-[#EFECE6] overflow-hidden shrink-0 flex items-center justify-center">
                        {item.product.image ? (
                          <img
                            src={item.product.image}
                            alt={item.product.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="font-mono-num text-[10px] text-zinc-500 px-1 text-center">
                            {item.product.sku}
                          </span>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-zinc-900 leading-snug">
                            {item.product.name}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.key)}
                            aria-label={`حذف ${item.product.name}`}
                            className="text-zinc-400 hover:text-red-700 p-1 cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <p className="text-xs text-zinc-500 mt-1">{item.variant.label}</p>

                        <div className="mt-3 flex items-center justify-between gap-3">
                          <div className="inline-flex items-center border border-stone-200 rounded-lg bg-[#FAF9F7]">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.key, -1)}
                              aria-label="تقليل الكمية"
                              className="w-8 h-8 flex items-center justify-center text-zinc-700 hover:bg-stone-200/60 rounded-r-lg cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="font-mono-num w-8 text-center text-xs font-semibold text-zinc-900">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.key, 1)}
                              aria-label="زيادة الكمية"
                              className="w-8 h-8 flex items-center justify-center text-zinc-700 hover:bg-stone-200/60 rounded-l-lg cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <span className="font-mono-num text-sm font-semibold text-zinc-900">
                            {formatPrice(unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {items.length > 0 && (
              <div className="p-6 bg-white border-t border-stone-200 space-y-4">
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between text-zinc-600">
                    <span>المجموع الفرعي</span>
                    <span className="font-mono-num">{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex items-center justify-between text-zinc-600">
                    <span>مصاريف الشحن</span>
                    <span className="font-mono-num">
                      {shipping === 0 ? 'مجاني' : formatPrice(shipping)}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-base font-bold text-zinc-900">
                    <span>الإجمالي</span>
                    <span className="font-mono-num">{formatPrice(total)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="w-full py-3.5 min-h-[46px] bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
                >
                  متابعة وإرسال ملخص الطلب
                </button>

                <a
                  href={buildWhatsAppUrl(
                    buildCartWhatsAppMessage(items, subtotal, shipping, total)
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-3 min-h-[44px] bg-[#15803D] hover:bg-[#166534] text-white text-sm font-medium rounded-lg transition-colors"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>اطلب سريعاً عبر واتساب</span>
                </a>

                <div className="pt-1 flex items-center justify-between gap-2 text-[11px] text-zinc-500">
                  <span>طرق الدفع المتاحة: عند الاستلام أو</span>
                  <PaymentMethodsRow variant="light" />
                </div>
              </div>
            )}
          </>
        )}

        {/* Step 2: Integrated Contact & Order Summary Form */}
        {step === 'checkout' && (
          <form onSubmit={handleSubmitOrder} className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {/* Compact Order Summary Preview */}
              <div className="bg-white rounded-xl border border-stone-200 p-4">
                <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-stone-100">
                  <span className="text-xs font-semibold text-zinc-900">
                    ملخص المنتجات ({items.reduce((acc, i) => acc + i.quantity, 0)})
                  </span>
                  <span className="font-mono-num text-sm font-bold text-[#9A3412]">
                    {formatPrice(total)}
                  </span>
                </div>
                <ul className="space-y-1.5 text-xs text-zinc-600">
                  {items.map((item) => (
                    <li key={item.key} className="flex items-center justify-between gap-2">
                      <span className="truncate">
                        {item.product.name} × {item.quantity}
                      </span>
                      <span className="font-mono-num shrink-0">
                        {formatPrice((item.product.price + item.variant.priceDelta) * item.quantity)}
                      </span>
                    </li>
                  ))}
                  <li className="flex items-center justify-between gap-2 pt-1 text-zinc-500">
                    <span>الشحن</span>
                    <span className="font-mono-num">
                      {shipping === 0 ? 'مجاني' : formatPrice(shipping)}
                    </span>
                  </li>
                </ul>
              </div>

              {/* Contact Details Form */}
              <div className="space-y-4">
                <div>
                  <label htmlFor="order-name" className="block text-xs font-semibold text-zinc-800 mb-1.5">
                    الاسم الكامل *
                  </label>
                  <input
                    id="order-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="مثال: أحمد محمود حسن"
                    className="w-full px-3.5 py-2.5 min-h-[42px] bg-white border border-stone-300 rounded-lg text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900"
                  />
                </div>

                <div>
                  <label htmlFor="order-phone" className="block text-xs font-semibold text-zinc-800 mb-1.5">
                    رقم الموبايل / واتساب *
                  </label>
                  <input
                    id="order-phone"
                    type="tel"
                    required
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="01012345678"
                    className="w-full px-3.5 py-2.5 min-h-[42px] bg-white border border-stone-300 rounded-lg text-sm text-right font-mono-num text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900"
                  />
                </div>

                <div>
                  <label htmlFor="order-gov" className="block text-xs font-semibold text-zinc-800 mb-1.5">
                    المحافظة *
                  </label>
                  <select
                    id="order-gov"
                    value={governorate}
                    onChange={(e) => setGovernorate(e.target.value)}
                    className="w-full px-3.5 py-2.5 min-h-[42px] bg-white border border-stone-300 rounded-lg text-sm text-zinc-900 focus:outline-none focus:border-zinc-900"
                  >
                    {GOVERNORATES.map((gov) => (
                      <option key={gov} value={gov}>
                        {gov}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="order-address" className="block text-xs font-semibold text-zinc-800 mb-1.5">
                    العنوان بالتفصيل *
                  </label>
                  <textarea
                    id="order-address"
                    required
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="المدينة، اسم الشارع، رقم العمارة، الدور..."
                    className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-lg text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900"
                  />
                </div>

                <div>
                  <span className="block text-xs font-semibold text-zinc-800 mb-2">
                    طريقة الدفع المفضلة
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('cod')}
                      className={`px-3 py-2.5 min-h-[44px] text-xs font-medium rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                        paymentMethod === 'cod'
                          ? 'bg-zinc-900 text-white border-zinc-900'
                          : 'bg-white text-zinc-700 border-stone-300 hover:border-zinc-400'
                      }`}
                    >
                      الدفع عند الاستلام
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('instapay')}
                      aria-label="الدفع عبر InstaPay"
                      className={`px-3 py-2.5 min-h-[44px] text-xs font-medium rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                        paymentMethod === 'instapay'
                          ? 'bg-violet-50 text-zinc-900 border-violet-600 ring-1 ring-violet-600'
                          : 'bg-white text-zinc-900 border-stone-300 hover:border-violet-400'
                      }`}
                    >
                      <InstaPayMark className="h-4 w-auto" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('vodafone_cash')}
                      aria-label="الدفع عبر Vodafone Cash"
                      className={`px-3 py-2.5 min-h-[44px] text-xs font-medium rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                        paymentMethod === 'vodafone_cash'
                          ? 'bg-red-50 text-zinc-900 border-red-600 ring-1 ring-red-600'
                          : 'bg-white text-zinc-900 border-stone-300 hover:border-red-400'
                      }`}
                    >
                      <VodafoneCashMark className="h-4 w-auto" />
                    </button>
                  </div>

                  {(paymentMethod === 'instapay' || paymentMethod === 'vodafone_cash') && (
                    <div
                      className={`mt-3 rounded-xl p-3.5 border text-xs space-y-2 ${
                        paymentMethod === 'instapay'
                          ? 'bg-violet-50/70 border-violet-200 text-zinc-800'
                          : 'bg-red-50/70 border-red-200 text-zinc-800'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-zinc-900">
                          {paymentMethod === 'instapay'
                            ? 'بيانات التحويل عبر InstaPay:'
                            : 'بيانات التحويل عبر Vodafone Cash:'}
                        </span>
                        {paymentMethod === 'instapay' ? (
                          <InstaPayMark className="h-3.5 w-auto" />
                        ) : (
                          <VodafoneCashMark className="h-3.5 w-auto" />
                        )}
                      </div>
                      <p className="text-zinc-600 leading-relaxed">
                        {paymentMethod === 'instapay'
                          ? 'حوّل إجمالي الطلب عبر تطبيق InstaPay على رقم المتجر، ثم أرسل صورة التحويل على واتساب لتأكيد الشحن الفوري.'
                          : 'حوّل إجمالي الطلب لمحفظة فودافون كاش على رقم المتجر، ثم أرسل صورة التحويل على واتساب لتأكيد الشحن.'}
                      </p>
                      <div className="flex items-center justify-between gap-2 bg-white rounded-lg border border-stone-200 px-3 py-2">
                        <span dir="ltr" className="font-mono-num text-sm font-bold text-zinc-900">
                          {STORE_PAYMENT_NUMBER}
                        </span>
                        <button
                          type="button"
                          onClick={handleCopyPaymentNumber}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-zinc-900 hover:bg-zinc-800 text-white text-[11px] font-medium cursor-pointer"
                        >
                          <Copy className="w-3 h-3" aria-hidden="true" />
                          <span>{copiedPaymentNumber ? 'تم النسخ' : 'نسخ الرقم'}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label htmlFor="order-notes" className="block text-xs font-semibold text-zinc-800 mb-1.5">
                    ملاحظات إضافية (اختياري)
                  </label>
                  <input
                    id="order-notes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="مواعيد التوصيل المفضلة أو طلب فاتورة ضريبية للصالون"
                    className="w-full px-3.5 py-2.5 min-h-[42px] bg-white border border-stone-300 rounded-lg text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900"
                  />
                </div>

                {formError && (
                  <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                    {formError}
                  </p>
                )}
              </div>
            </div>

            <div className="p-6 bg-white border-t border-stone-200 space-y-2.5">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 min-h-[46px] bg-[#9A3412] hover:bg-[#7C2D12] disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
              >
                {isSubmitting ? 'جاري إرسال الطلب...' : `إرسال الطلب الآن (${formatPrice(total)})`}
              </button>

              <a
                href={buildWhatsAppUrl(
                  buildCartWhatsAppMessage(items, subtotal, shipping, total, {
                    customerName,
                    phone,
                    governorate,
                    address,
                    paymentMethod,
                    notes,
                  })
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3 min-h-[44px] bg-[#15803D] hover:bg-[#166534] text-white text-sm font-medium rounded-lg transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>أو إرسال البيانات والطلب على واتساب</span>
              </a>
            </div>
          </form>
        )}

        {/* Step 3: Confirmed Receipt Summary */}
        {step === 'confirmed' && confirmedOrder && (
          <div className="flex-1 overflow-y-auto px-6 py-6 flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              <div className="bg-emerald-950/5 border border-emerald-900/15 rounded-xl p-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-800 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-mono-num text-emerald-900 font-semibold">
                      طلب رقم #{confirmedOrder.orderNumber} · {confirmedOrder.createdAt}
                    </p>
                    <h3 className="font-display text-lg font-bold text-zinc-900 mt-1">
                      تم إرسال طلبك بنجاح — جاري التجهيز للشحن
                    </h3>
                    <p className="text-xs text-zinc-600 mt-1.5 leading-relaxed">
                      سيتواصل معك فريق المبيعات خلال ساعتين لتأكيد الموعد قبل خروج المندوب.
                    </p>
                  </div>
                </div>
              </div>

              {/* Customer Contact Receipt */}
              <div className="bg-white rounded-xl border border-stone-200 p-4 space-y-2 text-xs">
                <h4 className="font-display text-xs font-semibold text-zinc-900 pb-2 border-b border-stone-100">
                  بيانات العميل والتوصيل
                </h4>
                <div className="flex justify-between gap-2">
                  <span className="text-zinc-500">الاسم:</span>
                  <span className="font-medium text-zinc-900">{confirmedOrder.customerName}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-zinc-500">الموبايل:</span>
                  <span className="font-mono-num font-medium text-zinc-900">{confirmedOrder.phone}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-zinc-500">العنوان:</span>
                  <span className="font-medium text-zinc-900 text-left">
                    {confirmedOrder.governorate}، {confirmedOrder.address}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-zinc-500">طريقة الدفع:</span>
                  <span className="font-medium text-zinc-900">
                    {getPaymentMethodLabel(confirmedOrder.paymentMethod)}
                  </span>
                </div>
              </div>

              {(confirmedOrder.paymentMethod === 'instapay' ||
                confirmedOrder.paymentMethod === 'vodafone_cash') && (
                <div className="bg-[#F2EFEA] rounded-xl border border-stone-200 p-4 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-zinc-900">
                      إتمام التحويل ({getPaymentMethodLabel(confirmedOrder.paymentMethod)})
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyPaymentNumber}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white border border-stone-300 text-zinc-800 text-[11px] font-medium hover:border-zinc-900 cursor-pointer"
                    >
                      <Copy className="w-3 h-3" aria-hidden="true" />
                      <span>{copiedPaymentNumber ? 'تم النسخ' : STORE_PAYMENT_NUMBER}</span>
                    </button>
                  </div>
                  <p className="text-zinc-600 leading-relaxed">
                    برجاء تحويل مبلغ{' '}
                    <span className="font-mono-num font-bold text-zinc-900">
                      {formatPrice(confirmedOrder.total)}
                    </span>{' '}
                    على رقم <span dir="ltr" className="font-mono-num font-semibold">{STORE_PAYMENT_NUMBER}</span> وإرسال صورة الإيصال عبر واتساب بالأسفل.
                  </p>
                </div>
              )}

              {/* Itemized Order Receipt */}
              <div className="bg-white rounded-xl border border-stone-200 p-4 space-y-2.5 text-xs">
                <h4 className="font-display text-xs font-semibold text-zinc-900 pb-2 border-b border-stone-100">
                  ملخص الطلب النهائي
                </h4>
                {confirmedOrder.items.map((item) => (
                  <div key={item.key} className="flex justify-between gap-2 text-zinc-700">
                    <span>
                      {item.product.name} ({item.variant.label}) × {item.quantity}
                    </span>
                    <span className="font-mono-num shrink-0 font-medium">
                      {formatPrice((item.product.price + item.variant.priceDelta) * item.quantity)}
                    </span>
                  </div>
                ))}
                <div className="pt-2.5 border-t border-stone-100 flex justify-between text-sm font-bold text-zinc-900">
                  <span>الإجمالي المستحق</span>
                  <span className="font-mono-num">{formatPrice(confirmedOrder.total)}</span>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <a
                href={buildWhatsAppUrl(
                  buildCartWhatsAppMessage(
                    confirmedOrder.items,
                    confirmedOrder.subtotal,
                    confirmedOrder.shipping,
                    confirmedOrder.total,
                    confirmedOrder
                  )
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 min-h-[46px] bg-[#15803D] hover:bg-[#166534] text-white text-sm font-medium rounded-lg transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>إرسال تأكيد الطلب عبر واتساب</span>
              </a>

              <button
                type="button"
                onClick={handleCopySummary}
                className="w-full inline-flex items-center justify-center gap-2 py-3 min-h-[44px] bg-white border border-stone-300 hover:border-zinc-900 text-zinc-900 text-sm font-medium rounded-lg transition-colors cursor-pointer"
              >
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>{copiedReceipt ? 'تم نسخ ملخص الطلب' : 'نسخ ملخص الطلب'}</span>
              </button>

              <button
                type="button"
                onClick={handleResetAndClose}
                className="w-full py-3 min-h-[44px] bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
              >
                العودة للمتجر
              </button>
            </div>
          </div>
        )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
