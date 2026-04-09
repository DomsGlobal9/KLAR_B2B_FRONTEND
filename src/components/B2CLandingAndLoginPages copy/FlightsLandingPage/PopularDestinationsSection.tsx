import React, { useRef } from 'react';
import { Box, Container, Typography, IconButton } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

interface Destination {
  name: string;
  state: string;
  properties: number;
  image: string;
}

const destinations: Destination[] = [
  { name: "New Delhi", state: "DELHI", properties: 4688, image: "/src/assets/images/popular_destination_delhi.png" },
  { name: "Mumbai", state: "MAHARASHTRA", properties: 1766, image: "/src/assets/images/popular_destination_mumbai.png" },
  { name: "Goa", state: "GOA", properties: 4728, image: "/src/assets/images/popular_destination_goa.png" },
  { name: "Chennai", state: "TAMIL NADU", properties: 1401, image: "/src/assets/images/popular_destination_chennai.png" },
  { name: "Kolkata", state: "WEST BENGAL", properties: 968, image: "/src/assets/images/popular_destination_delhi.png" },
  { name: "Bangalore", state: "KARNATAKA", properties: 2150, image: "/src/assets/images/popular_destination_kolkata.png" },
];

const DestinationCard: React.FC<Destination> = ({ name, state, properties, image }) => (
  <div className="flex-shrink-0 w-[220px] md:w-[240px] transition-all duration-300 ease-in-out hover:scale-105 cursor-pointer">
    <div className="relative h-[300px] rounded-t-2xl overflow-hidden shadow-lg group">
      <img src={image} alt={name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex flex-col justify-end p-4 text-center">
        <Typography variant="h5" className="text-white font-bold leading-none">{name}</Typography>
        <Typography variant="caption" className="text-gray-300 tracking-[0.2em] mt-1 uppercase">{state}</Typography>
      </div>
    </div>
    <div className="bg-white border-x border-b border-gray-200 rounded-b-2xl p-4 flex justify-center items-center gap-2">
      <Typography variant="body2" className="font-bold text-gray-700">
        {properties} <span className="font-normal text-gray-500">Properties</span>
      </Typography>
      <ArrowForwardIcon sx={{ fontSize: 16 }} className="text-gray-400" />
    </div>
  </div>
);

const PopularDestinations: React.FC = () => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - clientWidth : scrollLeft + clientWidth;
      scrollRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  return (
    <Box className="py-12 bg-white overflow-hidden">
      <Container maxWidth="xl" className="relative">
        <div className="flex items-center justify-between mb-6">
          <Typography variant="h4" className="text-[#3b448a] font-bold" sx={{ fontWeight: 800 }}>
            Popular Destinations
          </Typography>
          
          {/* Slider Controls */}
          <div className="flex gap-2">
            <IconButton onClick={() => scroll('left')} className="bg-white shadow-md hover:bg-gray-50 border border-gray-100">
              <ChevronLeftIcon />
            </IconButton>
            <IconButton onClick={() => scroll('right')} className="bg-white shadow-md hover:bg-gray-50 border border-gray-100">
              <ChevronRightIcon />
            </IconButton>
          </div>
        </div>

        {/* Scrollable Container */}
        <div 
          ref={scrollRef}
          className="flex gap-5 overflow-x-auto no-scrollbar scroll-smooth snap-x pb-8 px-2"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {destinations.map((dest, index) => (
            <div key={index} className="snap-start">
              <DestinationCard {...dest} />
            </div>
          ))}
        </div>

        {/* Custom Pagination Indicator */}
        <div className="flex justify-center gap-2 mt-4">
          <div className="w-6 h-1 bg-blue-600 rounded-full"></div>
          <div className="w-6 h-1 bg-gray-200 rounded-full"></div>
        </div>
      </Container>
    </Box>
  );
};

export default PopularDestinations;