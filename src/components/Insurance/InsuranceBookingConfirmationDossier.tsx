import { useState } from 'react';

const InsuranceBookingConfirmationDossier = () => {
  const [activeTab, setActiveTab] = useState('Student');

  // Partners data
  const partners = [
    { name: 'A-M', desc: '24 x 7 Travel Assistance from A-M', logo: 'https://via.placeholder.com/60x40?text=AM' },
    { name: 'Aditya Birla', desc: 'Comprehensive Travel Insurance from Aditya Birla Health Insurance', logo: 'https://via.placeholder.com/120x40?text=ADITYA+BIRLA' },
    { name: 'Blue Ribbon', desc: 'Baggage Protection', logo: 'https://via.placeholder.com/80x40?text=BLUE+RIBBON' },
    { name: 'Zetexa', desc: 'International eSIM', logo: 'https://via.placeholder.com/80x40?text=ZETEXA' },
  ];

  return (
    <div className="min-h-screen bg-gray-100 font-sans text-gray-800 pb-10">
      {/* 1. Hero Banner Section */}
      <div className="relative w-full bg-blue-600 text-white overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 py-8 md:py-12 flex flex-col md:flex-row items-center justify-between">
          <div className="z-10 text-center md:text-left md:max-w-2xl">
            <h1 className="text-2xl md:text-4xl font-bold uppercase tracking-wide">Congratulations!</h1>
            <h2 className="text-xl md:text-3xl mt-2">Your travel is secured with TripSafe.</h2>
            <p className="mt-4 text-sm opacity-90 leading-relaxed">
              You are now covered by TripSafe, a comprehensive travel assistance package offering the best-in-class travel medical 
              assistance services along with international travel and medical insurance. A detailed pack, including a certificate 
              of insurance, will be e-mailed.
            </p>
            <button className="mt-4 text-sm underline hover:text-blue-200 transition-colors">
              Click here for further information on TripSafe.
            </button>
          </div>
          {/* Hero Image - Hidden on mobile for layout clarity, or use absolute positioning */}
          <div className="hidden md:block absolute right-0 bottom-0 w-1/3 opacity-80">
             {/* Placeholder for the family image */}
             <img src="https://via.placeholder.com/400x300?text=Family+Travel" alt="Travel" className="object-cover h-full" />
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 -mt-6 relative z-20">
        {/* 2. Trip Details Section */}
        <div className="bg-white rounded-lg shadow-md border border-blue-100 overflow-hidden mb-6">
          <div className="bg-blue-700 text-white px-4 py-2 inline-block rounded-br-lg text-sm font-semibold">
            Trip Details :
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 p-6 text-sm">
            <div>
              <p className="text-gray-500 mb-1">Region</p>
              <p className="font-semibold">Worldwide excl. US & Canada</p>
            </div>
            <div>
              <p className="text-gray-500 mb-1">Start Date</p>
              <p className="font-semibold">Nov 14, 2025</p>
            </div>
            <div>
              <p className="text-gray-500 mb-1">End Date</p>
              <p className="font-semibold">Nov 25, 2025</p>
            </div>
            <div>
              <p className="text-gray-500 mb-1">No of Days</p>
              <p className="font-semibold">11</p>
            </div>
            <div>
              <p className="text-gray-500 mb-1">No of Travelers</p>
              <p className="font-semibold">01</p>
            </div>
          </div>
        </div>

        {/* 3. Policy Info Card */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden mb-12">
          <div className="border-b border-gray-100 p-4 flex flex-wrap justify-between items-center bg-white">
            <div className="flex items-center gap-2">
              <span className="text-blue-600 font-bold">TripSafe</span>
              <span className="bg-yellow-400 text-white text-[10px] px-2 py-0.5 rounded font-bold">GOLD PLUS</span>
            </div>
            <div className="text-sm font-semibold text-gray-700">
              24/7 Assistance | $100,000 Travel Cover
            </div>
          </div>
          <div className="p-4 flex flex-col md:flex-row justify-between items-start md:items-center">
            <div>
              <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Passengers Covered</p>
              <p className="font-bold text-gray-800 uppercase mt-1">ROHAN SHARMA | M, 22 | 5XXXXX XXXXX</p>
            </div>
            <div className="mt-4 md:mt-0 flex items-center gap-1 text-orange-500 font-bold text-xs">
              <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
              TripSafe Insured
            </div>
          </div>
        </div>

        {/* 4. Partners Branding Section */}
        <div className="text-center mb-10">
          <h3 className="text-lg font-bold text-gray-700 mb-6">Your TripSafe is powered by:</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {partners.map((p, idx) => (
              <div key={idx} className="bg-white p-6 rounded-lg shadow-sm flex flex-col items-center justify-center text-center border border-gray-50">
                <img src={p.logo} alt={p.name} className="h-10 object-contain mb-4" />
                <p className="text-[11px] text-gray-500 leading-tight">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 5. Fare Summary & Tabs */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-1 bg-white rounded shadow-sm border border-gray-200">
            <div className="p-4 border-b border-gray-100 font-bold text-sm text-gray-600">Fare Summary</div>
            
            {/* Functional Tabs */}
            <div 
              className={`p-4 flex justify-between items-center cursor-pointer hover:bg-gray-50 transition-colors ${activeTab === 'Student' ? 'bg-blue-50' : ''}`}
              onClick={() => setActiveTab(activeTab === 'Student' ? '' : 'Student')}
            >
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Student</span>
                <svg className={`w-4 h-4 transition-transform ${activeTab === 'Student' ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
              </div>
              <span className="font-bold">₹2,010</span>
            </div>

            {activeTab === 'Student' && (
              <div className="p-4 bg-gray-50 text-xs space-y-2 border-t border-gray-100">
                <div className="flex justify-between font-bold text-sm pt-2 border-t border-gray-200">
                  <span>Total</span>
                  <span>₹2,010</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>TripSafe Earnings</span>
                  <span>-₹91</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>TDS</span>
                  <span>+₹5</span>
                </div>
                <div className="flex justify-between font-bold pt-2">
                  <span>Net Price</span>
                  <span>₹0</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 6. Important Information */}
        <div className="mt-10 bg-white p-6 rounded border border-gray-200 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <div className="bg-gray-400 text-white rounded-full w-4 h-4 flex items-center justify-center text-[10px]">i</div>
            <h4 className="font-bold text-sm">Important Information</h4>
          </div>
          <ul className="text-[11px] text-gray-500 list-disc ml-5 space-y-1">
            <li>I agree to the <span className="text-blue-600 underline">Terms & Conditions</span></li>
            <li>I accept that this policy will not be valid if the origin of my trip is not India.</li>
            <li>I confirm that all travelers have Indian passports or Overseas Citizenship of India (OCI), and the policy holder has an Indian bank account.</li>
            <li>Insurance cover is subject to the terms and conditions mentioned in the Policy wordings provided to you with this Certificate.</li>
            <li>Major exclusions: Intentional self-injury, suicide or attempted suicide whilst under the influence of intoxicating liquor or drugs, any loss arising from an act of breach of law with or without criminal intent.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default InsuranceBookingConfirmationDossier;