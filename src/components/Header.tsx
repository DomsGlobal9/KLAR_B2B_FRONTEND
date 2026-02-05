import { FaUser, FaPlane, FaHotel, FaPassport, FaShieldAlt, FaBars } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const Header = () => {
    const navigate = useNavigate();

    return (
        <header className="bg-white shadow-sm border-b border-gray-200">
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
                <div className="flex items-center gap-3">
                    {/* Mobile Menu Button */}
                    <button className="md:hidden text-gray-600 hover:text-gray-900">
                        <FaBars size={20} />
                    </button>

                    {/* Profile Icon */}
                    <button
                        onClick={() => navigate('/profile')}
                        className="w-9 h-9 bg-gray-300 rounded-full flex items-center justify-center hover:bg-gray-400 transition-colors"
                    >
                        <FaUser size={14} className="text-gray-700" />
                    </button>
                </div>
            </div>
        </header>
    );
};

export default Header;
