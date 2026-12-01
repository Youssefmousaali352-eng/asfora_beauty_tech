import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import type { ProductCategory } from '../data/products';
import BrandLogo from './BrandLogo';

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
  onSelectCategoryNav: (category: 'all' | ProductCategory) => void;
}

export default function Header({
  cartCount,
  onOpenCart,
  onSelectCategoryNav,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (category?: 'all' | ProductCategory, targetId?: string) => {
    setMobileMenuOpen(false);
    if (category) {
      onSelectCategoryNav(category);
    }
    if (targetId) {
      const el = document.getElementById(targetId);
      el?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F7]/95 backdrop-blur-sm border-b border-stone-200/80">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Logo + Single-line Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('all', 'top');
          }}
          className="inline-flex items-center gap-2.5 font-display text-base sm:text-lg font-bold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A3412]"
        >
          <BrandLogo size="sm" />
          <span dir="ltr">Asfora beauty tech</span>
        </a>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden md:flex items-center gap-6 lg:gap-8 text-sm font-medium text-zinc-600"
        >
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('all', 'top');
            }}
            className="hover:text-zinc-900 hover:underline underline-offset-8 decoration-[#9A3412] transition-colors whitespace-nowrap shrink-0"
          >
            الرئيسية
          </a>
          <a
            href="#catalog"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('clippers', 'catalog');
            }}
            className="hover:text-zinc-900 hover:underline underline-offset-8 decoration-[#9A3412] transition-colors whitespace-nowrap shrink-0"
          >
            مكن الحلاقة
          </a>
          <a
            href="#catalog"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('dryers', 'catalog');
            }}
            className="hover:text-zinc-900 hover:underline underline-offset-8 decoration-[#9A3412] transition-colors whitespace-nowrap shrink-0"
          >
            الاستشوارات
          </a>
          <a
            href="#catalog"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('irons', 'catalog');
            }}
            className="hover:text-zinc-900 hover:underline underline-offset-8 decoration-[#9A3412] transition-colors whitespace-nowrap shrink-0"
          >
            مكاوي الشعر
          </a>
          <a
            href="#guarantee"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick(undefined, 'guarantee');
            }}
            className="hover:text-zinc-900 hover:underline underline-offset-8 decoration-[#9A3412] transition-colors whitespace-nowrap shrink-0"
          >
            الضمان والفروع
          </a>
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`فتح سلة المشتريات، عدد المنتجات ${cartCount}`}
            className="inline-flex items-center gap-2.5 px-4 py-2 min-h-[40px] bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3412]"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>السلة</span>
            <span className="font-mono-num text-xs bg-white/15 px-1.5 py-0.5 rounded text-white">
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-stone-200 text-zinc-800 hover:bg-stone-100 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-stone-200 bg-[#FAF9F7] px-4 py-4">
          <nav className="flex flex-col gap-1 text-sm font-medium text-zinc-700">
            <button
              type="button"
              onClick={() => handleNavClick('all', 'top')}
              className="text-right py-2.5 px-3 rounded-lg hover:bg-stone-100 transition-colors cursor-pointer"
            >
              الرئيسية
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('clippers', 'catalog')}
              className="text-right py-2.5 px-3 rounded-lg hover:bg-stone-100 transition-colors cursor-pointer"
            >
              مكن الحلاقة
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('dryers', 'catalog')}
              className="text-right py-2.5 px-3 rounded-lg hover:bg-stone-100 transition-colors cursor-pointer"
            >
              الاستشوارات
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('irons', 'catalog')}
              className="text-right py-2.5 px-3 rounded-lg hover:bg-stone-100 transition-colors cursor-pointer"
            >
              مكاوي الشعر
            </button>
            <button
              type="button"
              onClick={() => handleNavClick(undefined, 'guarantee')}
              className="text-right py-2.5 px-3 rounded-lg hover:bg-stone-100 transition-colors cursor-pointer"
            >
              الضمان والفروع
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
