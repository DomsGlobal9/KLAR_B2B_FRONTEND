import React from 'react';

interface ContactDetailsFormProps {
    email: string;
    setEmail: (email: string) => void;
    countryCode: string;
    setCountryCode: (code: string) => void;
    mobileNumber: string;
    setMobileNumber: (number: string) => void;
    nameErrors: { [key: string]: string };
    setNameErrors: React.Dispatch<React.SetStateAction<{ [key: string]: string }>>;
}

export default function ContactDetailsForm({
    email,
    setEmail,
    countryCode,
    setCountryCode,
    mobileNumber,
    setMobileNumber,
    nameErrors,
    setNameErrors
}: ContactDetailsFormProps) {
    return (
        <div className="bg-white rounded-lg border border-gray-200">
            <div className="bg-gray-100 text-gray-700 px-4 sm:px-6 py-2 sm:py-3 font-medium text-xs sm:text-sm">
                Contact Details
            </div>
            <div className="p-4 sm:p-6 space-y-3 sm:space-y-4">
                <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">E-mail</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => {
                            setEmail(e.target.value);
                            if (nameErrors['email']) {
                                setNameErrors(prev => {
                                    const newErrors = { ...prev };
                                    delete newErrors['email'];
                                    return newErrors;
                                });
                            }
                        }}
                        onBlur={(e) => {
                            if (!e.target.value) {
                                setNameErrors(prev => ({ ...prev, email: 'Email is required' }));
                            } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.target.value)) {
                                setNameErrors(prev => ({ ...prev, email: 'Please enter a valid email address' }));
                            } else {
                                setNameErrors(prev => {
                                    const newErrors = { ...prev };
                                    delete newErrors['email'];
                                    return newErrors;
                                });
                            }
                        }}
                        className={`w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-blue-50 ${nameErrors['email'] ? 'border-red-500' : 'border-gray-300'
                            }`}
                        placeholder="Enter email address"
                    />
                    {nameErrors['email'] && (
                        <p className="text-xs text-red-500 mt-1">{nameErrors['email']}</p>
                    )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 sm:gap-4">
                    <div className="sm:col-span-1">
                        <label className="block text-xs font-medium text-gray-700 mb-1">Country Code</label>
                        <input
                            type="text"
                            value={countryCode}
                            onChange={(e) => {
                                setCountryCode(e.target.value);
                                if (nameErrors['countryCode']) {
                                    setNameErrors(prev => {
                                        const newErrors = { ...prev };
                                        delete newErrors['countryCode'];
                                        return newErrors;
                                    });
                                }
                            }}
                            onBlur={(e) => {
                                if (!e.target.value) {
                                    setNameErrors(prev => ({ ...prev, countryCode: 'Country code is required' }));
                                } else {
                                    setNameErrors(prev => {
                                        const newErrors = { ...prev };
                                        delete newErrors['countryCode'];
                                        return newErrors;
                                    });
                                }
                            }}
                            className={`w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-blue-50 ${nameErrors['countryCode'] ? 'border-red-500' : 'border-gray-300'
                                }`}
                        />
                        {nameErrors['countryCode'] && (
                            <p className="text-xs text-red-500 mt-1">{nameErrors['countryCode']}</p>
                        )}
                    </div>
                    <div className="sm:col-span-3">
                        <label className="block text-xs font-medium text-gray-700 mb-1">Mobile Number</label>
                        <input
                            type="tel"
                            value={mobileNumber}
                            onChange={(e) => {
                                setMobileNumber(e.target.value);
                                if (nameErrors['mobileNumber']) {
                                    setNameErrors(prev => {
                                        const newErrors = { ...prev };
                                        delete newErrors['mobileNumber'];
                                        return newErrors;
                                    });
                                }
                            }}
                            onBlur={(e) => {
                                if (!e.target.value) {
                                    setNameErrors(prev => ({ ...prev, mobileNumber: 'Mobile number is required' }));
                                } else if (!/^\d{10}$/.test(e.target.value.replace(/\s/g, ''))) {
                                    setNameErrors(prev => ({ ...prev, mobileNumber: 'Please enter a valid 10-digit mobile number' }));
                                } else {
                                    setNameErrors(prev => {
                                        const newErrors = { ...prev };
                                        delete newErrors['mobileNumber'];
                                        return newErrors;
                                    });
                                }
                            }}
                            className={`w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-blue-50 ${nameErrors['mobileNumber'] ? 'border-red-500' : 'border-gray-300'
                                }`}
                            placeholder="Enter mobile number"
                            maxLength={10}
                        />
                        {nameErrors['mobileNumber'] && (
                            <p className="text-xs text-red-500 mt-1">{nameErrors['mobileNumber']}</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}