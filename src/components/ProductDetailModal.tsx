import { useEffect, useState } from 'react';
import { Check, Minus, Plus, ShieldCheck, Truck, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { formatPrice, type Product, type ProductVariant } from '../data/products';
import ProductStageVisual from './ProductStageVisual';
import {
  buildProductWhatsAppMessage,
  buildWhatsAppUrl,
  WhatsAppIcon,
} from '../utils/whatsapp';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, variant: ProductVariant, quantity: number, openCart?: boolean) => void;
}

export default function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (product) {
      setSelectedVariant(product.variants[0]);
      setQuantity(1);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  const activeVariant = selectedVariant || product?.variants[0] || {
    id: 'default',
    label: 'القياسي',
    priceDelta: 0,
  };
  const unitPrice = product ? product.price + activeVariant.priceDelta : 0;

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-zinc-950/60 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pdp-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#FAF9F7] rounded-2xl border border-stone-200 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
        {/* Top Close Bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-[#FAF9F7]/95 backdrop-blur-sm border-b border-stone-200">
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <span className="font-medium text-[#9A3412]">{product.categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num">{product.sku}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة المنتج"
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg text-zinc-600 hover:text-zinc-900 hover:bg-stone-200/60 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Gallery & Box Contents */}
          <div className="lg:col-span-6 space-y-6">
            <div className="rounded-xl overflow-hidden border border-stone-200">
              <ProductStageVisual product={product} />
            </div>

            <div className="bg-[#F2EFEA] rounded-xl p-5 border border-stone-200/70">
              <h4 className="font-display text-sm font-semibold text-zinc-900 mb-3">
                محتويات العلبة الأصلية
              </h4>
              <ul className="space-y-2 text-sm text-zinc-700">
                {product.boxContents.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#9A3412] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Contiguous Purchase Module & Specs */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div>
              <p className="text-xs font-medium text-zinc-500 mb-1.5">
                {product.brand} · {product.stockStatus}
              </p>

              <h2 id="pdp-title" className="font-display text-2xl font-bold text-zinc-900 leading-snug mb-3">
                {product.name}
              </h2>

              <div className="flex items-baseline gap-3 mb-4">
                <span className="font-mono-num text-2xl font-bold text-zinc-900">
                  {formatPrice(unitPrice)}
                </span>
                {product.oldPrice && (
                  <span className="font-mono-num text-sm text-zinc-400 line-through">
                    {formatPrice(product.oldPrice + activeVariant.priceDelta)}
                  </span>
                )}
              </div>

              <p className="text-sm text-zinc-600 leading-relaxed mb-6">
                {product.description}
              </p>

              {/* Variant Selector */}
              <div className="mb-6">
                <p className="text-xs font-semibold text-zinc-800 mb-2.5">
                  اختر الإصدار / الباقة:
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((variant) => {
                    const isSelected = activeVariant.id === variant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariant(variant)}
                        className={`px-3.5 py-2.5 min-h-[40px] text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-zinc-900 text-white border-zinc-900'
                            : 'bg-white text-zinc-700 border-stone-200 hover:border-zinc-400'
                        }`}
                      >
                        {variant.label}
                        {variant.priceDelta > 0 && ` (+${formatPrice(variant.priceDelta)})`}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quantity & Purchase Actions */}
              <div className="flex flex-wrap items-center gap-3 pb-6 border-b border-stone-200">
                <div className="inline-flex items-center border border-stone-300 bg-white rounded-lg">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="تقليل الكمية"
                    className="w-10 h-11 flex items-center justify-center text-zinc-700 hover:bg-stone-100 rounded-r-lg cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="font-mono-num w-10 text-center text-sm font-semibold text-zinc-900">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="زيادة الكمية"
                    className="w-10 h-11 flex items-center justify-center text-zinc-700 hover:bg-stone-100 rounded-l-lg cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(product, activeVariant, quantity, false);
                    onClose();
                  }}
                  className="flex-1 min-w-[140px] px-5 py-3 min-h-[44px] bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  أضف إلى السلة
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(product, activeVariant, quantity, true);
                    onClose();
                  }}
                  className="px-5 py-3 min-h-[44px] bg-[#9A3412] hover:bg-[#7C2D12] text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  اطلب الآن
                </button>

                <a
                  href={buildWhatsAppUrl(
                    buildProductWhatsAppMessage(product, activeVariant, quantity)
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] bg-[#15803D] hover:bg-[#166534] text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>اطلب هذا الجهاز عبر واتساب</span>
                </a>
              </div>

              {/* Warranty & Delivery Assurances */}
              <div className="grid grid-cols-2 gap-4 py-4 text-xs text-zinc-600">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#9A3412] shrink-0" aria-hidden="true" />
                  <span>ضمان معتمد {product.warrantyMonths} شهر</span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-[#9A3412] shrink-0" aria-hidden="true" />
                  <span>شحن مجاني للطلبات فوق 2,500 ج.م</span>
                </div>
              </div>
            </div>

            {/* Technical Specs Table */}
            <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
              <div className="px-4 py-3 bg-[#F2EFEA] border-b border-stone-200">
                <h4 className="font-display text-xs font-semibold text-zinc-900">
                  المواصفات الفنية
                </h4>
              </div>
              <dl className="divide-y divide-stone-100 text-xs">
                {product.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="px-4 py-2.5 flex items-center justify-between gap-4"
                  >
                    <dt className="text-zinc-500">{spec.label}</dt>
                    <dd className="font-medium text-zinc-900 text-left tabular-nums">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
