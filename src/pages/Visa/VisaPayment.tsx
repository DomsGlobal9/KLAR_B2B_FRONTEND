import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Info, AlertTriangle, FileText } from 'lucide-react';
import VisaProcessStepper from '../../components/Visa/VisaProcessStepper';
import PackagesHeader from '../../components/Packages/PackagesHeader';
import PackagesFooter from '../../components/Packages/PackagesFooter';

const VisaPayment = () => {
    const navigate = useNavigate();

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
                    <button onClick={() => navigate('/visa/appointment')} className="hover:text-[#1F2A6B] transition-colors">
                        Appointment
                    </button>
                    <ChevronLeft size={16} className="rotate-180 text-gray-400" />
                    <span className="font-semibold text-[#1F2A6B]">Payment</span>
                </div>
            </div>

            {/* Stepper */}
            <div className="max-w-[1000px] mx-auto mb-8">
                <VisaProcessStepper currentStep={5} />
            </div>

            {/* Main Content */}
            <div className="max-w-[1400px] mx-auto px-10">

                {/* Page Title */}
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Review your booking</h2>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">

                    {/* Left Column - Details */}
                    <div className="lg:col-span-2 space-y-6">

                        {/* Traveler Card */}
                        <div className="bg-white rounded-lg p-8 shadow-sm border border-gray-100">
                            <h2 className="text-lg font-bold text-gray-900 mb-8">Aditya Panchadarla</h2>

                            <div className="space-y-6">
                                <DetailRow label="Destination" value="United Arab Emirates" icon={true} />
                                <DetailRow label="Visa Type" value="E-VISA" boldValue={true} />
                                <DetailRow label="Visa Plan" value="30 Day Single Entry Visa" boldValue={true} />
                                <DetailRow label="Service Type" value="Normal" boldValue={true} />
                                <DetailRow label="Visa Validity" value="60 Days from issuance date" boldValue={true} />
                                <DetailRow label="Visa Processing Time" value="3-4 Working Days" boldValue={true} />
                                <DetailRow label="Length Of Stay" value="30 Days" boldValue={true} />
                                <DetailRow label="Visa Delivery" value="29 Dec" info={true} boldValue={true} />
                            </div>

                            {/* Warning Section */}
                            <div className="mt-8 pt-6 border-t border-gray-100">
                                <div className="flex justify-between items-center mb-1">
                                    <span className="text-gray-600">Add Document(s) Later</span>
                                    <span className="text-[#FF5C00] font-medium flex items-center gap-1 text-sm">
                                        <AlertTriangle size={14} /> Pending
                                    </span>
                                </div>
                                <p className="text-xs text-gray-400">
                                    If not submitted now, please ensure they are shared by <span className="text-[#FF5C00] font-bold">25 Dec</span> to avoid any delays in visa processing.
                                </p>
                            </div>

                            {/* Total Cost Row */}
                            <div className="mt-6 pt-6 border-t border-gray-100 flex justify-between items-center">
                                <span className="text-gray-600">Total Cost</span>
                                <div className="text-right">
                                    <div className="text-xl font-bold text-gray-900">₹ 7,899</div>
                                    <div className="text-xs text-gray-400">For 1 traveller</div>
                                </div>
                            </div>

                            <div className="mt-4 bg-[#F0FDF9] border border-[#CCFBF1] rounded p-3 text-xs text-gray-600">
                                Final price, no additional cost later
                            </div>
                        </div>

                        {/* Contact Details Section */}
                        <div className="bg-white rounded-lg p-8 shadow-sm border border-gray-100">
                            <h2 className="text-lg font-bold text-gray-900 mb-2">Contact Details</h2>
                            <p className="text-sm text-gray-500 mb-6">Visa communication will be sent to the following</p>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <input
                                    type="text"
                                    value="adityapanchadarla@gmail.com"
                                    readOnly
                                    className="w-full p-3 border border-gray-300 rounded text-gray-900 bg-white"
                                />
                                <input
                                    type="text"
                                    value="7702308046"
                                    readOnly
                                    className="w-full p-3 border border-gray-300 rounded text-gray-900 bg-white"
                                />
                            </div>
                        </div>

                    </div>

                    {/* Right Column - Price Summary */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100 sticky top-8">
                            <div className="mb-6">
                                <h2 className="text-3xl font-bold text-gray-900">₹ 7,899</h2>
                                <p className="text-gray-500 text-sm">Total Price for 1 Adult</p>
                            </div>

                            <h3 className="font-bold text-gray-900 mb-4 text-lg">Fare Breakup</h3>

                            <div className="space-y-4 mb-8">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <div className="font-bold text-gray-900">Total Visa Fee</div>
                                        <div className="text-xs text-gray-500">30-Day Single Entry Visa</div>
                                    </div>
                                    <div className="font-bold text-gray-900">₹ 6,900</div>
                                </div>

                                <div className="flex justify-between items-start pt-4 border-t border-gray-100">
                                    <div>
                                        <div className="font-bold text-gray-900">Service Fee</div>
                                        <div className="text-xs text-gray-500">Inclusive of GST</div>
                                    </div>
                                    <div className="font-bold text-gray-900">₹ 999</div>
                                </div>
                            </div>

                            <button
                                onClick={() => navigate('/visa/tracking')}
                                className="w-full bg-[#1F4678] hover:bg-[#16345b] text-white font-bold py-3.5 rounded-lg transition-colors shadow-sm text-sm uppercase tracking-wide"
                            >
                                PAY NOW
                            </button>
                        </div>
                    </div>

                </div>
            </div>
            <div className="mt-20">
                <PackagesFooter />
            </div>
        </div>
    );
};

const DetailRow = ({ label, value, icon = false, info = false, boldValue = false }: { label: string, value: string, icon?: boolean, info?: boolean, boldValue?: boolean }) => (
    <div className="flex justify-between items-center group">
        <span className="text-gray-500 text-sm">{label}</span>
        <div className="flex items-center gap-1">
            {icon && <FileText size={14} className="text-gray-400" />}
            <span className={`text-sm text-gray-900 ${boldValue ? 'font-bold' : ''}`}>{value}</span>
            {info && <Info size={14} className="text-gray-300 ml-1 cursor-help" />}
        </div>
    </div>
);

export default VisaPayment;
