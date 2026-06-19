import React from 'react';
import { Phone, Mail, MapPin } from 'lucide-react';

interface HelpSectionProps {
    className?: string;
}

export default function HelpSection({ className = '' }: HelpSectionProps) {
    return (
        <div className={`w-full ${className}`}>
            <div
                className="relative rounded-2xl overflow-hidden py-6 px-6 md:py-8 md:px-10 text-center"
                style={{
                    background: 'linear-gradient(135deg, rgba(221, 223, 233, 0.87) 0%, #d2d3dfb1 100%)',
                }}
            >
                {/* Decorative elements */}
                <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                <div className="absolute bottom-0 left-0 w-40 h-40 bg-white/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

                <div className="relative z-10 flex flex-col md:flex-row items-center justify-center gap-4 md:gap-8">
                    {/* Icon */}
                    <div className="flex-shrink-0">
                        <div className="w-12 h-12 rounded-full bg-[#BFDBFE] flex items-center justify-center">
                            <Phone className="w-6 h-6 text-[#D4AF37]" />
                        </div>
                    </div>

                    {/* Text content */}
                    <div className="flex-1 text-center md:text-left">
                        <h3
                            className="font-bold leading-8 text-[#1F262E]"
                            style={{
                                fontFamily: "'Playfair Display', serif",
                                fontSize: '24px',
                            }}
                        >
                            Need help with your booking?
                        </h3>
                        <p
                            className="text-[#4B5563] text-sm md:text-base"
                            style={{ fontFamily: "'Inter', sans-serif" }}
                        >
                            Our travel experts are here to assist you at every step of your journey.
                        </p>
                    </div>

                    {/* Contact Button */}
                    <button
                        onClick={() => window.location.href = '/contact-us'}
                        className="flex-shrink-0 inline-flex items-center gap-2 px-6 py-2.5 rounded-full font-semibold text-white bg-[#272E7C] hover:bg-[#1A1F4D] transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl text-sm"
                        style={{ fontFamily: "'Inter', sans-serif" }}
                    >
                        <Phone className="w-4 h-4" />
                        Contact Us
                    </button>
                </div>
            </div>
        </div>
    );
}