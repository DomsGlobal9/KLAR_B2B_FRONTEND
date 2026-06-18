import React, { useState, useEffect, useMemo } from 'react';
import { GoogleMap, useJsApiLoader, MarkerF, DirectionsRenderer } from '@react-google-maps/api';

const containerStyle = {
  width: '100%',
  height: '100%'
};

const defaultCenter = {
  lat: 20.5937,
  lng: 78.9629 // Center of India as fallback
};

interface InteractiveHotelMapProps {
  hotelData: any;
  selectedAttraction: string | null;
}

export default function InteractiveHotelMap({ hotelData, selectedAttraction }: InteractiveHotelMapProps) {
  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''
  });

  const [directions, setDirections] = useState<google.maps.DirectionsResult | null>(null);
  const [authError, setAuthError] = useState(false);

  useEffect(() => {
    // Catch Google Maps API auth/billing errors
    (window as any).gm_authFailure = () => {
      setAuthError(true);
    };

    // Catch Google Maps API ApiTargetBlockedMapError and other internal errors logged to console
    const originalConsoleError = console.error;
    console.error = (...args) => {
      const errorString = args.map(arg => {
        if (typeof arg === 'string') return arg;
        if (arg instanceof Error) return arg.message + ' ' + arg.name;
        try { return JSON.stringify(arg); } catch (e) { return String(arg); }
      }).join(' ');

      if (errorString.includes('ApiTargetBlockedMapError')) {
        setAuthError(true);
      }
      originalConsoleError.apply(console, args);
    };

    return () => {
      console.error = originalConsoleError;
    };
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

  useEffect(() => {
    if (!isLoaded || !selectedAttraction) {
      setDirections(null);
      return;
    }

    const directionsService = new window.google.maps.DirectionsService();

    let origin: string | google.maps.LatLngLiteral = center;
    if (center.lat === defaultCenter.lat && center.lng === defaultCenter.lng) {
      // If we don't have lat/lng, use hotel name + city as origin
      origin = `${hotelData?.name || ''} ${hotelData?.address || ''} ${hotelData?.city || ''}`;
    }

    const destination = `${selectedAttraction} ${hotelData?.city || ''}`;

    directionsService.route(
      {
        origin: origin,
        destination: destination,
        travelMode: window.google.maps.TravelMode.DRIVING,
      },
      (result, status) => {
        if (status === window.google.maps.DirectionsStatus.OK && result) {
          setDirections(result);
        } else {
          console.error(`error fetching directions: status ${status}`);
          setDirections(null);
        }
      }
    );
  }, [isLoaded, selectedAttraction, center, hotelData]);

  // Fallback to static embed iframe if API key is invalid, missing, or lacks billing/permissions
  if (loadError || authError || !import.meta.env.VITE_GOOGLE_MAPS_API_KEY) {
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
      ></iframe>
    );
  }

  if (!isLoaded) return <div className="w-full h-full bg-gray-100 animate-pulse flex items-center justify-center text-gray-500 font-medium text-sm">Loading premium interactive map...</div>;

  return (
    <GoogleMap
      mapContainerStyle={containerStyle}
      center={center}
      zoom={15}
      options={{
        disableDefaultUI: false,
        zoomControl: true,
        streetViewControl: false,
        mapTypeControl: false,
        fullscreenControl: true,
        styles: [
          {
            "featureType": "poi",
            "elementType": "labels.text.fill",
            "stylers": [{ "color": "#747474" }]
          },
          {
            "featureType": "poi.business",
            "stylers": [{ "visibility": "off" }]
          },
          {
            "featureType": "road",
            "elementType": "geometry",
            "stylers": [{ "color": "#ffffff" }]
          },
          {
            "featureType": "road",
            "elementType": "geometry.stroke",
            "stylers": [{ "color": "#e0e0e0" }]
          },
          {
            "featureType": "water",
            "elementType": "geometry",
            "stylers": [{ "color": "#e9f2fa" }]
          }
        ]
      }}
    >
      {/* If no attraction is selected, or if directions failed, just show the hotel pin */}
      {(!directions) && center.lat !== defaultCenter.lat && (
        <MarkerF position={center} title={hotelData?.name} />
      )}
      
      {/* If directions are available, the DirectionsRenderer handles both the route line AND the pins (A and B markers) */}
      {directions && (
        <DirectionsRenderer 
          directions={directions} 
          options={{
            suppressMarkers: false,
            polylineOptions: {
              strokeColor: '#1565D8',
              strokeOpacity: 0.8,
              strokeWeight: 6
            }
          }}
        />
      )}
    </GoogleMap>
  );
}
