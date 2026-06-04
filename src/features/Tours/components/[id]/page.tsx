'use client';
import { useParams, useNavigate } from 'react-router-dom';
import { Star, MapPin, Calendar, Users, Check, Plane, Heart, Share2 } from 'lucide-react';
import Footer from '@/components/layout/Footer';
import { tourPackages } from '../data/tourPackagesData';

export default function TourPackageDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const packageId = id as string;
  
  const tourPackage = tourPackages.find((pkg: { id: string; }) => pkg.id === packageId);

  if (!tourPackage) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Package not found</h2>
          <button
            onClick={() => navigate(-1)}
            className="px-6 py-2 bg-[#1A1F4D] text-white rounded-lg hover:opacity-90"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen">
      {/* Hero Section */}
      <div className="relative h-[60vh] w-full overflow-hidden">
        <img
          src={tourPackage.image}
          alt={tourPackage.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
        
        {/* Navigation Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="absolute top-6 left-6 bg-white/20 backdrop-blur-md rounded-full p-2 hover:bg-white/30 transition-all duration-300"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </button>

        {/* Save and Share Buttons */}
        {/* <div className="absolute top-6 right-6 flex gap-3">
          <button className="bg-white/20 backdrop-blur-md rounded-full p-2 hover:bg-white/30 transition-all duration-300">
            <Heart className="h-5 w-5 text-white" />
          </button>
          <button className="bg-white/20 backdrop-blur-md rounded-full p-2 hover:bg-white/30 transition-all duration-300">
            <Share2 className="h-5 w-5 text-white" />
          </button>
        </div> */}

        {/* Hero Content */}
        <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center gap-2 mb-3">
              <MapPin className="w-5 h-5 text-[#D4AF37]" />
              <span className="text-lg">{tourPackage.destination}</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>
              {tourPackage.title}
            </h1>
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-[#D4AF37] fill-[#D4AF37]" />
                <span className="font-semibold">{tourPackage.rating}</span>
                <span className="text-white/70">(245 reviews)</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                <span>{tourPackage.duration}</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                <span>2-4 People</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2">
            {/* Price Banner */}
            <div className="bg-gradient-to-r from-[#1A1F4D] to-[#272E7C] rounded-2xl p-6 mb-8 text-white">
              <div className="flex justify-between items-center flex-wrap gap-4">
                <div>
                  <p className="text-white/70 text-sm">Starting from</p>
                  <p className="text-4xl font-bold">₹{tourPackage.price.toLocaleString()}</p>
                  <p className="text-white/70 text-sm">per person</p>
                </div>
                {/* <button className="px-8 py-3 bg-[#D4AF37] text-[#1A1F4D] rounded-full font-semibold hover:bg-[#c4a032] transition-all duration-300">
                  Book Now
                </button> */}
              </div>
            </div>

            {/* Overview Section */}
            <div className="mb-12">
              <h2 className="text-3xl font-bold mb-4" style={{ fontFamily: "'Playfair Display', serif", color: '#1A1F4D' }}>
                Overview
              </h2>
              <p className="text-gray-600 leading-relaxed">
                {tourPackage.overview}
              </p>
            </div>

            {/* Journey Plan Section */}
            <div className="mb-12">
              <h2 className="text-3xl font-bold mb-6" style={{ fontFamily: "'Playfair Display', serif", color: '#1A1F4D' }}>
                Journey Plan
              </h2>
              <div className="space-y-4">
                {tourPackage.journeyPlan.map((day: any) => (
                  <div key={day.day} className="border-l-4 border-[#D4AF37] pl-4 py-2">
                    <h3 className="text-xl font-semibold text-[#1A1F4D] mb-1">
                      DAY {day.day}: {day.title}
                    </h3>
                    <p className="text-gray-600">{day.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Best For Section */}
            <div className="mb-12">
              <h2 className="text-3xl font-bold mb-6" style={{ fontFamily: "'Playfair Display', serif", color: '#1A1F4D' }}>
                Best For
              </h2>
              <div className="flex flex-wrap gap-3">
                {tourPackage.bestFor.map((item: any) => (
                  <span
                    key={item}
                    className="px-4 py-2 rounded-full text-sm font-semibold"
                    style={{
                      background: 'radial-gradient(50% 100% at 50% 50%, rgba(255, 255, 255, 0.217) 0%, rgba(212, 175, 55, 0.175) 100%)',
                      color: '#1A1F4D',
                      border: '1px solid rgba(212, 175, 55, 0.3)'
                    }}
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            {/* Highlights Section */}
            <div>
              <h2 className="text-3xl font-bold mb-6" style={{ fontFamily: "'Playfair Display', serif", color: '#1A1F4D' }}>
                Highlights
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {tourPackage.highlights.map((highlight: any) => (
                  <div key={highlight} className="flex items-center gap-3">
                    <Check className="w-5 h-5 text-[#D4AF37]" />
                    <span className="text-gray-700">{highlight}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Sidebar */}
          <div className="lg:col-span-1">
            {/* Quick Info Card */}
            <div className="bg-gray-50 rounded-2xl p-6 sticky top-6">
              <h3 className="text-xl font-bold mb-4" style={{ color: '#1A1F4D' }}>
                Quick Info
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Duration</span>
                  <span className="font-semibold text-gray-900">{tourPackage.duration}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Destination</span>
                  <span className="font-semibold text-gray-900">{tourPackage.destination}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Group Size</span>
                  <span className="font-semibold text-gray-900">2-4 People</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Best Season</span>
                  <span className="font-semibold text-gray-900">Oct - Mar</span>
                </div>
                <hr className="my-4" />
                <div>
                  <span className="text-gray-600">Includes</span>
                  <ul className="mt-2 space-y-2">
                    <li className="flex items-center gap-2 text-sm">
                      <Plane className="w-4 h-4 text-[#D4AF37]" />
                      <span>Flight Tickets</span>
                    </li>
                    <li className="flex items-center gap-2 text-sm">
                      <MapPin className="w-4 h-4 text-[#D4AF37]" />
                      <span>Accommodation</span>
                    </li>
                    <li className="flex items-center gap-2 text-sm">
                      <Users className="w-4 h-4 text-[#D4AF37]" />
                      <span>Guided Tours</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}