import React from 'react';
import { Box, Typography, Grid } from '@mui/material';

interface OfferCardItem {
  text: string;
  subText?: string;
  bgColor: string;
  imgUrl: string;
  imgAlt: string;
}

const offerData: OfferCardItem[] = [
  {
    text: 'Best fares &',
    subText: 'exclusive flight deals',
    bgColor: 'bg-[#D7C9FF]', 
    imgUrl: '/src/assets/images/offers_section_img_4.png', 
    imgAlt: 'Flight deals'
  },
  {
    text: '24×7',
    subText: 'customer support',
    bgColor: 'bg-[#BAE8FF]', 
    imgUrl: '/src/assets/images/offers_section_img_3.png', 
    imgAlt: 'Support'
  },
  {
    text: 'Best deals &',
    subText: 'prices on hotels',
    bgColor: 'bg-[#FF9C8D]', 
    imgUrl: '/src/assets/images/offers_section_img_2.png', 
    imgAlt: 'Hotel deals'
  },
  {
    text: 'Fast & hassle-',
    subText: 'free visa processing',
    bgColor: 'bg-[#A6C9FF]', 
    imgUrl: '/src/assets/images/offers_section_img_1.png', 
    imgAlt: 'Visa processing'
  }
];

const OffersSection: React.FC = () => {
  return (
    <Box component="section" className="w-full py-10 px-4 md:px-10">
      <Box className="max-w-7xl mx-auto">
        <Grid container spacing={3}>
          {offerData.map((item, index) => (
            <Grid key={index} size={{ xs: 12, sm: 6, md: 3 }}>
              <Box
                sx={{
                  transition: 'transform 0.3s ease-in-out',
                  cursor: 'pointer',
                  '&:hover': {
                    transform: 'scale(1.05)', 
                  },
                }}
                className={`${item.bgColor} relative overflow-hidden rounded-[2rem] h-[130px] flex items-center px-6 shadow-sm`}
              >
                <Box className="w-1/3 flex justify-center items-center">
                  <img 
                    src={item.imgUrl} 
                    alt={item.imgAlt} 
                    className="w-16 h-16 object-contain drop-shadow-md"
                  />
                </Box>

                <Box className="w-2/3 text-right">
                  <Typography 
                    variant="h6" 
                    className="text-[#1a2b49] font-bold leading-tight"
                    sx={{ fontSize: { xs: '1rem', md: '1.1rem' }, fontWeight: 800 }}
                  >
                    {item.text}
                  </Typography>
                  <Typography 
                    variant="body2" 
                    className="text-[#1a2b49] font-semibold opacity-80"
                    sx={{ fontSize: { xs: '0.85rem', md: '0.9rem' } }}
                  >
                    {item.subText}
                  </Typography>
                </Box>
              </Box>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Box>
  );
};

export default OffersSection;