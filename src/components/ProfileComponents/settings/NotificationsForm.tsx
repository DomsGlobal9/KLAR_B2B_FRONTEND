import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../features/authentication/hooks/useAuth';
import { CheckCircle, AlertCircle, Loader2, Bell } from 'lucide-react';

const NotificationsForm: React.FC = () => {
    const { user, updateProfile } = useAuth();
    const [isSaving, setIsSaving] = useState(false);
    const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState('');

    const [emailAlerts, setEmailAlerts] = useState(true);
    const [smsAlerts, setSmsAlerts] = useState(true);
    const [whatsappUpdates, setWhatsappUpdates] = useState(false);
    const [promotionalOffers, setPromotionalOffers] = useState(false);

    // Initialize state from profile
    useEffect(() => {
        if (user?.user_metadata) {
            setEmailAlerts(user.user_metadata.email_alerts ?? true);
            setSmsAlerts(user.user_metadata.sms_alerts ?? true);
            setWhatsappUpdates(user.user_metadata.whatsapp_updates ?? false);
            setPromotionalOffers(user.user_metadata.promotional_offers ?? false);
        }
    }, [user]);

    const handleSave = async () => {
        setIsSaving(true);
        setSaveStatus('idle');
        setErrorMessage('');

        try {
            await updateProfile({
                email_alerts: emailAlerts,
                sms_alerts: smsAlerts,
                whatsapp_updates: whatsappUpdates,
                promotional_offers: promotionalOffers,
            });
            setSaveStatus('success');
            setTimeout(() => setSaveStatus('idle'), 3000);
        } catch (error: any) {
            console.error('Failed to update notifications:', error);
            setSaveStatus('error');
            setErrorMessage(error.message || 'Failed to update preferences. Please try again.');
        } finally {
            setIsSaving(false);
        }
    };

    const ToggleSwitch = ({ checked, onChange, disabled }: { checked: boolean; onChange: (checked: boolean) => void; disabled?: boolean }) => (
        <button
            type="button"
            disabled={disabled}
            onClick={() => onChange(!checked)}
            className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed ${checked ? 'bg-[#FF5A5F]' : 'bg-gray-200'}`}
        >
            <span className="sr-only">Use setting</span>
            <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${checked ? 'translate-x-5' : 'translate-x-0'}`}
            />
        </button>
    );

    return (
        <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-500 relative overflow-hidden">
            {/* Success Overlay */}
            {saveStatus === 'success' && (
                <div className="absolute inset-0 bg-white/90 backdrop-blur-[2px] z-10 flex flex-col items-center justify-center animate-in fade-in duration-300">
                    <div className="w-16 h-16 bg-purple-50 rounded-full flex items-center justify-center mb-4 transition-transform scale-110">
                        <CheckCircle className="text-purple-500 w-10 h-10" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">Preferences Saved!</h3>
                    <p className="text-sm text-gray-500 mt-1">Your notification settings have been updated.</p>
                </div>
            )}

            <div className="flex items-center gap-3 mb-8">
                <div className="p-3 bg-purple-50 rounded-xl text-purple-600">
                    <Bell size={24} />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Notifications Settings</h2>
            </div>

            {/* Error Message */}
            {saveStatus === 'error' && (
                <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 text-red-600 text-sm animate-in slide-in-from-top-2">
                    <AlertCircle size={18} className="flex-shrink-0" />
                    <p>{errorMessage}</p>
                </div>
            )}

            <div className="space-y-6 mb-8">
                <div className="flex items-center justify-between p-4 rounded-xl hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100">
                    <div>
                        <h4 className="text-sm font-bold text-gray-900">Email Alerts</h4>
                        <p className="text-xs text-gray-500 mt-1">Receive booking confirmations & invoices</p>
                    </div>
                    <ToggleSwitch checked={emailAlerts} onChange={setEmailAlerts} disabled={isSaving} />
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100">
                    <div>
                        <h4 className="text-sm font-bold text-gray-900">SMS Alerts</h4>
                        <p className="text-xs text-gray-500 mt-1">Get important updates on your phone</p>
                    </div>
                    <ToggleSwitch checked={smsAlerts} onChange={setSmsAlerts} disabled={isSaving} />
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100">
                    <div>
                        <h4 className="text-sm font-bold text-gray-900">WhatsApp Updates</h4>
                        <p className="text-xs text-gray-500 mt-1">Tickets and support via WhatsApp</p>
                    </div>
                    <ToggleSwitch checked={whatsappUpdates} onChange={setWhatsappUpdates} disabled={isSaving} />
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100">
                    <div>
                        <h4 className="text-sm font-bold text-gray-900">Promotional Offers</h4>
                        <p className="text-xs text-gray-500 mt-1">Deals, discounts and marketing updates</p>
                    </div>
                    <ToggleSwitch checked={promotionalOffers} onChange={setPromotionalOffers} disabled={isSaving} />
                </div>
            </div>

            <div className="flex justify-end items-center gap-4 pt-4 border-t border-gray-50">
                <button
                    disabled={isSaving}
                    onClick={() => {
                        if (user?.user_metadata) {
                            setEmailAlerts(user.user_metadata.email_alerts ?? true);
                            setSmsAlerts(user.user_metadata.sms_alerts ?? true);
                            setWhatsappUpdates(user.user_metadata.whatsapp_updates ?? false);
                            setPromotionalOffers(user.user_metadata.promotional_offers ?? false);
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

export default NotificationsForm;
