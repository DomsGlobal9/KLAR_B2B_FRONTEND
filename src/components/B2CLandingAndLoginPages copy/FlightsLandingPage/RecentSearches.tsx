import React from 'react';
import { Box, Container, Typography, Rating, Button } from '@mui/material';

interface HotelCardProps {
  image: string;
  name: string;
  stars: number;
  location: string;
  rating: number;
  reviews: number;
  price: string;
  discount?: string;
}

const HotelCard: React.FC<HotelCardProps> = ({ 
  image, name, stars, location, rating, reviews, price, discount 
}) => {
  return (
    <div className="min-w-[280px] md:min-w-0 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden transition-transform duration-300 ease-in-out hover:scale-[1.03] hover:shadow-md cursor-pointer group">
      {/* Image Container */}
      <div className="relative h-48 overflow-hidden">
        <img 
          src={image} 
          alt={name} 
          className="w-full h-full object-cover"
        />
        {discount && (
          <div className="absolute top-3 left-3 bg-green-500 text-white text-[10px] font-bold px-2 py-1 rounded-md">
            {discount}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col gap-1">
        <Typography variant="subtitle1" className="font-bold truncate text-gray-800">
          {name}
        </Typography>
        
        <Rating value={stars} readOnly size="small" sx={{ fontSize: '14px', color: '#f5a623' }} />
        
        <Typography variant="caption" className="text-gray-500">
          {location}
        </Typography>

        <div className="flex items-center gap-2 mt-2">
          <div className="bg-[#1a2b48] text-white text-[11px] font-bold px-1.5 py-0.5 rounded">
            {rating}
          </div>
          <Typography variant="caption" className="text-gray-400">
            {reviews} Reviews
          </Typography>
        </div>

        <div className="mt-3 flex items-baseline gap-1">
          <Typography variant="caption" className="text-gray-500">From</Typography>
          <Typography variant="subtitle1" className="font-black text-gray-900">
            ₹{price}
          </Typography>
          <Typography variant="caption" className="text-gray-500">per night</Typography>
        </div>
      </div>
    </div>
  );
};

const RecentSearches: React.FC = () => {
  const hotels: HotelCardProps[] = [
    {
      image: "/src/assets/images/recent_searches_card_img_1.jpg",
      name: "Super Townhouse Rohini...",
      stars: 3,
      location: "Hyderabad, India",
      rating: 8.1,
      reviews: 76,
      price: "1,767",
      discount: "40% OFF"
    },
    {
      image: "/src/assets/images/recent_searches_card_img_2.jpg",
      name: "Bloom Hotel - CR Park",
      stars: 4,
      location: "Hyderabad, India",
      rating: 8.2,
      reviews: 112,
      price: "5,578"
    },
    {
      image: "/src/assets/images/recent_searches_card_img_3.jpg",
      name: "Hotel Pearl",
      stars: 3,
      location: "Hyderabad, India",
      rating: 8.3,
      reviews: 30,
      price: "5,535"
    },
    {
      image: "/src/assets/images/recent_searches_card_img_4.jpg",
      name: "Hotel Sapphire House Pa...",
      stars: 4,
      location: "Hyderabad, India",
      rating: 7.5,
      reviews: 112,
      price: "2,258"
    }
  ];

  return (
    <Box className="py-8 bg-[#ffffff]">
      <Container maxWidth="xl">
        <div className="flex justify-between items-center mb-6">
          <Typography variant="h5" className="font-black text-gray-800" sx={{ fontWeight: 800 }}>
            Recent searches
          </Typography>
          <Button 
            variant="text" 
            className="text-blue-600 capitalize text-sm hover:bg-transparent"
            disableRipple
          >
            Clear all
          </Button>
        </div>

        {/* Responsive Grid: Scrollable on mobile, 4-columns on desktop */}
        <div className="flex overflow-x-auto pb-4 gap-4 md:grid md:grid-cols-2 lg:grid-cols-4 md:overflow-visible no-scrollbar">
          {hotels.map((hotel, index) => (
            <HotelCard key={index} {...hotel} />
          ))}
        </div>
      </Container>
    </Box>
  );
};

export default RecentSearches;