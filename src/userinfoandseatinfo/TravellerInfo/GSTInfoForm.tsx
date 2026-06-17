import React from 'react';

interface GSTInfo {
    gstNumber: string;
    registeredName: string;
    email: string;
    mobile: string;
    address: string;
}

interface GSTInfoFormProps {
    showGST: boolean;
    setShowGST: (show: boolean) => void;
    gstInfo: GSTInfo;
    setGstInfo: (info: GSTInfo) => void;
    nameErrors: { [key: string]: string };
    setNameErrors: React.Dispatch<React.SetStateAction<{ [key: string]: string }>>;
}

export default function GSTInfoForm({
    showGST,
    setShowGST,
    gstInfo,
    setGstInfo,
    nameErrors,
    setNameErrors
}: GSTInfoFormProps) {
    const updateGSTField = (field: keyof GSTInfo, value: string) => {
        setGstInfo({ ...gstInfo, [field]: value });
        if (nameErrors[`gst_${field}`]) {
            setNameErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[`gst_${field}`];
                return newErrors;
            });
        }
    };

    return (
        <div className="bg-white rounded-lg border border-gray-200">
            <div className="p-4 sm:p-6">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            id="showGST"
                            checked={showGST}
                            onChange={(e) => setShowGST(e.target.checked)}
                            className="w-4 h-4 text-[#234977] rounded border-gray-300 focus:ring-[#234977]"
                        />
                        <label htmlFor="showGST" className="text-sm font-medium text-gray-700">
                            I have a GST number
                        </label>
                    </div>
                </div>

                {showGST && (
                    <div className="space-y-3 sm:space-y-4 mt-4 pt-4 border-t border-gray-200">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                    GST Number <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={gstInfo.gstNumber}
                                    onChange={(e) => updateGSTField('gstNumber', e.target.value.toUpperCase())}
                                    onBlur={(e) => {
                                        const value = e.target.value;
                                        if (value && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(value)) {
                                            setNameErrors(prev => ({ ...prev, gst_number: 'Please enter a valid GST number' }));
                                        } else {
                                            setNameErrors(prev => {
                                                const newErrors = { ...prev };
                                                delete newErrors['gst_number'];
                                                return newErrors;
                                            });
                                        }
                                    }}
                                    className={`w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-blue-50 ${nameErrors['gst_number'] ? 'border-red-500' : 'border-gray-300'
                                        }`}
                                    placeholder="Enter GST number"
                                />
                                {nameErrors['gst_number'] && (
                                    <p className="text-xs text-red-500 mt-1">{nameErrors['gst_number']}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                    Registered Name <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={gstInfo.registeredName}
                                    onChange={(e) => updateGSTField('registeredName', e.target.value)}
                                    className={`w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-blue-50 ${nameErrors['gst_name'] ? 'border-red-500' : 'border-gray-300'
                                        }`}
                                    placeholder="Enter registered business name"
                                />
                                {nameErrors['gst_name'] && (
                                    <p className="text-xs text-red-500 mt-1">{nameErrors['gst_name']}</p>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                    Email <span className="text-gray-400">(optional)</span>
                                </label>
                                <input
                                    type="email"
                                    value={gstInfo.email}
                                    onChange={(e) => updateGSTField('email', e.target.value)}
                                    className="w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-blue-50"
                                    placeholder="GST email address"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                    Mobile <span className="text-gray-400">(optional)</span>
                                </label>
                                <input
                                    type="tel"
                                    value={gstInfo.mobile}
                                    onChange={(e) => updateGSTField('mobile', e.target.value.replace(/\D/g, '').slice(0, 10))}
                                    className="w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-blue-50"
                                    placeholder="GST mobile number"
                                    maxLength={10}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">
                                Address <span className="text-gray-400">(optional)</span>
                            </label>
                            <textarea
                                value={gstInfo.address}
                                onChange={(e) => updateGSTField('address', e.target.value)}
                                rows={2}
                                className="w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-blue-50"
                                placeholder="Enter registered business address"
                            />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}