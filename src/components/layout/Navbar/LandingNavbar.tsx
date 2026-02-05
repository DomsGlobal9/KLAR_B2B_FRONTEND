import React from 'react';

interface LandingNavbarProps {
    onLogout?: () => void;
}

const LandingNavbar: React.FC<LandingNavbarProps> = ({ onLogout }) => {
    return (
        <nav className="bg-transparent backdrop-blur-sm">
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

                    <div className="absolute left-1/2 transform -translate-x-1/2">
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
                        <button
                            onClick={onLogout}
                            className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-md font-medium transition-colors"
                        >
                            {onLogout ? 'Logout' : 'Login | Create Account'}
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default LandingNavbar;