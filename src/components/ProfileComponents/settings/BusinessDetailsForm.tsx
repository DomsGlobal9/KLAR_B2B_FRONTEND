import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../features/authentication/hooks/useAuth';
import { CheckCircle, AlertCircle, Loader2, Briefcase } from 'lucide-react';

const BusinessDetailsForm: React.FC = () => {
    const { user, updateProfile } = useAuth();
    const [isSaving, setIsSaving] = useState(false);
    const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState('');

    const [formData, setFormData] = useState({
        companyName: '',
        gstin: '',
        address: '',
        websiteUrl: '',
    });

    // Initialize form with user data
    useEffect(() => {
        if (user?.user_metadata) {
            setFormData({
                companyName: user.user_metadata.company_name || '',
                gstin: user.user_metadata.gstin || '',
                address: user.user_metadata.business_address || '',
                websiteUrl: user.user_metadata.website_url || '',
            });
        }
    }, [user]);

    const handleSave = async () => {
        setIsSaving(true);
        setSaveStatus('idle');
        setErrorMessage('');

        try {
            await updateProfile({
                company_name: formData.companyName,
                gstin: formData.gstin,
                business_address: formData.address,
                website_url: formData.websiteUrl,
            });
            setSaveStatus('success');
            setTimeout(() => setSaveStatus('idle'), 3000);
        } catch (error: any) {
            console.error('Failed to update business details:', error);
            setSaveStatus('error');
            setErrorMessage(error.message || 'Failed to update business details. Please try again.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-500 relative overflow-hidden">
            {/* Success Overlay */}
            {saveStatus === 'success' && (
                <div className="absolute inset-0 bg-white/90 backdrop-blur-[2px] z-10 flex flex-col items-center justify-center animate-in fade-in duration-300">
                    <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-4 transition-transform scale-110">
                        <CheckCircle className="text-blue-500 w-10 h-10" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">Business Details Updated!</h3>
                    <p className="text-sm text-gray-500 mt-1">Your business information has been saved.</p>
                </div>
            )}

            <div className="flex items-center gap-3 mb-8">
                <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
                    <Briefcase size={24} />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Business Details Settings</h2>
            </div>

            {/* Error Message */}
            {saveStatus === 'error' && (
                <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 text-red-600 text-sm animate-in slide-in-from-top-2">
                    <AlertCircle size={18} className="flex-shrink-0" />
                    <p>{errorMessage}</p>
                </div>
            )}

            <div className="grid grid-cols-1 gap-6 mb-8">
                <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700">Company Name</label>
                    <input
                        type="text"
                        value={formData.companyName}
                        onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                        disabled={isSaving}
                        placeholder="Enter company name"
                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all text-gray-800 disabled:bg-gray-50"
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700">GSTIN</label>
                    <input
                        type="text"
                        value={formData.gstin}
                        onChange={(e) => setFormData({ ...formData, gstin: e.target.value })}
                        disabled={isSaving}
                        placeholder="Enter GST number"
                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all text-gray-800 disabled:bg-gray-50"
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700">Registered Address</label>
                    <textarea
                        rows={3}
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        disabled={isSaving}
                        placeholder="Enter registered address"
                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all text-gray-800 resize-none disabled:bg-gray-50"
                    ></textarea>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700">Website URL</label>
                    <input
                        type="url"
                        value={formData.websiteUrl}
                        onChange={(e) => setFormData({ ...formData, websiteUrl: e.target.value })}
                        disabled={isSaving}
                        placeholder="https://example.com"
                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all text-gray-800 disabled:bg-gray-50"
                    />
                </div>
            </div>

            <div className="flex justify-end items-center gap-4 pt-4 border-t border-gray-50">
                <button
                    disabled={isSaving}
                    onClick={() => {
                        if (user?.user_metadata) {
                            setFormData({
                                companyName: user.user_metadata.company_name || '',
                                gstin: user.user_metadata.gstin || '',
                                address: user.user_metadata.business_address || '',
                                websiteUrl: user.user_metadata.website_url || '',
                            });
                        }
                    }}
                    className="px-6 py-2.5 text-gray-500 font-medium hover:text-gray-700 transition-colors disabled:opacity-30"
                >
                    Cancel
                </button>
                <button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="flex items-center gap-2 px-8 py-2.5 bg-[#FF5A5F] text-white font-bold rounded-lg hover:bg-[#ff4046] transition-all shadow-lg shadow-red-500/20 active:scale-[0.98] disabled:bg-gray-200 disabled:text-gray-400 disabled:shadow-none min-w-[160px] justify-center"
                >
                    {isSaving ? (
                        <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Saving...
                        </>
                    ) : (
                        'Save Changes'
                    )}
                </button>
            </div>
        </div>
    );
};

export default BusinessDetailsForm;
