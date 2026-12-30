import { APIProvider } from '@vis.gl/react-google-maps';
import { GOOGLE_MAPS_API_KEY } from '@/constants/maps';

/** Without a Maps key it renders its children as they are. */
export default function MapsProvider({ children }) {
  if (!GOOGLE_MAPS_API_KEY) return children;
  return (
    <APIProvider apiKey={GOOGLE_MAPS_API_KEY} region="NG">
      {children}
    </APIProvider>
  );
}
