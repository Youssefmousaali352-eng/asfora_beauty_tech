import { ArrowDownLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { HERO_IMAGE } from '../data/products';
import BrandLogo from './BrandLogo';
import PartnerBrandMarks, {
  KemeiMark,
  SokanyMark,
  VgrMark,
  type PartnerBrandId,
} from './PartnerBrandMarks';
import { PaymentMethodsRow } from './PaymentMethodMarks';

interface HeroProps {
  onExploreCatalog: () => void;
  onJumpToGuarantee: () => void;
  onSelectBrand: (brand: PartnerBrandId) => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function Hero({
  onExploreCatalog,
  onJumpToGuarantee,
  onSelectBrand,
}: HeroProps) {
  return (
    <section id="top" className="border-b border-stone-200/80 bg-[#FAF9F7]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10 lg:pt-8 lg:pb-14">
        {/* Prominent Storefront Welcome Sign */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
          className="mb-6 bg-[#18181B] text-[#FAF9F7] rounded-xl px-5 py-4 sm:px-7 sm:py-5 border border-zinc-800"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <BrandLogo size="lg" />
              <div>
                <p className="font-display text-lg sm:text-xl font-bold text-white leading-snug">
                  مرحباً بكم في <span dir="ltr" className="text-[#F59E0B]">Asfora beauty tech</span>
                </p>
                <p className="text-xs sm:text-sm text-zinc-300 mt-1">
                  تكنولوجيا الجمال وأدوات الحلاقة والتصفيف الاحترافية — المنشية، الإسكندرية
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs text-zinc-300 shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0 border-zinc-800">
              <span>توصيل لجميع المحافظات</span>
              <span aria-hidden="true" className="text-zinc-600">·</span>
              <a
                href="tel:+201033427909"
                dir="ltr"
                className="font-mono-num text-[#F59E0B] hover:text-amber-300 transition-colors"
              >
                +20 103 342 7909
              </a>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-zinc-800/90 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <p className="text-xs font-medium text-zinc-300 shrink-0">
              موزع أجهزة العلامات الأصلية:
            </p>
            <PartnerBrandMarks
              variant="dark"
              size="md"
              onSelectBrand={onSelectBrand}
              className="w-full lg:w-auto lg:min-w-[480px]"
            />
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Editorial Copy Column */}
          <motion.div
            initial={{ opacity: 0.85, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.05, ease: EASE_OUT_EXPO }}
            className="lg:col-span-5 flex flex-col justify-between bg-[#F2EFEA] rounded-xl p-6 sm:p-8 lg:p-10 border border-stone-200/70"
          >
            <div>
              <div
                dir="ltr"
                className="flex flex-wrap items-center justify-end gap-4 pb-4 mb-5 border-b border-stone-300/70"
                aria-label="SOKANY, VGR, KEMEI"
              >
                <button
                  type="button"
                  onClick={() => onSelectBrand('SOKANY')}
                  className="hover:opacity-75 transition-opacity cursor-pointer"
                  title="تصفح منتجات SOKANY"
                >
                  <SokanyMark variant="light" size="sm" />
                </button>
                <span aria-hidden="true" className="text-stone-400">·</span>
                <button
                  type="button"
                  onClick={() => onSelectBrand('VGR')}
                  className="hover:opacity-75 transition-opacity cursor-pointer"
                  title="تصفح منتجات VGR"
                >
                  <VgrMark variant="light" size="sm" />
                </button>
                <span aria-hidden="true" className="text-stone-400">·</span>
                <button
                  type="button"
                  onClick={() => onSelectBrand('KEMEI')}
                  className="hover:opacity-75 transition-opacity cursor-pointer"
                  title="تصفح منتجات KEMEI"
                >
                  <KemeiMark variant="light" size="sm" />
                </button>
              </div>

              <p className="text-xs font-medium text-[#9A3412] mb-3">
                أجهزة أصلية للصالونات والاستخدام المنزلي
              </p>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-bold leading-[1.2] text-zinc-900 mb-5">
                أدوات حلاقة وتصفيف بمستوى الصالونات العالمية
              </h1>

              <p className="text-base text-zinc-600 leading-relaxed max-w-md mb-8">
                تشكيلة مختارة من ماكينات الحلاقة المعدنية، الاستشوارات الأيونية فائقة السرعة، ومكاوي السيراميك والتيتانيوم المصممة للعمل المتواصل في الصالون والمنزل.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={onExploreCatalog}
                className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3412]"
              >
                <span>تصفح التشكيلة</span>
                <ArrowDownLeft className="w-4 h-4" aria-hidden="true" />
              </motion.button>

              <button
                type="button"
                onClick={onJumpToGuarantee}
                className="px-4 py-3 min-h-[44px] text-sm font-medium text-zinc-700 hover:text-zinc-900 underline underline-offset-8 decoration-stone-300 hover:decoration-[#9A3412] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                شروط الضمان والتجهيز
              </button>
            </div>
          </motion.div>

          {/* Dominant 16:9 Studio Hero Visual */}
          <motion.div
            initial={{ opacity: 0.85, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1, ease: EASE_OUT_EXPO }}
            className="lg:col-span-7 group relative rounded-xl overflow-hidden bg-[#E9E4DC] border border-stone-200/70 min-h-[280px] sm:min-h-[360px]"
          >
            <img
              src={HERO_IMAGE}
              alt="تشكيلة Asfora beauty tech: ماكينة حلاقة احترافية، استشوار أيوني، ومكواة شعر تيتانيوم على سطح رخام طبيعي"
              referrerPolicy="no-referrer"
              className="w-full h-full lg:h-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.025]"
            />
          </motion.div>
        </div>

        {/* Full-Width 4-Column Trust & Terms Strip */}
        <div className="mt-8 pt-6 border-t border-stone-200/80 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-sm font-semibold text-zinc-900">ضمان حقيقي عامين</p>
            <p className="text-xs text-zinc-500 mt-1">استبدال فوري ضد عيوب الصناعة والمحرك</p>
          </div>
          <div>
            <p className="text-sm font-semibold text-zinc-900">شحن مجاني فوق 2,500 ج.م</p>
            <p className="text-xs text-zinc-500 mt-1">توصيل سريع خلال 2 إلى 4 أيام لجميع المحافظات</p>
          </div>
          <div>
            <p className="text-sm font-semibold text-zinc-900">طرق دفع متنوعة</p>
            <p className="text-xs text-zinc-500 mt-1">
              عند الاستلام أو عبر <span dir="ltr" className="font-medium">InstaPay · Vodafone Cash</span>
            </p>
            <PaymentMethodsRow variant="light" className="mt-2" />
          </div>
          <div>
            <p className="text-sm font-semibold text-zinc-900">أجهزة أصلية 100٪</p>
            <p className="text-xs text-zinc-500 mt-1">
              منتجات <span dir="ltr" className="font-medium">SOKANY · VGR · KEMEI</span> للصالونات
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
