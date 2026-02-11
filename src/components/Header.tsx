import React from "react";
import { useState, useRef, useEffect } from 'react';
import { FaUser, FaPlane, FaHotel, FaPassport, FaShieldAlt, FaBars } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import ProfileDropdown from './ProfileComponents/ProfileDropdown';
import { useScroll } from '../hooks/useScroll';

const Header = () => {
    const navigate = useNavigate();
    const { isVisible } = useScroll();
    const [showProfileDropdown, setShowProfileDropdown] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setShowProfileDropdown(false);
            }
        };

        if (showProfileDropdown) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [showProfileDropdown]);

    return (
        <header
            className={`bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50 transition-transform duration-300 ${isVisible ? 'translate-y-0' : '-translate-y-full'
                }`}
        >
            <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
                {/* Klar Logo */}
                <div className="flex items-center cursor-pointer" onClick={() => navigate('/dashboard')}>
                    <img src="/klar-logo-new.png" alt="Klar" className="h-10" />
                </div>



                {/* Right Side - Menu and Profile */}
                <div className="flex items-center gap-3 relative" ref={dropdownRef}>
                    {/* Mobile Menu Button */}
                    <button className="md:hidden text-gray-600 hover:text-gray-900">
                        <FaBars size={20} />
                    </button>

                    {/* Profile Icon */}
                    <button
                        onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                        className="w-9 h-9 bg-gray-300 rounded-full flex items-center justify-center hover:bg-gray-400 transition-colors"
                    >
                        <FaUser size={14} className="text-gray-700" />
                    </button>

                    {showProfileDropdown && <ProfileDropdown />}
                </div>
            </div>
        </header>
    );
};

export default Header;
