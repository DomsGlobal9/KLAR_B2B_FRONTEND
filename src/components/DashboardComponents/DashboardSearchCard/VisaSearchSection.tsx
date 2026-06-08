import { useState } from 'react';
import { Users, MapPin, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface VisaSearchSectionProps {
    activeTab: string;
}

export default function VisaSearchSection({ }: VisaSearchSectionProps) {
    const navigate = useNavigate();
    const [nationality, setNationality] = useState('');
    const [destination, setDestination] = useState('');

    const inputWrapperClass = "bg-white rounded-xl flex items-center px-4 py-3 shadow-sm h-[52px] w-full relative";

    return (
        <div className="flex-1 flex flex-col mt-4 relative">
            {/* MOBILE VIEW */}
            <div className="flex flex-col relative md:hidden mt-2">
                <div className="grid grid-cols-1 gap-2">
                    <div className={inputWrapperClass}>
                        <Users className="w-5 h-5 text-gray-400 shrink-0 mr-3" />
                        <input
                            type="text"
                            value={nationality}
                            onChange={(e) => setNationality(e.target.value)}
                            placeholder="Your Nationality (e.g. Indian)"
                            className="w-full bg-transparent text-sm font-medium text-gray-700 focus:outline-none"
                        />
                    </div>
                    <div className={inputWrapperClass}>
                        <MapPin className="w-5 h-5 text-gray-400 shrink-0 mr-3" />
                        <input
                            type="text"
                            value={destination}
                            onChange={(e) => setDestination(e.target.value)}
                            placeholder="Destination Country"
                            className="w-full bg-transparent text-sm font-medium text-gray-700 focus:outline-none"
                        />
                    </div>
                </div>
                <div className="flex justify-center mt-4">
                    <button
                        onClick={() => navigate('/visa')}
                        className="bg-orange-500 hover:bg-orange-600 text-white font-bold flex items-center gap-2 px-10 py-3 rounded-lg shadow-lg transition-all active:scale-95 whitespace-nowrap"
                    >
                        <Search className="w-5 h-5" />
                        Check Requirements
                    </button>
                </div>
            </div>

            {/* DESKTOP VIEW */}
            <div className="hidden md:flex flex-col items-center relative w-full h-full">
                <div
                    className="flex items-center justify-between bg-white relative mx-auto"
                    style={{
                        width: '1050px',
                        height: '140px',
                        borderRadius: '16px',
                        borderWidth: '0.67px',
                        borderColor: '#e5d9c5',
                        marginTop: '22px',
                        boxShadow: '0px 4px 20px rgba(0,0,0,0.05)'
                    }}
                >
                    {/* Nationality */}
                    <div className="w-[50%] px-6 border-r border-[#e5d9c5] h-[80px] flex items-center relative">
                        <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center mr-4 shrink-0">
                            <Users className="w-5 h-5 text-gray-700" />
                        </div>
                        <div className="flex flex-col justify-center h-full w-full">
                            <span className="text-[13px] text-gray-500 font-medium mb-1">Nationality</span>
                            <input
                                type="text"
                                value={nationality}
                                onChange={(e) => setNationality(e.target.value)}
                                placeholder="Your Nationality (e.g. Indian)"
                                className="w-full bg-transparent text-[18px] font-semibold text-[#2c3e50] focus:outline-none placeholder-gray-300"
                            />
                        </div>
                    </div>

                    {/* Destination */}
                    <div className="w-[50%] px-6 h-[80px] flex items-center relative pl-8">
                        <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center mr-4 shrink-0">
                            <MapPin className="w-5 h-5 text-gray-700" />
                        </div>
                        <div className="flex flex-col justify-center h-full w-full">
                            <span className="text-[13px] text-gray-500 font-medium mb-1">Destination</span>
                            <input
                                type="text"
                                value={destination}
                                onChange={(e) => setDestination(e.target.value)}
                                placeholder="Destination Country"
                                className="w-full bg-transparent text-[18px] font-semibold text-[#2c3e50] focus:outline-none placeholder-gray-300"
                            />
                        </div>
                    </div>
                </div>

                {/* Search Button */}
                <button
                    onClick={() => navigate('/visa')}
                    className="bg-[#7A1315] hover:bg-[#5a0e10] text-white font-semibold flex items-center justify-center gap-2 rounded-[12px] shadow-lg transition-all duration-200 mx-auto"
                    style={{ width: '220px', height: '48px', marginTop: '-24px', position: 'relative', zIndex: 10 }}
                >
                    <Search className="w-5 h-5" />
                    <span className="text-[16px]">Check Requirements</span>
                </button>
            </div>
        </div>
    );
}