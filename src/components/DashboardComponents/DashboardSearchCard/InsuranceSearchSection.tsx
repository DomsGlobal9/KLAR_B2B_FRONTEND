// import React, { useState } from 'react';
// import { MapPin, Calendar, Users, Search, Info, Clock, Minus, Plus } from 'lucide-react';

// // --- Helper: Custom Radio Group for internal forms ---
// const CustomRadioGroup = ({ options, name, active, onChange }: any) => (
//   <div className="flex flex-wrap gap-6 mt-2 mb-4">
//     {options.map((opt: string) => (
//       <label key={opt} className="flex items-center gap-2 cursor-pointer group">
//         <div className="relative flex items-center justify-center w-5 h-5">
//           <input
//             type="radio"
//             name={name}
//             className="peer appearance-none w-5 h-5 border-2 border-white/60 rounded-full checked:border-red-600 transition-all"
//             checked={active === opt}
//             onChange={() => onChange(opt)}
//           />
//           <div className="absolute w-2.5 h-2.5 bg-red-600 rounded-full scale-0 peer-checked:scale-100 transition-transform" />
//         </div>
//         <span className="text-white text-sm md:text-base">{opt}</span>
//       </label>
//     ))}
//   </div>
// );

// // --- 1. Annual Multi Trip Form ---
// const AnnualMultiTripForm = () => {
//   const [region, setRegion] = useState('Worldwide excl US & Canada');
//   const [duration, setDuration] = useState('45 Days');
//   const [count, setCount] = useState(1);

//   return (
//     <div className="space-y-6">
//       <div>
//         <div className="flex items-center gap-2 text-white mb-2">
//           <MapPin size={20} className="text-white" />
//           <span className="text-lg font-medium">Where are you travelling?</span>
//         </div>
//         <CustomRadioGroup 
//           name="region" 
//           options={['Worldwide', 'Worldwide excl US & Canada']} 
//           active={region} 
//           onChange={setRegion} 
//         />
//       </div>

//       <div>
//         <div className="flex items-center gap-2 text-white mb-2">
//           <span className="text-lg font-medium">What would be the maximum duration of your trips?</span>
//           <Info size={18} className="text-white/60 cursor-help" />
//         </div>
//         <CustomRadioGroup 
//           name="duration" 
//           options={['30 Days', '45 Days', '60 Days', '90 Days']} 
//           active={duration} 
//           onChange={setDuration} 
//         />
//       </div>

//       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//         <input type="text" placeholder="Start Date" className="bg-[#F3F5F7] p-4 rounded-2xl outline-none" onFocus={(e)=>e.target.type='date'} />
//         <input type="text" placeholder="End Date" className="bg-[#F3F5F7] p-4 rounded-2xl outline-none" onFocus={(e)=>e.target.type='date'} />
//         <div className="md:col-span-2 relative">
//            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 flex gap-2">
//              <Users size={20} /> <span>No. of Travelers</span>
//            </div>
//            <div className="w-full bg-[#F3F5F7] py-4 pl-40 pr-4 rounded-2xl flex justify-between items-center">
//              <div className="flex items-center gap-4 ml-auto border rounded-lg px-2 py-1 bg-white/50">
//                <button onClick={() => setCount(Math.max(0, count-1))}><Minus size={16}/></button>
//                <span className="font-bold text-gray-800">{count}</span>
//                <button onClick={() => setCount(count+1)}><Plus size={16}/></button>
//              </div>
//            </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// // --- 2. Students Form ---
// const StudentsForm = () => {
//   const [count, setCount] = useState(1);
//   return (
//     <div className="space-y-6">
//       <div className="flex items-center gap-2 text-white mb-2">
//         <MapPin size={20} />
//         <span className="text-lg font-medium">Where are you travelling?</span>
//       </div>
//       <div className="relative">
//         <input type="text" placeholder="Destination" className="w-full bg-[#F3F5F7] p-4 pl-12 rounded-2xl outline-none" />
//         <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-black" size={20} />
//       </div>
//       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//         <input type="text" placeholder="Start Date" className="bg-[#F3F5F7] p-4 rounded-2xl outline-none" onFocus={(e)=>e.target.type='date'} />
//         <div className="relative">
//            <select className="w-full bg-[#F3F5F7] p-4 pl-12 rounded-2xl outline-none appearance-none text-gray-500">
//              <option>Coverage Duration</option>
//            </select>
//            <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
//         </div>
//         <div className="md:col-span-2 relative">
//            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 flex gap-2">
//              <Users size={20} /> <span>No. of Students</span>
//            </div>
//            <div className="w-full bg-[#F3F5F7] py-4 pl-40 pr-4 rounded-2xl flex justify-between items-center">
//              <div className="flex items-center gap-4 ml-auto border rounded-lg px-2 py-1 bg-white/50">
//                <button onClick={() => setCount(Math.max(0, count-1))}><Minus size={16}/></button>
//                <span className="font-bold text-gray-800">{count}</span>
//                <button onClick={() => setCount(count+1)}><Plus size={16}/></button>
//              </div>
//            </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// // --- 3. International & Group (Base) ---
// const BaseForm = ({ label }: { label: string }) => (
//   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//     <div className="md:col-span-2 relative">
//       <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
//       <input type="text" placeholder="Destination" className="w-full bg-[#F3F5F7] p-4 pl-12 rounded-2xl outline-none" />
//     </div>
//     <input type="text" placeholder="Start Date" className="bg-[#F3F5F7] p-4 rounded-2xl outline-none" onFocus={(e)=>e.target.type='date'} />
//     <input type="text" placeholder="End Date" className="bg-[#F3F5F7] p-4 rounded-2xl outline-none" onFocus={(e)=>e.target.type='date'} />
//     <div className="md:col-span-2 relative">
//       <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
//       <input type="number" placeholder={`No. of ${label}`} className="w-full bg-[#F3F5F7] p-4 pl-12 rounded-2xl outline-none" />
//     </div>
//   </div>
// );

// // --- Main Component ---
// const InsuranceSearchSection: React.FC = () => {
//   const [activeTab, setActiveTab] = useState<string>('International');
//   const tabs = ['International', 'Annual Multi Trip', 'Students', 'Group'];

//   return (
//     <div className="w-full max-w-5xl mx-auto p-6 bg-transparent">
//       {/* Tab Navigation */}
//       <div className="flex flex-wrap items-center gap-6 mb-8">
//         {tabs.map((tab) => (
//           <label key={tab} className="flex items-center gap-2 cursor-pointer group">
//             <div className="relative flex items-center justify-center w-5 h-5">
//               <input
//                 type="radio"
//                 name="main-tab"
//                 className="peer appearance-none w-5 h-5 border-2 border-white/60 rounded-full checked:border-red-600 transition-all"
//                 checked={activeTab === tab}
//                 onChange={() => setActiveTab(tab)}
//               />
//               <div className="absolute w-2.5 h-2.5 bg-red-600 rounded-full scale-0 peer-checked:scale-100 transition-transform" />
//             </div>
//             <span className={`text-sm md:text-base font-medium transition-colors ${activeTab === tab ? 'text-white' : 'text-white/70'}`}>
//               {tab}
//             </span>
//           </label>
//         ))}
//       </div>

//       {/* Conditional Rendering */}
//       <div className="min-h-[300px]">
//         {activeTab === 'International' && <BaseForm label="Travelers" />}
//         {activeTab === 'Annual Multi Trip' && <AnnualMultiTripForm />}
//         {activeTab === 'Students' && <StudentsForm />}
//         {activeTab === 'Group' && <BaseForm label="Members" />}
//       </div>

//       {/* Footer */}
//       <div className="flex flex-col md:flex-row items-center justify-between mt-8 gap-4 border-t border-white/10 pt-6">
//         <div className="flex items-center gap-2 text-white/80 text-sm">
//           <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
//           Live prices • Best deals guaranteed
//         </div>
//         <button className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-10 rounded-xl flex items-center gap-2 shadow-lg transition-all cursor-pointer">
//           <Search size={18} /> View Packages
//         </button>
//       </div>
//     </div>
//   );
// };

// export default InsuranceSearchSection;































import React, { useState, useEffect } from 'react';
import { MapPin, Users, Search, Info, Clock, Minus, Plus } from 'lucide-react';

// --- Types ---
type TabType = 'International' | 'Annual Multi Trip' | 'Students' | 'Group';

interface FormData {
  destination: string;
  startDate: string;
  endDate: string;
  travellers: number;
  region: string;
  duration: string;
  coverageDuration: string;
}

const InsuranceSearchSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('International');
  
  // Unified state for API integration
  const [formData, setFormData] = useState<FormData>({
    destination: '',
    startDate: '',
    endDate: '',
    travellers: 1,
    region: 'Worldwide excl US & Canada',
    duration: '45 Days',
    coverageDuration: '',
  });

  // Reset or adjust specific fields when tab changes (optional)
  useEffect(() => {
    console.log(`Tab changed to: ${activeTab}. Ready for API endpoint adjustments.`);
  }, [activeTab]);

  const handleInputChange = (field: keyof FormData, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSearch = () => {
    // This is where you will integrate your API call
    const payload = {
      type: activeTab,
      ...formData
    };
    console.log("Sending to API:", payload);
    alert(`Searching for ${activeTab} packages... Check console for payload.`);
  };

  // --- Dynamic Form Handler (Switch Case) ---
  const renderForm = () => {
    switch (activeTab) {
      case 'Annual Multi Trip':
        return (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div>
              <p className="text-white text-lg mb-2 flex items-center gap-2"><MapPin size={20}/> Where are you travelling?</p>
              <CustomRadioGroup 
                options={['Worldwide', 'Worldwide excl US & Canada']} 
                active={formData.region} 
                onChange={(val: string) => handleInputChange('region', val)} 
              />
            </div>
            <div>
              <p className="text-white text-lg mb-2 flex items-center gap-2">Max trip duration <Info size={16}/></p>
              <CustomRadioGroup 
                options={['30 Days', '45 Days', '60 Days', '90 Days']} 
                active={formData.duration} 
                onChange={(val: string) => handleInputChange('duration', val)} 
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input type="date" value={formData.startDate} onChange={(e) => handleInputChange('startDate', e.target.value)} className="bg-[#F3F5F7] p-4 rounded-2xl outline-none w-full" />
              <input type="date" value={formData.endDate} onChange={(e) => handleInputChange('endDate', e.target.value)} className="bg-[#F3F5F7] p-4 rounded-2xl outline-none w-full" />
              <CounterInput label="No. of Travelers" value={formData.travellers} onUpdate={(val) => handleInputChange('travellers', val)} />
            </div>
          </div>
        );

      case 'Students':
        return (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="relative">
              <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input 
                type="text" 
                placeholder="Destination" 
                value={formData.destination}
                onChange={(e) => handleInputChange('destination', e.target.value)}
                className="w-full bg-[#F3F5F7] p-4 pl-12 rounded-2xl outline-none" 
              />
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-black" size={20} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input type="date" value={formData.startDate} onChange={(e) => handleInputChange('startDate', e.target.value)} className="bg-[#F3F5F7] p-4 rounded-2xl outline-none w-full" />
              <div className="relative">
                <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <select 
                  value={formData.coverageDuration} 
                  onChange={(e) => handleInputChange('coverageDuration', e.target.value)}
                  className="w-full bg-[#F3F5F7] p-4 pl-12 rounded-2xl outline-none appearance-none"
                >
                  <option value="">Coverage Duration</option>
                  <option value="1 month">1 Month</option>
                  <option value="6 months">6 Months</option>
                  <option value="1 year">1 Year</option>
                </select>
              </div>
              <CounterInput label="No. of Students" value={formData.travellers} onUpdate={(val) => handleInputChange('travellers', val)} />
            </div>
          </div>
        );

      case 'International':
      case 'Group':
      default:
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in duration-300">
            <div className="md:col-span-2 relative">
              <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input 
                type="text" 
                placeholder="Destination" 
                value={formData.destination}
                onChange={(e) => handleInputChange('destination', e.target.value)}
                className="w-full bg-[#F3F5F7] p-4 pl-12 rounded-2xl outline-none" 
              />
            </div>
            <input type="date" value={formData.startDate} onChange={(e) => handleInputChange('startDate', e.target.value)} className="bg-[#F3F5F7] p-4 rounded-2xl outline-none" />
            <input type="date" value={formData.endDate} onChange={(e) => handleInputChange('endDate', e.target.value)} className="bg-[#F3F5F7] p-4 rounded-2xl outline-none" />
            <div className="md:col-span-2">
               <CounterInput 
                label={activeTab === 'Group' ? "No. of Members" : "No. of Travelers"} 
                value={formData.travellers} 
                onUpdate={(val) => handleInputChange('travellers', val)} 
               />
            </div>
          </div>
        );
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto p-6 bg-transparent">
      {/* Tab Navigation */}
      <div className="flex flex-wrap items-center gap-6 mb-8">
        {(['International', 'Annual Multi Trip', 'Students', 'Group'] as TabType[]).map((tab) => (
          <label key={tab} className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              className="hidden peer"
              checked={activeTab === tab}
              onChange={() => setActiveTab(tab)}
            />
            <div className="w-5 h-5 border-2 border-white/60 rounded-full flex items-center justify-center peer-checked:border-red-600 transition-all">
              <div className={`w-2.5 h-2.5 bg-red-600 rounded-full transition-transform ${activeTab === tab ? 'scale-100' : 'scale-0'}`} />
            </div>
            <span className={`font-medium ${activeTab === tab ? 'text-white' : 'text-white/70'}`}>{tab}</span>
          </label>
        ))}
      </div>

      {renderForm()}

      {/* Footer */}
      <div className="flex flex-col md:flex-row items-center justify-between mt-8 gap-4 border-t border-white/10 pt-6">
        <div className="flex items-center gap-2 text-white/80 text-sm">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          Live prices • Best deals guaranteed
        </div>
        <button 
          onClick={handleSearch}
          className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-10 rounded-xl flex items-center gap-2 shadow-lg transition-all active:scale-95 cursor-pointer"
        >
          <Search size={18} /> View Packages
        </button>
      </div>
    </div>
  );
};

// --- Sub-Components ---

const CustomRadioGroup = ({ options, active, onChange }: any) => (
  <div className="flex flex-wrap gap-6 mt-2 mb-4">
    {options.map((opt: string) => (
      <label key={opt} className="flex items-center gap-2 cursor-pointer">
        <div className="w-5 h-5 border-2 border-white/60 rounded-full flex items-center justify-center transition-all">
          <div className={`w-2.5 h-2.5 bg-red-600 rounded-full transition-transform ${active === opt ? 'scale-100' : 'scale-0'}`} />
        </div>
        <span className="text-white text-sm">{opt}</span>
        <input type="radio" className="hidden" checked={active === opt} onChange={() => onChange(opt)} />
      </label>
    ))}
  </div>
);

const CounterInput = ({ label, value, onUpdate }: { label: string, value: number, onUpdate: (v: number) => void }) => (
  <div className="relative w-full">
    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 flex items-center gap-2 pointer-events-none">
      <Users size={20} /> <span>{label}</span>
    </div>
    <div className="w-full bg-[#F3F5F7] py-3.5 pl-44 pr-4 rounded-2xl flex justify-end items-center">
      <div className="flex items-center gap-4 border rounded-lg px-2 py-1 bg-white/80">
        <button type="button" onClick={() => onUpdate(Math.max(1, value - 1))} className="hover:text-red-600"><Minus size={16}/></button>
        <span className="font-bold text-gray-800 w-4 text-center">{value}</span>
        <button type="button" onClick={() => onUpdate(value + 1)} className="hover:text-red-600"><Plus size={16}/></button>
      </div>
    </div>
  </div>
);

export default InsuranceSearchSection;