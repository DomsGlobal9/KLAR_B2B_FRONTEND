import React from 'react';
import { CheckCircle2, Copy, Clock, Mail, Shield, AlertCircle } from 'lucide-react';

interface KYCSubmissionSuccessProps {
    referenceId: string;
    onDone: () => void;
    onTrackStatus?: () => void;
}

const KYCSubmissionSuccess: React.FC<KYCSubmissionSuccessProps> = ({ referenceId, onDone, onTrackStatus }) => {
    return (
        <div className="bg-white rounded-3xl p-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
            {/* Header */}
            <div className="flex flex-col items-center text-center mb-10">
                <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mb-6 shadow-xl shadow-green-500/20 ring-8 ring-green-50">
                    <CheckCircle2 className="text-white w-12 h-12" />
                </div>
                <h2 className="text-3xl font-extrabold text-gray-900 mb-2">Submission Successful!</h2>
                <p className="text-gray-500 font-medium">Your documents have been submitted for KYC verification</p>
            </div>

            {/* Reference ID Card */}
            <div className="bg-gray-50/80 border border-gray-100 rounded-3xl p-6 mb-10 flex items-center justify-between">
                <div>
                    <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold mb-1">Reference ID</p>
                    <h3 className="text-lg font-black text-gray-900">{referenceId}</h3>
                </div>
                <button className="p-3 hover:bg-white rounded-2xl transition-all border border-transparent hover:border-gray-200 text-gray-400 hover:text-gray-900 shadow-sm active:scale-95">
                    <Copy size={20} />
                </button>
            </div>

            {/* Steps Section */}
            <div className="space-y-8 mb-10">
                <h4 className="text-sm font-black text-gray-900 px-1">What happens next?</h4>

                <div className="space-y-6">
                    <div className="flex gap-4">
                        <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center flex-shrink-0">
                            <Clock className="text-red-500 w-6 h-6" />
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center justify-between">
                                <h5 className="font-bold text-gray-900">Under Review</h5>
                                <span className="flex items-center gap-1.5 px-2.5 py-1 bg-red-50 text-red-500 rounded-full text-[10px] font-black uppercase tracking-tighter ring-1 ring-red-100">
                                    <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse"></div>
                                    In Progress
                                </span>
                            </div>
                            <p className="text-sm text-gray-500 mt-0.5">Our team is verifying your documents</p>
                        </div>
                    </div>

                    <div className="flex gap-4">
                        <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center flex-shrink-0">
                            <Mail className="text-gray-400 w-6 h-6" />
                        </div>
                        <div className="flex-1">
                            <h5 className="font-bold text-gray-400">Email Notification</h5>
                            <p className="text-sm text-gray-400 mt-0.5">You'll receive an email once verified</p>
                        </div>
                    </div>

                    <div className="flex gap-4">
                        <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center flex-shrink-0">
                            <Shield className="text-gray-400 w-6 h-6" />
                        </div>
                        <div className="flex-1">
                            <h5 className="font-bold text-gray-400">Account Activation</h5>
                            <p className="text-sm text-gray-400 mt-0.5">Full wallet features will be enabled</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Expected Time Box */}
            <div className="bg-blue-50/50 border border-blue-100 rounded-2xl p-5 mb-10 flex gap-4">
                <AlertCircle size={20} className="text-blue-500 flex-shrink-0 mt-0.5" />
                <div>
                    <h5 className="text-sm font-bold text-blue-900">Expected Completion Time</h5>
                    <p className="text-sm text-blue-800/80 mt-1 leading-relaxed">
                        Verification typically completes within <span className="font-black text-blue-900">24-48 hours</span>. You will receive email and SMS notifications on progress.
                    </p>
                </div>
            </div>

            {/* Actions */}
            <div className="flex gap-4 border-t border-gray-50 pt-8">
                <button
                    onClick={onTrackStatus}
                    className="flex-1 py-4 px-6 border border-gray-100 text-gray-700 font-bold rounded-2xl hover:bg-gray-50 transition-all active:scale-[0.98] shadow-sm"
                >
                    Track Status
                </button>
                <button
                    onClick={onDone}
                    className="flex-1 py-4 px-6 bg-[#FF5A5F] text-white font-bold rounded-2xl hover:bg-[#ff4046] transition-all shadow-lg shadow-red-500/20 active:scale-[0.98]"
                >
                    Done
                </button>
            </div>
        </div>
    );
};

export default KYCSubmissionSuccess;
