import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import klar from '@/assets/images/klar_logo1.svg';
import ProfileDropdown from "@/components/ProfileComponents/ProfileDropdown";
import { Menu as MenuIcon } from 'lucide-react';

interface MainNavbarProps {
    bgColor?: string;
    textColor?: string;
}

const MainNavbar: React.FC<MainNavbarProps> = ({
    bgColor = "bg-white/90",
    textColor = "text-gray-600"
}) => {
    const [isProfileOpen, setIsProfileOpen] = useState(false);

    return (
        <nav className={`${bgColor} backdrop-blur-md sticky top-0 z-50 shadow-sm border-b border-gray-100`} onClick={() => setIsProfileOpen(false)}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Logo */}
                    <Link to="/" className="flex-shrink-0 flex items-center gap-2 group">
                        <img
                            src="/images/klar-logo.png"
                            alt="Klar Travel"
                            className="h-8 w-auto transition-transform duration-300 group-hover:scale-105"
                        />
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center space-x-1">
                        {['Flights', 'Hotels', 'Visa', 'Wallet'].map((item) => (
                            <Link
                                key={item}
                                to={`/${item.toLowerCase()}`}
                                className={`px-4 py-2 rounded-full text-sm md-text-lg  font-medium transition-all duration-200 ${item === 'Flights'
                                    ? 'bg-black text-white shadow-md'
                                    : `${textColor} hover:bg-gray-100 hover:text-gray-900`
                                    }`}
                            >
                                <span className="flex items-center gap-2 text-lg md-text-xl">
                                    {item === 'Flights' && <span>✈️</span>}
                                    {item === 'Wallet' && <span>💳</span>}
                                    {item}
                                </span>
                            </Link>
                        ))}
                    </div>

                    {/* Right Side - Profile & Menu */}
                    <div className="flex items-center gap-3 relative">
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                setIsProfileOpen(!isProfileOpen);
                            }}
                            className="flex items-center gap-3 pl-3 pr-1 py-1 rounded-full border border-gray-300 hover:shadow-md transition-shadow bg-white outline-none"
                        >
                            <MenuIcon size={20} className="text-gray-600" />
                            <div className="bg-gray-500 text-white rounded-full p-1.5">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                            </div>
                        </button>

                        {isProfileOpen && (
                            <div
                                className="absolute right-0 top-full mt-2 w-72 z-50"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <ProfileDropdown onClose={() => setIsProfileOpen(false)} />
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default MainNavbar;
