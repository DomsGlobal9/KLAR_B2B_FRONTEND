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

                {/* Navigation Buttons */}
                <nav className="hidden md:flex items-center gap-2">
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                        <FaPlane className="text-gray-600" size={14} />
                        <span className="text-gray-700 font-medium text-sm">Flights</span>
                    </button>
                    <button
                        onClick={() => navigate('/hotels/search')}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
                    >
                        <FaHotel className="text-gray-800" size={14} />
                        <span className="text-gray-900 font-medium text-sm">Hotels</span>
                    </button>
                    <button
                        onClick={() => navigate('/visa')}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                        <FaPassport className="text-gray-600" size={14} />
                        <span className="text-gray-700 font-medium text-sm">Visa</span>
                    </button>
                    <button
                        className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                        <FaShieldAlt className="text-gray-600" size={14} />
                        <span className="text-gray-700 font-medium text-sm">Insurance</span>
                    </button>
                </nav>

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
