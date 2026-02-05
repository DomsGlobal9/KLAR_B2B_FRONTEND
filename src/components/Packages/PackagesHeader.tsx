import { useNavigate } from 'react-router-dom';
import {
    Plane,
    Hotel,
    ShieldCheck,
    Menu,
    User
} from 'lucide-react';

interface PackagesHeaderProps {
    activeService?: 'flights' | 'hotels' | 'visa' | 'insurance' | 'holiday';
}

const PackagesHeader = ({ activeService = 'visa' }: PackagesHeaderProps) => {
    const navigate = useNavigate();

    const services = [
        { id: 'flights', label: 'Flights', icon: Plane, path: '/dashboard' },
        { id: 'hotels', label: 'Hotels', icon: Hotel, path: '/hotels/search' },
        {
            id: 'visa', label: 'Visa', icon: ({ className }: { className?: string }) => (
                <div className={`flex items-center justify-center font-bold text-[10px] border-2 border-current rounded-sm px-0.5 ${className}`}>VISA</div>
            ), path: '/visa'
        },
        { id: 'insurance', label: 'Insurance', icon: ShieldCheck, path: '/insurance' }
    ];

    return (
        <header className="fixed top-[37px] left-0 right-0 z-50 flex justify-center pointer-events-none">
            <div
                className="flex items-center pointer-events-auto"
                style={{
                    width: '1215px',
                    height: '58px',
                    gap: '263px',
                }}
            >
                <div
                    className="flex items-center cursor-pointer select-none"
                    onClick={() => navigate('/dashboard')}
                >
                    <img src="/images/logo.png" alt="Klar Travels" className="h-12 w-auto" />
                </div>

                {/* Main Navigation Pill */}
                <div className="flex-1 flex items-center justify-between">
                    <nav className="bg-gray-400/80 backdrop-blur-md rounded-full px-2 py-1.5 flex items-center gap-1 shadow-inner h-full w-full max-w-[700px]">
                        {services.map((service) => {
                            const Icon = service.icon;
                            const isActive = activeService === service.id;

                            return (
                                <button
                                    key={service.id}
                                    onClick={() => navigate(service.path)}
                                    className={`flex items-center gap-2 px-6 py-2.5 rounded-full transition-all duration-300 font-bold ${isActive
                                        ? 'bg-white text-gray-900 shadow-lg scale-105'
                                        : 'text-gray-200 hover:text-white hover:bg-white/10'
                                        }`}
                                >
                                    <Icon className={`w-5 h-5 ${isActive ? 'text-gray-900' : 'text-gray-200'}`} />
                                    <span className="text-[14px]">{service.label}</span>
                                </button>
                            );
                        })}
                    </nav>

                    {/* Right Action Pill */}
                    <div className="bg-white rounded-full p-1.5 flex items-center gap-3 shadow-lg border border-gray-100 ml-auto h-full">
                        <div className="p-1.5 hover:bg-gray-100 rounded-full cursor-pointer transition-colors">
                            <Menu className="w-5 h-5 text-gray-500" />
                        </div>
                        <div
                            className="bg-gray-600 p-2 rounded-full cursor-pointer hover:bg-gray-700 transition-colors"
                            onClick={() => navigate('/profile')}
                        >
                            <User className="w-5 h-5 text-white" />
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default PackagesHeader;

