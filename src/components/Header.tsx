import { FaUser, FaBars } from 'react-icons/fa';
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
