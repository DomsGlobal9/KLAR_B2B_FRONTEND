import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import VisaCard from '../../components/Visa/VisaCard';
import RequirementCard from '../../components/Visa/RequirementCard';
import VisaPlanModal from '../../components/Visa/VisaPlanModal';
import PackagesHeader from '../../components/Packages/PackagesHeader';
import PackagesFooter from '../../components/Packages/PackagesFooter';
import { Plane, Briefcase, GraduationCap, Building2, Users, ArrowRightLeft, ChevronLeft } from 'lucide-react';

const VISAS = [
    {
        id: 'tourist',
        title: 'Tourist Visa',
        description: 'A tourist visa allows individuals to travel to a foreign country for leisure, sightseeing, cultural experiences, or visiting friends and family. It is a short-term visa issued for a specific duration and does not permit employment or business activities.',
        icon: Plane
    },
    {
        id: 'business',
        title: 'Business Visa',
        description: 'A business visa allows individuals to travel to a foreign country for professional purposes such as meetings, conferences, or negotiations. It does not permit long-term employment.',
        icon: Briefcase
    },
    {
        id: 'student',
        title: 'Student Visa',
        description: 'A student visa is issued to individuals who intend to study at a recognized educational institution in a foreign country.',
        icon: GraduationCap
    },
    {
        id: 'work',
        title: 'Work Visa',
        description: 'A work visa allows individuals to take up paid employment in a foreign country for a specific period.',
        icon: Building2
    },
    {
        id: 'dependent',
        title: 'Dependent Visa',
        description: 'A dependent visa allows family members (spouses and children) to join a primary visa holder in a foreign country.',
        icon: Users
    },
    {
        id: 'transit',
        title: 'Transit Visa',
        description: 'A transit visa allows travelers to pass through a country for a short period while on their way to a final destination.',
        icon: ArrowRightLeft
    }
];

const VisaSelection = () => {
    const navigate = useNavigate();
    const [activeVisa, setActiveVisa] = useState('');
    const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);

    const handleVisaClick = (visaId: string) => {
        if (activeVisa === visaId) {
            setActiveVisa('');
        } else {
            setActiveVisa(visaId);
        }
    };

    return (
        <div className="min-h-screen bg-[#F7F8FA] font-sans pb-20 relative pt-[95px]">
            <PackagesHeader activeService="visa" />

            {/* Modal Overlay */}
            <VisaPlanModal
                isOpen={!!activeVisa}
                onClose={() => setActiveVisa('')}
                selectedPlanId={selectedPlanId}
                onSelectPlan={setSelectedPlanId}
            />



            {/* Header Bar */}
            <div className="w-full bg-[#1F2A6B] h-[72px] flex items-center shadow-sm">
                <div className="max-w-[1400px] mx-auto px-10 w-full">
                    <h1 className="text-white font-semibold text-[19px]">Complete Visa Process Guide</h1>
                </div>
            </div>

            {/* Breadcrumb */}
            <div className="max-w-[1400px] mx-auto px-10 pt-6 pb-2">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                    <button onClick={() => navigate('/')} className="hover:text-[#1F2A6B] transition-colors">
                        Home
                    </button>
                    <ChevronLeft size={16} className="rotate-180 text-gray-400" />
                    <span className="font-semibold text-[#1F2A6B]">Visa</span>
                </div>
            </div>

            {/* Main Content Info */}
            <main className="px-10 max-w-[1400px] mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Left Column: Visa Cards */}
                    <div className="lg:col-span-2 space-y-4">
                        {VISAS.map((visa) => (
                            <VisaCard
                                key={visa.id}
                                title={visa.title}
                                description={visa.description}
                                icon={visa.icon}
                                isActive={activeVisa === visa.id}
                                onClick={() => handleVisaClick(visa.id)}
                            />
                        ))}
                    </div>

                    {/* Right Column: Sticky Sidebar */}
                    <div className="lg:col-span-1">
                        <RequirementCard />
                    </div>

                </div>
            </main>
            <div className="mt-20">
                <PackagesFooter />
            </div>
        </div>
    );
};

export default VisaSelection;
