import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../features/authentication/hooks/useAuth';
import { User, LayoutDashboard, Wallet } from 'lucide-react';
import ProfileDropdown from '../../ProfileComponents/ProfileDropdown';

interface LandingNavbarProps {
    onLogout?: () => void;
}

const LandingNavbar: React.FC<LandingNavbarProps> = ({ onLogout }) => {
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();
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

    const handleLoginNavigation = () => {
        navigate('/login');
    };

    return (
        <nav className="bg-transparent backdrop-blur-sm relative z-[100]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-20">
                    <div className="flex items-center gap-12">
                        <button className="text-white hover:text-gray-200 transition-colors font-medium">
                            Destinations
                        </button>
                        <button className="text-white hover:text-gray-200 transition-colors font-medium">
                            Experiences
                        </button>
                    </div>

                    <div className="absolute left-1/2 transform -translate-x-1/2 cursor-pointer" onClick={() => navigate('/dashboard')}>
                        <img
                            src="/images/klar-logo.png"
                            alt="Klar Travel"
                            className="h-12 w-auto"
                        />
                    </div>

                    <div className="flex items-center gap-8">
                        <button className="text-white hover:text-gray-200 transition-colors font-medium">
                            Contact Us
                        </button>
                        <button className="text-white hover:text-gray-200 transition-colors font-medium">
                            About Us
                        </button>

                        {isAuthenticated ? (
                            <div className="flex items-center gap-4 relative" ref={dropdownRef}>
                                <button
                                    onClick={() => navigate('/dashboard')}
                                    className="flex items-center gap-2 text-white hover:text-gray-200 transition-colors font-medium"
                                >
                                    <LayoutDashboard className="w-5 h-5" />
                                    <span>Dashboard</span>
                                </button>
                                <button
                                    onClick={() => navigate('/wallet')}
                                    className="flex items-center gap-2 text-white hover:text-gray-200 transition-colors font-medium border-l border-white/20 pl-4"
                                >
                                    <Wallet className="w-5 h-5" />
                                    <span>Wallet</span>
                                </button>
                                <button
                                    onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                                    className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 transition-colors border border-white/30"
                                >
                                    <User className="w-6 h-6 text-white" />
                                </button>

                                {showProfileDropdown && <ProfileDropdown onLogout={onLogout} onClose={() => setShowProfileDropdown(false)} />}
                            </div>
                        ) : (
                            <button
                                onClick={handleLoginNavigation}
                                className="bg-[#4F8AFF] hover:bg-blue-600 text-white px-6 py-2 rounded-md font-medium transition-colors"
                            >
                                Login | Create Account
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default LandingNavbar;
