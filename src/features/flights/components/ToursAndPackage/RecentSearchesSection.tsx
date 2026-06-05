import React from 'react';
import { 
  History, 
  Search, 
  LocationOn 
} from '@mui/icons-material';
import { Button } from '@mui/material';

interface Destination {
  id: number;
  name: string;
  image: string;
}

const RecentSearchesSection: React.FC = () => {
  const destinations: Destination[] = [
    { id: 1, name: 'Maldives', image: 'public/images/tours_and_packages_recent_1.jpg' },
    { id: 2, name: 'Goa', image: 'public/images/tours_and_packages_recent_2.jpg' },
    { id: 3, name: 'Kerala', image: 'public/images/tours_and_packages_recent_3.jpg' },
    { id: 4, name: 'Kochi', image: 'public/images/tours_and_packages_recent_4.jpg' },
  ];

  return (
    <section className="w-full max-w-full mx-auto px-6 md:px-12 xl:px-20 py-12 font-sans bg-white">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-1.5 bg-[#1d4ed8] text-white px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider">
            <History sx={{ fontSize: 16 }} />
            Your Activity
          </div>
          
          <h2 className="text-4xl md:text-5xl lg:text-5xl font-semibold text-[#1e293b] tracking-tight">
            Recent Searches
          </h2>
          
          <p className="text-gray-500 text-base font-medium">
            Pick up where you left off
          </p>
        </div>

        <Button 
          variant="outlined" 
          sx={{ 
            borderRadius: '25px', 
            textTransform: 'none', 
            color: '#475569', 
            borderColor: '#cbd5e1',
            fontSize: '14px',
            px: 4,
            py: 1,
            '&:hover': { borderColor: '#1e293b', bgcolor: 'transparent' }
          }}
        >
          Clear All
        </Button>
      </div>

      {/* Grid: 4 columns on large, and scales up to occupy full width */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {destinations.map((dest) => (
          <div 
            key={dest.id} 
            className="group relative h-[320px] lg:h-[400px] w-full rounded-[32px] overflow-hidden cursor-pointer transition-all duration-500 hover:shadow-2xl"
          >
            {/* Background Image */}
            <img 
              src={dest.image} 
              alt={dest.name} 
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
            
            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

            {/* Search Icon (Top Right) */}
            <div className="absolute top-5 right-5">
              <div className="bg-white rounded-full p-2 shadow-xl transform transition-transform group-hover:rotate-12">
                <Search sx={{ fontSize: 24, color: '#2563eb' }} />
              </div>
            </div>

            {/* Location Label (Bottom Left) */}
            <div className="absolute bottom-8 left-8 flex items-center gap-3">
              <div className="bg-black/40 backdrop-blur-lg p-2.5 rounded-2xl border border-white/20">
                <LocationOn sx={{ fontSize: 22, color: '#fff' }} />
              </div>
              <span className="text-white text-2xl font-semibold tracking-wide">
                {dest.name}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default RecentSearchesSection;