import React from "react";
import PackagesHeader from '../../components/Packages/PackagesHeader';
import PackagesFooter from '../../components/Packages/PackagesFooter';

const MyBookingsPage = () => {
    return (
        <div className="min-h-screen flex flex-col bg-gray-50">
            <PackagesHeader activeService="hotels" />
            <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-gray-900">My Bookings</h1>
                    <p className="mt-4 text-gray-600">Booking history coming soon...</p>
                </div>
            </div>
            <PackagesFooter />
        </div>
    );
};

export default MyBookingsPage;
