import React from 'react';
import { 
  TrendingUp, 
  Groups, 
  Star, 
  AccessTime, 
  LocalFireDepartment,
  NorthEast 
} from '@mui/icons-material';
import { Button } from '@mui/material';

interface Offer {
  id: number;
  title: string;
  description: string;
  tag: string;
  icon: React.ReactNode;
  buttonText: string;
  image: string;
}

const SpecialOffersSection: React.FC = () => {
  const offers: Offer[] = [
    {
      id: 1,
      title: 'Weekend Getaway',
      description: 'Book any weekend experience and save big on your adventure',
      tag: '50% OFF',
      icon: <TrendingUp />,
      buttonText: 'View Offers',
      image: '/public/images/tours_and_packages_special_offer_1.jpg', 
    },
    {
      id: 2,
      title: 'Family Adventures',
      description: 'Special rates for groups of 4 or more travelers',
      tag: '30% OFF',
      icon: <Groups />,
      buttonText: 'Explore',
      image: '/public/images/tours_and_packages_special_offer_2.jpg',
    },
    {
      id: 3,
      title: "Couple's Special",
      description: 'Buy one experience, get one free for couples',
      tag: 'BOGO',
      icon: <Star />,
      buttonText: 'Book Now',
      image: '/public/images/tours_and_packages_special_offer_3.jpg',
    },
    {
      id: 4,
      title: 'Early Bird',
      description: 'Book 30 days in advance and save more',
      tag: '25% OFF',
      icon: <AccessTime />,
      buttonText: 'See Deals',
      image: '/public/images/tours_and_packages_special_offer_4.jpg',
    },
  ];

  return (
    <section className="w-full max-w-full mx-auto px-6 md:px-12 xl:px-20 py-16 bg-white font-sans">
      {/* Header Section */}
      <div className="mb-10">
        {/* Hot Deals Badge */}
        <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-orange-500 to-pink-500 text-white px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider mb-4 shadow-sm">
          <LocalFireDepartment sx={{ fontSize: 16 }} />
          Hot Deals
        </div>
        
        <h2 className="text-4xl md:text-5xl font-semibold text-[#000000] mb-2 tracking-tight">
          Special Offers
        </h2>
        
        <p className="text-gray-500 text-base font-medium">
          Limited-time deals you don't want to miss
        </p>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {offers.map((offer) => (
          <div 
            key={offer.id} 
            className="group relative h-[300px] rounded-[32px] overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-2xl hover:-translate-y-1"
          >
            {/* Background Image with Dark Overlay for Text Legibility */}
            <div 
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
              style={{ backgroundImage: `url(${offer.image})` }}
            >
            </div>

            {/* Content Container */}
            <div className="relative h-full p-8 flex flex-col justify-between z-10">
              {/* Top Row: Icon and Tag */}
              <div className="flex justify-between items-start">
                <div className="bg-white/20 backdrop-blur-md p-2.5 rounded-2xl border border-white/30 text-white">
                  {offer.icon}
                </div>
                <span className="bg-white/90 text-gray-800 text-[10px] font-black px-3 py-1 rounded-full uppercase">
                  {offer.tag}
                </span>
              </div>

              {/* Bottom Row: Text and Button */}
              <div>
                <h3 className="text-2xl font-bold text-white mb-2">
                  {offer.title}
                </h3>
                <p className="text-white/80 text-[13px] leading-relaxed mb-6 line-clamp-2">
                  {offer.description}
                </p>
                
                <Button 
                  fullWidth
                  variant="contained"
                  endIcon={<NorthEast sx={{ fontSize: 14 }} />}
                  sx={{ 
                    bgcolor: 'white', 
                    color: '#1e293b',
                    borderRadius: '16px',
                    textTransform: 'none',
                    fontWeight: '700',
                    py: 1.2,
                    fontSize: '14px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    '&:hover': { 
                      bgcolor: '#f8fafc',
                      boxShadow: '0 6px 16px rgba(0,0,0,0.15)' 
                    }
                  }}
                >
                  {offer.buttonText}
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default SpecialOffersSection;