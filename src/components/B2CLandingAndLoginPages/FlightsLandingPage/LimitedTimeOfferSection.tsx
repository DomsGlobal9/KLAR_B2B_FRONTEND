import React, { useState, useEffect } from 'react';
import { Box, Container, Typography, Button, IconButton } from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

interface Offer {
  title: string;
  description: string;
  image: string;
  badge: string;
}

const offers: Offer[] = [
  {
    title: "Fly to Australia",
    description: "Enjoy exclusive flight deals that combine the best prices with a seamless, premium booking experience.",
    image: "/src/assets/images/limited_time_offer_img.jpg",
    badge: "Limited Time Offer"
  },
  {
    title: "Escape to Maldives",
    description: "Book your tropical getaway now and save up to 40% on luxury overwater villas and round-trip flights.",
    image: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1600",
    badge: "Seasonal Deal"
  },
  {
    title: "Explore Europe",
    description: "Journey through historic cities with our curated multi-city flight packages and premium hotel stays.",
    image: "https://images.unsplash.com/photo-1467269204594-9661b134dd2b?auto=format&fit=crop&w=1600",
    badge: "Exclusive Access"
  }
];

const LimitedTimeOfferSection: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);

  const handleNext = () => {
    setActiveStep((prev) => (prev === offers.length - 1 ? 0 : prev + 1));
  };

  const handleBack = () => {
    setActiveStep((prev) => (prev === 0 ? offers.length - 1 : prev - 1));
  };

  // Auto-slide every 8 seconds
  useEffect(() => {
    const timer = setInterval(handleNext, 8000);
    return () => clearInterval(timer);
  }, []);

  return (
    <Box className="py-10 bg-white">
      <Container maxWidth="xl" className="relative group">
        
        {/* Banner Card */}
        <div 
          className="relative w-full min-h-[320px] md:min-h-[380px] rounded-[32px] overflow-hidden transition-all duration-500 ease-in-out hover:scale-[1.01] shadow-xl"
        >
          {/* Background Image with Overlay */}
          <div 
            className="absolute inset-0 transition-all duration-700 ease-in-out"
            style={{ 
              backgroundImage: `linear-gradient(to right, rgba(15, 23, 42, 0.9) 20%, rgba(15, 23, 42, 0.1) 80%), url(${offers[activeStep].image})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
          />

          {/* Content Container */}
          <div className="relative h-full z-10 p-8 md:p-16 flex flex-col justify-center max-w-2xl">
            {/* Badge */}
            <div className="mb-6">
              <span className="bg-[#ff5a5f] text-white text-[10px] md:text-xs font-bold px-4 py-2 rounded-full uppercase tracking-wider">
                {offers[activeStep].badge}
              </span>
            </div>

            {/* Heading */}
            <Typography 
              variant="h2" 
              className="text-white font-black mb-4"
              sx={{ 
                fontWeight: 900, 
                fontSize: { xs: '2.5rem', md: '3.5rem', marginBottom: "10px" },
                lineHeight: 1.1
              }}
            >
              {offers[activeStep].title}
            </Typography>

            {/* Description */}
            <Typography 
              variant="body1" 
              className="text-gray-200 mb-8 max-w-md font-medium"
              sx={{ fontSize: { xs: '0.9rem', md: '1.1rem', marginBottom: "10px" }, opacity: 0.9 }}
            >
              {offers[activeStep].description}
            </Typography>

            {/* Action Button */}
            <div>
              <Button 
                variant="contained" 
                className="bg-white text-[#3b448a] hover:bg-gray-100 px-10 py-3 rounded-xl font-bold capitalize shadow-none"
                sx={{ 
                  backgroundColor: 'white', 
                  color: '#3b448a',
                  '&:hover': { backgroundColor: '#f3f4f6' }
                }}
              >
                Book Now
              </Button>
            </div>
          </div>

          {/* Navigation Arrows (Visible on Hover) */}
          <div className="absolute inset-0 flex items-center justify-between px-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
            <IconButton 
              onClick={handleBack} 
              className="bg-white/20 backdrop-blur-md text-white hover:bg-white/40 pointer-events-auto"
            >
              <ChevronLeftIcon fontSize="large" />
            </IconButton>
            <IconButton 
              onClick={handleNext} 
              className="bg-white/20 backdrop-blur-md text-white hover:bg-white/40 pointer-events-auto"
            >
              <ChevronRightIcon fontSize="large" />
            </IconButton>
          </div>
        </div>

        {/* Pagination Dots */}
        <div className="flex justify-center gap-2 mt-6">
          {offers.map((_, index) => (
            <button
              key={index}
              onClick={() => setActiveStep(index)}
              className={`h-1.5 transition-all duration-300 rounded-full ${
                activeStep === index ? 'w-8 bg-[#3b448a]' : 'w-4 bg-gray-300'
              }`}
            />
          ))}
        </div>
      </Container>
    </Box>
  );
};

export default LimitedTimeOfferSection;