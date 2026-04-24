import React, { useState } from 'react';
import { 
  ChevronDown, 
  ShieldCheck, 
  Info, 
  CheckCircle2, 
} from 'lucide-react';

const InsuranceBookingConfirmationDossier: React.FC = () => {
  const [isFareExpanded, setIsFareExpanded] = useState(true);

  return (
    <div className="min-h-screen bg-[#F3F5F7] font-sans text-[#1A2B3D] pb-10">
      
      {/* 1. Hero / Congratulations Banner */}
      <div className="relative w-full h-[250px] md:h-[300px] overflow-hidden">
        {/* Background Image Placeholder - Replace with your actual asset */}
        <img 
          src="https://images.unsplash.com/photo-1500835595353-b0356a36e4bd?auto=format&fit=crop&q=80&w=1600" 
          alt="Travel Banner" 
          className="w-full h-full object-cover"
        />
        {/* Overlay Content */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/80 to-transparent flex flex-col justify-center px-6 md:px-16 text-white">
          <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tighter mb-2">Congratulations!</h1>
          <h2 className="text-xl md:text-2xl font-bold mb-4">Your travel is secured with TripSafe.</h2>
          <p className="max-w-2xl text-xs md:text-sm opacity-90 leading-relaxed font-medium">
            You are now covered by TripSafe, a comprehensive travel assistance package offering the best-of-record-the-clock 
            assistance services along with international travel and medical insurance. A detailed pack, including a certificate of 
            insurance, will be emailed.
          </p>
          <button className="mt-4 text-xs font-black underline underline-offset-4 hover:text-blue-200 w-fit">
            Click here for further information on TripSafe.
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 -mt-10 relative z-10 space-y-8">
        
        {/* 2. Trip Details Box */}
        <div className="bg-white rounded-xl border border-blue-100 shadow-xl overflow-hidden">
          <div className="bg-blue-600 text-white px-6 py-2 inline-block rounded-br-xl font-black text-[10px] uppercase tracking-widest">
            Trip Details :
          </div>
          <div className="p-6 grid grid-cols-2 md:grid-cols-5 gap-6">
            <DetailItem label="Region" value="Worldwide excl US & Canada" />
            <DetailItem label="Start Date" value="Nov 18, 2026" />
            <DetailItem label="End Date" value="Nov 25, 2026" />
            <DetailItem label="No. of Days" value="08" />
            <DetailItem label="No. of Travelers" value="01" />
          </div>
        </div>

        {/* 3. Coverage Summary Card */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-50 flex flex-wrap justify-between items-center gap-4 bg-orange-50/30">
            <div className="flex items-center gap-2">
              <ShieldCheck className="text-blue-600" size={20} />
              <span className="text-blue-600 font-black text-xs uppercase">TripSafe</span>
              <span className="text-yellow-600 font-black text-xs uppercase tracking-tighter">GOLD PLUS</span>
            </div>
            <div className="text-xs font-black text-gray-700 uppercase tracking-tight">
              24/7 Assistance | $100,000 Travel Cover
            </div>
          </div>
          <div className="p-6 flex justify-between items-center">
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Passengers Covered</p>
              <p className="text-sm font-black uppercase text-gray-800 tracking-tighter">
                ROHAN SHARMA | M, 22 | XXXXXX3000
              </p>
            </div>
            <div className="flex items-center gap-2 bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-[9px] font-black border border-orange-200 uppercase">
              <CheckCircle2 size={12} /> TripSafe Insured
            </div>
          </div>
        </div>

        {/* 4. Service Providers Logos */}
        <div className="text-center py-6">
          <h3 className="text-lg font-black text-gray-700 mb-8 tracking-tighter">Your TripSafe is powered by:</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <ProviderCard 
              img="https://img.freepik.com/free-vector/logo-a-template_1057-425.jpg" 
              text="24 x 7 Travel Assistance from Across Assist" 
            />
            <ProviderCard 
              img="https://logowik.com/content/uploads/images/aditya-birla-capital2374.jpg" 
              text="Comprehensive Travel Insurance from Aditya Birla Health Insurance" 
            />
            <ProviderCard 
              label="BLUE RIBBON BAGS"
              text="Baggage Protection" 
              isBaggage 
            />
            <ProviderCard 
              label="Zetexa"
              text="International eSIM" 
              isEsim
            />
          </div>
        </div>

        {/* 5. Fare Summary */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm w-full md:w-80">
          <div className="p-4 border-b border-gray-100 font-bold text-xs text-gray-400 uppercase tracking-widest bg-gray-50/50">Fare Summary</div>
          <div className="p-4 space-y-3">
            <div className="flex justify-between items-center text-xs font-bold text-gray-600">
              <div className="flex items-center gap-1">Student <ChevronDown size={14}/></div>
              <span>₹2,025</span>
            </div>
            <div className="border-t border-dashed pt-3">
              <div className="flex justify-between items-center">
                <button 
                  onClick={() => setIsFareExpanded(!isFareExpanded)}
                  className="text-sm font-black flex items-center gap-1"
                >
                  Total <ChevronDown size={16} className={isFareExpanded ? 'rotate-180 transition-transform' : ''}/>
                </button>
                <span className="text-lg font-black">₹2,025</span>
              </div>
              {isFareExpanded && (
                <div className="mt-3 space-y-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  <div className="flex justify-between"><span>TripSafe Earnings</span><span>₹150</span></div>
                  <div className="flex justify-between"><span>TDS</span><span>-₹15</span></div>
                  <div className="flex justify-between"><span>Net Price</span><span>₹15</span></div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 6. Important Information */}
        <div className="bg-white border border-gray-100 p-6 rounded-xl shadow-sm">
          <div className="flex items-center gap-2 text-[#2A3982] mb-4">
            <Info size={18} />
            <h4 className="text-sm font-black uppercase tracking-widest">Important Information</h4>
          </div>
          <ul className="text-[10px] text-gray-500 space-y-2 list-disc pl-5 font-medium leading-relaxed">
            <li>I agree to the <span className="text-blue-600 underline cursor-pointer">Terms & Conditions</span></li>
            <li>I accept that this policy will not be valid if the origin of my trip is not India.</li>
            <li>I confirm that all travelers have Indian passports or Overseas Citizenship of India (OCI), and the policy holder has an Indian bank account.</li>
            <li>Insurance cover is subject to the terms and conditions mentioned in the Policy wordings provided to you with this Certificate.</li>
            <li>Major exclusions: Intentional self-injury, suicide or attempted suicide whilst under influence of intoxicating liquor or drugs, any loss arising from an act of breach of Law with or without criminal intent.</li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-between items-center pt-6">
          <button className="bg-[#2A3982] text-white px-12 py-3 rounded-lg font-black text-xs uppercase tracking-[0.2em] shadow-lg hover:bg-[#1e2a63] transition-all">
            Back
          </button>
          <button className="bg-[#2A3982] text-white px-12 py-3 rounded-lg font-black text-xs uppercase tracking-[0.2em] shadow-lg hover:bg-[#1e2a63] transition-all">
            Continue
          </button>
        </div>
      </div>
    </div>
  );
};

// --- Sub-components for Cleaner Code ---

const DetailItem = ({ label, value }: { label: string, value: string }) => (
  <div>
    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">{label}</p>
    <p className="text-xs font-black text-gray-800 tracking-tight">{value}</p>
  </div>
);

const ProviderCard = ({ img, label, text, isBaggage, isEsim }: any) => (
  <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex flex-col items-center justify-center text-center hover:shadow-md transition-all h-full">
    {img ? (
      <img src={img} alt="provider" className="h-10 object-contain mb-4" />
    ) : (
      <div className={`h-10 flex items-center justify-center mb-4 ${isBaggage ? 'bg-slate-800 text-white px-2 rounded font-black text-[10px]' : 'text-gray-800'}`}>
        {isBaggage ? <span className="leading-tight">BLUE RIBBON BAGS</span> : <div className="flex items-center gap-1 font-black text-lg"><Smartphone size={24} /> {label}</div>}
      </div>
    )}
    <p className="text-[9px] font-bold text-gray-500 uppercase tracking-tight leading-normal">
      {text}
    </p>
  </div>
);

export default InsuranceBookingConfirmationDossier;