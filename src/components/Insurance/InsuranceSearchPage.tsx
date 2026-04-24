import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Check, ShieldCheck, Loader2, AlertCircle, Shield } from 'lucide-react';

// --- Types matched to your Backend Response ---
interface InsurancePlan {
  id: string;
  name: string;
  tier: string;
  assistance: string;
  travelCoverAmount: string;
  price: number;
  earnPoints: number;
  benefits: string[];
  totalBenefitsCount: number;
  provider: string;
}

const InsuranceSearchPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const [plans, setPlans] = useState<InsurancePlan[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // We access location.state which should contain the full response object
    const apiResponse = location.state;
    
    console.log("Full Received State from child component:", apiResponse);
    console.log("Attempting to access plans at: body.isr.iinfo.pli[0].pi", apiResponse?.body?.isr?.iinfo?.pli?.[0]?.pi);

    // Deep path mapping based on your JSON: body.isr.iinfo.pli[0].pi
    const planList = apiResponse?.body?.isr?.iinfo?.pli?.[0]?.pi;

    if (planList && Array.isArray(planList)) {
      const formattedPlans = planList.map((plan: any) => ({
        id: plan.pid,
        name: plan.pi || 'Classic Plan', 
        tier: (plan.pi || 'SILVER').toUpperCase(),
        assistance: "24/7 Global Assistance",
        travelCoverAmount: plan.pn || '$0', 
        price: plan.ptf || 0, 
        earnPoints: Math.floor((plan.ptf || 0) * 0.05), // Example: 5% reward points
        provider: plan.ip === 'ABHI' ? 'Aditya Birla Health Insurance' : plan.ip,
        totalBenefitsCount: plan.pbft?.length || 0,
        // Filter for BANNER type benefits to show on the main card
        benefits: plan.pbft
          ?.filter((b: any) => b.bv === "BANNER")
          .map((b: any) => b.name) || []
      }));

      setPlans(formattedPlans);
      setIsLoading(false);
    } else {
      console.warn("No plans found in the provided state.");
      setIsLoading(false);
    }
  }, [location.state]);

  const getTierColor = (tier: string) => {
    const t = tier.toUpperCase();
    if (t.includes('TITANIUM')) return 'text-gray-800';
    if (t.includes('PLATINUM')) return 'text-cyan-600';
    if (t.includes('GOLD')) return 'text-yellow-600';
    if (t.includes('SILVER')) return 'text-blue-600';
    return 'text-blue-500';
  };

  const getHeaderBg = (tier: string) => {
    if (tier.toUpperCase().includes('TITANIUM')) return 'bg-gradient-to-r from-gray-200 via-white to-gray-200 border-gray-300';
    return 'bg-white border-gray-200';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8F9FC]">
        <Loader2 className="animate-spin text-[#2A3982] mb-4" size={48} />
        <p className="text-gray-500 font-bold uppercase tracking-widest text-[10px]">Fetching available plans...</p>
      </div>
    );
  }

  if (plans.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8F9FC] p-4">
        <AlertCircle className="text-red-500 mb-4" size={50} />
        <h2 className="text-gray-800 font-black text-2xl uppercase tracking-tighter">No Plans Found</h2>
        <p className="text-gray-500 text-center mt-2 mb-8 max-w-sm">We couldn't find any insurance plans matching your search criteria. Please try again with different dates or destinations.</p>
        <button onClick={() => navigate(-1)} className="bg-[#2A3982] text-white px-12 py-4 rounded-xl font-black text-xs tracking-widest shadow-xl hover:bg-[#1a2557] transition-all">
          MODIFY SEARCH
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FC] pb-32">
      {/* Header */}
      <header className="bg-[#2A3982] text-white p-5 md:p-6 shadow-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <h1 className="text-xl md:text-2xl font-black italic tracking-tighter">Choose Your Coverage Plan</h1>
          {/* <div className="bg-white/10 px-4 py-1.5 rounded-full border border-white/20 hidden md:block">
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">Secure Checkout</span>
          </div> */}
        </div>
      </header>

      {/* Breadcrumb */}
      <nav className="max-w-6xl mx-auto px-4 py-6">
         <div className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest">
            <button onClick={() => navigate('/')} className="hover:text-blue-600 transition-colors">Home</button>
            <span className="opacity-30">/</span>
            <span className="text-blue-700">Insurance Selection</span>
         </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 space-y-10">
        {plans.map((plan) => (
          <div key={plan.id} className={`rounded-[2rem] border shadow-sm transition-all hover:shadow-2xl hover:-translate-y-1 ${getHeaderBg(plan.tier)}`}>
            {/* Card Header */}
            <div className="p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center border-b border-gray-100">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-2xl flex items-center justify-center italic font-black text-white text-xl shadow-inner">
                    <img src="/public/images/logo.png"/>
                </div>
                <div>
                   <h2 className={`text-2xl font-black uppercase tracking-tighter leading-none ${getTierColor(plan.tier)}`}>
                      {plan.name}
                   </h2>
                   <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Official Provider: {plan.provider}</p>
                </div>
              </div>
              
              <div className="mt-6 md:mt-0 flex items-center gap-8">
                {plan.earnPoints > 0 && (
                  <div className="bg-green-50 text-green-700 px-4 py-2 rounded-2xl text-[10px] font-black border border-green-100 flex items-center gap-2 shadow-sm">
                    <Check size={14} /> EARN ₹{plan.earnPoints}*
                  </div>
                )}
                <div className="text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    <span className="text-xs font-black text-gray-400">INR</span>
                    <span className="text-4xl font-black text-gray-900 tracking-tighter">₹{plan.price.toLocaleString()}</span>
                  </div>
                  <span className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">Inclusive of taxes</span>
                </div>
              </div>
            </div>

            {/* Content Body */}
            <div className="p-6 md:p-10 bg-white/40 grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-8">
                <div className="flex flex-wrap gap-10 mb-10">
                  <div>
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Coverage Limit</span>
                    <p className="text-sm font-black text-gray-800">{plan.travelCoverAmount} USD</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Global Support</span>
                    <p className="text-sm font-black text-gray-800">Across Assist 24/7</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Policy Status</span>
                    <p className="text-sm font-black text-green-600 flex items-center gap-1"><Shield size={14} fill="currentColor" /> Active</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {plan.benefits.map((benefit, idx) => (
                    <div key={idx} className="flex items-center gap-3 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                      <div className="bg-green-500 rounded-full p-1 shadow-md">
                        <Check size={10} strokeWidth={5} className="text-white" />
                      </div>
                      <span className="text-[11px] font-black text-gray-700 uppercase tracking-tight leading-tight">
                        {benefit}
                      </span>
                    </div>
                  ))}
                </div>
                
                <button className="mt-8 text-blue-600 text-[10px] font-black uppercase tracking-[0.2em] hover:text-blue-800 transition-colors flex items-center gap-2">
                  View full {plan.totalBenefitsCount} benefits summary <ChevronRight size={14} />
                </button>
              </div>

              {/* Selection Sidebar */}
              <div className="lg:col-span-4 flex flex-col justify-center items-center lg:items-end border-t lg:border-t-0 lg:border-l border-gray-100 pt-10 lg:pt-0 lg:pl-10">
                <button 
                  onClick={() => setSelectedPlanId(plan.id)}
                  className={`w-full py-5 rounded-[1.5rem] font-black text-xs uppercase tracking-[0.25em] transition-all shadow-2xl active:scale-95 ${
                    selectedPlanId === plan.id 
                    ? 'bg-green-600 text-white ring-8 ring-green-50' 
                    : 'bg-[#2A3982] text-white hover:bg-[#1a2557] hover:shadow-blue-200'
                  }`}
                >
                  {selectedPlanId === plan.id ? (
                    <span className="flex items-center justify-center gap-2"><ShieldCheck size={20}/> Selected</span>
                  ) : (
                    'Add Plan'
                  )}
                </button>
                {/* <div className="mt-6 flex items-center gap-2 text-[9px] text-gray-400 font-bold uppercase tracking-widest text-center">
                   <Clock size={12} /> Instant digital delivery
                </div> */}
              </div>
            </div>

            {/* Bottom Note */}
            <div className="px-10 py-4 bg-gray-50/60 flex justify-between items-center rounded-b-[2rem]">
               <p className="text-[9px] text-gray-400 font-medium">
                  *Policy issued by {plan.provider}. Standard T&C apply.
               </p>
               <span className="text-[9px] font-black text-gray-300 uppercase tracking-tighter">Ref: {plan.id.slice(0, 12)}</span>
            </div>
          </div>
        ))}
      </main>

      {/* Persistent Footer */}
      <footer className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-md border-t border-gray-200 p-6 shadow-[0_-10px_40px_rgba(0,0,0,0.1)] z-50">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <button 
            onClick={() => navigate(-1)}
            className="px-8 py-3 border-2 border-gray-200 text-gray-400 font-black rounded-2xl text-[10px] tracking-widest hover:border-gray-800 hover:text-gray-800 transition-all flex items-center gap-2"
          >
             <ChevronLeft size={18} /> BACK
          </button>
          <button 
                onClick={() => navigate('/insurance/dossier', {state: plans.find(p => p.id === selectedPlanId)})}
            disabled={!selectedPlanId}
            className="px-14 py-4 bg-[#2A3982] text-white font-black rounded-2xl text-[10px] tracking-widest hover:bg-[#1a2557] disabled:opacity-20 disabled:grayscale transition-all shadow-2xl flex items-center gap-3"
          >
             PROCEED TO DETAILS <ChevronRight size={18} />
          </button>
        </div>
      </footer>
    </div>
  );
};

export default InsuranceSearchPage;