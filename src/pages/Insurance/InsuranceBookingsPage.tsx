import React, { useState, useEffect } from 'react';

const InsuranceBookingsPage = () => {
  const [subTab, setSubTab] = useState('all');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);

  const subTabs = [
    { id: 'all', label: 'All Bookings' },
    { id: 'initiated', label: 'Initiated' },
    { id: 'completed', label: 'Completed' },
    { id: 'cancelled', label: 'Cancelled' },
  ];

  // Dummy data fetch - replace with your actual insurance API service
  useEffect(() => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setBookings([]); // Initialize with empty array for now
      setLoading(false);
    }, 800);
  }, []);

  const filteredBookings = bookings.filter(b => {
    if (subTab === 'all') return true;
    return b.status?.toLowerCase() === subTab;
  });

  return (
    <div className="animate-fadeIn">
      {/* Sub-tabs Navigation */}
      <div className="mb-6">
        <div className="border-b border-gray-200 flex-1">
          <nav className="flex space-x-6">
            {subTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSubTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors relative ${
                  subTab === tab.id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Content Area */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-gray-600">Loading insurance records...</p>
        </div>
      ) : filteredBookings.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBookings.map((booking) => (
            <div 
              key={booking.id} 
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition-shadow"
            >
              {/* This mimics your BookingCard layout */}
              <div className="flex justify-between items-start mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-1 rounded">
                  {booking.policyType || 'Travel Insurance'}
                </span>
                <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                  booking.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                }`}>
                  {booking.status}
                </span>
              </div>
              <h4 className="font-bold text-gray-900">{booking.policyName || 'Standard Plan'}</h4>
              <p className="text-sm text-gray-500 mt-1">ID: {booking.id}</p>
              <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
                <span className="text-lg font-bold text-gray-900">₹{booking.amount}</span>
                <button className="text-blue-600 text-sm font-semibold hover:underline">
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-lg border border-dashed border-gray-300">
          <div className="text-6xl mb-4">🛡️</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Insurance Found</h3>
          <p className="text-gray-600 mb-6">
            {subTab === 'all' 
              ? "You haven't purchased any insurance policies yet." 
              : `No ${subTab} insurance records found.`}
          </p>
          <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            Explore Insurance Plans
          </button>
        </div>
      )}
    </div>
  );
};

export default InsuranceBookingsPage;