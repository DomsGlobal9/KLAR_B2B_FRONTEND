import React from 'react';
import { User } from 'lucide-react';

const ProfileEditForm: React.FC = () => {
    return (
        <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-8">Profile Settings</h2>

            {/* Avatar Section */}
            <div className="flex items-center gap-6 mb-8">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center text-gray-400">
                    <User size={40} />
                </div>
                <div>
                    <button className="px-4 py-2 bg-white border border-gray-200 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors">
                        Change Photo
                    </button>
                    <p className="text-xs text-gray-400 mt-2">JPG, GIF or PNG. Max size 800K</p>
                </div>
            </div>

            {/* Form Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700">First Name</label>
                    <input
                        type="text"
                        defaultValue="Rohan"
                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-black/5 transition-all text-gray-800"
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700">Last Name</label>
                    <input
                        type="text"
                        defaultValue="Mehta"
                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-black/5 transition-all text-gray-800"
                    />
                </div>

                <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-bold text-gray-700">Email Address</label>
                    <input
                        type="email"
                        defaultValue="rohan.mehta@travelco.in"
                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-black/5 transition-all text-gray-800"
                    />
                </div>

                <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-bold text-gray-700">Phone Number</label>
                    <input
                        type="tel"
                        defaultValue="+91 98765 43210"
                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-black/5 transition-all text-gray-800"
                    />
                </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end items-center gap-4 pt-4 border-t border-gray-50">
                <button className="px-6 py-2.5 text-gray-500 font-medium hover:text-gray-700 transition-colors">
                    Cancel
                </button>
                <button className="px-6 py-2.5 bg-[#FF5A5F] text-white font-bold rounded-lg hover:bg-[#ff4046] transition-colors shadow-lg shadow-red-500/20">
                    Save Changes
                </button>
            </div>
        </div>
    );
};

export default ProfileEditForm;
