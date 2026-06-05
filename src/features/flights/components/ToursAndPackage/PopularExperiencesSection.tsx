import React from 'react';
import { 
  LocationOn, 
  AccessTime, 
  Star, 
  FavoriteBorder, 
  ChevronRight 
} from '@mui/icons-material';
import { Button, IconButton } from '@mui/material';

interface Experience {
  id: number;
  title: string;
  location: string;
  duration: string;
  rating: number;
  reviews: number;
  price: string;
  tag: string;
  image: string;
}

const PopularExperiencesSection: React.FC = () => {
  const experiences: Experience[] = [
    { id: 1, title: 'Swiss Alps Adventure', location: 'Switzerland', duration: '7 Days / 6 Nights', rating: 4.9, reviews: 245, price: '₹1,25,000', tag: 'Bestseller', image: '/src/assets/images/tours_and_packages_popular_experience_1.jpg' },
    { id: 2, title: 'Maldives Luxury Escape', location: 'Maldives', duration: '5 Days / 4 Nights', rating: 5, reviews: 189, price: '₹2,15,000', tag: 'Luxury', image: '/src/assets/images/tours_and_packages_popular_experience_2.jpg' },
    { id: 3, title: 'Ancient Temples of Asia', location: 'Thailand & Cambodia', duration: '10 Days / 9 Nights', rating: 4.8, reviews: 312, price: '₹95,000', tag: 'Cultural', image: '/src/assets/images/tours_and_packages_popular_experience_3.jpg' },
    { id: 4, title: 'European Highlights', location: 'France, Italy & Spain', duration: '14 Days / 13 Nights', rating: 4.9, reviews: 428, price: '₹2,85,000', tag: 'Popular', image: '/src/assets/images/tours_and_packages_popular_experience_4.jpg' },
    { id: 5, title: 'African Safari Experience', location: 'Kenya & Tanzania', duration: '8 Days / 7 Nights', rating: 4.9, reviews: 267, price: '₹1,95,000', tag: 'Adventure', image: '/src/assets/images/tours_and_packages_popular_experience_5.jpg' },
    { id: 6, title: 'Northern Lights Wonder', location: 'Iceland & Norway', duration: '6 Days / 5 Nights', rating: 5, reviews: 156, price: '₹1,75,000', tag: 'Trending', image: '/src/assets/images/tours_and_packages_popular_experience_6.jpg' },
  ];

  return (
    <section className="w-full max-w-full mx-auto px-4 md:px-12 xl:px-20 py-10 md:py-16 bg-white font-sans">
      {/* Header Section */}
      <div className="flex justify-between items-start md:items-end mb-8 md:mb-12">
        <div>
          <h2 className="text-2xl md:text-4xl font-bold text-[#1a1a1a] mb-2 tracking-tight">
            Popular Experiences
          </h2>
          <p className="text-gray-500 text-xs md:text-base font-medium">
            Handpicked tours for the best experience
          </p>
        </div>
        
        <button className="flex items-center gap-1 text-[#2563eb] font-bold text-xs md:text-sm hover:underline whitespace-nowrap">
          View All <ChevronRight sx={{ fontSize: 18 }} />
        </button>
      </div>

      {/* Experience Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 lg:gap-10">
        {experiences.map((item) => (
          <div 
            key={item.id} 
            className="group bg-white rounded-[20px] md:rounded-[24px] overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.05)] hover:shadow-xl transition-all duration-300 border border-gray-100"
          >
            {/* Image Container - Fixed height replaced with Aspect Ratio */}
            <div className="relative aspect-[4/3] md:aspect-[16/10] lg:aspect-[4/3] w-full overflow-hidden">
              <img 
                src={item.image} 
                alt={item.title} 
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              
              {/* Overlay Tags */}
              <div className="absolute top-3 md:top-4 left-3 md:left-4 right-3 md:right-4 flex justify-between items-center">
                <span className="bg-white/95 backdrop-blur-sm text-[9px] md:text-[10px] font-bold px-2.5 py-1 rounded-md text-gray-700 shadow-sm uppercase tracking-wider">
                  {item.tag}
                </span>
                <IconButton 
                  size="small" 
                  sx={{ 
                    bgcolor: 'white', 
                    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
                    '&:hover': { bgcolor: '#f8f8f8' } 
                  }}
                >
                  <FavoriteBorder sx={{ fontSize: 18, color: '#1a1a1a' }} />
                </IconButton>
              </div>
            </div>

            {/* Content Container */}
            <div className="p-5 md:p-6">
              <div className="flex items-center gap-1 text-gray-400 mb-1.5">
                <LocationOn sx={{ fontSize: 14 }} />
                <span className="text-[11px] md:text-[12px] font-semibold uppercase tracking-wide">{item.location}</span>
              </div>

              <h3 className="text-lg md:text-xl font-bold text-[#1a1a1a] mb-2 leading-tight">
                {item.title}
              </h3>

              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-1.5 text-gray-500">
                  <AccessTime sx={{ fontSize: 16 }} />
                  <span className="text-[12px] md:text-[13px] font-medium">{item.duration}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Star sx={{ fontSize: 16, color: '#fbbf24' }} />
                  <span className="text-[12px] md:text-[13px] font-bold text-gray-800">{item.rating}</span>
                  <span className="text-[12px] md:text-[13px] text-gray-400">({item.reviews})</span>
                </div>
              </div>

              {/* Price and Action */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <div className="flex flex-col">
                  <span className="text-[10px] md:text-[11px] text-gray-400 font-bold uppercase tracking-tighter">Starting from</span>
                  <span className="text-lg md:text-xl font-black text-[#1a1a1a]">{item.price}</span>
                </div>
                
                <Button 
                  variant="contained"
                  sx={{ 
                    bgcolor: '#ff0000', 
                    '&:hover': { bgcolor: '#d60000' },
                    borderRadius: '8px',
                    textTransform: 'none',
                    fontWeight: '800',
                    px: { xs: 2, md: 3 },
                    py: 1,
                    boxShadow: 'none',
                    fontSize: { xs: '12px', md: '14px' }
                  }}
                >
                  Book Now
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default PopularExperiencesSection;