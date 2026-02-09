import React, { useState } from 'react';
import { X, CheckCircle2, AlertCircle, ShieldCheck } from 'lucide-react';
import type { KYCDocument } from '../../ProfileSections/useKYCStatus';

interface KYCSummarySubmitProps {
    documents: KYCDocument[];
    onConfirm: () => void;
    onClose: () => void;
}

const KYCSummarySubmit: React.FC<KYCSummarySubmitProps> = ({ documents, onConfirm, onClose }) => {
    const [agreed, setAgreed] = useState(false);

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white rounded-[2rem] w-full max-w-lg overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
                {/* Header */}
                <div className="relative p-8 pb-4 text-center">
                    <button
                        onClick={onClose}
                        className="absolute right-6 top-6 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <X size={20} />
                    </button>

                    <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-amber-100">
                        <ShieldCheck className="text-amber-500 w-9 h-9" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">Submit for Verification?</h2>
                    <p className="text-sm text-gray-400 mt-1">Please review your documents before submitting</p>
                </div>

                <div className="p-8 pt-4 space-y-6">
                    {/* Document List */}
                    <div className="space-y-3">
                        <h3 className="text-sm font-bold text-gray-900">Documents to be submitted:</h3>
                        <div className="space-y-2">
                            {documents.map((doc) => (
                                <div key={doc.type} className="flex items-center justify-between p-4 bg-gray-50/50 border border-gray-100 rounded-2xl">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-green-50 rounded-full flex items-center justify-center border border-green-100">
                                            <CheckCircle2 size={16} className="text-green-500" />
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-bold text-gray-900 capitalize">
                                                {doc.type === 'pan' ? 'PAN Card' : doc.type === 'aadhaar' ? 'Aadhaar Card (Front & Back)' : 'GST Certificate'}
                                            </h4>
                                            <p className="text-[10px] text-gray-400 font-medium truncate max-w-[150px]">{doc.fileName}</p>
                                        </div>
                                    </div>
                                    <span className="text-xs font-bold text-gray-400">{doc.fileSize}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Important Note */}
                    <div className="p-4 bg-amber-50/50 border border-amber-100 rounded-2xl flex gap-3">
                        <AlertCircle size={20} className="text-amber-600 flex-shrink-0 mt-0.5" />
                        <div>
                            <h4 className="text-sm font-bold text-amber-900">Important</h4>
                            <p className="text-xs text-amber-700 leading-relaxed mt-0.5">
                                Once submitted, documents cannot be modified until the review is complete. Verification typically takes 24-48 hours.
                            </p>
                        </div>
                    </div>

                    {/* Agreement Checkbox */}
                    <label className="flex items-start gap-3 cursor-pointer group">
                        <div className="relative flex items-center mt-0.5">
                            <input
                                type="checkbox"
                                checked={agreed}
                                onChange={(e) => setAgreed(e.target.checked)}
                                className="peer h-5 w-5 cursor-pointer appearance-none rounded-md border-2 border-gray-200 transition-all checked:border-red-500 checked:bg-red-500 hover:border-red-200"
                            />
                            <CheckCircle2 size={14} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-white pointer-events-none opacity-0 peer-checked:opacity-100 transition-opacity" />
                        </div>
                        <span className="text-sm text-gray-500 leading-snug font-medium">
                            I confirm that all documents are valid and accurate. I accept the <span className="text-red-500 hover:underline">terms and conditions</span> for KYC verification.
                        </span>
                    </label>

                    {/* Actions */}
                    <div className="flex gap-4 pt-2">
                        <button
                            onClick={onClose}
                            className="flex-1 py-4 px-6 border border-gray-200 text-gray-700 font-bold rounded-2xl hover:bg-gray-50 transition-all active:scale-[0.98]"
                        >
                            Go Back
                        </button>
                        <button
                            onClick={onConfirm}
                            disabled={!agreed}
                            className="flex-1 py-4 px-6 bg-[#FF5A5F] text-white font-bold rounded-2xl hover:bg-[#ff4046] transition-all shadow-lg shadow-red-500/20 active:scale-[0.98] disabled:bg-gray-200 disabled:text-gray-400 disabled:shadow-none flex items-center justify-center gap-2"
                        >
                            <CheckCircle2 size={18} />
                            Confirm & Submit
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default KYCSummarySubmit;
