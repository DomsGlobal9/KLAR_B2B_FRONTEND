import React from "react";
import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import PackageCard from './PackageCard';

interface PackageItem {
    id: string;
    imageUrl: string;
    city: string;
    price: string;
}

interface PackageCarouselProps {
    title: string;
    subtitle: string;
    items: PackageItem[];
}

const PackageCarousel = ({ title, subtitle, items }: PackageCarouselProps) => {
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    const scroll = (direction: 'left' | 'right') => {
        if (scrollContainerRef.current) {
            const container = scrollContainerRef.current;
            const scrollAmount = 300; 
            if (direction === 'left') {
                container.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
            } else {
                container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
            }
        }
    };

    return (
        <div className="py-8 relative w-full">
           
            <div className="mb-6 px-4">
                <h2 className="text-[24px] font-[700] text-black font-[Poppins] leading-tight mb-2">
                    {title}
                </h2>
                <p className="text-[16px] font-[400] text-black font-[Poppins]">
                    {subtitle}
                </p>
            </div>

            
            <div className="relative group">
               

                <button
                    onClick={() => scroll('left')}
                    className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-10 w-10 h-10 bg-white rounded-full shadow-md flex items-center justify-center border border-gray-100 text-gray-700 hover:scale-105 transition-transform"
                    aria-label="Scroll left"
                >
                    <ChevronLeft size={20} />
                </button>

                <div
                    ref={scrollContainerRef}
                    className="flex gap-6 overflow-x-auto scrollbar-hide px-4 pb-4 snap-x"
                    style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                >
                    {items.map((item) => (
                        <div key={item.id} className="snap-start flex-shrink-0">
                            <PackageCard
                                imageUrl={item.imageUrl}
                                city={item.city}
                                price={item.price}
                            />
                        </div>
                    ))}
                </div>

                <button
                    onClick={() => scroll('right')}
                    className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-10 w-10 h-10 bg-white rounded-full shadow-md flex items-center justify-center border border-gray-100 text-gray-700 hover:scale-105 transition-transform"
                    aria-label="Scroll right"
                >
                    <ChevronRight size={20} />
                </button>
            </div>

            
            <div className="flex justify-center mt-6 gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-black"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-gray-400"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-gray-400"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-gray-400"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-gray-400"></div>
            </div>
        </div>
    );
};

export default PackageCarousel;
