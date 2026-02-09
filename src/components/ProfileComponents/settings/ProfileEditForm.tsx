import React, { useState, useEffect } from 'react';
import { User, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../../../features/authentication/hooks/useAuth';

const ProfileEditForm: React.FC = () => {
    const { user, updateProfile } = useAuth();
    const [isSaving, setIsSaving] = useState(false);
    const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState('');

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        phone: '',
    });

    // Initialize form with user data
    useEffect(() => {
        if (user?.user_metadata) {
            const fullName = user.user_metadata.full_name || '';
            const names = fullName.split(' ');
            setFormData({
                firstName: names[0] || '',
                lastName: names.slice(1).join(' ') || '',
                phone: user.user_metadata.phone || '',
            });
        }
    }, [user]);

    const handleSave = async () => {
        setIsSaving(true);
        setSaveStatus('idle');
        setErrorMessage('');

        try {
            await updateProfile({
                full_name: `${formData.firstName} ${formData.lastName}`.trim(),
                phone: formData.phone,
            });
            setSaveStatus('success');
            setTimeout(() => setSaveStatus('idle'), 3000);
        } catch (error: any) {
            console.error('Failed to update profile:', error);
            setSaveStatus('error');
            setErrorMessage(error.message || 'Failed to update profile. Please try again.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden">
            {/* Success Overlay */}
            {saveStatus === 'success' && (
                <div className="absolute inset-0 bg-white/90 backdrop-blur-[2px] z-10 flex flex-col items-center justify-center animate-in fade-in duration-300">
                    <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mb-4 transition-transform scale-110">
                        <CheckCircle className="text-green-500 w-10 h-10" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">Changes Saved!</h3>
                    <p className="text-sm text-gray-500 mt-1">Your profile has been updated successfully.</p>
                </div>
            )}

            <h2 className="text-xl font-bold text-gray-900 mb-8">Profile Settings</h2>

            {/* Avatar Section */}
            <div className="flex items-center gap-6 mb-8">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 border border-gray-50 shadow-inner">
                    <User size={40} />
                </div>
                <div>
                    <button className="px-4 py-2 bg-white border border-gray-200 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-all hover:border-gray-300">
                        Change Photo
                    </button>
                    <p className="text-xs text-gray-400 mt-2">JPG, GIF or PNG. Max size 800K</p>
                </div>
            </div>

            {/* Error Message */}
            {saveStatus === 'error' && (
                <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 text-red-600 text-sm animate-in slide-in-from-top-2">
                    <AlertCircle size={18} className="flex-shrink-0" />
                    <p>{errorMessage}</p>
                </div>
            )}

            {/* Form Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700">First Name</label>
                    <input
                        type="text"
                        value={formData.firstName}
                        onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                        disabled={isSaving}
                        placeholder="Enter first name"
                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all text-gray-800 disabled:opacity-50 disabled:bg-gray-50"
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700">Last Name</label>
                    <input
                        type="text"
                        value={formData.lastName}
                        onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                        disabled={isSaving}
                        placeholder="Enter last name"
                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all text-gray-800 disabled:opacity-50 disabled:bg-gray-50"
                    />
                </div>

                <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-bold text-gray-700 flex justify-between">
                        Email Address
                        <span className="text-[10px] uppercase tracking-wider text-gray-400 font-normal">Read-only account ID</span>
                    </label>
                    <input
                        type="email"
                        value={user?.email || ''}
                        disabled
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-gray-400 cursor-not-allowed italic"
                    />
                </div>

                <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-bold text-gray-700">Phone Number</label>
                    <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        disabled={isSaving}
                        placeholder="+91 XXXXX XXXXX"
                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all text-gray-800 disabled:opacity-50 disabled:bg-gray-50"
                    />
                </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end items-center gap-4 pt-4 border-t border-gray-50">
                <button
                    disabled={isSaving}
                    onClick={() => {
                        if (user?.user_metadata) {
                            const fullName = user.user_metadata.full_name || '';
                            const names = fullName.split(' ');
                            setFormData({
                                firstName: names[0] || '',
                                lastName: names.slice(1).join(' ') || '',
                                phone: user.user_metadata.phone || '',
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

export default ProfileEditForm;
