import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, 
  Trash2, 
  Upload, 
  Plus, 
  ChevronDown, 
  ShieldCheck,
  MapPin,
  Calendar,
  FileText
} from 'lucide-react';

interface TravellerData {
  id: number;
  name: string;
  dob: string;
  gender: 'Male' | 'Female' | '';
  passportNumber: string;
  nomineeName: string;
  relationship: string;
  mobile: string;
  email: string;
  passportFile: File | null;
}

const KlarTravellerDossier: React.FC = () => {
  // --- Form State ---
  const [travellers, setTravellers] = useState<TravellerData[]>([
    {
      id: 1,
      name: 'ROHAN SHARMA',
      dob: '2002-03-10',
      gender: 'Male',
      passportNumber: '',
      nomineeName: 'Legal Heir',
      relationship: 'Legal Heir',
      mobile: '',
      email: 'test@gmail.com',
      passportFile: null,
    }
  ]);
  const navigate = useNavigate();
  const [isAgreed, setIsAgreed] = useState(false);

  // --- Handlers ---
  const handleInputChange = (id: number, field: keyof TravellerData, value: any) => {
    setTravellers(prev => prev.map(t => t.id === id ? { ...t, [field]: value } : t));
  };

  const addTraveller = () => {
    const newId = travellers.length + 1;
    setTravellers([...travellers, {
      id: newId,
      name: '',
      dob: '',
      gender: '',
      passportNumber: '',
      nomineeName: '',
      relationship: 'Legal Heir',
      mobile: '',
      email: '',
      passportFile: null
    }]);
  };

  const removeTraveller = (id: number) => {
    if (travellers.length > 1) {
      setTravellers(travellers.filter(t => t.id !== id));
    }
  };

  const handleFinalSubmit = () => {
    navigate('/insurance/payment')
    if (!isAgreed) {
      alert("Please confirm the declaration to continue.");
      return;
    }
    console.log("Final Payload for API:", travellers);
    // Logic for POST API goes here
  };

  return (
    <div className="min-h-screen bg-[#F3F5F7] pb-20 font-sans text-[#1A2B3D]">
      {/* Header */}
      <header className="bg-[#2A3982] text-white p-4 md:p-6 shadow-lg">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Passenger Details</h1>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs md:text-sm text-gray-500 mb-8">
          <ChevronLeft size={16} />
          <span className="hover:underline cursor-pointer">Home</span>
          <span>&gt;</span>
          <span className="hover:underline cursor-pointer">Select insurance</span>
          <span>&gt;</span>
          <span className="text-blue-700 font-semibold">Add Traveller details</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT COLUMN: TRAVELLER FORMS */}
          <div className="lg:col-span-8 space-y-6">
            {travellers.map((traveller, index) => (
              <div key={traveller.id} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="bg-gray-50 px-6 py-3 flex justify-between items-center border-b border-gray-100">
                  <h2 className="font-bold text-sm uppercase tracking-wider text-gray-600">
                    Traveller {index + 1} | <span className="text-gray-400">22 Yrs</span>
                  </h2>
                  {index > 0 && (
                    <button onClick={() => removeTraveller(traveller.id)} className="text-gray-400 hover:text-red-500 transition-colors">
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>

                <div className="p-6 space-y-6">
                  {/* Passport Upload Box */}
                  <div className="flex flex-col md:flex-row items-center gap-4 p-4 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50/50">
                    <div className="bg-white p-3 rounded-lg shadow-sm">
                      <FileText className="text-gray-400" size={24} />
                    </div>
                    <div className="flex-1 text-center md:text-left">
                      <p className="text-sm font-bold">Upload Passport</p>
                      <p className="text-[10px] text-gray-400 uppercase tracking-widest">PNG, JPG, PDF | Size &lt; 2MB</p>
                    </div>
                    <label className="bg-[#2A3982] hover:bg-[#1e2a63] text-white px-6 py-2 rounded-lg text-xs font-bold flex items-center gap-2 cursor-pointer transition-all uppercase tracking-widest shadow-md">
                      <Upload size={14} /> Upload
                      <input type="file" className="hidden" onChange={(e) => handleInputChange(traveller.id, 'passportFile', e.target.files?.[0])} />
                    </label>
                  </div>

                  {/* Form Fields */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                    {/* Name */}
                    <div className="relative group">
                      <label className="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-gray-400 uppercase tracking-widest z-10">Name</label>
                      <input 
                        type="text" 
                        value={traveller.name}
                        onChange={(e) => handleInputChange(traveller.id, 'name', e.target.value.toUpperCase())}
                        className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold focus:border-[#2A3982] outline-none transition-all"
                      />
                    </div>

                    {/* Gender */}
                    <div className="flex items-center gap-6 px-3">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Gender</span>
                      <div className="flex gap-4">
                        {['Male', 'Female'].map((g) => (
                          <label key={g} className="flex items-center gap-2 cursor-pointer group">
                            <input 
                              type="radio" 
                              name={`gender-${traveller.id}`} 
                              checked={traveller.gender === g}
                              onChange={() => handleInputChange(traveller.id, 'gender', g)}
                              className="hidden peer"
                            />
                            <div className="w-4 h-4 border-2 border-gray-300 rounded-full flex items-center justify-center peer-checked:border-[#2A3982] transition-all">
                              <div className={`w-2 h-2 rounded-full bg-[#2A3982] transition-transform ${traveller.gender === g ? 'scale-100' : 'scale-0'}`} />
                            </div>
                            <span className="text-sm font-medium">{g}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Date of Birth */}
                    <div className="relative">
                      <label className="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-gray-400 uppercase tracking-widest z-10">Date of Birth</label>
                      <input 
                        type="date" 
                        value={traveller.dob}
                        onChange={(e) => handleInputChange(traveller.id, 'dob', e.target.value)}
                        className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold focus:border-[#2A3982] outline-none"
                      />
                    </div>

                    {/* Passport Number */}
                    <div className="relative">
                      <label className="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-gray-400 uppercase tracking-widest z-10">Passport Number</label>
                      <input 
                        type="text" 
                        placeholder="XXXXXXXX"
                        value={traveller.passportNumber}
                        onChange={(e) => handleInputChange(traveller.id, 'passportNumber', e.target.value.toUpperCase())}
                        className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold focus:border-[#2A3982] outline-none"
                      />
                    </div>

                    {/* Nominee Name */}
                    <div className="relative">
                      <label className="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-gray-400 uppercase tracking-widest z-10">Nominee Name</label>
                      <input 
                        type="text" 
                        value={traveller.nomineeName}
                        onChange={(e) => handleInputChange(traveller.id, 'nomineeName', e.target.value)}
                        className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold focus:border-[#2A3982] outline-none"
                      />
                    </div>

                    {/* Relationship Dropdown */}
                    <div className="relative">
                      <label className="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-gray-400 uppercase tracking-widest z-10">Relationship</label>
                      <select 
                        value={traveller.relationship}
                        onChange={(e) => handleInputChange(traveller.id, 'relationship', e.target.value)}
                        className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold focus:border-[#2A3982] outline-none appearance-none bg-transparent"
                      >
                        <option value="Legal Heir">Legal Heir</option>
                        <option value="Spouse">Spouse</option>
                        <option value="Parent">Parent</option>
                        <option value="Child">Child</option>
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
                    </div>

                    {/* Mobile Number */}
                    <div className="relative">
                      <label className="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-gray-400 uppercase tracking-widest z-10">Mobile Number</label>
                      <input 
                        type="text" 
                        placeholder="+91 XXXXXXXXXX"
                        value={traveller.mobile}
                        onChange={(e) => handleInputChange(traveller.id, 'mobile', e.target.value)}
                        className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold focus:border-[#2A3982] outline-none"
                      />
                    </div>

                    {/* Email ID */}
                    <div className="relative">
                      <label className="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-gray-400 uppercase tracking-widest z-10">Email ID</label>
                      <input 
                        type="email" 
                        value={traveller.email}
                        onChange={(e) => handleInputChange(traveller.id, 'email', e.target.value)}
                        className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold focus:border-[#2A3982] outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <button 
              onClick={addTraveller}
              className="text-blue-600 font-bold text-xs uppercase tracking-widest flex items-center gap-2 hover:underline py-2"
            >
              <Plus size={16} /> Add Another Traveller
            </button>

            {/* Declaration */}
            <div className="flex items-start gap-3 mt-8 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
              <input 
                type="checkbox" 
                checked={isAgreed}
                onChange={(e) => setIsAgreed(e.target.checked)}
                className="mt-1 w-4 h-4 rounded border-gray-300 text-[#2A3982] focus:ring-[#2A3982]"
              />
              <p className="text-[11px] leading-relaxed text-gray-500 font-medium">
                I confirm that all passengers are Indian nationals between 0 to 70 years of age, have authorised me to add Insurance, and agree to the <span className="text-blue-600 underline cursor-pointer">T&C</span>
              </p>
            </div>
          </div>

          {/* RIGHT COLUMN: PLAN SUMMARY */}
          <div className="lg:col-span-4 sticky top-6">
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="bg-gray-50 p-4 border-b border-gray-100 font-bold text-sm text-gray-500">Plan Summary</div>
              
              <div className="p-4 space-y-6">
                {/* Destination & Dates */}
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Destination</p>
                    <p className="text-xs font-bold">Spain</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Start Date</p>
                    <p className="text-xs font-bold">Nov 18, 2026</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">End Date</p>
                    <p className="text-xs font-bold">Nov 25, 2026</p>
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-4">
                  <div className="flex justify-between items-center mb-4">
                    <p className="text-xs font-bold">Plan for: Traveller 1 | 22 yrs</p>
                    <p className="text-[10px] text-gray-400 uppercase font-bold tracking-widest">Price</p>
                  </div>

                  {/* Selected Plan Box */}
                  <div className="border border-gray-200 rounded-xl p-3 bg-gray-50/50">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-1">
                          <span className="italic font-black text-[#2A3982] text-sm">Klar</span>
                          <span className="text-xs font-bold text-yellow-600 uppercase tracking-tighter">GOLD PLUS</span>
                        </div>
                        <p className="text-[9px] font-bold text-gray-500 mt-1 uppercase tracking-tight">24/7 Assistance | $100,000 Travel Cover</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-black">₹2,025 <span className="text-[8px] text-gray-400">Inc. GST</span></p>
                        <div className="bg-green-100 text-green-700 text-[8px] font-black px-2 py-0.5 rounded-full mt-2 inline-flex items-center gap-1 border border-green-200">
                          <ShieldCheck size={10} /> EARN ₹200*
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Total */}
                <div className="flex justify-between items-center bg-[#F8F9FC] p-3 rounded-lg border-t-2 border-[#2A3982]">
                   <p className="text-sm font-bold flex items-center gap-1">Total <ChevronDown size={14}/></p>
                   <p className="text-lg font-black text-[#2A3982]">₹2,025</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex justify-between items-center mt-12 border-t border-gray-200 pt-8">
           <button onClick={() => window.history.back()} className="bg-[#2A3982] hover:bg-[#1a2557] text-white px-10 py-3 rounded-lg font-black text-xs uppercase tracking-[0.2em] shadow-lg transition-all active:scale-95">
             Back
           </button>
           <button
           onClick={handleFinalSubmit} className="bg-[#2A3982] hover:bg-[#1a2557] text-white px-10 py-3 rounded-lg font-black text-xs uppercase tracking-[0.2em] shadow-lg transition-all active:scale-95">
             Continue
           </button>
        </div>

        {/* Disclaimers */}
        <div className="mt-8 bg-white border border-gray-100 p-4 rounded-lg">
           <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Disclaimers</p>
           <ul className="text-[9px] text-gray-400 space-y-1 list-disc pl-4 italic">
             <li>Agent earnings are on non-insurance products.</li>
             <li>Insurance is through a group master policy with Aditya Birla Health Insurance.</li>
           </ul>
        </div>
      </div>
    </div>
  );
};

export default KlarTravellerDossier;