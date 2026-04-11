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
        <div className="flex-1 flex flex-col justify-between mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
            <div className="flex justify-end mt-6">
                <button
                    onClick={() => navigate('/visa')}
                    className="bg-[#E81919] hover:bg-red-700 text-white font-semibold flex items-center gap-2 px-8 py-3.5 rounded-xl shadow-lg transition-transform active:scale-95 whitespace-nowrap"
                >
                    <Search className="w-4 h-4" />
                    Check Requirements
                </button>
            </div>
        </div>
    );
}