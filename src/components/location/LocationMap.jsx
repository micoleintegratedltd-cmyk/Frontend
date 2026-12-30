import { useContext, useEffect, useEffectEvent, useRef } from 'react';
import { MapPin } from 'lucide-react';
import {
  AdvancedMarker,
  APIProvider,
  APIProviderContext,
  Map,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { DEFAULT_MAP_CENTER, GOOGLE_MAPS_API_KEY, GOOGLE_MAPS_MAP_ID } from '@/constants/maps';
import { cn } from '@/utils/cn';

// `size`: "md" for the address steps, "sm" for a map inside a form card.
const BOX_SIZES = { md: 'h-60 sm:h-90', sm: 'h-55' };
const boxClass = 'overflow-hidden rounded-xl border border-border';

function PinMark() {
  return (
    <span className="flex size-12 items-center justify-center rounded-full bg-primary text-white shadow-button">
      <MapPin className="size-6" aria-hidden="true" />
    </span>
  );
}

/** Shown when there is no Google Maps API key, so the page still works. */
function MapPlaceholder({ label, size, className }) {
  return (
    <div
      className={cn(
        boxClass,
        BOX_SIZES[size],
        'flex flex-col items-center justify-center gap-3 bg-linear-135 from-sky/15 to-success/20',
        className,
      )}
    >
      <PinMark />
      <span className="font-semibold text-ink">{label}</span>
    </div>
  );
}

/** Moves the map to the pin whenever it changes (address found, current location, drag). */
function FollowPin({ coords }) {
  const map = useMap();

  useEffect(() => {
    if (!map || !coords) return;
    map.panTo(coords);
    if ((map.getZoom() ?? 0) < 15) map.setZoom(16);
  }, [map, coords]);

  return null;
}

/** Looks up the typed address and reports its position (debounced). */
function AddressLookup({ address, hasCoords, onFound }) {
  const geocoding = useMapsLibrary('geocoding');
  // A saved pin already matches the saved address: only look up addresses typed after that.
  const lastAddress = useRef(hasCoords ? address : null);
  const found = useEffectEvent(onFound);

  useEffect(() => {
    if (!geocoding || !address || address === lastAddress.current) return undefined;

    const timer = setTimeout(() => {
      lastAddress.current = address;
      new geocoding.Geocoder()
        .geocode({ address, region: 'ng' })
        .then(({ results }) => {
          const location = results[0]?.geometry.location;
          if (location) found(location.toJSON());
        })
        .catch(() => {});
    }, 700);

    return () => clearTimeout(timer);
  }, [geocoding, address]);

  return null;
}

/** Without VITE_GOOGLE_MAPS_API_KEY it shows a placeholder. `onPinMove`: drags and clicks only. */
export default function LocationMap({
  address,
  coords,
  label,
  onCoordsChange,
  onPinMove,
  size = 'md',
  className,
}) {
  const insideProvider = Boolean(useContext(APIProviderContext));
  if (!GOOGLE_MAPS_API_KEY) {
    return <MapPlaceholder label={label} size={size} className={className} />;
  }

  const place = (position) => {
    if (!position) return;
    onCoordsChange(position);
    onPinMove?.(position);
  };

  const content = (
    <>
      <div className={cn(boxClass, BOX_SIZES[size], className)}>
        <Map
          mapId={GOOGLE_MAPS_MAP_ID}
          defaultCenter={coords ?? DEFAULT_MAP_CENTER}
          defaultZoom={coords ? 16 : 11}
          gestureHandling="cooperative"
          disableDefaultUI
          zoomControl
          clickableIcons={false}
          onClick={(event) => place(event.detail.latLng)}
          className="size-full"
        >
          {coords && (
            <AdvancedMarker
              position={coords}
              draggable
              title={`${label}. Drag the pin to your exact location.`}
              onDragEnd={(event) => place(event.latLng?.toJSON())}
            >
              <PinMark />
            </AdvancedMarker>
          )}
          <FollowPin coords={coords} />
        </Map>
      </div>
      <AddressLookup address={address} hasCoords={Boolean(coords)} onFound={onCoordsChange} />
    </>
  );
  if (insideProvider) return content;
  return (
    <APIProvider apiKey={GOOGLE_MAPS_API_KEY} region="NG">
      {content}
    </APIProvider>
  );
}
