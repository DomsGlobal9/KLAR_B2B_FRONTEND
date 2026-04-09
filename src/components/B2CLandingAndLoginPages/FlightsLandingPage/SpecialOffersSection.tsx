import React, { useRef } from 'react';
import { 
  Typography, 
  Button, 
  IconButton, 
  Chip, 
  Box,
  styled
} from '@mui/material';
import { 
  ChevronLeft, 
  ChevronRight, 
  ArrowForward 
} from '@mui/icons-material';

// Custom Styled Component for the Animated Card
const AnimatedCard = styled(Box)(() => ({
  display: 'flex',
  backgroundColor: '#fff',
  borderRadius: '24px',
  overflow: 'hidden',
  border: '1px solid #f0f0f0',
  boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
  height: '100%',
  minHeight: '200px',
  transition: 'all 0.3s ease-in-out',
  cursor: 'pointer',
  '&:hover': {
    transform: 'translateY(-8px)',
    boxShadow: '0 12px 30px rgba(0,0,0,0.12)',
  },
}));

const SpecialOffersSection: React.FC = () => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const categories = ['All', 'Flights', 'Hotels', 'Holidays', 'Buses', 'Attractions'];

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - clientWidth : scrollLeft + clientWidth;
      scrollRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  const offers = [
    { bank: 'YES BANK', img: '/src/assets/images/special_offers_img_1.jpg', title: 'Flat 12% OFF (Up to ₹1,800)', desc: 'On Domestic Flights', terms: 'Valid on YES BANK Credit Card', code: 'YESBANK' },
    { bank: 'HDFC', img: '/src/assets/images/special_offers_img_2.jpg', title: 'Up to 25% OFF on Stays', desc: 'Luxury Hotels & Resorts', terms: 'Valid on HDFC Bank Card', code: 'LUXSTAY' },
    { bank: 'VISA', img: '/src/assets/images/special_offers_img_3.jpg', title: 'Packages starting ₹25,000', desc: 'Bali, Thailand & More', terms: 'Min. booking value ₹50,000', code: 'SUMMER25' },
    { bank: 'ICICI', img: '/src/assets/images/special_offers_img_2.jpg', title: 'Flat 15% OFF', desc: 'Global Travel', terms: 'Valid on ICICI Cards', code: 'FLYFREE' },
  ];

  return (
    <Box className="py-12 px-4 md:px-8 bg-white max-w-7xl mx-auto rounded-[40px] my-10 border border-gray-100">
      {/* Header */}
      <Box className="flex justify-between items-center mb-6">
        <Typography variant="h4" sx={{ fontWeight: 800, color: '#1a2b49' }}>
          Special Offers
        </Typography>
        <Box className="flex gap-2">
          <IconButton onClick={() => scroll('left')} sx={{ border: '1px solid #eee' }}><ChevronLeft /></IconButton>
          <IconButton onClick={() => scroll('right')} sx={{ border: '1px solid #eee' }}><ChevronRight /></IconButton>
        </Box>
      </Box>

      {/* Categories */}
      <Box className="flex gap-2 mb-8 overflow-x-auto no-scrollbar pb-2">
        {categories.map((cat, i) => (
          <Chip 
            key={cat} 
            label={cat} 
            clickable 
            sx={{ 
              borderRadius: '50px', 
              px: 1, 
              backgroundColor: i === 0 ? '#FFF5F5' : 'transparent',
              color: i === 0 ? '#FF5757' : '#666',
              border: i === 0 ? '1px solid #FF5757' : '1px solid #eee',
              '&:hover': { backgroundColor: i === 0 ? '#FFF5F5' : '#f5f5f5' }
            }} 
          />
        ))}
      </Box>

      {/* Custom Slider with Scroll Snap */}
      <Box 
        ref={scrollRef}
        className="flex gap-6 overflow-x-auto no-scrollbar"
        sx={{ 
          scrollSnapType: 'x mandatory',
          scrollBehavior: 'smooth',
          '& > div': { scrollSnapAlign: 'start', flexShrink: 0 },

          '&::-webkit-scrollbar': { display: 'none' },
    msOverflowStyle: 'none',
    scrollbarWidth: 'none'
        }}
      >
        {offers.map((offer, index) => (
          <Box key={index} className="w-[85%] md:w-[calc(33.33%-16px)] min-w-[300px]">
            <AnimatedCard>
              {/* Left Side: Image */}
              <Box className="w-2/5 relative">
                <Box className="absolute top-2 left-2 z-10 bg-white/90 px-2 py-0.5 rounded text-[9px] font-bold shadow-sm">
                  {offer.bank}
                </Box>
                <img src={offer.img} alt="travel" className="w-full h-full object-cover" />
                {/* Curved transition mask */}
                <Box 
                  className="absolute inset-y-0 right-[-1px] w-6 bg-white" 
                  style={{ clipPath: 'polygon(100% 0, 0 0, 100% 50%, 0 100%, 100% 100%)' }}
                />
              </Box>

              {/* Right Side: Content */}
              <Box className="w-3/5 p-4 flex flex-col justify-between">
                <Box>
                  <Typography sx={{ fontWeight: 700, fontSize: '1.1rem', lineHeight: 1.2, mb: 0.5 }}>
                    {offer.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">{offer.desc}</Typography>
                  <Typography variant="caption" color="text.disabled" sx={{ fontSize: '10px' }}>{offer.terms}</Typography>
                </Box>

                <Box className="flex justify-between items-end mt-4">
                  <Box className="px-2 py-1 border border-dashed border-red-300 rounded bg-red-50 text-red-500 text-[11px] font-bold">
                    {offer.code}
                  </Box>
                  <Button size="small" sx={{ textTransform: 'none', fontWeight: 700, p: 0, minWidth: 0 }}>
                    View Details <ChevronRight sx={{ fontSize: 16 }} />
                  </Button>
                </Box>
              </Box>
            </AnimatedCard>
          </Box>
        ))}
      </Box>

      {/* Footer */}
      <Box className="flex justify-center mt-10">
        <Button 
          endIcon={<ArrowForward />} 
          sx={{ textTransform: 'none', fontWeight: 700, color: '#3b71fe' }}
        >
          View all offers
        </Button>
      </Box>
    </Box>
  );
};

export default SpecialOffersSection;