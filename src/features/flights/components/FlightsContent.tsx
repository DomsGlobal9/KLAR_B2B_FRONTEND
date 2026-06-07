'use client';
import { Bell, Plane, MapPin, Tag, Star, Heart, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Footer from '@/components/layout/Footer';
import maldivesImage from '../../../../public/images/Maldives.png';
import Bali from '../../../../public/images/Bali.png';
import HongKong from '../../../../public/images/HongKong.png';
import Greece from '../../../../public/images/Greece.png';
import Dubai from '../../../../public/images/Dubai.png';
import Paris from '../../../../public/images/Paris.png';
import Maldives2 from '../../../../public/images/Maldives2.jpg';
import Bali2 from '../../../../public/images/Bali2.jpg';
import Phuket from '../../../../public/images/Phuket.png';
import Greece2 from '../../../../public/images/Greece2.png';
import LuxuryGateWay from '../../../../public/images/LuxuryGateWay.png';
import FirstClass from '../../../../public/images/FirstClass.png';
import PeakSeason from '../../../../public/images/PeakSeason.png';
import TourConsultationSection from '@/features/Tours/components/TourConsultationSection';

export default function FlightsContent() {
  const navigate = useNavigate();

  const handleDestinationClick = (destinationName: string) => {
    const id = destinationName.toLowerCase().replace(/[^a-z]/g, '-');
    navigate(`/tours-packages/${id}`);
  };

  const handlePremiumStayClick = (stayName: string) => {
    let id = '';
    if (stayName.includes('Maldives')) id = 'maldives';
    else if (stayName.includes('Bali')) id = 'bali';
    else if (stayName.includes('Greece')) id = 'greece';
    else id = stayName.toLowerCase().replace(/[^a-z]/g, '-');
    navigate(`/tours-packages/${id}`);
  };

  const handleDealClick = (dealTitle: string) => {
    const id = dealTitle.toLowerCase().replace(/\s+/g, '-');
    navigate(`/tours-packages/${id}`);
  };

  return (
    <div className="bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

        {/* Most Popular & Trending Destinations Section */}
        <div className="mb-12">
          <div className="flex justify-center mb-3">
            <div
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#1A1F4D] bg-transparent"
              style={{
                background: 'radial-gradient(50% 100% at 50% 50%, rgba(255, 255, 255, 0.217) 0%, rgba(212, 175, 55, 0.175) 100%)'
              }}
            >
              <TrendingUp className="w-3.5 h-3.5 text-[#9A790B]" />
              <span className="text-[#1A1F4D] text-xs font-semibold tracking-wider">MOST POPULAR</span>
            </div>
          </div>

          {/* Trending Destinations Title */}
          <h2
            className="text-center mb-3"
            style={{
              fontFamily: "'Playfair Display', serif",
              fontWeight: 600,
              fontSize: '40px',
              lineHeight: '60px',
              letterSpacing: '-1px',
              color: '#1A1F4D'
            }}
          >
            Trending Destinations
          </h2>

          {/* Subtitle */}
          <p
            className="text-center mb-4"
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 500,
              fontSize: '20px',
              lineHeight: '30px',
              letterSpacing: '0px',
              color: '#45556C'
            }}
          >
            Explore the world's most sought-after luxury getaways
          </p>

          <div className="flex items-center justify-center gap-4 mb-10">
            <div className="h-px w-16" style={{ background: '#D4AF37' }}></div>
            <div className="flex flex-col items-center gap-0">
              <Star className="w-4 h-4" style={{ color: '#D4AF37', fill: '#D4AF37' }} />
              <Star className="w-2.5 h-2.5" style={{ color: '#D4AF37', fill: '#D4AF37' }} />
            </div>
            <div className="h-px w-16" style={{ background: '#D4AF37' }}></div>
          </div>

          {/* First Row - 3 Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {/* Maldives Card */}
            <div
              className="group rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer"
              onClick={() => {
                console.log('Maldives clicked');
                handleDestinationClick('Maldives');
              }}
            >
              <div className="relative h-96 w-full overflow-hidden">
                <img
                  src={maldivesImage}
                  alt="Maldives"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1.5 flex items-center gap-1 z-10">
                  <Star className="w-3.5 h-3.5" style={{ color: '#D4AF37', fill: '#D4AF37' }} />
                  <span className="text-sm font-semibold text-gray-900">4.9</span>
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-5 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
                  <div className="flex items-center gap-2 mb-1">
                    <MapPin className="w-6 h-6 text-[#CF9E01]" />
                    <h3
                      className="mb-0"
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontWeight: 500,
                        fontSize: '23px',
                        lineHeight: '100%',
                        letterSpacing: 'normal',
                        color: '#CF9E01'
                      }}
                    >
                      MALDIVES
                    </h3>
                  </div>
                  <p className="text-white/90 text-lg mb-2">Overwater Villas</p>
                  <div className="w-48 h-0.5" style={{ backgroundColor: '#D4AF37' }}></div>
                </div>
              </div>
            </div>

            {/* Bali Card */}
            <div
              className="group rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer"
              onClick={() => handleDestinationClick('Bali')}  // ADD THIS LINE
            >
              <div className="relative h-96 w-full overflow-hidden">
                <img
                  src={Bali}
                  alt="Bali"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1.5 flex items-center gap-1 z-10">
                  <Star className="w-3.5 h-3.5" style={{ color: '#D4AF37', fill: '#D4AF37' }} />
                  <span className="text-sm font-semibold text-gray-900">4.8</span>
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-5 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
                  <div className="flex items-center gap-2 mb-1">
                    <MapPin className="w-6 h-6 text-[#CF9E01]" />
                    <h3
                      className="mb-0"
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontWeight: 500,
                        fontSize: '23px',
                        lineHeight: '100%',
                        letterSpacing: 'normal',
                        color: '#CF9E01'
                      }}
                    >
                      BALI
                    </h3>
                  </div>
                  <p className="text-white/90 text-lg mb-2">Infinity Pool Resorts</p>
                  <div className="w-48 h-0.5" style={{ backgroundColor: '#D4AF37' }}></div>
                </div>
              </div>
            </div>

            {/* Hong Kong Card */}
            <div
              className="group rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer"
              onClick={() => handleDestinationClick('Hong-Kong')}
            >
              <div className="relative h-96 w-full overflow-hidden">
                <img
                  src={HongKong}
                  alt="Hong Kong"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1.5 flex items-center gap-1 z-10">
                  <Star className="w-3.5 h-3.5" style={{ color: '#D4AF37', fill: '#D4AF37' }} />
                  <span className="text-sm font-semibold text-gray-900">4.7</span>
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-5 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
                  <div className="flex items-center gap-2 mb-1">
                    <MapPin className="w-6 h-6 text-[#CF9E01]" />
                    <h3
                      className="mb-0"
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontWeight: 500,
                        fontSize: '23px',
                        lineHeight: '100%',
                        letterSpacing: 'normal',
                        color: '#CF9E01'
                      }}
                    >
                      HONG KONG
                    </h3>
                  </div>
                  <p className="text-white/90 text-lg mb-2">Skyline Penthouse</p>
                  <div className="w-48 h-0.5" style={{ backgroundColor: '#D4AF37' }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Second Row - 3 More Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Greece Card */}
            <div
              className="group rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer"
              onClick={() => handleDestinationClick('Greece')}  // ADD THIS LINE
            >
              <div className="relative h-96 w-full overflow-hidden">
                <img
                  src={Greece}
                  alt="Greece"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1.5 flex items-center gap-1 z-10">
                  <Star className="w-3.5 h-3.5" style={{ color: '#D4AF37', fill: '#D4AF37' }} />
                  <span className="text-sm font-semibold text-gray-900">4.9</span>
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-5 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
                  <div className="flex items-center gap-2 mb-1">
                    <MapPin className="w-6 h-6 text-[#CF9E01]" />
                    <h3
                      className="mb-0"
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontWeight: 500,
                        fontSize: '23px',
                        lineHeight: '100%',
                        letterSpacing: 'normal',
                        color: '#CF9E01'
                      }}
                    >
                      GREECE
                    </h3>
                  </div>
                  <p className="text-white/90 text-lg mb-2">Cliff Side Retreats</p>
                  <div className="w-48 h-0.5" style={{ backgroundColor: '#D4AF37' }}></div>
                </div>
              </div>
            </div>

            {/* Dubai Card */}
            <div
              className="group rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer"
              onClick={() => handleDestinationClick('Dubai')}  // ADD THIS LINE
            >
              <div className="relative h-96 w-full overflow-hidden">
                <img
                  src={Dubai}
                  alt="Dubai"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1.5 flex items-center gap-1 z-10">
                  <Star className="w-3.5 h-3.5" style={{ color: '#D4AF37', fill: '#D4AF37' }} />
                  <span className="text-sm font-semibold text-gray-900">4.8</span>
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-5 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
                  <div className="flex items-center gap-2 mb-1">
                    <MapPin className="w-6 h-6 text-[#CF9E01]" />
                    <h3
                      className="mb-0"
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontWeight: 500,
                        fontSize: '23px',
                        lineHeight: '100%',
                        letterSpacing: 'normal',
                        color: '#CF9E01'
                      }}
                    >
                      DUBAI, UAE
                    </h3>
                  </div>
                  <p className="text-white/90 text-lg mb-2">Star Luxury Hotels</p>
                  <div className="w-48 h-0.5" style={{ backgroundColor: '#D4AF37' }}></div>
                </div>
              </div>
            </div>

            {/* Paris Card */}
            <div
              className="group rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer"
              onClick={() => handleDestinationClick('Paris')}  // ADD THIS LINE
            >
              <div className="relative h-96 w-full overflow-hidden">
                <img
                  src={Paris}
                  alt="Paris"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1.5 flex items-center gap-1 z-10">
                  <Star className="w-3.5 h-3.5" style={{ color: '#D4AF37', fill: '#D4AF37' }} />
                  <span className="text-sm font-semibold text-gray-900">4.9</span>
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-5 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
                  <div className="flex items-center gap-2 mb-1">
                    <MapPin className="w-6 h-6 text-[#CF9E01]" />
                    <h3
                      className="mb-0"
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontWeight: 500,
                        fontSize: '23px',
                        lineHeight: '100%',
                        letterSpacing: 'normal',
                        color: '#CF9E01'
                      }}
                    >
                      PARIS, FRANCE
                    </h3>
                  </div>
                  <p className="text-white/90 text-lg mb-2">Boutique Experience</p>
                  <div className="w-48 h-0.5" style={{ backgroundColor: '#D4AF37' }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Curated Collection Section */}
        <div className="text-center mt-16 mb-8">
          <div className="flex justify-center mb-4">
            <div className="inline-flex items-center gap-3">
              <div className="h-0.5 w-30" style={{ background: '#D4AF37' }}></div>
              <span
                className="font-semibold tracking-wider"
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: 600,
                  fontSize: '20px',
                  lineHeight: '30px',
                  letterSpacing: '0px',
                  color: '#45556C',
                  textAlign: 'center'
                }}
              >
                Explore More Destinations
              </span>
              <div className="h-0.5 w-30" style={{ background: '#D4AF37' }}></div>
            </div>
          </div>

          <div className="flex justify-center">
            <div
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#1A1F4D] bg-transparent"
              style={{
                background: 'radial-gradient(50% 100% at 50% 50%, rgba(255, 255, 255, 0.217) 0%, rgba(212, 175, 55, 0.175) 100%)'
              }}
            >
              <span className="text-[#1A1F4D] text-md font-semibold tracking-wider">CURATED COLLECTION</span>
            </div>
          </div>

          <h2
            className="text-center mb-3"
            style={{
              fontFamily: "'Playfair Display', serif",
              fontWeight: 700,
              fontSize: '36px',
              lineHeight: '50px',
              letterSpacing: '-0.5px',
              color: '#1A1F4D'
            }}
          >
            Premium Stays
          </h2>

          <p
            className="text-center mb-6"
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 400,
              fontSize: '16px',
              lineHeight: '24px',
              color: '#45556C'
            }}
          >
            Indulge in premium stays handpicked by travel experts
          </p>

          <div className="flex items-center justify-center gap-4 mb-10">
            <div className="h-px w-16" style={{ background: '#D4AF37' }}></div>
            <div className="flex flex-col items-center gap-0">
              <Star className="w-4 h-4" style={{ color: '#D4AF37', fill: '#D4AF37' }} />
              <Star className="w-2.5 h-2.5" style={{ color: '#D4AF37', fill: '#D4AF37' }} />
            </div>
            <div className="h-px w-16" style={{ background: '#D4AF37' }}></div>
          </div>
        </div>

        {/* Premium Stays Section */}
        <div className="mb-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Card 1 - Maldives */}
            <div
              className="group rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer bg-white"
              onClick={() => navigate('/tours-packages/maldives')}
            >
              <div className="relative h-56 overflow-hidden">
                <img
                  src={Maldives2}
                  alt="Private Overwater Villa"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div
                  className="absolute top-3 left-3 text-xs px-2 py-1 rounded-full font-semibold text-white"
                  style={{
                    background: 'linear-gradient(90deg, #1A1F4D 0%, #1B2052 10%, #1D2256 20%, #1E235B 30%, #1F255F 40%, #202664 50%, #222869 60%, #23296E 70%, #242B72 80%, #262C77 90%, #272E7C 100%)'
                  }}
                >
                  SUPERHOST
                </div>
                <div className="absolute top-3 right-3 bg-white text-gray-900 text-xs px-2 py-1 rounded-full flex items-center gap-1 shadow-sm">
                  <Star className="w-3 h-3 text-[#D4AF37] fill-[#D4AF37]" />
                  <span className="font-semibold">4.9</span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-gray-900 mb-1 truncate text-lg">Private Overwater Villa</h3>
                <div className="flex items-center gap-1 mb-2">
                  <MapPin className="w-3.5 h-3.5 text-[#1B4079]" />
                  <p className="text-sm text-[#1B4079]">Maldives</p>
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-sm text-[#1B4079]">Entire villa</span>
                  <span className="text-xs text-gray-400">•</span>
                  <span className="text-xs text-gray-500">342 reviews</span>
                </div>
                <div className="flex justify-between items-center">
                  <div>
                    <span className="text-lg font-bold text-gray-900">$850</span>
                    <span className="text-xs text-gray-500">/night</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 2 - Bali */}
            <div
              className="group rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer bg-white"
              onClick={() => navigate('/tours-packages/bali')}
            >
              <div className="relative h-56 overflow-hidden">
                <img
                  src={Bali2}
                  alt="Infinity Edge Resort"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div
                  className="absolute top-3 left-3 text-xs px-2 py-1 rounded-full font-semibold text-white"
                  style={{
                    background: 'linear-gradient(90deg, #1A1F4D 0%, #1B2052 10%, #1D2256 20%, #1E235B 30%, #1F255F 40%, #202664 50%, #222869 60%, #23296E 70%, #242B72 80%, #262C77 90%, #272E7C 100%)'
                  }}
                >
                  SUPERHOST
                </div>
                <div className="absolute top-3 right-3 bg-white text-gray-900 text-xs px-2 py-1 rounded-full flex items-center gap-1 shadow-sm">
                  <Star className="w-3 h-3 text-[#D4AF37] fill-[#D4AF37]" />
                  <span className="font-semibold">4.8</span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-gray-900 mb-1 truncate text-lg">Infinity Edge Resort</h3>
                <div className="flex items-center gap-1 mb-2">
                  <MapPin className="w-3.5 h-3.5 text-[#1B4079]" />
                  <p className="text-sm text-[#1B4079]">Bali, Indonesia</p>
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-sm text-[#1B4079]">Luxury Suite</span>
                  <span className="text-xs text-gray-400">•</span>
                  <span className="text-xs text-gray-500">289 reviews</span>
                </div>
                <div className="flex justify-between items-center">
                  <div>
                    <span className="text-lg font-bold text-gray-900">$420</span>
                    <span className="text-xs text-gray-500">/night</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 3 - Phuket */}
            <div
              className="group rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer bg-white"
              onClick={() => navigate('/tours-packages/phuket')}
            >
              <div className="relative h-56 overflow-hidden">
                <img
                  src={Phuket}
                  alt="Sunset Paradise Villa"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div
                  className="absolute top-3 left-3 text-xs px-2 py-1 rounded-full font-semibold text-white"
                  style={{
                    background: 'linear-gradient(90deg, #1A1F4D 0%, #1B2052 10%, #1D2256 20%, #1E235B 30%, #1F255F 40%, #202664 50%, #222869 60%, #23296E 70%, #242B72 80%, #262C77 90%, #272E7C 100%)'
                  }}
                >
                  SUPERHOST
                </div>
                <div className="absolute top-3 right-3 bg-white text-gray-900 text-xs px-2 py-1 rounded-full flex items-center gap-1 shadow-sm">
                  <Star className="w-3 h-3 text-[#D4AF37] fill-[#D4AF37]" />
                  <span className="font-semibold">4.9</span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-gray-900 mb-1 truncate text-lg">Sunset Paradise Villa</h3>
                <div className="flex items-center gap-1 mb-2">
                  <MapPin className="w-3.5 h-3.5 text-[#1B4079]" />
                  <p className="text-sm text-[#1B4079]">Phuket, Thailand</p>
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-sm text-[#1B4079]">Entire villa</span>
                  <span className="text-xs text-gray-400">•</span>
                  <span className="text-xs text-gray-500">428 reviews</span>
                </div>
                <div className="flex justify-between items-center">
                  <div>
                    <span className="text-lg font-bold text-gray-900">$580</span>
                    <span className="text-xs text-gray-500">/night</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 4 - Greece */}
            <div
              className="group rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer bg-white"
              onClick={() => navigate('/tours-packages/greece')}
            >
              <div className="relative h-56 overflow-hidden">
                <img
                  src={Greece2}
                  alt="Aegean Cliffside Escape"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div
                  className="absolute top-3 left-3 text-xs px-2 py-1 rounded-full font-semibold text-white"
                  style={{
                    background: 'linear-gradient(90deg, #1A1F4D 0%, #1B2052 10%, #1D2256 20%, #1E235B 30%, #1F255F 40%, #202664 50%, #222869 60%, #23296E 70%, #242B72 80%, #262C77 90%, #272E7C 100%)'
                  }}
                >
                  SUPERHOST
                </div>
                <div className="absolute top-3 right-3 bg-white text-gray-900 text-xs px-2 py-1 rounded-full flex items-center gap-1 shadow-sm">
                  <Star className="w-3 h-3 text-[#D4AF37] fill-[#D4AF37]" />
                  <span className="font-semibold">5</span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-gray-900 mb-1 truncate text-lg">Aegean Cliffside Escape</h3>
                <div className="flex items-center gap-1 mb-2">
                  <MapPin className="w-3.5 h-3.5 text-[#1B4079]" />
                  <p className="text-sm text-[#1B4079]">Santorini, Greece</p>
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-sm text-[#1B4079]">Cave suite</span>
                  <span className="text-xs text-gray-400">•</span>
                  <span className="text-xs text-gray-500">512 reviews</span>
                </div>
                <div className="flex justify-between items-center">
                  <div>
                    <span className="text-lg font-bold text-gray-900">$720</span>
                    <span className="text-xs text-gray-500">/night</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Searches Section */}
        <div className="mb-12">
          <div className="flex justify-center mb-8">
            <button
              className="px-10 py-4 text-white font-semibold hover:opacity-90 transition-all duration-300"
              style={{
                fontFamily: "'Inter', sans-serif",
                fontWeight: 600,
                fontSize: '16px',
                background: 'linear-gradient(90deg, #451819 0%, #592424 100%)',
                border: 'none',
                borderRadius: '8px'
              }}
            >
              View All Properties
            </button>
          </div>
        </div>

        <div className="flex justify-center">
          <div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#1A1F4D] bg-transparent"
            style={{
              background: 'radial-gradient(50% 100% at 50% 50%, rgba(255, 255, 255, 0.217) 0%, rgba(212, 175, 55, 0.175) 100%)'
            }}
          >
            <Bell className="w-3.5 h-3.5 text-[#9A790B]" />
            <span className="text-[#1A1F4D] text-md font-semibold tracking-wider">HAND PICKED DEALS</span>
          </div>
        </div>

        {/* Hand Picked Deals Title Section */}
        <div className="text-center mb-12">
          <h2
            className="text-center mb-3"
            style={{
              fontFamily: "'Playfair Display', serif",
              fontWeight: 700,
              fontSize: '36px',
              lineHeight: '50px',
              letterSpacing: '-0.5px',
              color: '#1A1F4D'
            }}
          >
            Hand Picked Deals Just For You
          </h2>

          <p
            className="text-center mb-10"
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 400,
              fontSize: '16px',
              lineHeight: '24px',
              color: '#45556C'
            }}
          >
            Exclusive limited offers on premium travel experiences
          </p>

          <div className="flex items-center justify-center gap-4 mb-10">
            <div className="h-px w-16" style={{ background: '#D4AF37' }}></div>
            <div className="flex flex-col items-center gap-0">
              <Star className="w-4 h-4" style={{ color: '#D4AF37', fill: '#D4AF37' }} />
              <Star className="w-2.5 h-2.5" style={{ color: '#D4AF37', fill: '#D4AF37' }} />
            </div>
            <div className="h-px w-16" style={{ background: '#D4AF37' }}></div>
          </div>

          {/* Deals Cards Row */}
          <div className="flex justify-center gap-8 flex-wrap">
            {/* Deal Card 1 - LIMITED DEAL - NO CLICK */}
            <div
              className="relative bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 h-96 w-80 cursor-pointer"
              onClick={() => {
                console.log('Navigating to home page');
                window.location.href = '/';
              }}
            >
              <img
                src={LuxuryGateWay}
                alt="Luxury Getaways"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-br from-black/60 to-black/40"></div>
              <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1.5 flex items-center gap-1 z-10">
                <Star className="w-3.5 h-3.5 text-[#D4AF37] fill-[#D4AF37]" />
                <span className="text-sm font-semibold text-gray-900">4.9</span>
              </div>
              <div className="absolute top-3 right-3 bg-[#1A1F4D] text-white text-xs px-2 py-1 rounded-full font-semibold z-10">
                LIMITED DEAL
              </div>
              <div className="absolute bottom-24 left-0 right-0 z-10 px-6">
                <div className="text-lg font-semibold mb-1 text-left" style={{ color: '#E5B005' }}>UPTO</div>
                <div className="text-white text-4xl font-bold text-left">50% OFF</div>
              </div>
              <div className="absolute bottom-8 left-0 right-0 z-10 px-6">
                <h3 className="font-bold text-white text-lg text-left">Luxury Getaways</h3>
              </div>
            </div>

            {/* Deal Card 2 - EXCLUSIVE - WITH CLICK */}
            <div
              className="relative bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 h-96 w-80 cursor-pointer"
              onClick={() => {
                console.log('Navigating to home page');
                window.location.href = '/';
              }}
            >
              <img
                src={FirstClass}
                alt="First Class Deals"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-br from-black/60 to-black/40"></div>
              <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1.5 flex items-center gap-1 z-10">
                <Star className="w-3.5 h-3.5 text-[#D4AF37] fill-[#D4AF37]" />
                <span className="text-sm font-semibold text-gray-900">4.9</span>
              </div>
              <div className="absolute top-3 right-3 bg-[#1A1F4D] text-white text-xs px-2 py-1 rounded-full font-semibold z-10">
                EXCLUSIVE
              </div>
              <div className="absolute bottom-24 left-0 right-0 z-10 px-6">
                <div className="text-lg font-semibold mb-1 text-left" style={{ color: '#E5B005' }}>UPTO</div>
                <div className="text-white text-4xl font-bold text-left">35% OFF</div>
              </div>
              <div className="absolute bottom-8 left-0 right-0 z-10 px-6">
                <h3 className="font-bold text-white text-lg text-left">First Class Deals</h3>
              </div>
            </div>

            {/* Deal Card 3 - SUPER DEALS - NO CLICK */}
            <div
              className="relative bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 h-96 w-80 cursor-pointer"
              onClick={() => {
                console.log('Navigating to home page');
                window.location.href = '/';
              }}
            >
              <img
                src={PeakSeason}
                alt="Peak Season Offers"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-br from-black/60 to-black/40"></div>
              <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1.5 flex items-center gap-1 z-10">
                <Star className="w-3.5 h-3.5 text-[#D4AF37] fill-[#D4AF37]" />
                <span className="text-sm font-semibold text-gray-900">4.9</span>
              </div>
              <div className="absolute top-3 right-3 bg-[#1A1F4D] text-white text-xs px-2 py-1 rounded-full font-semibold z-10">
                SUPER DEALS
              </div>
              <div className="absolute bottom-24 left-0 right-0 z-10 px-6">
                <div className="text-lg font-semibold mb-1 text-left" style={{ color: '#E5B005' }}>UPTO</div>
                <div className="text-white text-4xl font-bold text-left">65% OFF</div>
              </div>
              <div className="absolute bottom-8 left-0 right-0 z-10 px-6">
                <h3 className="font-bold text-white text-lg text-left">Peak Season Offers</h3>
              </div>
            </div>
          </div>

          {/* View More Deals Button */}
          {/* <div className="flex justify-center mt-10">
            <button
              className="inline-flex items-center gap-2 px-6 py-2 rounded-full border border-[#1A1F4D] bg-transparent hover:opacity-80 transition-all duration-300"
              style={{
                background: 'radial-gradient(50% 100% at 50% 50%, rgba(255, 255, 255, 0.217) 0%, rgba(212, 175, 55, 0.175) 100%)',
                fontFamily: "'Inter', sans-serif",
                fontWeight: 600,
                fontSize: '14px',
                color: '#1A1F4D'
              }}
            >
              <span className="tracking-wider">VIEW MORE DEALS</span>
              <span className="text-lg">→</span>
            </button>
          </div> */}
        </div>

        {/* Why Choose Klar Section */}
        <div className="mb-20">
          <div className="flex justify-center mb-4">
            <div className="inline-flex items-center gap-3">
              <span
                className="text-center"
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontWeight: 700,
                  fontSize: '48px',
                  lineHeight: '60px',
                  letterSpacing: '-1px',
                  color: '#1A1F4D'
                }}
              >
                Why Choose Klar
              </span>
            </div>
          </div>

          <p
            className="text-center mb-12"
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 400,
              fontSize: '18px',
              lineHeight: '28px',
              color: '#45556C'
            }}
          >
            Thoughtfully curated experience unmatched luxury complete peace of mind
          </p>

          <div className="flex items-center justify-center gap-4 mb-10">
            <div className="h-px w-16" style={{ background: '#D4AF37' }}></div>
            <div className="flex flex-col items-center gap-0">
              <Star className="w-4 h-4" style={{ color: '#D4AF37', fill: '#D4AF37' }} />
              <Star className="w-2.5 h-2.5" style={{ color: '#D4AF37', fill: '#D4AF37' }} />
            </div>
            <div className="h-px w-16" style={{ background: '#D4AF37' }}></div>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
            {/* Feature 1 - Hand Picked Luxury */}
            <div
              className="text-center p-6 rounded-2xl hover:shadow-lg transition-all duration-300"
              style={{
                background: 'radial-gradient(50% 100% at 50% 50%, rgba(255, 255, 255, 0.217) 0%, rgba(212, 175, 55, 0.175) 100%)'
              }}
            >
              <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <img
                  src="/images/Diamond.png"
                  alt="Hand Picked Luxury"
                  className="w-12 h-12 object-contain"
                />
              </div>
              <h3
                className="text-lg font-bold mb-2"
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: 700,
                  color: '#1A1F4D'
                }}
              >
                Hand Picked Luxury
              </h3>
              <p
                className="text-sm"
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: 400,
                  color: '#45556C',
                  lineHeight: '1.5'
                }}
              >
                Every stay and experience is personally selected by our travel experts.
              </p>
            </div>

            {/* Feature 2 - Concierge Support */}
            <div
              className="text-center p-6 rounded-2xl hover:shadow-lg transition-all duration-300"
              style={{
                background: 'radial-gradient(50% 100% at 50% 50%, rgba(255, 255, 255, 0.217) 0%, rgba(212, 175, 55, 0.175) 100%)'
              }}
            >
              <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <img
                  src="/images/Headset.png"
                  alt="Concierge Support"
                  className="w-12 h-12 object-contain"
                />
              </div>
              <h3
                className="text-lg font-bold mb-2"
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: 700,
                  color: '#1A1F4D'
                }}
              >
                Concierge Support
              </h3>
              <p
                className="text-sm"
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: 400,
                  color: '#45556C',
                  lineHeight: '1.5'
                }}
              >
                24/7 dedicated support for a seamless and stress-free journey.
              </p>
            </div>

            {/* Feature 3 - Verified Experience */}
            <div
              className="text-center p-6 rounded-2xl hover:shadow-lg transition-all duration-300"
              style={{
                background: 'radial-gradient(50% 100% at 50% 50%, rgba(255, 255, 255, 0.217) 0%, rgba(212, 175, 55, 0.175) 100%)'
              }}
            >
              <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <img
                  src="/images/Star.png"
                  alt="Verified Experience"
                  className="w-12 h-12 object-contain"
                />
              </div>
              <h3
                className="text-lg font-bold mb-2"
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: 700,
                  color: '#1A1F4D'
                }}
              >
                Verified Experience
              </h3>
              <p
                className="text-sm"
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: 400,
                  color: '#45556C',
                  lineHeight: '1.5'
                }}
              >
                We partner only with top-rated, trusted luxury providers...
              </p>
            </div>

            {/* Feature 4 - Seamless Booking */}
            <div
              className="text-center p-6 rounded-2xl hover:shadow-lg transition-all duration-300"
              style={{
                background: 'radial-gradient(50% 100% at 50% 50%, rgba(255, 255, 255, 0.217) 0%, rgba(212, 175, 55, 0.175) 100%)'
              }}
            >
              <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <img
                  src="/images/Calender.png"
                  alt="Seamless Booking"
                  className="w-12 h-12 object-contain"
                />
              </div>
              <h3
                className="text-lg font-bold mb-2"
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: 700,
                  color: '#1A1F4D'
                }}
              >
                Seamless Booking
              </h3>
              <p
                className="text-sm"
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: 400,
                  color: '#45556C',
                  lineHeight: '1.5'
                }}
              >
                Effortless, secure and flexible bookings designed around your needs.
              </p>
            </div>
          </div>


          <TourConsultationSection />

          {/* <div className="text-center mt-12 mb-8">
            <p
              className="text-center"
              style={{
                fontFamily: "'Playfair Display', serif",
                fontWeight: 700,
                fontSize: '42px',
                lineHeight: '36px',
                color: '#1A1F4D'
              }}
            >
              Its More Than Just a Booking
            </p>
          </div> */}

          {/* <div className="text-center mb-12">
            <p
              className="text-center"
              style={{
                fontFamily: "'Inter', sans-serif",
                fontWeight: 400,
                fontSize: '20px',
                lineHeight: '30px',
                letterSpacing: '0px',
                color: '#45556C'
              }}
            >
              Hand Picked Deals Just For You<br />
              Exclusive limited offers on premium travel experiences
            </p>
          </div> */}

          {/* <div className="flex items-center justify-center gap-4 mb-10">
            <div className="h-px w-16" style={{ background: '#D4AF37' }}></div>
            <div className="flex flex-col items-center gap-0">
              <Star className="w-4 h-4" style={{ color: '#D4AF37', fill: '#D4AF37' }} />
              <Star className="w-2.5 h-2.5" style={{ color: '#D4AF37', fill: '#D4AF37' }} />
            </div>
            <div className="h-px w-16" style={{ background: '#D4AF37' }}></div>
          </div> */}
        </div>
      </div>
      {/* CTA Section - Full Width */}
      <div className="w-full overflow-hidden relative mt-12">
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(135deg, #1A1F4D 0%, #1C2153 7.14%, #1E235A 14.29%, #1F2561 21.43%, #212867 28.57%, #232A6E 35.71%, #252C75 42.86%, #272E7C 50%, #2C3384 57.14%, #30378C 64.29%, #353C94 71.43%, #39419C 78.57%, #3E46A4 85.71%, #434BAD 92.86%, #4850B5 100%)'
          }}
        ></div>
        <div className="relative z-10 py-16 px-4 text-center">
          {/* Capsule Container for JOIN text only */}
          <div className="flex justify-center mb-4">
            <div
              className="inline-flex items-center px-6 py-2 rounded-full"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                backdropFilter: 'blur(8px)',
                border: '1px solid rgba(255, 255, 255, 0.2)'
              }}
            >
              <p
                className="text-white/80 text-sm font-semibold tracking-wider"
                style={{
                  fontFamily: "'Inter', sans-serif",
                  letterSpacing: '2px'
                }}
              >
                Join 500K+ Happy Travelers
              </p>
            </div>
          </div>

          <h2
            className="text-white mb-4 max-w-4xl mx-auto"
            style={{
              fontFamily: "'Playfair Display', serif",
              fontWeight: 700,
              fontSize: '42px',
              lineHeight: '1.2',
              letterSpacing: '-0.5px'
            }}
          >
            Ready to Start Your Dream Journey?
          </h2>

          <p
            className="text-white/80 max-w-2xl mx-auto mb-8"
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 400,
              fontSize: '16px',
              lineHeight: '24px'
            }}
          >
            Start planning your dream getaway with exclusive offers, personalized service, and unforgettable experiences.
          </p>

          <div className="flex items-center justify-center gap-4">
            <button
              onClick={() => window.location.href = '/'}
              className="px-8 py-3 rounded-full font-semibold transition-all duration-300 hover:opacity-90"
              style={{
                fontFamily: "'Inter', sans-serif",
                fontWeight: 600,
                fontSize: '14px',
                backgroundColor: '#FFFFFF',
                color: '#1A1F4D'
              }}
            >
              Start Planning
            </button>
            <button
              onClick={() => navigate('/explore-offers')}
              className="px-8 py-3 rounded-full font-semibold transition-all duration-300 hover:bg-white/40 border-2"
              style={{
                fontFamily: "'Inter', sans-serif",
                fontWeight: 600,
                fontSize: '14px',
                backgroundColor: 'transparent',
                color: '#FFFFFF',
                borderColor: '#FFFFFF'
              }}
            >
              Explore Offers
            </button>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}