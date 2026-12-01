import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { formatPrice, type Product } from '../data/products';
import ProductStageVisual from './ProductStageVisual';

interface ProductCardProps {
  product: Product;
  index?: number;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function ProductCard({
  product,
  index = 0,
  onSelectProduct,
  onQuickAdd,
}: ProductCardProps) {
  const [justAdded, setJustAdded] = useState(false);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    onQuickAdd(product);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <motion.article
      initial={{ opacity: 0.85, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      whileHover={{ y: -4 }}
      transition={{
        duration: 0.32,
        delay: Math.min(index * 0.045, 0.22),
        ease: EASE_OUT_EXPO,
      }}
      onClick={() => onSelectProduct(product)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelectProduct(product);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`عرض تفاصيل ${product.name}`}
      className="group flex flex-col bg-white rounded-xl border border-stone-200/90 overflow-hidden transition-shadow duration-200 hover:shadow-md cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3412]"
    >
      {/* Product Stage (~65% height) */}
      <ProductStageVisual product={product} />

      {/* Product Body */}
      <div className="flex flex-col flex-1 justify-between p-5">
        <div>
          {/* Clean Unboxed Metadata (Zero Pills) */}
          <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 mb-2">
            <div className="flex items-center gap-1.5 truncate">
              <span className="font-medium text-[#9A3412]">{product.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{product.brand}</span>
            </div>
            <span className="shrink-0 text-zinc-600">
              {product.stockStatus === 'كمية محدودة' ? 'كمية محدودة' : 'متوفر'}
            </span>
          </div>

          <h3 className="font-display text-base font-semibold text-zinc-900 leading-snug mb-2 group-hover:text-[#9A3412] transition-colors">
            {product.name}
          </h3>

          <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed mb-4 line-clamp-2">
            {product.highlight}
          </p>
        </div>

        {/* Baseline Price & Quick-Add Action */}
        <div className="pt-4 border-t border-stone-100 flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2">
            <span className="font-mono-num text-base font-semibold text-zinc-900">
              {formatPrice(product.price)}
            </span>
            {product.oldPrice && (
              <span className="font-mono-num text-xs text-zinc-400 line-through">
                {formatPrice(product.oldPrice)}
              </span>
            )}
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={handleQuickAdd}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3412] ${
              justAdded
                ? 'bg-emerald-800 text-white'
                : 'bg-zinc-900 hover:bg-zinc-800 text-white'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>تمت الإضافة</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>أضف للسلة</span>
              </>
            )}
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}
