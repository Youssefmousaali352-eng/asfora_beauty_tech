import type { ProductCategory } from '../data/products';
import BrandLogo from './BrandLogo';
import { buildGeneralInquiryMessage, buildWhatsAppUrl } from '../utils/whatsapp';
import { STORE_GOOGLE_MAPS_LINK } from './StoreLocationMap';

interface FooterProps {
  onSelectCategory: (category: 'all' | ProductCategory) => void;
  onOpenCart: () => void;
  onOpenProductManager: () => void;
}

export default function Footer({
  onSelectCategory,
  onOpenCart,
  onOpenProductManager,
}: FooterProps) {
  const scrollToCatalog = (category: 'all' | ProductCategory) => {
    onSelectCategory(category);
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#141416] text-zinc-400 border-t border-zinc-800">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1">
          <BrandLogo size="sm" />
          <span dir="ltr" className="font-display text-sm font-bold text-white">
            Asfora beauty tech
          </span>
          <span aria-hidden="true">·</span>
          <span>المنشية، الإسكندرية</span>
          <span aria-hidden="true">·</span>
          <a href="tel:+201033427909" dir="ltr" className="font-mono-num hover:text-white transition-colors">
            +20 103 342 7909
          </a>
        </div>

        <nav className="flex flex-wrap items-center gap-5" aria-label="روابط التذييل">
          <button
            type="button"
            onClick={() => scrollToCatalog('clippers')}
            className="hover:text-white transition-colors cursor-pointer"
          >
            مكن الحلاقة
          </button>
          <button
            type="button"
            onClick={() => scrollToCatalog('dryers')}
            className="hover:text-white transition-colors cursor-pointer"
          >
            الاستشوارات
          </button>
          <button
            type="button"
            onClick={() => scrollToCatalog('irons')}
            className="hover:text-white transition-colors cursor-pointer"
          >
            مكاوي الشعر
          </button>
          <button
            type="button"
            onClick={onOpenCart}
            className="hover:text-white transition-colors cursor-pointer"
          >
            سلة المشتريات
          </button>
          <button
            type="button"
            onClick={onOpenProductManager}
            className="text-amber-400/90 hover:text-amber-300 transition-colors cursor-pointer"
          >
            إدارة المتجر (للمالك)
          </button>
          <span aria-hidden="true" className="text-zinc-700">·</span>
          <a
            href={STORE_GOOGLE_MAPS_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white transition-colors"
          >
            خرائط جوجل
          </a>
          <a
            href={buildWhatsAppUrl(buildGeneralInquiryMessage())}
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-400 hover:text-emerald-300 transition-colors"
          >
            واتساب
          </a>
          <a
            href="https://www.instagram.com/asfora_beauty_tech?fqnt=MWtwbDJwZ2tnc3Y0NA=="
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white transition-colors"
          >
            إنستجرام
          </a>
          <a
            href="https://t.me/Asfora2222"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white transition-colors"
          >
            تليجرام
          </a>
        </nav>
      </div>
      <div className="border-t border-zinc-800/80">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-3.5 pb-1 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-[11px] text-zinc-400">
          <span>طرق الدفع المتاحة:</span>
          <span>الدفع عند الاستلام</span>
          <span aria-hidden="true" className="text-zinc-600">·</span>
          <span dir="ltr" className="text-violet-300 font-medium">InstaPay</span>
          <span aria-hidden="true" className="text-zinc-600">·</span>
          <span dir="ltr" className="text-red-400 font-medium">Vodafone Cash</span>
        </div>
        <div
          dir="ltr"
          className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-xs text-zinc-500"
        >
          <span>
            Created, Built &amp; Developed by{' '}
            <span className="text-zinc-300 font-medium">Eng. Youssef Moussa</span>
          </span>
          <span aria-hidden="true" className="text-zinc-700">·</span>
          <a
            href="tel:+201201154210"
            className="font-mono-num text-zinc-300 hover:text-white transition-colors"
          >
            01201154210
          </a>
          <span aria-hidden="true" className="text-zinc-700">·</span>
          <a
            href="https://wa.me/201201154210"
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-400 hover:text-emerald-300 transition-colors"
          >
            WhatsApp
          </a>
        </div>
      </div>
    </footer>
  );
}
