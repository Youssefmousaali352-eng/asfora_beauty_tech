import { useEffect, useState } from 'react';
import {
  AdvancedMarker,
  APIProvider,
  APILoadingStatus,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin, Navigation } from 'lucide-react';

const STORE_ADDRESS_AR = '٢ شارع سنان باشا، المنشية، بجوار كبدة أبو حلمي — الإسكندرية';
const STORE_SEARCH_QUERIES = [
  'شارع سنان باشا المنشية الإسكندرية مصر',
  'Senan Pasha Street Al Mansheya Alexandria Egypt',
  'Al Mansheya Alexandria Egypt',
];

export const STORE_GOOGLE_MAPS_LINK = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  '2 شارع سنان باشا، المنشية، الإسكندرية، مصر'
)}`;

const MAPS_API_KEY: string =
  (globalThis as { GOOGLE_MAPS_API_KEY?: string }).GOOGLE_MAPS_API_KEY ||
  import.meta.env.VITE_GOOGLE_MAPS_API_KEY ||
  (typeof process !== 'undefined' ? process.env.GOOGLE_MAPS_API_KEY || '' : '');

interface ResolvedLocation {
  coords: { lat: number; lng: number };
  formattedAddress?: string;
  mapsUri?: string;
}

function StoreLocationFallback({
  mapsUri,
  statusMessage,
}: {
  mapsUri?: string;
  statusMessage?: string;
}) {
  return (
    <div className="h-[300px] sm:h-[340px] w-full rounded-xl bg-zinc-900 border border-zinc-800 p-6 flex flex-col items-center justify-center text-center">
      <div className="w-12 h-12 rounded-full bg-[#D97706]/15 border border-[#D97706]/40 flex items-center justify-center mb-4">
        <MapPin className="w-6 h-6 text-[#F59E0B]" aria-hidden="true" />
      </div>
      <h4 className="font-display text-base font-bold text-white mb-1.5">
        Asfora beauty tech — فرع المنشية
      </h4>
      <p className="text-xs sm:text-sm text-zinc-300 max-w-md mb-4 leading-relaxed">
        {STORE_ADDRESS_AR}
      </p>
      {statusMessage && (
        <p className="text-xs text-zinc-400 mb-4">{statusMessage}</p>
      )}
      <a
        href={mapsUri || STORE_GOOGLE_MAPS_LINK}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] bg-[#D97706] hover:bg-[#B45309] text-zinc-950 text-xs sm:text-sm font-semibold rounded-lg transition-colors"
      >
        <Navigation className="w-4 h-4" aria-hidden="true" />
        <span>فتح الموقع والاتجاهات في خرائط جوجل</span>
        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
      </a>
    </div>
  );
}

function StoreMapContent() {
  const apiStatus = useApiLoadingStatus();
  const placesLib = useMapsLibrary('places');
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [resolved, setResolved] = useState<ResolvedLocation | null>(null);
  const [lookupError, setLookupError] = useState(false);
  const [infoOpen, setInfoOpen] = useState(true);

  useEffect(() => {
    if (!placesLib) return;
    let cancelled = false;

    async function lookupStoreLocation() {
      try {
        for (const textQuery of STORE_SEARCH_QUERIES) {
          const { places } = await placesLib!.Place.searchByText({
            textQuery,
            fields: ['displayName', 'formattedAddress', 'location', 'googleMapsURI'],
            language: 'ar',
            region: 'EG',
            maxResultCount: 1,
          });

          const first = places?.[0];
          if (first?.location) {
            if (!cancelled) {
              setResolved({
                coords: {
                  lat: first.location.lat(),
                  lng: first.location.lng(),
                },
                formattedAddress: first.formattedAddress || undefined,
                mapsUri: first.googleMapsURI || undefined,
              });
            }
            return;
          }
        }
        if (!cancelled) setLookupError(true);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (
          msg.includes('RESOURCE_EXHAUSTED') ||
          msg.includes('OVER_QUERY_LIMIT') ||
          msg.includes('429')
        ) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        if (!cancelled) setLookupError(true);
      }
    }

    void lookupStoreLocation();
    return () => {
      cancelled = true;
    };
  }, [placesLib]);

  if (
    apiStatus === APILoadingStatus.FAILED ||
    apiStatus === APILoadingStatus.AUTH_FAILURE ||
    lookupError
  ) {
    return <StoreLocationFallback mapsUri={resolved?.mapsUri} />;
  }

  if (!resolved) {
    return (
      <div className="h-[300px] sm:h-[340px] w-full rounded-xl bg-zinc-900 border border-zinc-800 flex flex-col items-center justify-center gap-3 text-xs text-zinc-400">
        <MapPin className="w-6 h-6 text-[#D97706]" aria-hidden="true" />
        <span>جاري تحميل خريطة موقع المحل في المنشية...</span>
      </div>
    );
  }

  const directionsHref = `https://www.google.com/maps/dir/?api=1&destination=${resolved.coords.lat},${resolved.coords.lng}`;

  return (
    <div className="space-y-3">
      <div className="h-[300px] sm:h-[340px] w-full rounded-xl overflow-hidden border border-zinc-800">
        <GoogleMap
          defaultCenter={resolved.coords}
          defaultZoom={16}
          mapId="DEMO_MAP_ID"
          gestureHandling="cooperative"
          disableDefaultUI={false}
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
        >
          <AdvancedMarker
            ref={markerRef}
            position={resolved.coords}
            title="Asfora beauty tech — المنشية، الإسكندرية"
            onClick={() => setInfoOpen((prev) => !prev)}
          >
            <Pin
              background="#9A3412"
              borderColor="#FAF9F7"
              glyphColor="#FAF9F7"
              scale={1.25}
            />
          </AdvancedMarker>

          {infoOpen && marker && (
            <InfoWindow
              anchor={marker}
              maxWidth={260}
              onCloseClick={() => setInfoOpen(false)}
            >
              <div dir="rtl" className="text-right p-1 text-zinc-900 space-y-1.5">
                <p dir="ltr" className="font-bold text-sm text-zinc-900 text-right">
                  Asfora beauty tech
                </p>
                <p className="text-xs text-zinc-600 leading-relaxed">
                  {STORE_ADDRESS_AR}
                </p>
                <a
                  href={directionsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A3412] hover:underline pt-1"
                >
                  <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>الاتجاهات في خرائط جوجل</span>
                </a>
              </div>
            </InfoWindow>
          )}
        </GoogleMap>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-400">
        <span>
          {resolved.formattedAddress
            ? `الموقع على الخريطة: ${resolved.formattedAddress}`
            : STORE_ADDRESS_AR}
        </span>
        <a
          href={directionsHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-[#F59E0B] hover:text-amber-300 font-medium transition-colors"
        >
          <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
          <span>ابدأ المسار إلى المحل</span>
          <ExternalLink className="w-3 h-3" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}

export default function StoreLocationMap() {
  if (!MAPS_API_KEY) {
    return <StoreLocationFallback />;
  }

  return (
    <APIProvider
      apiKey={MAPS_API_KEY}
      libraries={['places', 'marker']}
      language="ar"
      region="EG"
    >
      <StoreMapContent />
    </APIProvider>
  );
}
