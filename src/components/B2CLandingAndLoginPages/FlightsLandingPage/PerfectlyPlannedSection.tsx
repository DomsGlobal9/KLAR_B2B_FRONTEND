import React from 'react';

interface DestinationImage {
  src: string;
  alt: string;
  size: 'sm' | 'md' | 'lg';
}

const images: DestinationImage[] = [
  { src: '/src/assets/images/perfectly_planned_img_3.png', alt: 'Beach', size: 'lg' },
  { src: '/src/assets/images/perfectly_planned_img_5.png', alt: 'Dubai', size: 'md' },
  { src: '/src/assets/images/perfectly_planned_img_4.png', alt: 'Burj Khalifa', size: 'sm' },
  { src: '/src/assets/images/perfectly_planned_img_1.png', alt: 'Taj Mahal', size: 'sm' },
  { src: '/src/assets/images/perfectly_planned_img_2.png', alt: 'Europe', size: 'md' },
  { src: '/src/assets/images/perfectly_planned_img_6.png', alt: 'Mountains', size: 'md' },
];

const getSizeClass = (size: string) => {
  switch (size) {
    case 'lg': return 'w-20 h-20 md:w-28 md:h-28 lg:w-32 lg:h-32';
    case 'md': return 'w-16 h-16 md:w-24 md:h-24 lg:w-28 lg:h-28';
    case 'sm': return 'w-14 h-14 md:w-20 md:h-20 lg:w-24 lg:h-24';
    default: return 'w-20 h-20';
  }
};

const PerfectlyPlannedSection: React.FC = () => {
  return (
    <section className="w-full py-12 md:py-20 lg:py-24 bg-white overflow-hidden">
      {/* Expanded max-width for Monitor view */}
      <div className="max-w-[1600px] mx-auto px-6">
        
        <div className="flex flex-col lg:flex-row items-center justify-between gap-10">
          
          {/* LEFT IMAGES: Only visible on Desktop/Laptops (lg and up) */}
          <div className="hidden lg:grid grid-cols-3 gap-4 flex-1 justify-items-end">
             {/* Top Row Left */}
             <ImageItem img={images[0]} />
             <ImageItem img={images[1]} />
             <ImageItem img={images[2]} />
             {/* Bottom Row Left (Indented) */}
             <div className="col-span-3 flex justify-end gap-4 mt-2 mr-10">
                <ImageItem img={images[3]} />
                <ImageItem img={images[4]} />
                <ImageItem img={images[5]} />
             </div>
          </div>

          {/* CENTER TEXT: Left aligned on Tablet, Center on Mobile/Monitor */}
          <div className="flex-1 text-center lg:text-center md:text-left w-full lg:max-w-xl">
            <h2 className="text-4xl md:text-5xl lg:text-7xl font-extrabold text-[#0F172A] leading-[1.1] tracking-tight">
              Your Travel, <br />
              Perfectly <span className="text-[#FF5722]">Planned!</span>
            </h2>
            
            {/* Tablet View Image Strip (md to lg) */}
            <div className="hidden md:flex lg:hidden mt-8 gap-4 overflow-hidden">
               {images.slice(0, 4).map((img, idx) => (
                 <ImageItem key={idx} img={img} />
               ))}
            </div>
          </div>

          {/* RIGHT IMAGES: Only visible on Desktop/Laptops (lg and up) */}
          <div className="hidden lg:grid grid-cols-3 gap-4 flex-1 justify-items-start">
             {/* Top Row Right */}
             <ImageItem img={images[2]} />
             <ImageItem img={images[1]} />
             <ImageItem img={images[0]} />
             {/* Bottom Row Right (Indented) */}
             <div className="col-span-3 flex justify-start gap-4 mt-2 ml-10">
                <ImageItem img={images[5]} />
                <ImageItem img={images[4]} />
                <ImageItem img={images[3]} />
             </div>
          </div>

          {/* MOBILE VIEW: Small horizontal scroll for 320px - 768px */}
          <div className="flex md:hidden overflow-x-auto gap-3 w-full no-scrollbar pb-4">
            {images.map((img, idx) => (
              <div key={idx} className="min-w-[100px] aspect-square rounded-xl overflow-hidden shadow-md">
                <img src={img.src} alt={img.alt} className="w-full h-full object-cover" />
              </div>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
};

// Internal reusable component for individual images
const ImageItem = ({ img }: { img: DestinationImage }) => (
  <div className={`${getSizeClass(img.size)} rounded-2xl overflow-hidden shadow-lg transform hover:scale-105 transition-all duration-500 border-4 border-white`}>
    <img src={img.src} alt={img.alt} className="w-full h-full object-cover" />
  </div>
);

export default PerfectlyPlannedSection;