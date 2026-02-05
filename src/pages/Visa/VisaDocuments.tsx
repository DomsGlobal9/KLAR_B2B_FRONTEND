
import VisaProcessStepper from '../../components/Visa/VisaProcessStepper';
import SummaryCard from '../../components/Visa/SummaryCard';
import { ChevronLeft, ArrowRight, Upload, FileText, Image, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import GuidelineModal from '../../components/Visa/GuidelineModal';
import PackagesHeader from '../../components/Packages/PackagesHeader';
import PackagesFooter from '../../components/Packages/PackagesFooter';

const VisaDocuments = () => {
    const [uploadGuideType, setUploadGuideType] = useState<'passport-front' | 'passport-back' | 'photo' | null>(null);
    const [uploadedFiles, setUploadedFiles] = useState<Record<string, File>>({});
    const navigate = useNavigate();

    const handleUploadClick = (type: 'passport-front' | 'passport-back' | 'photo') => {
        setUploadGuideType(type);
    };

    const handleModalUpload = (file: File) => {
        if (uploadGuideType) {
            setUploadedFiles(prev => ({ ...prev, [uploadGuideType]: file }));
            setUploadGuideType(null);
        }
    };

    return (
        <div className="min-h-screen bg-[#F7F8FA] font-sans pb-20 relative animate-fade-in pt-[95px]">
            <PackagesHeader activeService="visa" />
            <GuidelineModal
                isOpen={!!uploadGuideType}
                type={uploadGuideType}
                onClose={() => setUploadGuideType(null)}
                onUpload={handleModalUpload}
            />

            {/* Header Bar */}
            <div className="w-full bg-[#1F2A6B] h-[72px] flex items-center shadow-sm">
                <div className="w-full max-w-[1400px] mx-auto px-10">
                    <h1 className="text-white text-[19px] font-bold tracking-wide">Complete Visa Process Guide</h1>
                </div>
            </div>

            {/* Breadcrumb */}
            <div className="max-w-[1400px] mx-auto px-10 pt-6 pb-2">
                <div className="flex items-center gap-2 text-sm">
                    <ChevronLeft size={18} className="text-black cursor-pointer hover:scale-110 transition-transform" onClick={() => navigate(-1)} />
                    <span className="text-[#4F8AFF] font-medium cursor-pointer hover:underline" onClick={() => navigate('/')}>Home</span>
                    <span className="text-gray-400">›</span>
                    <span className="text-[#4F8AFF] font-medium cursor-pointer hover:underline" onClick={() => navigate(-1)}>Visa</span>
                    <span className="text-gray-400">›</span>
                    <span className="text-[#101828] font-medium">Documents</span>
                </div>
            </div>

            {/* Stepper */}
            <div className="max-w-[1000px] mx-auto mb-8">
                <VisaProcessStepper currentStep={2} />
            </div>

            {/* Main Content Layout */}
            <main className="px-10 max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">

                {/* Left Column: Documents Upload */}
                <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm p-8 animate-scale-in" style={{ animationDelay: '0.1s' }}>

                    <h2 className="text-xl font-bold text-[#101828] mb-6">Upload Required Documents</h2>

                    <div className="space-y-6 mb-8">
                        <UploadCard
                            title="Passport Front Page"
                            description="Upload the first page of your passport with your photo and details."
                            icon={<FileText className="text-gray-400 group-hover:text-blue-500 transition-colors" size={24} />}
                            onClick={() => handleUploadClick('passport-front')}
                            isUploaded={!!uploadedFiles['passport-front']}
                        />
                        <UploadCard
                            title="Passport Back Page"
                            description="Upload the last page of your passport with address details."
                            icon={<FileText className="text-gray-400 group-hover:text-blue-500 transition-colors" size={24} />}
                            onClick={() => handleUploadClick('passport-back')}
                            isUploaded={!!uploadedFiles['passport-back']}
                        />
                        <UploadCard
                            title="Applicant Photo"
                            description="Upload a recent passport-sized color photograph."
                            icon={<Image className="text-gray-400 group-hover:text-blue-500 transition-colors" size={24} />}
                            onClick={() => handleUploadClick('photo')}
                            isUploaded={!!uploadedFiles['photo']}
                        />
                    </div>

                    {/* Action Button */}
                    <div className="flex justify-end">
                        <button
                            onClick={() => navigate('/visa/form')}
                            disabled={!uploadedFiles['passport-front'] || !uploadedFiles['passport-back'] || !uploadedFiles['photo']}
                            className={`px-6 py-3 rounded-lg font-bold text-sm flex items-center gap-2 transition-all ${!uploadedFiles['passport-front'] || !uploadedFiles['passport-back'] || !uploadedFiles['photo']
                                ? 'bg-gray-400 text-white cursor-not-allowed opacity-70'
                                : 'bg-[#1F2A6B] hover:bg-[#162055] text-white shadow hover:shadow-lg hover:-translate-y-0.5'
                                }`}>
                            Continue to Application Form
                            <ArrowRight size={16} />
                        </button>
                    </div>

                </div>

                {/* Right Column: Summary Card */}
                <div className="lg:col-span-1 animate-scale-in" style={{ animationDelay: '0.2s' }}>
                    <SummaryCard onContinue={() => navigate('/visa/form')} />
                </div>

            </main>
            <div className="mt-20">
                <PackagesFooter />
            </div>
        </div>
    );
};

interface UploadCardProps {
    title: string;
    description: string;
    icon: React.ReactNode;
    onClick: () => void;
    isUploaded?: boolean;
}

const UploadCard = ({ title, description, icon, onClick, isUploaded }: UploadCardProps) => (
    <div onClick={onClick} className={`border ${isUploaded ? 'border-green-500 bg-green-50/50' : 'border-dashed border-gray-300'} rounded-lg p-6 flex items-center gap-4 hover:bg-blue-50/50 hover:border-blue-200 transition-all cursor-pointer group hover:shadow-sm`}>
        <div className={`w-12 h-12 ${isUploaded ? 'bg-green-100' : 'bg-gray-100'} rounded-full flex items-center justify-center shrink-0 group-hover:bg-white group-hover:shadow-sm transition-all group-hover:scale-110`}>
            {isUploaded ? <CheckCircle className="text-green-600" size={24} /> : icon}
        </div>
        <div className="flex-1">
            <h3 className="text-[#101828] font-bold text-sm mb-1 group-hover:text-blue-700 transition-colors">{title}</h3>
            <p className="text-gray-500 text-xs">{isUploaded ? 'Document uploaded successfully' : description}</p>
        </div>
        <div className="flex flex-col items-center gap-1">
            {isUploaded ? (
                <>
                    <CheckCircle size={18} className="text-green-600" />
                    <span className="text-green-600 text-xs font-bold">DONE</span>
                </>
            ) : (
                <>
                    <Upload size={18} className="text-[#2563EB] group-hover:scale-110 transition-transform" />
                    <span className="text-[#2563EB] text-xs font-bold group-hover:underline">UPLOAD</span>
                </>
            )}
        </div>
    </div>
);

export default VisaDocuments;
