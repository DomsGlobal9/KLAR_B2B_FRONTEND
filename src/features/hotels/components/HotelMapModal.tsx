import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { X, Star, MapPin } from 'lucide-react';
import type { Hotel } from '@/features/hotels/types/hotelTypes';
import { formatHotelImageUrl } from '@/utils/hotelUtils';

// Fix Leaflet's default icon path issues in React
const customIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

interface HotelMapModalProps {
  hotels: Hotel[];
  isOpen: boolean;
  onClose: () => void;
}

const MapUpdater = ({ center }: { center: [number, number] }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
};

const HotelMapModal: React.FC<HotelMapModalProps> = ({ hotels, isOpen, onClose }) => {
  const navigate = useNavigate();

  if (!isOpen) return null;

  // Filter out hotels without valid lat/lng and convert to numbers
  const mappableHotels = hotels.filter(
    (h) => h.latitude && h.longitude && !isNaN(Number(h.latitude)) && !isNaN(Number(h.longitude)),
  );

  // Determine center based on the first available hotel, or default to Paris
  const defaultCenter: [number, number] =
    mappableHotels.length > 0 && mappableHotels[0]?.latitude && mappableHotels[0]?.longitude
      ? [Number(mappableHotels[0].latitude), Number(mappableHotels[0].longitude)]
      : [48.8566, 2.3522];

  return createPortal(
    <div className="fixed inset-0 z-[99999] bg-black/40 backdrop-blur-md flex items-center justify-center animate-in fade-in duration-300">
      {/* Immersive Full-Screen Container */}
      <div className="w-[96vw] h-[94vh] bg-gray-100 rounded-[2rem] shadow-2xl overflow-hidden relative border border-white/20 flex">
        {/* Floating Glassmorphic Header */}
        <div className="absolute top-6 left-1/2 -translate-x-1/2 z-[400] w-11/12 max-w-4xl bg-white/80 backdrop-blur-xl border border-white/50 text-[#1e1e6e] p-4 rounded-2xl shadow-xl flex justify-between items-center transition-all hover:bg-white/95">
          <div className="flex items-center gap-4">
            <div className="bg-[#1e1e6e] p-2.5 rounded-xl text-white shadow-md">
              <MapPin size={22} />
            </div>
            <div>
              <h2 className="text-xl font-extrabold tracking-tight">Interactive Map Explorer</h2>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mt-0.5">
                {mappableHotels.length} Properties Validated
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2.5 bg-gray-100 hover:bg-red-50 hover:text-red-500 text-gray-600 rounded-xl transition-all shadow-sm"
          >
            <X size={20} className="stroke-[3]" />
          </button>
        </div>

        {/* Map Body */}
        <div className="w-full h-full z-0 relative">
          <MapContainer
            center={defaultCenter}
            zoom={13}
            scrollWheelZoom={true}
            className="w-full h-full"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
            />
            {mappableHotels.length > 0 && <MapUpdater center={defaultCenter} />}

            {mappableHotels.map((hotel, index) => {
              // Add a tiny jitter based on index to prevent exact overlapping
              const jitter = ((index % 10) - 5) * 0.0001;
              const lat = Number(hotel.latitude) + jitter;
              const lng = Number(hotel.longitude) + jitter;

              return (
                <Marker key={`${hotel.id}-${index}`} position={[lat, lng]} icon={customIcon}>
                  <Popup className="hotel-popup-modern">
                    <div
                      onClick={() => navigate(`/hotels/${hotel.id}`, { state: { hotel } })}
                      className="w-[240px] flex flex-col cursor-pointer group rounded-2xl overflow-hidden bg-white hover:shadow-lg transition-all border border-gray-100 m-0 !p-0"
                    >
                      <div className="w-full h-[140px] relative overflow-hidden">
                        <img
                          src={formatHotelImageUrl(hotel.images?.[0] || '')}
                          alt={hotel.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>

                        {hotel.price && hotel.price > 0 && (
                          <div className="absolute bottom-3 right-3 bg-white/95 backdrop-blur-md text-[#1e1e6e] text-sm font-black px-3 py-1.5 rounded-lg shadow-xl border border-white/20">
                            ₹{hotel.price.toLocaleString()}
                          </div>
                        )}
                        <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md text-white px-2 py-0.5 rounded-md flex items-center gap-1">
                          <Star size={10} className="fill-amber-400 text-amber-400" />
                          <span className="text-[10px] font-bold">
                            {hotel.starRating || hotel.rating || 'New'}
                          </span>
                        </div>
                      </div>

                      <div className="p-4">
                        <h4 className="font-extrabold text-sm text-gray-900 leading-tight mb-1 group-hover:text-blue-600 transition-colors line-clamp-1">
                          {hotel.name}
                        </h4>
                        <p className="text-[11px] text-gray-500 font-medium truncate flex items-center gap-1">
                          <MapPin size={10} />
                          {hotel.city || hotel.address || 'Unknown Location'}
                        </p>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default HotelMapModal;
