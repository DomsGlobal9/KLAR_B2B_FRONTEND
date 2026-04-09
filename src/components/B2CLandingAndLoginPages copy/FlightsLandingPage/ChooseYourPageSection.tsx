import React from 'react';
import { Box, Container, Typography } from '@mui/material';

interface SpaceCategory {
  title: string;
  image: string;
}

const categories: SpaceCategory[] = [
  { title: "Resorts", image: "/src/assets/images/choose_your_space_img_2.jpg" },
  { title: "Villas", image: "/src/assets/images/choose_your_space_img_3.jpg" },
  { title: "Apartments", image: "/src/assets/images/choose_your_space_img_4.jpg" },
  { title: "Cabins", image: "/src/assets/images/choose_your_space_img_5.jpg" },
  { title: "Beachfront", image: "/src/assets/images/choose_your_space_img_6.jpg" },
];

const CategoryCard: React.FC<SpaceCategory> = ({ title, image }) => (
  <div className="flex-shrink-0 group cursor-pointer transition-all duration-300 ease-in-out hover:-translate-y-2">
    <div className="relative w-[180px] h-[120px] md:w-[220px] md:h-[150px] rounded-2xl overflow-hidden shadow-md transition-all duration-300 group-hover:shadow-xl group-hover:scale-105">
      <img 
        src={image} 
        alt={title} 
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
      />
    </div>
    <Typography 
      variant="subtitle1" 
      className="text-center mt-3 font-bold text-[#1a2b48] group-hover:text-blue-600 transition-colors"
      sx={{ fontWeight: 800 }}
    >
      {title}
    </Typography>
  </div>
);

const ChooseYourPageSection: React.FC = () => {
  return (
    <Box className="py-12 bg-white">
      <Container maxWidth="xl">
        <Typography 
          variant="h5" 
          className="text-[#1a2b48] mb-8"
          sx={{ fontWeight: 800, fontSize: { xs: '1.5rem', md: '1.75rem', marginBottom: "10px" } }}
        >
          Choose Your Space
        </Typography>

        {/* Flex container with horizontal scroll on small devices (no-scrollbar).
            On tablet and desktop, it aligns as a centered grid.
        */}
        <div 
          className="flex gap-4 md:gap-6 overflow-x-auto pb-6 md:pb-0 md:justify-between no-scrollbar"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {categories.map((category, index) => (
            <CategoryCard key={index} {...category} />
          ))}
        </div>
      </Container>
    </Box>
  );
};

export default ChooseYourPageSection;