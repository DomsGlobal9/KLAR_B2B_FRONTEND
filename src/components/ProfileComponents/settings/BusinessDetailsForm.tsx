import React, { useEffect, useState } from 'react';
import { getMyProfile, updateAddress } from '@/api/user.api';

const BusinessDetailsForm: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [businessData, setBusinessData] = useState<any>(null);
  const [formData, setFormData] = useState({
    companyName: '',
    gstin: '',
    address: '',
    website: ''
  });

  // Fetch business data when component mounts
  useEffect(() => {
    fetchBusinessData();
  }, []);

  const fetchBusinessData = async () => {
    try {
      setIsLoading(true);
      const response = await getMyProfile();

      if (response.data?.success && response.data?.data?.user) {
        const user = response.data.data.user as any;
        console.log('User data:', user);

        setFormData({
          companyName: user.companyName || '',
          gstin: user.gstNumber || '',
          address: user.registeredAddress || '',
          website: user.website || ''
        });
        setBusinessData(user);
      }
    } catch (error) {
      console.error('Error fetching business details:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setIsLoading(true);

      // Call the updateAddress API
      const response = await updateAddress({
        address: formData.address,
        // Add other fields if needed
      });

      if (response.data.success) {
        // Optional: Show success message
        console.log('Address updated successfully');

        // Optional: Refetch business data to get latest
        await fetchBusinessData();
      }
    } catch (error) {
      console.error('Error updating address:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-center min-h-[300px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-black mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading business details...</p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
        <h2 className="text-xl font-bold text-gray-900 mb-8">Business Details Settings</h2>

        <div className="grid grid-cols-1 gap-6 mb-8">
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700">Company Name</label>
            <input
              type="text"
              name="companyName"
              value={formData.companyName}
              onChange={handleInputChange}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-black/5 transition-all text-gray-800"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700">GSTIN</label>
            <input
              type="text"
              name="gstin"
              value={formData.gstin}
              onChange={handleInputChange}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-black/5 transition-all text-gray-800"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700">Registered Address</label>
            <textarea
              name="address"
              rows={3}
              value={formData.address}
              onChange={handleInputChange}
              placeholder="Enter registered address"
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-black/5 transition-all text-gray-800 resize-none"
            />
          </div>

          {/* <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700">Website URL</label>
            <input
              type="url"
              name="website"
              value={formData.website}
              onChange={handleInputChange}
              placeholder="Enter website URL"
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-black/5 transition-all text-gray-800"
            />
          </div> */}
        </div>

        <div className="flex justify-end items-center gap-4 pt-4 border-t border-gray-50">
          <button
            type="button"
            className="px-6 py-2.5 text-gray-500 font-medium hover:text-gray-700 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="px-6 py-2.5 bg-[#FF5A5F] text-white font-bold rounded-lg hover:bg-[#ff4046] transition-colors shadow-lg shadow-red-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </form>
  );
};

export default BusinessDetailsForm;