import React, { useState } from 'react';
import ProfileEditForm from "../../components/ProfileComponents/settings/ProfileEditForm";
import BusinessDetailsForm from '../../components/ProfileComponents/settings/BusinessDetailsForm';
import KYCSection from '../../components/ProfileComponents/settings/KYCSection';
import NotificationsForm from '../../components/ProfileComponents/settings/NotificationsForm';
import SecurityForm from '../../components/ProfileComponents/settings/SecurityForm';
import { User, Briefcase, FileText, Bell, Lock } from 'lucide-react';

const SettingsPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState('profile');

    const tabs = [
        { id: 'profile', label: 'Profile', icon: User },
        { id: 'business', label: 'Business Details', icon: Briefcase },
        { id: 'kyc', label: 'KYC Documents', icon: FileText },
        { id: 'notifications', label: 'Notifications', icon: Bell },
        { id: 'security', label: 'Security', icon: Lock },
    ];

    const renderContent = () => {
        switch (activeTab) {
            case 'profile':
                return <ProfileEditForm />;
            case 'business':
                return <BusinessDetailsForm />;
            case 'kyc':
                return <KYCSection />;
            case 'notifications':
                return <NotificationsForm />;
            case 'security':
                return <SecurityForm />;
            default:
                return <ProfileEditForm />;
        }
    };

    return (
        <div className="min-h-screen bg-white">
            {/* <NavBar /> */}

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="mb-12 flex flex-col justify-center gap-[5.39px]" style={{ minHeight: '80.84px', width: 'fit-content' }}>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Settings</h1>
                    <p className="text-base text-gray-500">Account, business, and security</p>
                </div>

                <div className="flex flex-col lg:flex-row gap-12">
                    {/* Sidebar Navigation */}
                    <div className="w-full lg:w-64 flex-shrink-0">
                        <div className="flex flex-col gap-[5.39px]">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    style={{
                                        height: '59.28px',
                                        borderRadius: '21.56px'
                                    }}
                                    className={`flex items-center gap-3 px-6 text-sm font-medium transition-all ${activeTab === tab.id
                                        ? 'bg-black text-white shadow-lg'
                                        : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                                        }`}
                                >
                                    <tab.icon size={18} />
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Content Area */}
                    <div className="flex-1 max-w-3xl">
                        {renderContent()}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SettingsPage;
