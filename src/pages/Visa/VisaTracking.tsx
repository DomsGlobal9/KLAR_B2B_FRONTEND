import { useState } from 'react';

import VisaProcessStepper from '../../components/Visa/VisaProcessStepper';
import { ChevronLeft, Search, RefreshCw, Clock, CheckCircle2, Circle, Download, ArrowRight, HelpCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import PackagesHeader from '../../components/Packages/PackagesHeader';
import PackagesFooter from '../../components/Packages/PackagesFooter';

interface TimelineStep {
    id: number;
    title: string;
    date?: string;
    status: 'completed' | 'current' | 'pending';
}

const VisaTracking = () => {
    const navigate = useNavigate();
    const [applicationId] = useState('#VA-2024-12345');
    const [applicationStatus] = useState('Under Review');

    const timelineSteps: TimelineStep[] = [
        { id: 1, title: 'Application Submitted', date: 'Jan 15, 2025', status: 'completed' },
        { id: 2, title: 'Documents Verified', date: 'Jan 16, 2025', status: 'completed' },
        { id: 3, title: 'Biometrics Collected', date: 'Jan 22, 2025', status: 'completed' },
        { id: 4, title: 'Under Review', date: 'In Progress', status: 'current' },
        { id: 5, title: 'Decision Pending', date: 'Pending', status: 'pending' }
    ];

    const handleRefresh = () => {
        // Refresh logic
        console.log('Refreshing status...');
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
                    <button onClick={() => navigate('/visa/appointment')} className="hover:text-[#1F2A6B] transition-colors">
                        Appointment
                    </button>
                    <ChevronLeft size={16} className="rotate-180 text-gray-400" />
                    <span className="font-semibold text-[#1F2A6B]">Tracking</span>
                </div>
            </div>

            {/* Stepper */}
            <div className="mb-8">
                <VisaProcessStepper currentStep={6} />
            </div>

            {/* Main Content Layout */}
            <main className="px-10 max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                {/* Left Column - Main Board Card */}
                <div className="lg:col-span-2">
                    <div
                        className="bg-white rounded-[13.42px] border-l-[3.83px] border-l-[#4F8AFF] border-t-[0.96px] border-r-[0.96px] border-b-[0.96px] border-gray-200 p-8 space-y-8"
                        style={{
                            boxShadow: '0px 3.83px 5.75px -3.83px rgba(0, 0, 0, 0.1), 0px 9.58px 14.37px -2.87px rgba(0, 0, 0, 0.1)'
                        }}
                    >

                        {/* Header */}
                        <div className="flex items-start justify-between pb-6 border-b border-gray-100">
                            <div className="flex items-start gap-4">
                                <div className="w-12 h-12 bg-yellow-50 rounded-lg flex items-center justify-center flex-shrink-0">
                                    <Search className="text-yellow-600" size={24} />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold text-[#1F2A6B] mb-2">Application Tracking</h2>
                                    <p className="text-gray-600 text-sm">
                                        Once submitted, you can track your application status in real-time using your Reference ID.
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={handleRefresh}
                                className="flex items-center gap-2 text-sm text-[#4F8AFF] hover:text-[#3D7FEF] transition-colors"
                            >
                                <RefreshCw size={16} />
                                Refresh
                            </button>
                        </div>

                        {/* Application Reference ID */}
                        <div className="bg-[#EFF6FF] border border-[#BEDBFF] rounded-lg p-4 flex items-center justify-between">
                            <div>
                                <div className="text-sm text-gray-600 mb-1">Application Reference ID</div>
                                <div className="text-xl font-bold text-[#4F8AFF]">{applicationId}</div>
                            </div>
                            <div className="bg-[#FEF3C7] text-[#92400E] px-3 py-1.5 rounded-full text-xs font-bold">
                                {applicationStatus}
                            </div>
                        </div>

                        {/* Application Status Timeline */}
                        <div>
                            <h3 className="text-lg font-bold text-[#1F2A6B] mb-6">Application Status Timeline</h3>
                            <div className="space-y-4">
                                {timelineSteps.map((step, index) => (
                                    <div key={step.id} className="flex items-start gap-4">
                                        {/* Timeline Icon */}
                                        <div className="relative flex flex-col items-center">
                                            {step.status === 'completed' ? (
                                                <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
                                                    <CheckCircle2 size={16} className="text-white" />
                                                </div>
                                            ) : step.status === 'current' ? (
                                                <div className="w-6 h-6 rounded-full bg-yellow-500 flex items-center justify-center">
                                                    <Clock size={14} className="text-white" />
                                                </div>
                                            ) : (
                                                <div className="w-6 h-6 rounded-full border-2 border-gray-300 bg-white">
                                                    <Circle size={20} className="text-gray-300" />
                                                </div>
                                            )}
                                            {/* Vertical Line */}
                                            {index < timelineSteps.length - 1 && (
                                                <div
                                                    className={`w-0.5 h-12 mt-1 ${step.status === 'completed' ? 'bg-green-500' :
                                                        step.status === 'current' ? 'bg-yellow-500' :
                                                            'bg-gray-300'
                                                        }`}
                                                />
                                            )}
                                        </div>

                                        {/* Timeline Content */}
                                        <div className="flex-1 pb-8">
                                            <div className="flex items-center justify-between">
                                                <h4 className={`font-bold ${step.status === 'current' ? 'text-yellow-700' :
                                                    step.status === 'completed' ? 'text-[#1F2A6B]' :
                                                        'text-gray-400'
                                                    }`}>
                                                    {step.title}
                                                </h4>
                                                <span className={`text-sm ${step.status === 'current' ? 'text-yellow-700' :
                                                    step.status === 'completed' ? 'text-gray-600' :
                                                        'text-gray-400'
                                                    }`}>
                                                    {step.date}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Currently Under Review Info */}
                        <div className="bg-[#FEF3C7] border border-[#FDE68A] rounded-lg p-4">
                            <div className="flex items-start gap-3">
                                <Clock className="text-[#92400E] flex-shrink-0 mt-0.5" size={20} />
                                <div>
                                    <h4 className="font-bold text-[#92400E] mb-1">Currently Under Review</h4>
                                    <p className="text-sm text-[#92400E]">
                                        Your application is being reviewed by the embassy. This process typically takes 10-15 business days.
                                        You will be notified via email and SMS once a decision is made.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Info Cards Row */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Estimated Processing Time */}
                            <div className="border border-gray-200 rounded-lg p-4">
                                <div className="text-sm text-gray-600 mb-2">Estimated Processing Time</div>
                                <div className="text-2xl font-bold text-[#1F2A6B]">10-15 Days</div>
                            </div>

                            {/* Expected Decision By */}
                            <div className="border border-gray-200 rounded-lg p-4">
                                <div className="text-sm text-gray-600 mb-2">Expected Decision By</div>
                                <div className="text-2xl font-bold text-[#1F2A6B]">Feb 05, 2025</div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col sm:flex-row gap-4">
                            <button
                                className="flex-1 border-2 border-gray-300 text-gray-700 py-3 rounded-lg font-bold text-sm hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                            >
                                <Download size={18} />
                                Download Status Report
                            </button>
                            <button
                                onClick={() => navigate('/visa/decision')}
                                className="flex-1 bg-[#155DFC] hover:bg-[#1048C9] text-white py-3 rounded-lg font-bold text-sm transition-colors flex items-center justify-center gap-2"
                            >
                                Continue to Decision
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

export default VisaTracking;
