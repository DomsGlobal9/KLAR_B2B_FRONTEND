import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { GoogleMap, useJsApiLoader, MarkerF, DirectionsRenderer, InfoWindowF } from '@react-google-maps/api';

const containerStyle = {
  width: '100%',
  height: '100%'
};

const defaultCenter = {
  lat: 20.5937,
  lng: 78.9629 // Center of India as fallback
};

const GOOGLE_MAPS_LIBRARIES: ("places")[] = ["places"];

export interface NearbyPlace {
  name: string;
  dist: string;
  type: string;
  lat: number;
  lng: number;
}

interface InteractiveHotelMapProps {
  hotelData: any;
  selectedAttraction: string | null;
  nearbyPlaces?: NearbyPlace[];
  onPlacesFetched?: (places: NearbyPlace[]) => void;
}

// Category icons (emoji) per type
const CATEGORY_ICONS: Record<string, string> = {
  'Restaurants': '🍽️',
  'Monuments & Tourist Attractions': '🏛️',
  'Shopping Malls': '🛍️',
  'Transportation (Airports / Metro / Transit)': '🚆',
};

// Custom SVG pin for nearby places – coloured by category
const CATEGORY_COLORS: Record<string, string> = {
  'Restaurants': '#EF4444',
  'Monuments & Tourist Attractions': '#8B5CF6',
  'Shopping Malls': '#F59E0B',
  'Transportation (Airports / Metro / Transit)': '#3B82F6',
};

export default function InteractiveHotelMap({
  hotelData,
  selectedAttraction,
  nearbyPlaces = [],
  onPlacesFetched
}: InteractiveHotelMapProps) {
  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || 'AIzaSyCJQ2BOwkC6OL58ctcZRXwmLBqWuJ2Q1mg',
    libraries: GOOGLE_MAPS_LIBRARIES
  });

  const [directions, setDirections] = useState<google.maps.DirectionsResult | null>(null);
  const [authError, setAuthError] = useState(false);
  const [activeInfoWindow, setActiveInfoWindow] = useState<string | null>(null);
  const [mapRef, setMapRef] = useState<google.maps.Map | null>(null);

  useEffect(() => {
    (window as any).gm_authFailure = () => setAuthError(true);

    const originalConsoleError = console.error;
    console.error = (...args) => {
      const errorString = args.map(arg => {
        if (typeof arg === 'string') return arg;
        if (arg instanceof Error) return arg.message + ' ' + arg.name;
        try { return JSON.stringify(arg); } catch (e) { return String(arg); }
      }).join(' ');
      if (errorString.includes('ApiTargetBlockedMapError')) setAuthError(true);
      originalConsoleError.apply(console, args);
    };

    return () => { console.error = originalConsoleError; };
  }, []);

  const center = useMemo(() => {
    if (hotelData?.latitude && hotelData?.longitude) {
      return {
        lat: parseFloat(hotelData.latitude),
        lng: parseFloat(hotelData.longitude)
      };
    }
    return defaultCenter;
  }, [hotelData]);

  const onMapLoad = useCallback((map: google.maps.Map) => {
    setMapRef(map);
  }, []);

  // Keep places fetched callback in a ref to prevent infinite loops due to inline closures
  const onPlacesFetchedRef = useRef(onPlacesFetched);
  useEffect(() => {
    onPlacesFetchedRef.current = onPlacesFetched;
  }, [onPlacesFetched]);

  // ------- Fetch nearby places via Places API -------
  useEffect(() => {
    if (!isLoaded || !onPlacesFetchedRef.current || center.lat === defaultCenter.lat) return;

    const dummyDiv = document.createElement('div');
    const map = new window.google.maps.Map(dummyDiv, { center, zoom: 15 });
    const service = new window.google.maps.places.PlacesService(map);

    const typesToFetch = [
      { gType: 'restaurant', label: 'Restaurants' },
      { gType: 'tourist_attraction', label: 'Monuments & Tourist Attractions' },
      { gType: 'museum', label: 'Monuments & Tourist Attractions' },
      { gType: 'shopping_mall', label: 'Shopping Malls' },
      { gType: 'transit_station', label: 'Transportation (Airports / Metro / Transit)' },
      { gType: 'airport', label: 'Transportation (Airports / Metro / Transit)' },
    ];

    const accumulator: NearbyPlace[] = [];
    let completed = 0;

    typesToFetch.forEach(({ gType, label }) => {
      service.nearbySearch(
        { location: center, radius: 3000, type: gType },
        (results, status) => {
          completed++;
          if (status === window.google.maps.places.PlacesServiceStatus.OK && results) {
            results.slice(0, 4).forEach(place => {
              if (!place.name || !place.geometry?.location) return;

              const plat = place.geometry.location.lat();
              const plng = place.geometry.location.lng();

              // Haversine distance
              const R = 6371;
              const dLat = (plat - center.lat) * Math.PI / 180;
              const dLng = (plng - center.lng) * Math.PI / 180;
              const a = Math.sin(dLat / 2) ** 2 +
                Math.cos(center.lat * Math.PI / 180) *
                Math.cos(plat * Math.PI / 180) *
                Math.sin(dLng / 2) ** 2;
              const distKm = parseFloat((R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1));

              accumulator.push({
                name: place.name,
                dist: `${distKm} km`,
                type: label,
                lat: plat,
                lng: plng,
              });
            });
          }

          if (completed === typesToFetch.length) {
            accumulator.sort((a, b) => parseFloat(a.dist) - parseFloat(b.dist));
            const unique = accumulator.filter((v, i, arr) => arr.findIndex(t => t.name === v.name) === i);
            onPlacesFetchedRef.current?.(unique);
          }
        }
      );
    });
  }, [isLoaded, center]);

  // ------- Directions to selected attraction -------
  useEffect(() => {
    if (!isLoaded || !selectedAttraction) {
      setDirections(null);
      return;
    }

    // Find the place with coordinates
    const place = nearbyPlaces.find(p => p.name === selectedAttraction);

    const directionsService = new window.google.maps.DirectionsService();

    const origin: google.maps.LatLngLiteral =
      center.lat !== defaultCenter.lat ? center : { lat: defaultCenter.lat, lng: defaultCenter.lng };

    const destination: google.maps.LatLngLiteral | string = place
      ? { lat: place.lat, lng: place.lng }
      : `${selectedAttraction} ${hotelData?.city || ''}`;

    directionsService.route(
      { origin, destination, travelMode: window.google.maps.TravelMode.DRIVING },
      (result, status) => {
        if (status === window.google.maps.DirectionsStatus.OK && result) {
          setDirections(result);
        } else {
          console.error(`Directions error: ${status}`);
          setDirections(null);
        }
      }
    );
  }, [isLoaded, selectedAttraction, center, hotelData, nearbyPlaces]);

  // ------- Pan map to selected place -------
  useEffect(() => {
    if (!mapRef || !selectedAttraction) return;
    const place = nearbyPlaces.find(p => p.name === selectedAttraction);
    if (place) {
      mapRef.panTo({ lat: place.lat, lng: place.lng });
      setActiveInfoWindow(place.name);
    }
  }, [selectedAttraction, nearbyPlaces, mapRef]);

  // ------- Fallback iframe -------
  const hasValidCoords = hotelData?.latitude && hotelData?.longitude && !isNaN(parseFloat(hotelData.latitude)) && !isNaN(parseFloat(hotelData.longitude)) && parseFloat(hotelData.latitude) !== 0;

  if (loadError || authError || !import.meta.env.VITE_GOOGLE_MAPS_API_KEY || !hasValidCoords) {
    return (
      <iframe
        width="100%"
        height="100%"
        style={{ border: 0 }}
        loading="lazy"
        allowFullScreen
        referrerPolicy="no-referrer-when-downgrade"
        src={`https://maps.google.com/maps?q=${
          selectedAttraction
            ? encodeURIComponent((hotelData?.city || '') + ' ' + selectedAttraction)
            : hotelData?.latitude && hotelData?.longitude
            ? `${hotelData.latitude},${hotelData.longitude}`
            : encodeURIComponent((hotelData?.name || '') + ' ' + (hotelData?.address || hotelData?.city || ''))
        }&hl=en&z=15&output=embed`}
      />
    );
  }

  if (!isLoaded) {
    return (
      <div className="w-full h-full bg-gray-100 animate-pulse flex items-center justify-center text-gray-500 font-medium text-sm">
        Loading map...
      </div>
    );
  }

  return (
    <GoogleMap
      mapContainerStyle={containerStyle}
      center={center}
      zoom={14}
      onLoad={onMapLoad}
      options={{
        disableDefaultUI: false,
        zoomControl: true,
        streetViewControl: false,
        mapTypeControl: false,
        fullscreenControl: true,
        styles: [
          { featureType: 'poi', elementType: 'labels.text.fill', stylers: [{ color: '#747474' }] },
          { featureType: 'poi.business', stylers: [{ visibility: 'off' }] },
          { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
          { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#e0e0e0' }] },
          { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#e9f2fa' }] },
        ],
      }}
    >
      {/* Hotel pin (only shown if no directions active) */}
      {!directions && center.lat !== defaultCenter.lat && (
        <MarkerF
          position={center}
          title={hotelData?.name}
          icon={{
            url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
              <svg xmlns="http://www.w3.org/2000/svg" width="36" height="44" viewBox="0 0 36 44">
                <path d="M18 0C8.1 0 0 8.1 0 18c0 13.5 18 26 18 26S36 31.5 36 18C36 8.1 27.9 0 18 0z" fill="#1565D8"/>
                <text x="18" y="24" font-family="Arial" font-size="14" fill="white" text-anchor="middle">🏨</text>
              </svg>
            `),
            scaledSize: new window.google.maps.Size(36, 44),
            anchor: new window.google.maps.Point(18, 44),
          }}
          onClick={() => setActiveInfoWindow('__hotel__')}
          zIndex={100}
        >
          {activeInfoWindow === '__hotel__' && (
            <InfoWindowF
              position={center}
              onCloseClick={() => setActiveInfoWindow(null)}
            >
              <div style={{ maxWidth: 180 }}>
                <p style={{ fontWeight: 700, fontSize: 13, margin: 0 }}>{hotelData?.name || 'Hotel'}</p>
                {hotelData?.address && <p style={{ fontSize: 11, color: '#666', margin: '2px 0 0' }}>{hotelData.address}</p>}
              </div>
            </InfoWindowF>
          )}
        </MarkerF>
      )}

      {/* Nearby place markers */}
      {!directions && nearbyPlaces.map((place, idx) => {
        const color = CATEGORY_COLORS[place.type] || '#6B7280';
        const icon = CATEGORY_ICONS[place.type] || '📍';
        const isSelected = selectedAttraction === place.name;

        return (
          <MarkerF
            key={`${place.name}-${idx}`}
            position={{ lat: place.lat, lng: place.lng }}
            title={place.name}
            zIndex={isSelected ? 50 : 10}
            icon={{
              url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
                <svg xmlns="http://www.w3.org/2000/svg" width="${isSelected ? 40 : 32}" height="${isSelected ? 48 : 38}" viewBox="0 0 40 48">
                  <path d="M20 0C9 0 0 9 0 20c0 15 20 28 20 28S40 35 40 20C40 9 31 0 20 0z" fill="${color}" opacity="${isSelected ? '1' : '0.85'}"/>
                  <circle cx="20" cy="20" r="${isSelected ? '14' : '11'}" fill="white" opacity="0.25"/>
                  <text x="20" y="26" font-family="Arial" font-size="${isSelected ? '14' : '12'}" fill="white" text-anchor="middle">${icon}</text>
                </svg>
              `),
              scaledSize: new window.google.maps.Size(isSelected ? 40 : 32, isSelected ? 48 : 38),
              anchor: new window.google.maps.Point(isSelected ? 20 : 16, isSelected ? 48 : 38),
            }}
            onClick={() => {
              setActiveInfoWindow(place.name);
            }}
          >
            {activeInfoWindow === place.name && (
              <InfoWindowF
                position={{ lat: place.lat, lng: place.lng }}
                onCloseClick={() => setActiveInfoWindow(null)}
              >
                <div style={{ maxWidth: 200, padding: '2px 0' }}>
                  <p style={{ fontWeight: 700, fontSize: 13, margin: 0, color: '#111' }}>
                    {icon} {place.name}
                  </p>
                  <p style={{ fontSize: 11, color: '#666', margin: '3px 0 0' }}>
                    📍 {place.dist} from hotel
                  </p>
                  <p style={{ fontSize: 11, color: color, fontWeight: 600, margin: '2px 0 0' }}>
                    {place.type}
                  </p>
                </div>
              </InfoWindowF>
            )}
          </MarkerF>
        );
      })}

      {/* Directions route */}
      {directions && (
        <DirectionsRenderer
          directions={directions}
          options={{
            suppressMarkers: false,
            polylineOptions: {
              strokeColor: '#1565D8',
              strokeOpacity: 0.8,
              strokeWeight: 6,
            },
          }}
        />
      )}
    </GoogleMap>
  );
}
