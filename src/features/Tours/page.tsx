import React from 'react';
import { Bell, Star } from 'lucide-react';
import Footer from '@/components/layout/Footer';
import TrendingDestinations from './components/TrendingDestinations';
import PremiumStays from './components/PremiumStays';
import HandPickedDeals from './components/HandPickedDeals';
import WhyChooseKlar from './components/WhyChooseKlar';
import CTASection from './components/CTASection';
import TourConsultationSection from './components/TourConsultationSection';

export default function ToursPackagesPage() {
  return (
    <div className="bg-white">
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Most Popular & Trending Destinations Section */}
        <TrendingDestinations />
        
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
        <PremiumStays />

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

        {/* Hand Picked Deals Section */}
        <HandPickedDeals />
        
        {/* Why Choose Klar Section */}
        <WhyChooseKlar />
      </div>

      <TourConsultationSection />
      
      {/* CTA Section - Full Width */}
      <CTASection />
      <Footer />
    </div>
  );
}