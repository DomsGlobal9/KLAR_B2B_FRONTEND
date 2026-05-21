import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Check, ShieldCheck, Loader2, AlertCircle, Shield } from 'lucide-react';
// Assuming your API file is named insuranceService.api
import { reviewInsurancePlan } from '@/api/insuranceService.api'; 

// --- Types updated to include plid for the Review API ---
interface InsurancePlan {
  id: string;        // matches pid
  plid: string;      // matches plid (Package List ID)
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
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    const apiResponse = location.state;
    
    // The plid is usually at the level of the pli array item
    const pliData = apiResponse?.body?.isr?.iinfo?.pli;

    if (pliData && Array.isArray(pliData)) {
      const allFormattedPlans: InsurancePlan[] = [];

      pliData.forEach((pliItem: any) => {
        const packageListId = pliItem.plid; // Capture plid
        
        if (pliItem.pi && Array.isArray(pliItem.pi)) {
          pliItem.pi.forEach((plan: any) => {
            allFormattedPlans.push({
              id: plan.pid,
              plid: packageListId, // Store plid alongside pid
              name: plan.pi || 'Classic Plan', 
              tier: (plan.pi || 'SILVER').toUpperCase(),
              assistance: "24/7 Global Assistance",
              travelCoverAmount: plan.pn || '$0', 
              price: plan.ptf || 0, 
              earnPoints: Math.floor((plan.ptf || 0) * 0.05),
              provider: plan.ip === 'ABHI' ? 'Aditya Birla Health Insurance' : plan.ip,
              totalBenefitsCount: plan.pbft?.length || 0,
              benefits: plan.pbft
                ?.filter((b: any) => b.bv === "BANNER")
                .map((b: any) => b.name) || []
            });
          });
        }
      });

      setPlans(allFormattedPlans);
      setIsLoading(false);
    } else {
      setIsLoading(false);
    }
  }, [location.state]);

  // --- NEW: Handle the Review POST request ---
  const handleProceedToDetails = async () => {
    const selectedPlan = plans.find(p => p.id === selectedPlanId);
    if (!selectedPlan) return;

    setIsProcessing(true);

    const payload = {
      pli: [
        {
          plid: selectedPlan.plid,
          pi: [
            {
              pid: selectedPlan.id
            }
          ]
        }
      ]
    };

    try {
      const response = await reviewInsurancePlan(payload);
      console.log("InsuranceSearchPage Review Response:", JSON.stringify(response, null, 2));
      // Check for success status from your backend
      if (response.status === true || response.statusCode === 200) {
        navigate('/insurance/dossier', { 
          state: { 
            reviewData: response.body, // The actual TripJack response is usually in 'body'
            selectedPlan,
            bookingId: response.bookingId 
          } 
        });
      } else {
        // Handle case where backend returns 200 but status is false
        alert(response.message || "Plan no longer available. Please refresh search.");
      }
    } catch (error: any) {
      console.error("Review Error:", error);
      
      // If it's a 400 error, it's usually an expired session
      const errorMsg = error.response?.data?.message || "This plan session has expired. Please go back and search again.";
      alert(errorMsg);
    } finally {
      setIsProcessing(false);
    }
  };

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
        <p className="text-gray-500 text-center mt-2 mb-8 max-w-sm">Please try again with different criteria.</p>
        <button onClick={() => navigate(-1)} className="bg-[#2A3982] text-white px-12 py-4 rounded-xl font-black text-xs tracking-widest shadow-xl">
          MODIFY SEARCH
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FC] pb-32">
      <header className="bg-[#2A3982] text-white p-5 md:p-6 shadow-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <h1 className="text-xl md:text-2xl font-black italic tracking-tighter">Choose Your Coverage Plan</h1>
        </div>
      </header>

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
                <div className="h-14 w-14 rounded-2xl flex items-center justify-center italic font-black text-[#2A3982] bg-gray-50 border border-gray-100 text-xl shadow-inner">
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
                  <div className="bg-green-50 text-green-700 px-4 py-2 rounded-2xl text-[10px] font-black border border-green-100 flex items-center gap-2">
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
                    <div key={idx} className="flex items-center gap-3 bg-white p-4 rounded-2xl border border-gray-100">
                      <div className="bg-green-500 rounded-full p-1">
                        <Check size={10} strokeWidth={5} className="text-white" />
                      </div>
                      <span className="text-[11px] font-black text-gray-700 uppercase tracking-tight">
                        {benefit}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Selection Sidebar */}
              <div className="lg:col-span-4 flex flex-col justify-center items-center lg:items-end border-t lg:border-t-0 lg:border-l border-gray-100 pt-10 lg:pt-0 lg:pl-10">
                <button 
                  onClick={() => setSelectedPlanId(plan.id)}
                  className={`w-full py-5 rounded-[1.5rem] font-black text-xs uppercase tracking-[0.25em] transition-all shadow-2xl active:scale-95 ${
                    selectedPlanId === plan.id 
                    ? 'bg-green-600 text-white ring-8 ring-green-50' 
                    : 'bg-[#2A3982] text-white hover:bg-[#1a2557]'
                  }`}
                >
                  {selectedPlanId === plan.id ? (
                    <span className="flex items-center justify-center gap-2"><ShieldCheck size={20}/> Selected</span>
                  ) : (
                    'Add Plan'
                  )}
                </button>
              </div>
            </div>

            <div className="px-10 py-4 bg-gray-50/60 flex justify-between items-center rounded-b-[2rem]">
               <p className="text-[9px] text-gray-400 font-medium">
                  *Policy issued by {plan.provider}. Ref: {plan.id.slice(0, 8)}
               </p>
            </div>
          </div>
        ))}
      </main>

      {/* Persistent Footer */}
      <footer className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-md border-t border-gray-200 p-6 shadow-[0_-10px_40px_rgba(0,0,0,0.1)] z-50">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <button 
            onClick={() => navigate(-1)}
            disabled={isProcessing}
            className="px-8 py-3 border-2 border-gray-200 text-gray-400 font-black rounded-2xl text-[10px] tracking-widest hover:border-gray-800 hover:text-gray-800 transition-all flex items-center gap-2"
          >
             <ChevronLeft size={18} /> BACK
          </button>
          <button 
            onClick={handleProceedToDetails}
            disabled={!selectedPlanId || isProcessing}
            className="px-14 py-4 bg-[#2A3982] text-white font-black rounded-2xl text-[10px] tracking-widest hover:bg-[#1a2557] disabled:opacity-20 transition-all shadow-2xl flex items-center gap-3"
          >
             {isProcessing ? (
               <>PROCESSING... <Loader2 className="animate-spin" size={18} /></>
             ) : (
               <>PROCEED TO DETAILS <ChevronRight size={18} /></>
             )}
          </button>
        </div>
      </footer>
    </div>
  );
};

export default InsuranceSearchPage;