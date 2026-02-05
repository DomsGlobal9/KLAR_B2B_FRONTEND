import { FaUser, FaBell, FaGlobe } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const Header = () => {
    const navigate = useNavigate();

    return (
        <header className="bg-white shadow-sm border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
                <div className="cursor-pointer" onClick={() => navigate('/dashboard')}>
                    <img src="/images/logo.png" alt="Klar Travels" className="h-10 w-auto" />
                </div>
                <nav className="hidden md:flex items-center gap-8">
                    <button onClick={() => navigate('/dashboard')} className="text-gray-700 hover:text-[#1e1e6e] font-medium text-sm">Flights</button>
                    <button onClick={() => navigate('/hotels/search')} className="text-gray-700 hover:text-[#1e1e6e] font-medium text-sm">Hotels</button>
                    <button className="text-gray-700 hover:text-[#1e1e6e] font-medium text-sm">Visa</button>
                    <button className="text-gray-700 hover:text-[#1e1e6e] font-medium text-sm">Insurance</button>
                </nav>
                <div className="flex items-center gap-4">
                    <button className="text-gray-600 hover:text-gray-900"><FaGlobe size={18} /></button>
                    <button className="text-gray-600 hover:text-gray-900 relative"><FaBell size={18} /><span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center">3</span></button>
                    <button onClick={() => navigate('/profile')} className="flex items-center gap-2 text-gray-700 hover:text-[#1e1e6e]"><div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center"><FaUser size={14} /></div><span className="text-sm font-medium hidden md:block">Profile</span></button>
                </div>
            </div>
        </header>
    );
};

export default Header;
