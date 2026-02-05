import { useNavigate } from 'react-router-dom';

import VisaProcessStepper from '../../components/Visa/VisaProcessStepper';
import {
    ChevronLeft,
    CheckCircle2,
    Download,
    Package,
    PartyPopper,
    HelpCircle
} from 'lucide-react';
import PackagesHeader from '../../components/Packages/PackagesHeader';
import PackagesFooter from '../../components/Packages/PackagesFooter';

const VisaDecision = () => {
    const navigate = useNavigate();

    // Mock data based on the screenshot
    const visaDetails = {
        type: 'B-2 Tourist Visa',
        validity: '10 Years',
        entryType: 'Multiple Entry',
        maxStay: '180 Days',
        approvalDate: 'Feb 05, 2025',
        validUntil: 'Feb 05, 2035'
    };

    const deliveryDetails = {
        trackingNumber: 'TRK9876543210',
        courier: 'Blue Dart Express',
        status: 'In Transit',
        expectedDelivery: 'Feb 08-10, 2025'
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
                    <button onClick={() => navigate('/visa/tracking')} className="hover:text-[#1F2A6B] transition-colors">
                        Tracking
                    </button>
                    <ChevronLeft size={16} className="rotate-180 text-gray-400" />
                    <span className="font-semibold text-[#1F2A6B]">Decision</span>
                </div>
            </div>

            {/* Stepper */}
            <div className="max-w-[1000px] mx-auto mb-8">
                <VisaProcessStepper currentStep={7} />
            </div>

            {/* Main Content Layout */}
            <main className="px-10 max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">

                {/* Left Column - Main Board Card */}
                <div className="lg:col-span-2 space-y-8">

                    {/* Success Banner */}
                    <div className="bg-[#00C261] rounded-[13.42px] p-8 text-center text-white relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
                            {/* Abstract confetti shapes could go here */}
                        </div>
                        <div className="relative z-10 flex flex-col items-center gap-4">
                            <PartyPopper size={40} className="text-white" />
                            <div>
                                <h1 className="text-3xl font-bold mb-2">Congratulations!</h1>
                                <p className="text-lg opacity-90">Your Tourist Visa (B2) has been approved!</p>
                            </div>
                        </div>
                    </div>

                    {/* Visa Decision Card */}
                    <div
                        className="bg-white rounded-[13.42px] border border-gray-200 p-8 space-y-8"
                        style={{
                            boxShadow: '0px 3.83px 5.75px -3.83px rgba(0, 0, 0, 0.1), 0px 9.58px 14.37px -2.87px rgba(0, 0, 0, 0.1)'
                        }}
                    >
                        {/* Header */}
                        <div className="flex items-start gap-4 pb-6 border-b border-gray-100">
                            <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center flex-shrink-0">
                                <CheckCircle2 className="text-[#00C261]" size={24} />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-[#1F2A6B] mb-2">Visa Decision</h2>
                                <p className="text-gray-600 text-sm">
                                    The final decision will be communicated via email and SMS. Your passport will be returned via courier.
                                </p>
                            </div>
                        </div>

                        {/* Visa Details Grid */}
                        <div className="bg-[#F0FDF4] rounded-lg p-6 border border-[#DCFCE7]">
                            <h3 className="text-[#166534] font-bold mb-4 text-lg">Visa Details</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-12">
                                <div>
                                    <div className="text-xs text-[#166534] opacity-70 mb-1 uppercase tracking-wide">Visa Type</div>
                                    <div className="font-bold text-[#1F2A6B]">{visaDetails.type}</div>
                                </div>
                                <div>
                                    <div className="text-xs text-[#166534] opacity-70 mb-1 uppercase tracking-wide">Validity</div>
                                    <div className="font-bold text-[#1F2A6B]">{visaDetails.validity}</div>
                                </div>
                                <div>
                                    <div className="text-xs text-[#166534] opacity-70 mb-1 uppercase tracking-wide">Entry Type</div>
                                    <div className="font-bold text-[#1F2A6B]">{visaDetails.entryType}</div>
                                </div>
                                <div>
                                    <div className="text-xs text-[#166534] opacity-70 mb-1 uppercase tracking-wide">Max Stay Per Visit</div>
                                    <div className="font-bold text-[#1F2A6B]">{visaDetails.maxStay}</div>
                                </div>
                                <div>
                                    <div className="text-xs text-[#166534] opacity-70 mb-1 uppercase tracking-wide">Approval Date</div>
                                    <div className="font-bold text-[#1F2A6B]">{visaDetails.approvalDate}</div>
                                </div>
                                <div>
                                    <div className="text-xs text-[#166534] opacity-70 mb-1 uppercase tracking-wide">Valid Until</div>
                                    <div className="font-bold text-[#1F2A6B]">{visaDetails.validUntil}</div>
                                </div>
                            </div>
                        </div>

                        {/* Passport Delivery Status */}
                        <div className="border border-gray-200 rounded-lg p-6">
                            <div className="flex items-center gap-3 mb-6">
                                <Package className="text-[#155DFC]" size={24} />
                                <h3 className="text-lg font-bold text-[#1F2A6B]">Passport Delivery Status</h3>
                            </div>

                            <div className="space-y-4">
                                <div className="flex justify-between items-center py-2 border-b border-gray-50">
                                    <span className="text-gray-600 text-sm">Tracking Number</span>
                                    <span className="text-[#155DFC] font-bold font-mono">{deliveryDetails.trackingNumber}</span>
                                </div>
                                <div className="flex justify-between items-center py-2 border-b border-gray-50">
                                    <span className="text-gray-600 text-sm">Courier Service</span>
                                    <span className="text-[#1F2A6B] font-bold">{deliveryDetails.courier}</span>
                                </div>
                                <div className="flex justify-between items-center py-2 border-b border-gray-50">
                                    <span className="text-gray-600 text-sm">Status</span>
                                    <span className="bg-[#FEF3C7] text-[#D97706] text-xs font-bold px-3 py-1 rounded-full border border-[#FDE68A]">
                                        {deliveryDetails.status}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center py-2">
                                    <span className="text-gray-600 text-sm">Expected Delivery</span>
                                    <span className="text-[#1F2A6B] font-bold">{deliveryDetails.expectedDelivery}</span>
                                </div>
                            </div>

                            <button className="w-full mt-6 border border-gray-200 hover:bg-gray-50 text-gray-700 font-bold py-3 rounded-lg transition-colors flex items-center justify-center gap-2 text-sm">
                                <Package size={18} />
                                Track Passport Delivery
                            </button>
                        </div>

                        {/* Important Notice */}
                        <div className="bg-[#EFF6FF] border border-[#BFDBFE] rounded-lg p-4">
                            <p className="text-sm text-[#1E40AF]">
                                <span className="font-bold">Important:</span> Keep your visa approval letter and passport safely. You'll need to present them along with supporting documents at the port of entry.
                            </p>
                        </div>

                        {/* Download Buttons */}
                        <div className="flex gap-4">
                            <button className="flex-1 border border-gray-200 rounded-lg py-3 flex items-center justify-center gap-2 text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors">
                                <Download size={18} />
                                Approval Letter
                            </button>
                            <button className="flex-1 border border-gray-200 rounded-lg py-3 flex items-center justify-center gap-2 text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors">
                                <Download size={18} />
                                Travel Guidelines
                            </button>
                        </div>

                    </div>
                </div>

                {/* Right Column - Assistance Card */}
                <div className="lg:col-span-1">
                    <div
                        className="bg-[#234977] rounded-[10.56px] text-white sticky top-8"
                        style={{
                            padding: '24px',
                            gap: '12px',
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
                            className="w-full bg-white text-[#234977] rounded-[6px] font-bold text-sm hover:bg-gray-100 transition-colors py-2 px-3"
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

export default VisaDecision;
