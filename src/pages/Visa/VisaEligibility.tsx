
import VisaProcessStepper from '../../components/Visa/VisaProcessStepper';
import { ChevronLeft, CheckCircle2, HelpCircle, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import PackagesHeader from '../../components/Packages/PackagesHeader';
import PackagesFooter from '../../components/Packages/PackagesFooter';

const VisaEligibility = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-[#F7F8FA] font-sans pb-20 relative pt-[95px]">
            <PackagesHeader activeService="visa" />

            {/* Header Bar */}
            <div className="w-full bg-[#1F2A6B] h-[72px] flex items-center shadow-sm">
                <div className="w-full max-w-[1400px] mx-auto px-10">
                    <h1 className="text-white text-[19px] font-bold tracking-wide">Complete Visa Process Guide</h1>
                </div>
            </div>

            {/* Breadcrumb */}
            <div className="max-w-[1400px] mx-auto px-10 pt-6 pb-2">
                <div className="flex items-center gap-2 text-sm">
                    <ChevronLeft size={18} className="text-black cursor-pointer" onClick={() => navigate(-1)} />
                    <span className="text-[#4F8AFF] font-medium cursor-pointer hover:underline" onClick={() => navigate('/')}>Home</span>
                    <span className="text-gray-400">›</span>
                    <span className="text-[#4F8AFF] font-medium cursor-pointer hover:underline" onClick={() => navigate(-1)}>Visa</span>
                    <span className="text-gray-400">›</span>
                    <span className="text-[#101828] font-medium">Eligibility</span>
                </div>
            </div>

            {/* Stepper */}
            <div className="max-w-[1000px] mx-auto mb-8">
                <VisaProcessStepper currentStep={1} />
            </div>

            {/* Main Content Layout */}
            <main className="px-10 max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">

                {/* Left Column: Eligibility Card */}
                <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm p-8">

                    {/* Title Section */}
                    <div className="flex gap-4 mb-6">
                        <div className="w-[42px] h-[42px] bg-green-50 rounded-full flex items-center justify-center shrink-0">
                            <CheckCircle2 className="text-[#00C261]" size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-[#101828] mb-2">Eligibility Check</h2>
                            <p className="text-gray-500 text-[15px] leading-relaxed">
                                Your profile has been reviewed for the Tourist Visa (B2) category. You are eligible to proceed.
                            </p>
                        </div>
                    </div>

                    {/* Green Confirmation Box */}
                    <div className="bg-[#effef4] border border-[#d1fadf] rounded-lg p-6 mb-8">
                        <h3 className="text-[#027A48] font-bold mb-4 flex items-center gap-2">
                            <span className="text-lg">✓</span> Eligibility Confirmed
                        </h3>
                        <div className="space-y-3">
                            <EligibilityItem label="Valid passport with 6+ months validity" />
                            <EligibilityItem label="No previous visa violations" />
                            <EligibilityItem label="Sufficient financial means demonstrated" />
                            <EligibilityItem label="Clear criminal record" />
                        </div>
                    </div>

                    {/* Next Step Info Box */}
                    <div className="bg-[#F5F8FF] border border-[#E0EAFF] rounded-lg p-4 mb-8 text-[#1F2A6B] text-[15px] font-medium">
                        <span className="font-bold">Next Step:</span> You'll need to gather required documents for your visa application.
                    </div>

                    {/* Action Button */}
                    <div className="flex justify-end">
                        <button
                            onClick={() => navigate('/visa/documents')}
                            className="bg-[#1F2A6B] hover:bg-[#162055] text-white px-6 py-3 rounded-lg font-bold text-sm flex items-center gap-2 transition-colors">
                            Continue to Document Collection
                            <ArrowRight size={16} />
                        </button>
                    </div>

                </div>

                {/* Right Column: Assistance Card */}
                <div className="lg:col-span-1 bg-[#1F2A6B] rounded-xl text-white p-6 shadow-lg relative overflow-hidden">
                    {/* Background decorations could go here */}

                    <div className="flex items-start gap-3 mb-4">
                        <HelpCircle className="text-white mt-1" size={20} />
                        <div>
                            <h3 className="font-bold text-lg mb-2">Need Assistance?</h3>
                            <p className="text-gray-300 text-sm leading-relaxed mb-6">
                                Our visa experts are available 24/7 to guide you through the process.
                            </p>
                        </div>
                    </div>

                    <button className="w-full bg-white text-[#1F2A6B] font-bold py-2.5 rounded-lg text-sm hover:bg-gray-50 transition-colors">
                        Contact Support
                    </button>
                </div>

            </main>
            <div className="mt-20">
                <PackagesFooter />
            </div>
        </div>
    );
};

const EligibilityItem = ({ label }: { label: string }) => (
    <div className="flex items-center gap-3">
        <CheckCircle2 size={16} className="text-[#027A48]" />
        <span className="text-[#027A48] text-[15px] font-medium">{label}</span>
    </div>
);

export default VisaEligibility;
