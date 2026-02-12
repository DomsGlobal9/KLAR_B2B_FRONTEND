import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Plane, Building2, FileText, ShieldCheck, Menu, User } from 'lucide-react';

const Navbar = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const isActive = (id: string) => {
        if (id === 'flights') return location.pathname === '/dashboard' || location.pathname === '/' || location.pathname.startsWith('/flights');
        if (id === 'hotels') return location.pathname.startsWith('/hotels');
        if (id === 'visa') return location.pathname.startsWith('/visa');
        if (id === 'insurance') return location.pathname.startsWith('/insurance');
        return false;
    };

    const navItems = [
        { id: 'flights', name: 'Flights', icon: Plane, path: '/dashboard' },
        { id: 'hotels', name: 'Hotels', icon: Building2, path: '/hotels/search' },
        { id: 'visa', name: 'Visa', icon: FileText, path: '/visa' },
        { id: 'insurance', name: 'Insurance', icon: ShieldCheck, path: '/insurance' },
    ];

    return (
        <div className="w-full flex justify-center bg-white border-b border-gray-100">
            <div
                style={{
                    maxWidth: '1440px',
                    height: '65.25px',
                    paddingLeft: '60px',
                    paddingRight: '60px'
                }}
                className="w-full flex justify-between items-center"
            >
                {/* Logo Section */}
                <div
                    className="flex items-center gap-1 cursor-pointer"
                    onClick={() => navigate('/dashboard')}
                >
                    <img src="/klar-logo-new.png" alt="Klar" className="h-10" />
                </div>

                {/* Center Navigation Pill */}
                <div
                    style={{
                        width: '572.31px',
                        height: '65.25px',
                        borderRadius: '100px', // Large value for pill shape
                        borderWidth: '1.13px',
                        padding: '6.75px'
                    }}
                    className="flex items-center justify-between gap-[9px] border border-gray-200 bg-white"
                >
                    {navItems.map((item) => {
                        const active = isActive(item.id);
                        return (
                            <button
                                key={item.name}
                                onClick={() => navigate(item.path)}
                                className={`flex items-center justify-center gap-2 h-full flex-1 rounded-full transition-all duration-200 ${active
                                    ? 'bg-black text-white'
                                    : 'text-gray-500 hover:bg-gray-50'
                                    }`}
                            >
                                <item.icon size={18} strokeWidth={2.5} />
                                <span className={`font-bold text-sm ${active ? 'text-white' : 'text-gray-500'}`}>
                                    {item.name}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Right Section - User & Menu */}
                <div className="flex items-center gap-4">
                    <button className="p-2 rounded-full hover:bg-gray-100 transition-colors">
                        <Menu size={24} className="text-gray-700" />
                    </button>
                    <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center cursor-pointer hover:bg-gray-300 transition-colors">
                        <User size={20} className="text-gray-600" />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Navbar;
