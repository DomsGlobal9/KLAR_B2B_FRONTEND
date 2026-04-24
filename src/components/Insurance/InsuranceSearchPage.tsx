// import React, { useState, useEffect } from 'react';
// import { useLocation, useNavigate } from 'react-router-dom';
// import { ChevronLeft, ChevronRight, Check, ShieldCheck, Loader2, AlertCircle, Shield } from 'lucide-react';

// // --- Types matched to your Backend Response ---
// interface InsurancePlan {
//   id: string;
//   name: string;
//   tier: string;
//   assistance: string;
//   travelCoverAmount: string;
//   price: number;
//   earnPoints: number;
//   benefits: string[];
//   totalBenefitsCount: number;
//   provider: string;
// }

// const InsuranceSearchPage: React.FC = () => {
//   const location = useLocation();
//   const navigate = useNavigate();
  
//   const [plans, setPlans] = useState<InsurancePlan[]>([]);
//   const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
//   const [isLoading, setIsLoading] = useState(true);

//   useEffect(() => {
//     // Navigating the specific structure: body -> isr -> iinfo -> pli[0] -> pi
//     const apiResponse = location.state;
//     const planList = apiResponse?.body?.isr?.iinfo?.pli?.[0]?.pi;

//     if (planList && Array.isArray(planList)) {
//       const formattedPlans = planList.map((plan: any) => ({
//         id: plan.pid,
//         name: plan.pi + " " + plan.pn, 
//         tier: (plan.pi || 'SILVER').toUpperCase(),
//         assistance: "24/7 Global Assistance",
//         travelCoverAmount: plan.pn || '$50,000',
//         price: plan.ptf || 0,
//         earnPoints: Math.floor((plan.ptf || 0) * 0.1), // Example: 10% points logic
//         provider: plan.ip === 'ABHI' ? 'Aditya Birla Health Insurance' : plan.ip,
//         totalBenefitsCount: plan.pbft?.length || 0,
//         benefits: plan.pbft?.filter((b: any) => b.bv === "BANNER").map((b: any) => b.name) || []
//       }));

//       setPlans(formattedPlans);
//       setIsLoading(false);
//     } else {
//       setIsLoading(false);
//     }
//   }, [location.state]);

//   const getTierColor = (tier: string) => {
//     if (tier.includes('SILVER')) return 'text-blue-600';
//     if (tier.includes('GOLD')) return 'text-yellow-600';
//     if (tier.includes('PLATINUM')) return 'text-cyan-600';
//     if (tier.includes('TITANIUM')) return 'text-gray-800';
//     if (tier.includes('SUPER')) return 'text-orange-600';
//     return 'text-blue-600';
//   };

//   const getHeaderBg = (tier: string) => {
//     if (tier.includes('TITANIUM')) return 'bg-gradient-to-r from-gray-300 via-gray-100 to-gray-300';
//     return 'bg-white';
//   };

//   if (isLoading) {
//     return (
//       <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8F9FC]">
//         <Loader2 className="animate-spin text-[#2A3982] mb-4" size={48} />
//         <p className="text-gray-600 font-medium">Comparing best plans for your trip...</p>
//       </div>
//     );
//   }

//   if (plans.length === 0) {
//     return (
//       <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8F9FC] p-4">
//         <AlertCircle className="text-red-500 mb-4" size={48} />
//         <p className="text-gray-800 font-bold text-xl text-center">No Plans Available</p>
//         <p className="text-gray-500 text-center mb-6">We couldn't find any insurance plans for the selected dates/destination.</p>
//         <button onClick={() => navigate(-1)} className="bg-[#2A3982] text-white px-8 py-3 rounded-xl font-bold shadow-lg">
//           Modify Search
//         </button>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-[#F8F9FC] pb-24">
//       <header className="bg-[#2A3982] text-white p-4 md:p-6 shadow-md sticky top-0 z-50">
//         <div className="max-w-7xl mx-auto flex items-center justify-between">
//           <h1 className="text-xl md:text-2xl font-bold">Choose Your Coverage Plan</h1>
//           <div className="hidden md:flex items-center gap-2 text-xs opacity-80">
//             <Shield size={16} /> Secure Checkout
//           </div>
//         </div>
//       </header>

//       <nav className="max-w-7xl mx-auto px-4 py-4 flex items-center gap-2 text-sm text-gray-500">
//         <button onClick={() => navigate('/')} className="hover:text-[#2A3982] transition-colors">Home</button>
//         <span>/</span>
//         <span className="text-blue-700 font-medium">Select Insurance</span>
//       </nav>

//       <main className="max-w-7xl mx-auto px-4 space-y-6">
//         {plans.map((plan) => (
//           <div key={plan.id} className={`rounded-2xl border border-gray-200 shadow-sm overflow-hidden transition-all hover:shadow-lg ${getHeaderBg(plan.tier)}`}>
//             {/* Header: Title and Price */}
//             <div className="p-4 flex flex-col md:flex-row justify-between items-start md:items-center border-b border-gray-100 bg-white/40">
//               <div className="flex items-center gap-3">
//                 <span className="font-black text-2xl italic text-[#2A3982]">Klar</span>
//                 <span className={`font-extrabold text-lg uppercase tracking-tight ${getTierColor(plan.tier)}`}>
//                   {plan.name}
//                 </span>
//               </div>
//               <div className="mt-2 md:mt-0 flex items-center gap-4">
//                 <div className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-[10px] font-bold border border-green-200">
//                   EARN ₹{plan.earnPoints}*
//                 </div>
//                 <div className="text-right">
//                   <span className="text-2xl font-black text-gray-900">₹{plan.price.toLocaleString()}</span>
//                   <span className="text-[10px] text-gray-400 block font-bold">INC. GST</span>
//                 </div>
//               </div>
//             </div>

//             {/* Content: Benefits */}
//             <div className="p-5 md:p-8 bg-white grid grid-cols-1 lg:grid-cols-12 gap-8">
//               <div className="lg:col-span-9">
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
//                   <div>
//                     <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-1">Global Assistance</h3>
//                     <p className="text-xs text-gray-500 font-medium">Provided by Across Assist</p>
//                   </div>
//                   <div>
//                     <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-1">{plan.travelCoverAmount} Travel Cover</h3>
//                     <p className="text-xs text-gray-500 font-medium">Underwritten by {plan.provider}</p>
//                   </div>
//                 </div>

//                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
//                   {plan.benefits.map((benefit, idx) => (
//                     <div key={idx} className="flex items-center gap-3 bg-blue-50/50 p-3 rounded-xl border border-blue-100/50">
//                       <div className="bg-green-500 rounded-full p-0.5">
//                         <Check size={12} className="text-white" strokeWidth={4} />
//                       </div>
//                       <span className="text-[11px] leading-tight text-gray-700 font-bold uppercase tracking-tight">
//                         {benefit}
//                       </span>
//                     </div>
//                   ))}
//                 </div>
                
//                 <button className="mt-6 text-[#2A3982] text-xs font-black uppercase tracking-widest hover:underline flex items-center gap-1">
//                   View All {plan.totalBenefitsCount} Detailed Benefits &gt;
//                 </button>
//               </div>

//               {/* Action Column */}
//               <div className="lg:col-span-3 flex flex-col justify-center items-center lg:items-end border-t lg:border-t-0 lg:border-l border-gray-100 pt-6 lg:pt-0 lg:pl-8">
//                 <button 
//                   onClick={() => setSelectedPlanId(plan.id)}
//                   className={`w-full py-4 rounded-xl font-black text-sm uppercase tracking-widest transition-all shadow-xl active:scale-95 ${
//                     selectedPlanId === plan.id 
//                     ? 'bg-green-600 text-white' 
//                     : 'bg-[#2A3982] text-white hover:bg-[#1a2557]'
//                   }`}
//                 >
//                   {selectedPlanId === plan.id ? (
//                     <span className="flex items-center justify-center gap-2"><ShieldCheck size={20}/> Added</span>
//                   ) : (
//                     'Add Plan'
//                   )}
//                 </button>
//                 <p className="mt-3 text-[10px] text-gray-400 font-bold text-center lg:text-right">
//                   Cancel anytime before trip start
//                 </p>
//               </div>
//             </div>

//             <div className="px-6 py-2 bg-gray-50/80 border-t border-gray-100">
//                <p className="text-[9px] text-gray-400 font-medium">
//                 *Earnings apply to non-insurance products within the bundle. Insurance is provided under group master policy of {plan.provider}.
//                </p>
//             </div>
//           </div>
//         ))}
//       </main>

//       <footer className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 shadow-[0_-10px_20px_rgba(0,0,0,0.05)] z-50">
//         <div className="max-w-7xl mx-auto flex justify-between items-center px-2">
//           <button 
//             onClick={() => navigate(-1)}
//             className="px-6 py-3 border-2 border-[#2A3982] text-[#2A3982] font-black rounded-xl text-xs tracking-widest hover:bg-gray-50 transition-all flex items-center gap-2"
//           >
//              <ChevronLeft size={18} /> BACK
//           </button>
//           <button 
//             disabled={!selectedPlanId}
//             className="px-10 py-3 bg-[#2A3982] text-white font-black rounded-xl text-xs tracking-widest hover:bg-[#1a2557] disabled:opacity-30 disabled:grayscale transition-all shadow-xl flex items-center gap-2"
//           >
//              CONTINUE <ChevronRight size={18} />
//           </button>
//         </div>
//       </footer>
//     </div>
//   );
// };

// export default InsuranceSearchPage;


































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
    const apiResponse = location.state;
    console.log("Received API Response in InsuranceSearchPage:", apiResponse);
    const planList = apiResponse?.body?.isr?.iinfo?.pli?.[0]?.pi;

    if (planList && Array.isArray(planList)) {
      const formattedPlans = planList.map((plan: any) => ({
        id: plan.pid,
        name: plan.pi || 'Classic Plan', 
        tier: (plan.pi || 'SILVER').toUpperCase(),
        assistance: "24/7 Global Assistance",
        travelCoverAmount: plan.pn || '$50,000', 
        price: plan.ptf || 0, 
        earnPoints: Math.floor((plan.ptf || 0) * 0.1), 
        provider: plan.ip === 'ABHI' ? 'Aditya Birla Health Insurance' : plan.ip,
        totalBenefitsCount: plan.pbft?.length || 0,
        benefits: plan.pbft
          ?.filter((b: any) => b.bv === "BANNER")
          .map((b: any) => b.name) || []
      }));

      setPlans(formattedPlans);
      setIsLoading(false);
    } else {
      console.error("Data structure mismatch or empty plans array", apiResponse);
      setIsLoading(false);
    }
  }, [location.state]);

  const getTierColor = (tier: string) => {
    const t = tier.toUpperCase();
    if (t.includes('SILVER')) return 'text-blue-600';
    if (t.includes('GOLD')) return 'text-yellow-600';
    if (t.includes('PLATINUM')) return 'text-cyan-600';
    if (t.includes('TITANIUM')) return 'text-gray-800';
    if (t.includes('SUPER') || t.includes('VALUE')) return 'text-orange-600';
    return 'text-blue-600';
  };

  const getHeaderBg = (tier: string) => {
    if (tier.toUpperCase().includes('TITANIUM')) return 'bg-gradient-to-r from-gray-300 via-gray-100 to-gray-300';
    return 'bg-white';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8F9FC]">
        <Loader2 className="animate-spin text-[#2A3982] mb-4" size={48} />
        <p className="text-gray-600 font-bold uppercase tracking-widest text-xs">Finding Best Plans...</p>
      </div>
    );
  }

  if (plans.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8F9FC] p-4">
        <AlertCircle className="text-red-500 mb-4" size={48} />
        <p className="text-gray-800 font-black text-xl text-center uppercase tracking-tighter">No Plans Found</p>
        <p className="text-gray-500 text-center mb-8 max-w-xs text-sm">We couldn't retrieve any plans. Please try a different destination or date.</p>
        <button onClick={() => navigate(-1)} className="bg-[#2A3982] text-white px-10 py-4 rounded-xl font-black text-xs tracking-widest shadow-xl">
          MODIFY SEARCH
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FC] pb-24">
      <header className="bg-[#2A3982] text-white p-4 md:p-6 shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-xl md:text-2xl font-bold italic tracking-tighter flex items-center gap-2">
            <Shield size={28} fill="white" /> Choose Your Plan
          </h1>
          <div className="hidden md:block text-[10px] font-bold opacity-70 uppercase tracking-widest border border-white/30 px-3 py-1 rounded-full">
            100% Secure Transaction
          </div>
        </div>
      </header>

      <nav className="max-w-7xl mx-auto px-4 py-4 flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
        <button onClick={() => navigate('/')} className="hover:text-[#2A3982]">Home</button>
        <span className="opacity-30">/</span>
        <span className="text-blue-700">Selection</span>
      </nav>

      <main className="max-w-7xl mx-auto px-4 space-y-8">
        {plans.map((plan) => (
          <div key={plan.id} className={`rounded-3xl border border-gray-200 shadow-sm overflow-hidden transition-all hover:shadow-2xl hover:border-blue-200 group ${getHeaderBg(plan.tier)}`}>
            {/* Header Area */}
            <div className="p-5 flex flex-col md:flex-row justify-between items-start md:items-center border-b border-gray-100 bg-white/40">
              <div className="flex items-center gap-4">
                <div className="bg-[#2A3982] text-white p-2 rounded-xl italic font-black text-xl px-4">Klar</div>
                <div>
                  <span className={`font-black text-xl uppercase tracking-tighter block leading-none ${getTierColor(plan.tier)}`}>
                    {plan.name}
                  </span>
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-[0.2em]">Verified Protection</span>
                </div>
              </div>
              <div className="mt-4 md:mt-0 flex items-center gap-6">
                <div className="bg-green-100 text-green-700 px-4 py-1.5 rounded-full text-[10px] font-black border border-green-200 flex items-center gap-2">
                   <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping" />
                   EARN ₹{plan.earnPoints}*
                </div>
                <div className="text-right">
                  <div className="flex items-baseline gap-1">
                    <span className="text-[10px] font-black text-gray-400">INR</span>
                    <span className="text-3xl font-black text-gray-900 tracking-tighter">₹{plan.price.toLocaleString()}</span>
                  </div>
                  <span className="text-[9px] text-gray-400 block font-black uppercase tracking-widest">Premium Inc. GST</span>
                </div>
              </div>
            </div>

            {/* Plan Details */}
            <div className="p-6 md:p-10 bg-white grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-9">
                <div className="flex flex-col md:flex-row gap-8 mb-8 border-b border-gray-50 pb-8">
                  <div className="flex-1">
                    <h3 className="text-[11px] font-black text-gray-400 uppercase tracking-[0.15em] mb-2">Global Assistance</h3>
                    <p className="text-sm font-extrabold text-gray-800">Across Assist 24/7 Hotline</p>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-[11px] font-black text-gray-400 uppercase tracking-[0.15em] mb-2">Maximum Coverage</h3>
                    <p className="text-sm font-extrabold text-gray-800">{plan.travelCoverAmount} USD Travel Cover</p>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-[11px] font-black text-gray-400 uppercase tracking-[0.15em] mb-2">Provider</h3>
                    <p className="text-sm font-extrabold text-gray-800 underline decoration-blue-200 underline-offset-4">{plan.provider}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {plan.benefits.map((benefit, idx) => (
                    <div key={idx} className="flex items-center gap-3 bg-gray-50 p-4 rounded-2xl border border-gray-100 group-hover:bg-blue-50/30 transition-colors">
                      <div className="bg-green-500 rounded-full p-1 shadow-sm">
                        <Check size={10} className="text-white" strokeWidth={5} />
                      </div>
                      <span className="text-[10px] leading-tight text-gray-700 font-black uppercase tracking-tight">
                        {benefit}
                      </span>
                    </div>
                  ))}
                </div>
                
                <button className="mt-8 text-[#2A3982] text-[10px] font-black uppercase tracking-[0.2em] hover:tracking-[0.25em] transition-all flex items-center gap-2">
                  View {plan.totalBenefitsCount} Policy Details <ChevronRight size={14} />
                </button>
              </div>

              {/* Action Sidebar */}
              <div className="lg:col-span-3 flex flex-col justify-center items-center lg:items-end border-t lg:border-t-0 lg:border-l border-gray-100 pt-8 lg:pt-0 lg:pl-10">
                <button 
                  onClick={() => setSelectedPlanId(plan.id)}
                  className={`w-full py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all shadow-2xl active:scale-95 ${
                    selectedPlanId === plan.id 
                    ? 'bg-green-600 text-white ring-4 ring-green-100' 
                    : 'bg-[#2A3982] text-white hover:bg-[#1a2557] hover:shadow-blue-200'
                  }`}
                >
                  {selectedPlanId === plan.id ? (
                    <span className="flex items-center justify-center gap-2"><ShieldCheck size={20}/> Selected</span>
                  ) : (
                    'Add To Trip'
                  )}
                </button>
                <div className="mt-4 flex items-center gap-2 text-[9px] text-gray-400 font-bold uppercase tracking-widest">
                   <Shield size={12} className="text-green-500" /> Instant Policy Issuance
                </div>
              </div>
            </div>

            {/* Bottom Footer */}
            <div className="px-8 py-3 bg-gray-50/50 border-t border-gray-100 flex justify-between items-center">
               <p className="text-[9px] text-gray-400 font-medium italic">
                *Earnings apply to non-insurance products. Issued under master policy of {plan.provider}.
               </p>
               <span className="text-[9px] font-bold text-blue-300 uppercase tracking-widest">Policy ID: {plan.id.split('_')[0]}</span>
            </div>
          </div>
        ))}
      </main>

      <footer className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-6 shadow-[0_-15px_30px_rgba(0,0,0,0.08)] z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <button 
            onClick={() => navigate(-1)}
            className="px-8 py-3 border-2 border-gray-200 text-gray-400 font-black rounded-2xl text-[10px] tracking-widest hover:border-[#2A3982] hover:text-[#2A3982] transition-all flex items-center gap-2"
          >
             <ChevronLeft size={18} /> BACK
          </button>
          <button 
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