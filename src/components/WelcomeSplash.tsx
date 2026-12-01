import { useEffect } from 'react';
import { ArrowLeft, MapPin, Phone, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import BrandLogo from './BrandLogo';
import PartnerBrandMarks from './PartnerBrandMarks';

interface WelcomeSplashProps {
  isOpen: boolean;
  onEnterStore: () => void;
}

export default function WelcomeSplash({ isOpen, onEnterStore }: WelcomeSplashProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onEnterStore();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onEnterStore]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-zinc-950/75 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="welcome-splash-title"
          onClick={onEnterStore}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-lg bg-[#FAF9F7] rounded-2xl border border-stone-200 shadow-2xl overflow-hidden text-center"
            onClick={(e) => e.stopPropagation()}
          >
        <button
          type="button"
          onClick={onEnterStore}
          aria-label="إغلاق الترحيب والدخول للمتجر"
          className="absolute top-4 left-4 w-10 h-10 flex items-center justify-center rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Top Dark Welcome Crest */}
        <div className="bg-[#18181B] px-6 pt-9 pb-7 flex flex-col items-center">
          <div className="w-24 h-24 rounded-full overflow-hidden bg-white border-2 border-[#D97706]/60 shadow-lg mb-4 flex items-center justify-center">
            <img
              src="/assets/aistudio/IMG_3574_65b7d8f6.jpeg"
              alt="شعار Asfora beauty tech"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center scale-[1.08]"
            />
          </div>

          <p className="text-xs font-medium text-[#F59E0B] mb-1.5">
            أهلاً وسهلاً بكم
          </p>

          <h2
            id="welcome-splash-title"
            className="font-display text-2xl sm:text-3xl font-bold text-white leading-snug"
          >
            مرحباً بكم في <span dir="ltr" className="text-[#F59E0B]">Asfora beauty tech</span>
          </h2>

          <p className="text-xs text-zinc-400 mt-3 mb-2.5">
            العلامات الأصلية المعتمدة بالمتجر
          </p>

          <PartnerBrandMarks variant="dark" size="sm" className="w-full" />
        </div>

        {/* Welcome Message & Store Entry */}
        <div className="px-6 sm:px-8 py-6 space-y-5">
          <p className="text-sm sm:text-base text-zinc-700 leading-relaxed">
            وجهتكم المتخصصة لأحدث ماكينات الحلاقة الاحترافية، الاستشوارات الأيونية، ومكاوي الشعر الأصلية بضمان عامين وشحن لجميع المحافظات.
          </p>

          <div className="bg-[#F2EFEA] rounded-xl p-4 border border-stone-200/80 space-y-2 text-xs text-zinc-700">
            <div className="flex items-center justify-center gap-2">
              <MapPin className="w-4 h-4 text-[#9A3412] shrink-0" aria-hidden="true" />
              <span>٢ شارع سنان باشا، المنشية، بجوار كبدة أبو حلمي — الإسكندرية</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <Phone className="w-4 h-4 text-[#9A3412] shrink-0" aria-hidden="true" />
              <span dir="ltr" className="font-mono-num font-medium">
                +20 103 342 7909
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onEnterStore}
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 min-h-[46px] bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
          >
            <span>دخول المتجر وتصفح المنتجات</span>
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          </button>

          <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] text-zinc-500">
            <BrandLogo size="sm" />
            <span>جودة أصلية · دفع عند الاستلام · <span dir="ltr">InstaPay</span> · <span dir="ltr">Vodafone Cash</span></span>
          </div>
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
