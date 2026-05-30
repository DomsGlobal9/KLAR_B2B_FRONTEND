import { Bell, Plane, MapPin, Tag, Star, Heart, TrendingUp, Diamond } from 'lucide-react';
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

export default function FlightsContent() {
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
            <div className="group rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer">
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
            <div className="group rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer">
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
            <div className="group rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer">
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
            <div className="group rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer">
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
            <div className="group rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer">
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
            <div className="group rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer">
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

        {/* Curated Collection Section - MOVED HERE (above Explore More Destinations) */}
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
              {/* <TrendingUp className="w-3.5 h-3.5 text-[#9A790B]" /> */}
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
            <div className="group rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer bg-white">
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
                  <MapPin className="w-3.5 h-3.5 text-[1B4079]" />
                  <p className="text-sm text-[1B4079]">Maldives</p>
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-sm text-[1B4079]">Entire villa</span>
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
            <div className="group rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer bg-white">
              <div className="relative h-56 overflow-hidden">
                <img
                  src={Bali2}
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
                  <span className="font-semibold">4.8</span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-gray-900 mb-1 truncate text-lg">Infinity Edge Resort</h3>
                <div className="flex items-center gap-1 mb-2">
                  <MapPin className="w-3.5 h-3.5 text-[1B4079]" />
                  <p className="text-sm text-[1B4079]">Bali, Indonesia</p>
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-sm text-[1B4079]">Luxury Suite</span>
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

            {/* Card 3 - Santorini */}
            <div className="group rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer bg-white">
              <div className="relative h-56 overflow-hidden">
                <img
                  src={Phuket}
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
                <h3 className="font-bold text-gray-900 mb-1 truncate text-lg">Sunset Paradise Villa</h3>
                <div className="flex items-center gap-1 mb-2">
                  <MapPin className="w-3.5 h-3.5 text-[1B4079]" />
                  <p className="text-sm text-[1B4079]">Phuket, Thailand</p>
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-sm text-[1B4079]">Entire villa</span>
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

            {/* Card 4 - Phuket */}
            <div className="group rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer bg-white">
              <div className="relative h-56 overflow-hidden">
                <img
                  src={Greece2}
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
                  <span className="font-semibold">5</span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-gray-900 mb-1 truncate text-lg">Aegean Cliffside Escape</h3>
                <div className="flex items-center gap-1 mb-2">
                  <MapPin className="w-3.5 h-3.5 text-[1B4079]" />
                  <p className="text-sm text-[1B4079]">Santorini, Greece</p>
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-sm text-[1B4079]">Cave suite</span>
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
          <div className="flex justify-center gap-8">
            {/* Deal Card 1 - LIMITED DEAL */}
            <div className="relative bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 h-96 w-80">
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

            {/* Deal Card 2 - EXCLUSIVE */}
            <div className="relative bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 h-96 w-80">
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

            {/* Deal Card 3 - SUPER DEALS */}
            <div className="relative bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 h-96 w-80">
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
          <div className="flex justify-center mt-10">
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
          </div>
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
                  fontSize: '40px',
                  lineHeight: '60px',
                  letterSpacing: '-1px',
                  color: '#1A1F4D'
                }}
              >
                Why Choose Klar
              </span>
            </div>
          </div>

          <h2
            className="text-center mb-3"
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 400,
              fontSize: '20px',
              lineHeight: '30px',
              letterSpacing: '0px',
              color: '#1A1F4D'
            }}
          >
            Thoughtfully curated experience unmatched luxury complete peace of mind
          </h2>

          <div className="flex items-center justify-center gap-4 mb-10">
            <div className="h-px w-16" style={{ background: '#D4AF37' }}></div>
            <div className="flex flex-col items-center gap-0">
              <Star className="w-4 h-4" style={{ color: '#D4AF37', fill: '#D4AF37' }} />
              <Star className="w-2.5 h-2.5" style={{ color: '#D4AF37', fill: '#D4AF37' }} />
            </div>
            <div className="h-px w-16" style={{ background: '#D4AF37' }}></div>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Feature 1 - Hand Picked Luxury */}
            <div
              className="text-center p-6 rounded-2xl hover:shadow-lg transition-all duration-300"
              style={{
                background: 'radial-gradient(50% 100% at 50% 50%, rgba(255, 255, 255, 0.217) 0%, rgba(212, 175, 55, 0.175) 100%)'
              }}
            >
              <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <svg className="w-10 h-10 text-[#D4AF37]" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                  <path d="M12 2L22 12L12 22L2 12L12 2Z" fill="#D4AF37" />
                </svg>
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
                <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="#D4AF37" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M12 16V12" stroke="#D4AF37" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M12 8H12.01" stroke="#D4AF37" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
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
                <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22 11.08V12C21.9988 14.1564 21.3005 16.2547 20.0093 17.9818C18.7182 19.709 16.9033 20.9725 14.8354 21.5839C12.7674 22.1953 10.5573 22.1219 8.53447 21.3746C6.51168 20.6273 4.78465 19.2461 3.61096 17.4371C2.43727 15.628 1.87979 13.4881 2.02168 11.3363C2.16356 9.18455 2.99721 7.13631 4.39828 5.49706C5.79935 3.85781 7.69279 2.71537 9.79619 2.24013C11.8996 1.7649 14.1003 1.98232 16.07 2.85999" stroke="#D4AF37" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M22 4L12 14.01L9 11.01" stroke="#D4AF37" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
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
                <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20 12V8H4V12M20 12L12 18L4 12M20 12H22M2 12H4M12 2V4M12 22V20M19.07 4.93L17.66 6.34M6.34 17.66L4.93 19.07M17.66 17.66L19.07 19.07M6.34 6.34L4.93 4.93" stroke="#D4AF37" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z" stroke="#D4AF37" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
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
        </div>

        {/* Trending Flights Section */}
        <div className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Trending Flights</h2>
            <button className="text-blue-600 hover:text-blue-700 font-medium text-sm">
              View All
            </button>
          </div>
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-gradient-to-br from-red-600 to-red-800 rounded-xl p-5 text-white shadow-lg hover:shadow-xl transition-shadow cursor-pointer relative">
              <div className="absolute top-3 right-3">
                <Heart className="w-5 h-5 text-white" />
              </div>
              <div className="mb-2">
                <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">POPULAR</span>
              </div>
              <div className="mb-3">
                <div className="text-sm opacity-90">Delhi to Bangalore</div>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-xs">₹</span>
                <span className="text-3xl font-bold">2,400</span>
              </div>
            </div>
            <div className="bg-gradient-to-br from-purple-600 to-purple-800 rounded-xl p-5 text-white shadow-lg hover:shadow-xl transition-shadow cursor-pointer relative">
              <div className="absolute top-3 right-3">
                <Heart className="w-5 h-5 text-white" />
              </div>
              <div className="mb-2">
                <span className="bg-purple-500 text-white text-xs px-2 py-1 rounded-full">POPULAR</span>
              </div>
              <div className="mb-3">
                <div className="text-sm opacity-90">Chennai to Bangalore</div>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-xs">₹</span>
                <span className="text-3xl font-bold">2,200</span>
              </div>
            </div>
            <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl p-5 text-white shadow-lg hover:shadow-xl transition-shadow cursor-pointer relative">
              <div className="absolute top-3 right-3">
                <Heart className="w-5 h-5 text-white" />
              </div>
              <div className="mb-2">
                <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full">POPULAR</span>
              </div>
              <div className="mb-3">
                <div className="text-sm opacity-90">Delhi to Kochi</div>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-xs">₹</span>
                <span className="text-3xl font-bold">2,800</span>
              </div>
            </div>
            <div className="bg-gradient-to-br from-pink-600 to-pink-800 rounded-xl p-5 text-white shadow-lg hover:shadow-xl transition-shadow cursor-pointer relative">
              <div className="absolute top-3 right-3">
                <Heart className="w-5 h-5 text-white" />
              </div>
              <div className="mb-2">
                <span className="bg-pink-500 text-white text-xs px-2 py-1 rounded-full">SALE</span>
              </div>
              <div className="mb-3">
                <div className="text-sm opacity-90">Bangalore to Hyderabad</div>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-xs">₹</span>
                <span className="text-3xl font-bold">2,100</span>
              </div>
            </div>
          </div>
        </div>

        {/* Choose Your Space Section */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Choose Your Space</h2>
          <div className="grid grid-cols-6 gap-4">
            <div className="rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-shadow cursor-pointer">
              <img src="https://images.pexels.com/photos/261102/pexels-photo-261102.jpeg?auto=compress&cs=tinysrgb&w=400" alt="Resorts" className="w-full h-32 object-cover" />
              <div className="p-3 bg-white text-center">
                <div className="font-semibold text-gray-900">Resorts</div>
              </div>
            </div>
            <div className="rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-shadow cursor-pointer">
              <img src="https://images.pexels.com/photos/1732414/pexels-photo-1732414.jpeg?auto=compress&cs=tinysrgb&w=400" alt="Villas" className="w-full h-32 object-cover" />
              <div className="p-3 bg-white text-center">
                <div className="font-semibold text-gray-900">Villas</div>
              </div>
            </div>
            <div className="rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-shadow cursor-pointer">
              <img src="https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?auto=compress&cs=tinysrgb&w=400" alt="Apartments" className="w-full h-32 object-cover" />
              <div className="p-3 bg-white text-center">
                <div className="font-semibold text-gray-900">Apartments</div>
              </div>
            </div>
            <div className="rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-shadow cursor-pointer">
              <img src="https://images.pexels.com/photos/1268871/pexels-photo-1268871.jpeg?auto=compress&cs=tinysrgb&w=400" alt="Cabins" className="w-full h-32 object-cover" />
              <div className="p-3 bg-white text-center">
                <div className="font-semibold text-gray-900">Cabins</div>
              </div>
            </div>
            <div className="rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-shadow cursor-pointer">
              <img src="https://images.pexels.com/photos/994605/pexels-photo-994605.jpeg?auto=compress&cs=tinysrgb&w=400" alt="Beachfront" className="w-full h-32 object-cover" />
              <div className="p-3 bg-white text-center">
                <div className="font-semibold text-gray-900">Beachfront</div>
              </div>
            </div>
            <div className="rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-shadow cursor-pointer">
              <img src="https://images.pexels.com/photos/338504/pexels-photo-338504.jpeg?auto=compress&cs=tinysrgb&w=400" alt="Luxury" className="w-full h-32 object-cover" />
              <div className="p-3 bg-white text-center">
                <div className="font-semibold text-gray-900">Luxury</div>
              </div>
            </div>
          </div>
        </div>

        {/* Limited Time Offer Section */}
        <div className="mb-12 bg-gradient-to-r from-blue-600 to-blue-800 rounded-2xl overflow-hidden relative">
          <div className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-30" style={{ backgroundImage: 'url(https://images.pexels.com/photos/46148/aircraft-jet-landing-cloud-46148.jpeg?auto=compress&cs=tinysrgb&w=1200)' }} />
          <div className="relative z-10 p-12">
            <div className="max-w-2xl">
              <div className="inline-block bg-red-600 text-white text-xs px-3 py-1 rounded-full mb-4">LIMITED TIME OFFER</div>
              <h2 className="text-4xl font-bold mb-4 text-white">Fly To Australia</h2>
              <p className="text-white/90 mb-6 text-lg">Enjoy exclusive flight deals that combine the best deals with a relaxing atmosphere.</p>
              <button className="bg-white text-blue-700 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors">Book Now</button>
            </div>
          </div>
        </div>

        {/* Explore Travel Styles Section */}
        <div className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Explore Travel Styles</h2>
              <p className="text-gray-600 text-sm">Let us make your travel planning hassle free</p>
            </div>
            <div className="flex gap-4">
              <button className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 border-b-2 border-transparent hover:border-gray-900">Beach</button>
              <button className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 border-b-2 border-transparent hover:border-gray-900">Culture</button>
              <button className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 border-b-2 border-transparent hover:border-gray-900">Family</button>
              <button className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 border-b-2 border-transparent hover:border-gray-900">Wellness</button>
              <button className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 border-b-2 border-transparent hover:border-gray-900">Adventure</button>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-6">
            <div className="rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-shadow cursor-pointer relative">
              <div className="absolute top-3 right-3 z-10 flex gap-2">
                <button className="bg-white/90 backdrop-blur-sm p-2 rounded-full hover:bg-white transition-colors"><Heart className="w-4 h-4 text-gray-700" /></button>
              </div>
              <img src="https://images.pexels.com/photos/3250613/pexels-photo-3250613.jpeg?auto=compress&cs=tinysrgb&w=600" alt="Maldives" className="w-full h-56 object-cover" />
              <div className="p-4 bg-white">
                <div className="font-bold text-lg text-gray-900 mb-1">Maldives</div>
                <div className="text-sm text-gray-600 mb-2">4 Nights • Flight • Hotel</div>
                <div className="flex justify-between items-center"><div className="text-lg font-bold text-gray-900">From ₹25000</div></div>
              </div>
            </div>
            <div className="rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-shadow cursor-pointer relative">
              <div className="absolute top-3 right-3 z-10 flex gap-2">
                <button className="bg-white/90 backdrop-blur-sm p-2 rounded-full hover:bg-white transition-colors"><Heart className="w-4 h-4 text-gray-700" /></button>
              </div>
              <img src="https://images.pexels.com/photos/2166559/pexels-photo-2166559.jpeg?auto=compress&cs=tinysrgb&w=600" alt="Bali" className="w-full h-56 object-cover" />
              <div className="p-4 bg-white">
                <div className="font-bold text-lg text-gray-900 mb-1">Bali</div>
                <div className="text-sm text-gray-600 mb-2">5 Nights • Flight • Hotel</div>
                <div className="flex justify-between items-center"><div className="text-lg font-bold text-gray-900">From ₹33000</div></div>
              </div>
            </div>
            <div className="rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-shadow cursor-pointer relative">
              <div className="absolute top-3 right-3 z-10 flex gap-2">
                <button className="bg-white/90 backdrop-blur-sm p-2 rounded-full hover:bg-white transition-colors"><Heart className="w-4 h-4 text-gray-700" /></button>
              </div>
              <img src="https://images.pexels.com/photos/164336/pexels-photo-164336.jpeg?auto=compress&cs=tinysrgb&w=600" alt="Greece" className="w-full h-56 object-cover" />
              <div className="p-4 bg-white">
                <div className="font-bold text-lg text-gray-900 mb-1">Greece</div>
                <div className="text-sm text-gray-600 mb-2">6 Nights • Flight • Hotel</div>
                <div className="flex justify-between items-center"><div className="text-lg font-bold text-gray-900">From ₹75000</div></div>
              </div>
            </div>
            <div className="rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-shadow cursor-pointer relative">
              <div className="absolute top-3 right-3 z-10 flex gap-2">
                <button className="bg-white/90 backdrop-blur-sm p-2 rounded-full hover:bg-white transition-colors"><Heart className="w-4 h-4 text-gray-700" /></button>
              </div>
              <img src="https://images.pexels.com/photos/338515/pexels-photo-338515.jpeg?auto=compress&cs=tinysrgb&w=600" alt="Paris" className="w-full h-56 object-cover" />
              <div className="p-4 bg-white">
                <div className="font-bold text-lg text-gray-900 mb-1">Paris</div>
                <div className="text-sm text-gray-600 mb-2">4 Nights • Flight • Hotel</div>
                <div className="flex justify-between items-center"><div className="text-lg font-bold text-gray-900">From ₹86500</div></div>
              </div>
            </div>
          </div>
        </div>

        {/* Popular Bundles Section */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Popular Bundles</h2>
          <div className="grid grid-cols-3 gap-6">
            <div className="rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-shadow cursor-pointer">
              <div className="h-48 bg-gray-800 relative">
                <img src="https://images.pexels.com/photos/460672/pexels-photo-460672.jpeg?auto=compress&cs=tinysrgb&w=600" alt="London" className="w-full h-full object-cover" />
                <div className="absolute bottom-3 left-3 bg-gray-900/80 backdrop-blur-sm px-3 py-1 rounded-lg"><span className="text-white text-sm font-semibold">Business Verified</span></div>
              </div>
              <div className="p-5 bg-white">
                <div className="flex justify-between items-start mb-2">
                  <div><div className="font-bold text-lg text-gray-900 mb-1">London Corporate</div><div className="text-sm text-gray-600">5 Nights • Business Class • 5 Star</div></div>
                  <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full font-semibold">+50.00%</span>
                </div>
                <div className="text-sm text-gray-600 mb-3">British Airways • 4 Travelers</div>
                <div className="flex justify-between items-center">
                  <div className="text-2xl font-bold text-gray-900">₹42000</div>
                  <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors">View Details</button>
                </div>
              </div>
            </div>
            <div className="rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-shadow cursor-pointer">
              <div className="h-48 bg-gray-800 relative">
                <img src="https://images.pexels.com/photos/1024967/pexels-photo-1024967.jpeg?auto=compress&cs=tinysrgb&w=600" alt="Paris" className="w-full h-full object-cover" />
                <div className="absolute bottom-3 left-3 bg-gray-900/80 backdrop-blur-sm px-3 py-1 rounded-lg"><span className="text-white text-sm font-semibold">Romantic Getaway</span></div>
              </div>
              <div className="p-5 bg-white">
                <div className="flex justify-between items-start mb-2">
                  <div><div className="font-bold text-lg text-gray-900 mb-1">Paris for Two</div><div className="text-sm text-gray-600">6 Nights • Economy • 4 Star</div></div>
                  <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full font-semibold">+80.00%</span>
                </div>
                <div className="text-sm text-gray-600 mb-3">Air France • 2 Travelers</div>
                <div className="flex justify-between items-center">
                  <div className="text-2xl font-bold text-gray-900">₹72000</div>
                  <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors">View Details</button>
                </div>
              </div>
            </div>
            <div className="rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-shadow cursor-pointer">
              <div className="h-48 bg-gray-800 relative">
                <img src="https://images.pexels.com/photos/1697912/pexels-photo-1697912.jpeg?auto=compress&cs=tinysrgb&w=600" alt="Manali" className="w-full h-full object-cover" />
                <div className="absolute bottom-3 left-3 bg-gray-900/80 backdrop-blur-sm px-3 py-1 rounded-lg"><span className="text-white text-sm font-semibold">Hill Station Romance</span></div>
              </div>
              <div className="p-5 bg-white">
                <div className="flex justify-between items-start mb-2">
                  <div><div className="font-bold text-lg text-gray-900 mb-1">Manali Hills</div><div className="text-sm text-gray-600">4 Nights • Economy • 3 Star</div></div>
                  <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full font-semibold">+50.00%</span>
                </div>
                <div className="text-sm text-gray-600 mb-3">IndiGo • 2 Travelers</div>
                <div className="flex justify-between items-center">
                  <div className="text-2xl font-bold text-gray-900">₹76000</div>
                  <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors">View Details</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stay Somewhere Unique Section */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Stay Somewhere Unique</h2>
          <div className="grid grid-cols-4 gap-6">
            <div className="rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-shadow cursor-pointer">
              <img src="https://images.pexels.com/photos/1457842/pexels-photo-1457842.jpeg?auto=compress&cs=tinysrgb&w=500" alt="Glass Villa" className="w-full h-48 object-cover" />
              <div className="p-4 bg-white">
                <div className="font-bold text-lg text-gray-900 mb-1">Glass Villa</div>
                <div className="text-sm text-gray-600 mb-3">London</div>
                <div className="text-xl font-bold text-gray-900">₹33000</div>
              </div>
            </div>
            <div className="rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-shadow cursor-pointer">
              <img src="https://images.pexels.com/photos/1268871/pexels-photo-1268871.jpeg?auto=compress&cs=tinysrgb&w=500" alt="Treehouse" className="w-full h-48 object-cover" />
              <div className="p-4 bg-white">
                <div className="font-bold text-lg text-gray-900 mb-1">Treehouse</div>
                <div className="text-sm text-gray-600 mb-3">Kerala</div>
                <div className="text-xl font-bold text-gray-900">₹37000</div>
              </div>
            </div>
            <div className="rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-shadow cursor-pointer">
              <img src="https://images.pexels.com/photos/189296/pexels-photo-189296.jpeg?auto=compress&cs=tinysrgb&w=500" alt="Water Villa" className="w-full h-48 object-cover" />
              <div className="p-4 bg-white">
                <div className="font-bold text-lg text-gray-900 mb-1">Water Villa</div>
                <div className="text-sm text-gray-600 mb-3">Maldives</div>
                <div className="text-xl font-bold text-gray-900">₹82000</div>
              </div>
            </div>
            <div className="rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-shadow cursor-pointer">
              <img src="https://images.pexels.com/photos/262047/pexels-photo-262047.jpeg?auto=compress&cs=tinysrgb&w=500" alt="Cave Hotel" className="w-full h-48 object-cover" />
              <div className="p-4 bg-white">
                <div className="font-bold text-lg text-gray-900 mb-1">Cave Hotel</div>
                <div className="text-sm text-gray-600 mb-3">Turkey</div>
                <div className="text-xl font-bold text-gray-900">₹37000</div>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl p-12">
          <div className="grid grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold text-gray-900 mb-4">Start your journey by one click, explore beautiful world!</h2>
              <p className="text-gray-700 mb-6">Use our tools and you can find the best travel insurance, there are also a number of different tour packages and attractive offers.</p>
            </div>
            <div className="flex justify-end">
              <img src="https://images.pexels.com/photos/1371360/pexels-photo-1371360.jpeg?auto=compress&cs=tinysrgb&w=600" alt="Travel" className="w-full max-w-md rounded-2xl shadow-2xl" />
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}