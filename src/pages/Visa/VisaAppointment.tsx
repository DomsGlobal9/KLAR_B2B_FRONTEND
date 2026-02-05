import { useState, useEffect } from 'react';

import VisaProcessStepper from '../../components/Visa/VisaProcessStepper';
import { ChevronLeft, ArrowRight, HelpCircle, MapPin, Calendar, Fingerprint, Camera } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import PackagesHeader from '../../components/Packages/PackagesHeader';
import PackagesFooter from '../../components/Packages/PackagesFooter';

interface VisaCenter {
    id: string;
    name: string;
    location: string;
    availableSlots: number;
}

interface DateOption {
    id: string;
    date: string;
    displayDate: string;
}

const VisaAppointment = () => {
    const navigate = useNavigate();
    const [selectedCenter, setSelectedCenter] = useState<string | null>(null);
    const [selectedDate, setSelectedDate] = useState<string | null>(null);
    const [availableDates, setAvailableDates] = useState<DateOption[]>([]);

    const visaCenters: VisaCenter[] = [
        { id: '1', name: 'VFS Global', location: 'Mumbai', availableSlots: 12 },
        { id: '2', name: 'VFS Global', location: 'Delhi', availableSlots: 12 },
        { id: '3', name: 'VFS Global', location: 'Bangalore', availableSlots: 12 }
    ];

    useEffect(() => {
        // Generate next 7 days from today
        const dates: DateOption[] = [];
        const today = new Date();
        for (let i = 0; i < 7; i++) {
            const date = new Date(today);
            date.setDate(today.getDate() + i);
            dates.push({
                id: i.toString(),
                date: date.toISOString(),
                displayDate: date.toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                })
            });
        }
        setAvailableDates(dates);
    }, []);

    const handleConfirmAppointment = () => {
        if (selectedCenter && selectedDate) {
            navigate('/visa/payment');
        }
    };

    return (
        <div className="min-h-screen bg-[#F7F8FA] font-sans pb-20 relative pt-[95px]">
            <PackagesHeader activeService="visa" />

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
                    <button onClick={() => navigate('/visa')} className="hover:text-[#1F2A6B] transition-colors">
                        Visa
                    </button>
                    <ChevronLeft size={16} className="rotate-180 text-gray-400" />
                    <button onClick={() => navigate('/visa/eligibility')} className="hover:text-[#1F2A6B] transition-colors">
                        Eligibility
                    </button>
                    <ChevronLeft size={16} className="rotate-180 text-gray-400" />
                    <button onClick={() => navigate('/visa/documents')} className="hover:text-[#1F2A6B] transition-colors">
                        Documents
                    </button>
                    <ChevronLeft size={16} className="rotate-180 text-gray-400" />
                    <button onClick={() => navigate('/visa/form')} className="hover:text-[#1F2A6B] transition-colors">
                        Forms
                    </button>
                    <ChevronLeft size={16} className="rotate-180 text-gray-400" />
                    <span className="font-semibold text-[#1F2A6B]">Appointment</span>
                </div>
            </div>

            {/* Stepper */}
            <div className="max-w-[1000px] mx-auto mb-8">
                <VisaProcessStepper currentStep={4} />
            </div>

            {/* Main Content Layout */}
            <main className="px-10 max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                {/* Left Column - Main Board Card */}
                <div className="lg:col-span-2">
                    <div
                        className="bg-white rounded-[13.42px] border-l-[3.83px] border-l-[#4F8AFF] border-t-[0.96px] border-r-[0.96px] border-b-[0.96px] border-gray-200 p-8 space-y-8 animate-scale-in"
                        style={{
                            boxShadow: '0px 3.83px 5.75px -3.83px rgba(0, 0, 0, 0.1), 0px 9.58px 14.37px -2.87px rgba(0, 0, 0, 0.1)'
                        }}
                    >

                        {/* Header */}
                        <div className="flex items-start gap-4 pb-6 border-b border-gray-100">
                            <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                                <Calendar className="text-[#4F8AFF]" size={24} />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-[#1F2A6B] mb-2">Appointment & Biometrics</h2>
                                <p className="text-gray-600 text-sm">
                                    Schedule your in-person interview and biometrics data collection at the nearest consulate or embassy.
                                </p>
                            </div>
                        </div>

                        {/* Select Visa Center */}
                        <div style={{ gap: '15.33px' }} className="flex flex-col">
                            <div className="flex items-center gap-2">
                                <MapPin className="text-[#4F8AFF]" size={20} />
                                <h3 className="text-lg font-bold text-[#1F2A6B]">Select Visa Center</h3>
                            </div>
                            <div className="space-y-[15.33px]">
                                {visaCenters.map((center) => (
                                    <button
                                        key={center.id}
                                        onClick={() => setSelectedCenter(center.id)}
                                        className={`w-full text-left p-4 rounded-lg border-[1.92px] transition-all ${selectedCenter === center.id
                                            ? 'border-[#4F8AFF] border-l-[3px] bg-blue-50'
                                            : 'border-[#E5E7EB] hover:border-gray-300'
                                            }`}
                                    >
                                        <div className="font-bold text-[#1F2A6B]">
                                            {center.name} - {center.location}
                                        </div>
                                        <div className="text-sm text-gray-600 mt-1">
                                            Available slots: {center.availableSlots}
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Select Date */}
                        <div>
                            <div className="flex items-center gap-2 mb-4">
                                <Calendar className="text-[#4F8AFF]" size={20} />
                                <h3 className="text-lg font-bold text-[#1F2A6B]">Select Date</h3>
                            </div>
                            <div
                                className="grid grid-cols-2 md:grid-cols-4"
                                style={{ gap: '11.5px', rowGap: '11.5px', columnGap: '11.5px' }}
                            >
                                {availableDates.map((dateOption) => (
                                    <button
                                        key={dateOption.id}
                                        onClick={() => setSelectedDate(dateOption.id)}
                                        className={`rounded-[9.58px] border-[1.92px] transition-all flex flex-col items-center justify-center ${selectedDate === dateOption.id
                                            ? 'border-[#4F8AFF] bg-blue-50'
                                            : 'border-[#E5E7EB] hover:border-gray-300'
                                            }`}
                                        style={{
                                            width: '178px',
                                            height: '80.5px',
                                            gap: '8px'
                                        }}
                                    >
                                        <Calendar className="text-[#4F8AFF]" size={24} />
                                        <div className="text-sm font-bold text-[#1F2A6B] text-center">
                                            {dateOption.displayDate}
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* What to Expect at Biometrics */}
                        <div
                            className="bg-[#EFF6FF] rounded-[9.58px] border-t-[0.96px] border-[#BEDBFF]"
                            style={{
                                width: '746.54px',
                                maxWidth: '100%',
                                paddingTop: '23.96px',
                                paddingRight: '23.96px',
                                paddingBottom: '23.96px',
                                paddingLeft: '23.96px'
                            }}
                        >
                            <h3 className="text-lg font-bold text-[#1F2A6B] mb-4">What to Expect at Biometrics</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="flex items-start gap-3">
                                    <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm">
                                        <Fingerprint className="text-[#4F8AFF]" size={24} />
                                    </div>
                                    <div>
                                        <div className="font-bold text-[#1F2A6B]">Fingerprint Scan</div>
                                        <div className="text-sm text-gray-600 mt-1">All 10 fingers</div>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm">
                                        <Camera className="text-[#4F8AFF]" size={24} />
                                    </div>
                                    <div>
                                        <div className="font-bold text-[#1F2A6B]">Digital Photo</div>
                                        <div className="text-sm text-gray-600 mt-1">Professional photo</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Important Notice */}
                        <div className="bg-[#FEF3C7] border border-[#FDE68A] rounded-lg p-4">
                            <p className="text-sm text-[#92400E]">
                                <span className="font-bold">Important: </span>
                                Arrive 15 minutes before your appointment. Bring all original documents and a printed appointment confirmation.
                            </p>
                        </div>

                        {/* Confirm Button */}
                        <div className="flex justify-end">
                            <button
                                onClick={handleConfirmAppointment}
                                disabled={!selectedCenter || !selectedDate}
                                className={`rounded-[7.67px] font-bold text-sm flex items-center justify-center gap-2 transition-all ${selectedCenter && selectedDate
                                    ? 'bg-[#1F2A6B] hover:bg-[#162055] text-white shadow hover:shadow-lg hover:-translate-y-0.5'
                                    : 'bg-gray-400 text-white cursor-not-allowed opacity-70'
                                    }`}
                                style={{
                                    width: '187.58px',
                                    height: '46px'
                                }}
                            >
                                Confirm Appointment
                                <ArrowRight size={18} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right Column - Assistance Card */}
                <div className="lg:col-span-1">
                    <div
                        className="bg-[#234977] rounded-[10.56px] text-white sticky top-8"
                        style={{
                            width: '365.71px',
                            maxWidth: '100%',
                            paddingTop: '18.11px',
                            paddingRight: '18.11px',
                            paddingLeft: '18.11px',
                            paddingBottom: '18.11px',
                            gap: '12.07px',
                            display: 'flex',
                            flexDirection: 'column'
                        }}
                    >
                        <div className="flex items-center gap-3">
                            <HelpCircle size={24} />
                            <h3 className="text-lg font-bold">Need Assistance?</h3>
                        </div>
                        <p className="text-sm opacity-90">
                            Our visa experts are available 24/7 to guide you through the process.
                        </p>
                        <button
                            className="w-full bg-white text-[#234977] rounded-[6.04px] font-bold text-sm hover:bg-gray-100 transition-colors"
                            style={{
                                paddingTop: '6.04px',
                                paddingRight: '12.07px',
                                paddingBottom: '6.04px',
                                paddingLeft: '12.07px'
                            }}
                        >
                            Contact Support
                        </button>
                    </div>
                </div>
            </main>
            <div className="mt-20">
                <PackagesFooter />
            </div>
        </div>
    );
};

export default VisaAppointment;
