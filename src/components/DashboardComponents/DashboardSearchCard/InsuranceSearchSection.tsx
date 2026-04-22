import React, { useState } from 'react';
import { MapPin, Calendar, Users, Search } from 'lucide-react';

// --- Separate Components for each Tab ---
const InternationalForm = () => <BaseInsuranceFields category="International" />;
const AnnualMultiTripForm = () => <BaseInsuranceFields category="Annual Multi Trip" />;
const StudentsForm = () => <BaseInsuranceFields category="Students" />;
const GroupForm = () => <BaseInsuranceFields category="Group" />;

const InsuranceSearchSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('International');

  const tabs = ['International', 'Annual Multi Trip', 'Students', 'Group'];

  return (
    <div className="w-full max-w-5xl mx-auto p-4 md:p-6 bg-transparent">
      {/* Radio Buttons Container */}
      <div className="flex flex-wrap items-center gap-6 mb-6">
        {tabs.map((tab) => (
          <label key={tab} className="flex items-center gap-2 cursor-pointer group">
            <div className="relative flex items-center justify-center w-5 h-5">
              <input
                type="radio"
                name="insurance-type"
                className="peer appearance-none w-5 h-5 border-2 border-white/60 rounded-full checked:border-red-600 transition-all cursor-pointer"
                checked={activeTab === tab}
                onChange={() => setActiveTab(tab)}
              />
              {/* Inner Red Dot */}
              <div className="absolute w-2.5 h-2.5 bg-red-600 rounded-full scale-0 peer-checked:scale-100 transition-transform duration-200" />
            </div>
            <span className={`text-sm md:text-base font-medium transition-colors ${activeTab === tab ? 'text-white' : 'text-white/70 group-hover:text-white'}`}>
              {tab}
            </span>
          </label>
        ))}
      </div>

      {/* Dynamic Form Content */}
      <div className="transition-all duration-300">
        {activeTab === 'International' && <InternationalForm />}
        {activeTab === 'Annual Multi Trip' && <AnnualMultiTripForm />}
        {activeTab === 'Students' && <StudentsForm />}
        {activeTab === 'Group' && <GroupForm />}
      </div>

      {/* Bottom Action Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between mt-8 gap-4">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <p className="text-white/80 text-xs md:text-sm">
            Live prices • Best deals guaranteed
          </p>
        </div>

        <button className="w-full md:w-auto bg-red-600 hover:bg-red-700 active:scale-95 text-white font-bold py-3 px-8 rounded-xl flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer">
          <Search size={18} />
          View Packages
        </button>
      </div>
    </div>
  );
};

export default InsuranceSearchSection;

/** * Reusable Input Group
 * This matches the exact visual style: Off-white background, rounded corners, icons on left.
 */
interface BaseFieldsProps {
  category: string;
}

const BaseInsuranceFields: React.FC<BaseFieldsProps> = ({ category }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Destination - Full width on all devices */}
      <div className="md:col-span-2 relative">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
          <MapPin size={20} />
        </div>
        <input
          type="text"
          placeholder="Destination"
          className="w-full bg-[#F3F5F7] text-gray-700 py-4.5 pl-12 pr-4 rounded-2xl outline-none focus:ring-2 focus:ring-blue-400/50 transition-all placeholder:text-gray-400"
        />
      </div>

      {/* Start Date */}
      <div className="relative">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
          <Calendar size={20} />
        </div>
        <input
          type="text"
          placeholder="Start Date"
          onFocus={(e) => (e.target.type = 'date')}
          onBlur={(e) => (e.target.type = 'text')}
          className="w-full bg-[#F3F5F7] text-gray-700 py-4.5 pl-12 pr-4 rounded-2xl outline-none focus:ring-2 focus:ring-blue-400/50 transition-all placeholder:text-gray-400"
        />
      </div>

      {/* End Date */}
      <div className="relative">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
          <Calendar size={20} />
        </div>
        <input
          type="text"
          placeholder="End Date"
          onFocus={(e) => (e.target.type = 'date')}
          onBlur={(e) => (e.target.type = 'text')}
          className="w-full bg-[#F3F5F7] text-gray-700 py-4.5 pl-12 pr-4 rounded-2xl outline-none focus:ring-2 focus:ring-blue-400/50 transition-all placeholder:text-gray-400"
        />
      </div>

      {/* No. of Travelers - Full width on all devices */}
      <div className="md:col-span-2 relative">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
          <Users size={20} />
        </div>
        <input
          type="number"
          placeholder="No. of Travelers"
          className="w-full bg-[#F3F5F7] text-gray-700 py-4.5 pl-12 pr-4 rounded-2xl outline-none focus:ring-2 focus:ring-blue-400/50 transition-all placeholder:text-gray-400"
        />
      </div>
    </div>
  );
};