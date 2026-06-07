import React from 'react';
import { 
  LocationOnOutlined, 
  AccessTime, 
  Star, 
  ChevronRight 
} from '@mui/icons-material';
import { Button } from '@mui/material';


export interface Package {
  id: number;
  title: string;
  location: string;
  duration: string;
  rating: number;
  reviews: number;
  price: string;
  image: string;
}

const FeaturedPackagesSection: React.FC = () => {
  // Using the data from your UI image
  const packages: Package[] = [
    { id: 1, title: 'Swiss Alps Adventure', location: 'Switzerland', duration: '7 Days / 6 Nights', rating: 4.9, reviews: 245, price: '₹1,25,000', image: '/public/images/tours_featured_package_1.jpg' },
    { id: 2, title: 'Swiss Alps Adventure', location: 'Switzerland', duration: '7 Days / 6 Nights', rating: 4.9, reviews: 245, price: '₹1,25,000', image: '/public/images/tours_featured_package_2.jpg' },
    { id: 3, title: 'Swiss Alps Adventure', location: 'Switzerland', duration: '7 Days / 6 Nights', rating: 4.9, reviews: 245, price: '₹1,25,000', image: '/public/images/tours_featured_package_3.jpg' },
    { id: 4, title: 'Swiss Alps Adventure', location: 'Switzerland', duration: '7 Days / 6 Nights', rating: 4.9, reviews: 245, price: '₹1,25,000', image: '/public/images/tours_featured_package_1.jpg' },
    { id: 5, title: 'Swiss Alps Adventure', location: 'Switzerland', duration: '7 Days / 6 Nights', rating: 4.9, reviews: 245, price: '₹1,25,000', image: '/public/images/tours_featured_package_2.jpg' },
    { id: 6, title: 'Swiss Alps Adventure', location: 'Switzerland', duration: '7 Days / 6 Nights', rating: 4.9, reviews: 245, price: '₹1,25,000', image: '/public/images/tours_featured_package_3.jpg' },
  ];

  return (
    <section className="w-full max-w-full mx-auto px-6 md:px-12 xl:px-20 py-12 bg-white font-sans">
      {/* Header Section */}
      <div className="flex justify-between items-start md:items-end mb-10">
        <div>
          <h2 className="text-3xl md:text-4xl font-bold text-[#1a1a1a] mb-1">
            Featured Packages
          </h2>
          <p className="text-gray-500 text-sm md:text-base">
            Handpicked tours for the best experience
          </p>
        </div>
        
        <button className="flex items-center gap-0.5 text-[#2563eb] font-semibold text-sm hover:underline whitespace-nowrap">
          View All <ChevronRight sx={{ fontSize: 18 }} />
        </button>
      </div>

      {/* Grid Layout - 3 columns on LG, 2 on MD, 1 on SM */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {packages.map((pkg) => (
          <div 
            key={pkg.id} 
            className="bg-white rounded-[24px] overflow-hidden border border-gray-100 shadow-[0_2px_15px_rgba(0,0,0,0.04)] shadow-lg transition-shadow duration-300"
          >
            {/* Image Container with 4:3 Aspect Ratio */}
            <div className="relative aspect-[4/3] w-full p-3 pb-0">
              <img 
                src={pkg.image} 
                alt={pkg.title} 
                className="w-full h-full object-cover rounded-[18px]"
              />
            </div>

            {/* Content Container */}
            <div className="p-6 pt-4">
              {/* Location */}
              <div className="flex items-center gap-1 text-gray-400 mb-2">
                <LocationOnOutlined sx={{ fontSize: 16 }} />
                <span className="text-[13px] font-medium">{pkg.location}</span>
              </div>

              {/* Title */}
              <h3 className="text-xl font-bold text-[#1a1a1a] mb-3">
                {pkg.title}
              </h3>

              {/* Duration & Rating Row */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-1.5 text-gray-500">
                  <AccessTime sx={{ fontSize: 18 }} />
                  <span className="text-[14px]">{pkg.duration}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Star sx={{ fontSize: 18, color: '#fbbf24' }} />
                  <span className="text-[14px] font-bold text-gray-800">{pkg.rating}</span>
                  <span className="text-[14px] text-gray-400">({pkg.reviews})</span>
                </div>
              </div>

              {/* Price & Action Footer */}
              <div className="flex items-center justify-between pt-2">
                <div className="flex flex-col">
                  <span className="text-[12px] text-gray-400 font-medium">Starting from</span>
                  <span className="text-2xl font-extrabold text-[#1a1a1a]">{pkg.price}</span>
                </div>
                
                <Button 
                  variant="contained"
                  sx={{ 
                    bgcolor: '#ff0000', 
                    '&:hover': { bgcolor: '#e60000' },
                    borderRadius: '10px',
                    textTransform: 'none',
                    fontWeight: '700',
                    px: 3,
                    py: 1,
                    boxShadow: 'none',
                    fontSize: '15px'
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

export default FeaturedPackagesSection;