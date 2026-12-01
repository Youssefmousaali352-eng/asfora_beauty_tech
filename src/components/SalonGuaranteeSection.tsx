import { MapPin, Phone, Clock, Instagram, Send, Navigation, Wallet } from 'lucide-react';
import { motion } from 'motion/react';
import {
  buildGeneralInquiryMessage,
  buildWhatsAppUrl,
  WhatsAppIcon,
} from '../utils/whatsapp';
import StoreLocationMap, { STORE_GOOGLE_MAPS_LINK } from './StoreLocationMap';
import { PaymentMethodsRow } from './PaymentMethodMarks';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function SalonGuaranteeSection() {
  return (
    <section
      id="guarantee"
      className="bg-[#18181B] text-[#FAF9F7] border-t border-stone-200"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Craftsmanship & Standards */}
          <motion.div
            initial={{ opacity: 0.85, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
            className="lg:col-span-7 space-y-8"
          >
            <div>
              <p className="text-xs font-medium text-[#D97706] mb-3">
                معايير الجودة والضمان المعتمد
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold leading-snug text-white max-w-xl">
                لماذا يعتمد أصحاب الصالونات والكوافيرات على أجهزتنا؟
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-zinc-800">
              <div>
                <p className="font-mono-num text-xs text-[#D97706] mb-2">01.</p>
                <h3 className="font-display text-base font-semibold text-white mb-2">
                  فحص الأداء قبل الشحن
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  يُختبر كل جهاز من ناحية عزم المحرك، استقرار الحرارة، والختم الأصلي قبل خروجه من المخزن.
                </p>
              </div>

              <div>
                <p className="font-mono-num text-xs text-[#D97706] mb-2">02.</p>
                <h3 className="font-display text-base font-semibold text-white mb-2">
                  تجهيز الصالونات بالجملة
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  أسعار خاصة وباقات متكاملة لتجهيز صالونات الحلاقة ومراكز التجميل مع توفير قطع الغيار والشفرات.
                </p>
              </div>

              <div>
                <p className="font-mono-num text-xs text-[#D97706] mb-2">03.</p>
                <h3 className="font-display text-base font-semibold text-white mb-2">
                  ضمان استبدال عامين
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  ضمان حقيقي ضد عيوب الصناعة مع مركز صيانة متخصص لشفرات التدريج ومحركات الاستشوار.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Showroom & Direct Contact */}
          <motion.div
            initial={{ opacity: 0.85, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.4, delay: 0.08, ease: EASE_OUT_EXPO }}
            className="lg:col-span-5 bg-zinc-900 rounded-xl p-6 sm:p-8 border border-zinc-800 space-y-5"
          >
            <h3 className="font-display text-lg font-bold text-white">
              فرع المعرض والبيع المباشر
            </h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              يمكنك تجربة الأجهزة ومعاينة الأداء بنفسك في مقرنا أو طلب التوصيل السريع أينما كنت.
            </p>

            <div className="space-y-3.5 pt-2 border-t border-zinc-800 text-sm text-zinc-300">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#D97706] shrink-0 mt-1" aria-hidden="true" />
                <span>٢ شارع سنان باشا، المنشية، بجوار كبدة أبو حلمي — الإسكندرية</span>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="w-4 h-4 text-[#D97706] shrink-0" aria-hidden="true" />
                <span>يومياً من ١١:٠٠ صباحاً حتى ١٠:٣٠ مساءً</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#D97706] shrink-0" aria-hidden="true" />
                <a
                  href="tel:+201033427909"
                  dir="ltr"
                  className="font-mono-num hover:text-white underline underline-offset-4 decoration-zinc-700 hover:decoration-[#D97706] transition-colors"
                >
                  +20 103 342 7909
                </a>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <Wallet className="w-4 h-4 text-[#D97706] shrink-0" aria-hidden="true" />
                <span>الدفع عند الاستلام أو عبر:</span>
                <PaymentMethodsRow variant="dark" />
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-800 flex flex-wrap items-center gap-3">
              <a
                href={STORE_GOOGLE_MAPS_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] bg-[#D97706] hover:bg-[#B45309] text-zinc-950 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Navigation className="w-4 h-4" aria-hidden="true" />
                <span>خرائط جوجل</span>
              </a>
              <a
                href={buildWhatsAppUrl(buildGeneralInquiryMessage())}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] bg-[#15803D] hover:bg-[#166534] text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>واتساب مباشر</span>
              </a>
              <a
                href="https://www.instagram.com/asfora_beauty_tech?fqnt=MWtwbDJwZ2tnc3Y0NA=="
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Instagram className="w-4 h-4 text-[#D97706]" aria-hidden="true" />
                <span>إنستجرام</span>
              </a>
              <a
                href="https://t.me/Asfora2222"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Send className="w-4 h-4 text-[#D97706]" aria-hidden="true" />
                <span>تليجرام</span>
              </a>
            </div>
          </motion.div>
        </div>

        {/* Interactive Google Map of the Mansheya Showroom */}
        <motion.div
          initial={{ opacity: 0.85, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.4, delay: 0.1, ease: EASE_OUT_EXPO }}
          className="mt-10 pt-10 border-t border-zinc-800 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold text-white">
                موقع المحل على خرائط جوجل — المنشية، الإسكندرية
              </h3>
              <p className="text-xs text-zinc-400 mt-1">
                ٢ شارع سنان باشا، المنشية، بجوار كبدة أبو حلمي — اضغط على العلامة لعرض التفاصيل والاتجاهات.
              </p>
            </div>
          </div>

          <StoreLocationMap />
        </motion.div>
      </div>
    </section>
  );
}
