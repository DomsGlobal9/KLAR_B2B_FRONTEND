import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../features/authentication/hooks/useAuth';
import { User } from 'lucide-react';
import ProfileDropdown from '../../ProfileComponents/ProfileDropdown';

interface LandingNavbarProps {
    onLogout?: () => void;
}

const LandingNavbar: React.FC<LandingNavbarProps> = ({ onLogout }) => {
    const navigate = useNavigate();
    const { isAuthenticated, logout } = useAuth();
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
        <nav className="absolute top-0 left-0 right-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-20">
                    <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
                        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-lg">
                            <span className="text-2xl font-bold text-blue-600">K</span>
                        </div>
                        <span className="text-2xl font-bold text-white tracking-tight">Klar</span>
                    </div>

                    <div className="hidden md:flex items-center space-x-8">
                        {['Flights', 'Hotels', 'Packages', 'Visa', 'Insurance'].map((item) => (
                            <button
                                key={item}
                                className="text-white/90 hover:text-white font-medium transition-colors text-sm uppercase tracking-wide"
                            >
                                {item}
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center gap-4">
                        {isAuthenticated ? (
                            <ProfileDropdown onLogout={onLogout} />
                        ) : (
                            <div className="flex items-center gap-4">
                                <button
                                    onClick={() => navigate('/login')}
                                    className="text-white hover:text-white/80 font-medium transition-colors"
                                >
                                    Log in
                                </button>
                                <button
                                    onClick={() => navigate('/signup')}
                                    className="bg-white text-blue-600 px-5 py-2.5 rounded-full font-bold hover:bg-blue-50 transition-colors shadow-lg"
                                >
                                    Sign up
                                </button>

                                {showProfileDropdown && <ProfileDropdown onLogout={onLogout} onClose={() => setShowProfileDropdown(false)} />}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default LandingNavbar;
