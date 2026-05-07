import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { CheckCircle, Download, Calendar, Users, Globe, Shield, CreditCard, ChevronDown } from 'lucide-react';
import { getInsuranceBookingDetails } from '@/api/insuranceService.api';

const InsuranceBookingConfirmationDossier: React.FC = () => {
  const [activeTab, setActiveTab] = useState('Fare');
  const [isLoading, setIsLoading] = useState(false);
  const [localBookingData, setLocalBookingData] = useState<any>(null);
  const location = useLocation();
  
  const { bookingDetails: stateDetails, plan: statePlan } = location.state || {};
  const bookingDetails = localBookingData || stateDetails;
  console.log("485bookingDetails from state or local:", bookingDetails);

  const queryParams = new URLSearchParams(location.search);
  const urlBid = queryParams.get('_id');



  useEffect(() => {
    const recoverData = async () => {
      if (urlBid) {
        setIsLoading(true);
        try {
          const response = await getInsuranceBookingDetails(urlBid);
          // Based on your JSON, the document is in response.body
          if (response && response.body) {
            setLocalBookingData(response.body);
          }
        } catch (error) {
          console.error("Failed to recover booking details:", error);
        } finally {
          setIsLoading(false);
        }
      }
    };
    recoverData();
  }, [urlBid]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500 font-bold animate-pulse">RECOVERING BOOKING DATA...</p>
        </div>
      </div>
    );
  }

  if (!bookingDetails && !isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-md px-6">
          <Shield size={40} className="text-red-500 mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-gray-800 mb-3">No Booking Details Found</h2>
          <Link to="/" className="bg-[#2A3982] text-white px-6 py-3 rounded-xl font-bold text-sm">
            BACK TO DASHBOARD
          </Link>
        </div>
      </div>
    );
  }

  // --- EXACT MAPPING FROM YOUR JSON ---
  const tjDetails = bookingDetails?.tjBookingDetailsResponse || {};
  const insurance = tjDetails?.itemInfos?.INSURANCE || {};
  const isq = insurance?.isq || {};
  const iinfo = insurance?.iinfo?.pli?.[0]?.pi?.[0] || {};

  // 1. Travelers (Top-level DB array)
  const travellers = bookingDetails?.travellers || isq?.iti || [];

  const insuranceInfo = insurance?.iinfo?.pli?.[0]?.pi?.[0] || {};
const fareDataFromTraveller = insuranceInfo?.iti?.[0]?.fd?.ifc;

const fareDataFromPlan = insurance?.iinfo?.pli?.[0]?.tfd?.ifc;

  
  // 2. Dates (Nested inside ISQ)
  const startDate = isq?.sd || "N/A"; // "2026-05-06"
  const endDate = isq?.ed || "N/A";   // "2026-05-11"
  
  // 3. Metadata & Region
  const bookingId = bookingDetails?.bookingId || tjDetails?.order?.bookingId || "N/A";
  const region = iinfo?.rname || "International";
  const totalAmount = bookingDetails?.amount || tjDetails?.order?.amount || 0;
  
 

  const fareInfo = fareDataFromTraveller || fareDataFromPlan || {};
  const baseFare = fareInfo?.SP || 0;
const taxes = fareInfo?.SPGST || 0;

  const formatDate = (dateStr: string) => {
    if (!dateStr || dateStr === 'N/A') return 'N/A';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric'
      });
    } catch (e) { return dateStr; }
  };

  const calculateDays = (s: string, e: string) => {
    if (s === 'N/A' || e === 'N/A') return '--';
    const start = new Date(s);
    const end = new Date(e);
    return Math.ceil(Math.abs(end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans text-gray-800 pb-20">
      <div className="relative w-full bg-gradient-to-r from-[#2A3982] to-[#1a2557] text-white overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 py-12 md:py-16 flex flex-col md:flex-row items-center justify-between relative z-10">
          <div className="text-center md:text-left">
            <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-1.5 rounded-full mb-6">
              <CheckCircle size={16} className="text-green-400" />
              <span className="text-xs font-bold uppercase">Booking Confirmed</span>
            </div>
            <h1 className="text-3xl md:text-5xl font-black">CONGRATULATIONS!</h1>
            <p className="mt-6 text-sm opacity-70">
              Booking ID: <span className="font-black text-white">{bookingId}</span>
            </p>
            <div className="flex gap-4 mt-8">
              <button className="bg-white text-[#2A3982] px-8 py-3 rounded-xl font-bold text-sm shadow-xl">
                DOWNLOAD POLICY
              </button>
              <Link to="/" className="border border-white/30 px-8 py-3 rounded-xl font-bold text-sm">
                DASHBOARD
              </Link>
            </div>
          </div>
          <Shield size={300} className="hidden lg:block absolute -right-20 top-1/2 -translate-y-1/2 opacity-5 text-white" />
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 -mt-10 relative z-20">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 mb-8">
          <div className="bg-[#2A3982] text-white px-6 py-3 inline-flex items-center gap-2 rounded-br-2xl text-xs font-black uppercase">
            <Calendar size={14} /> Trip Details
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 p-8">
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Region</p>
              <p className="font-bold text-gray-900 flex items-center gap-2 text-xs">
                <Globe size={14} className="text-blue-500" /> {region}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Start Date</p>
              <p className="font-bold text-gray-900">{formatDate(startDate)}</p>
            </div>
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase mb-1">End Date</p>
              <p className="font-bold text-gray-900">{formatDate(endDate)}</p>
            </div>
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase mb-1">No of Days</p>
              <p className="font-bold text-gray-900">{calculateDays(startDate, endDate)} Days</p>
            </div>
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Travelers</p>
              <p className="font-bold text-gray-900 flex items-center gap-2">
                <Users size={14} className="text-blue-500" /> {travellers.length.toString().padStart(2, '0')}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 mb-12">
          <div className="border-b border-gray-100 p-6 flex justify-between items-center bg-gray-50/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#2A3982] rounded-xl flex items-center justify-center text-white font-black italic">T</div>
              <div>
                <p className="text-sm font-black text-[#2A3982] uppercase tracking-tighter">
                    TripSafe {iinfo?.pi || 'Titanium'}
                </p>
                <p className="text-[10px] text-gray-400 font-bold uppercase">
                    Partner: {iinfo?.ip || 'ABHI'}
                </p>
              </div>
            </div>
            <div className="text-xs font-black text-gray-700 bg-yellow-400/10 text-yellow-700 px-4 py-2 rounded-full border border-yellow-400/20">
              {iinfo?.pn || '$500,000'} Coverage
            </div>
          </div>
          
          <div className="p-8">
            <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6">Passengers Covered</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {travellers.map((t: any, idx: number) => (
                <div key={idx} className="flex items-center justify-between p-4 bg-[#F8FAFC] rounded-xl border border-gray-100">
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 font-bold text-xs">{idx + 1}</div>
                    <div>
                      <p className="text-sm font-black text-gray-800 uppercase">{t.fn} {t.ln}</p>
                      <p className="text-[10px] text-gray-400 font-bold uppercase">
                        {t.gen === 'M' ? 'Male' : 'Female'} | Age: {t.age} | Passport: {t.pnum}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-green-600 font-black text-[10px] uppercase">
                    <CheckCircle size={12} /> Insured
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4 bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="p-6 bg-gray-50 border-b flex items-center gap-2">
              <CreditCard size={18} className="text-[#2A3982]" />
              <span className="font-black text-xs text-[#2A3982] uppercase">Fare Summary</span>
            </div>
            <div className="p-8">
              <div className="flex justify-between items-center" onClick={() => setActiveTab(activeTab === 'Fare' ? '' : 'Fare')}>
                <span className="text-sm font-black uppercase text-gray-700">Premium</span>
                <span className="font-black text-gray-900 italic">₹{totalAmount.toLocaleString()}</span>
              </div>
              {activeTab === 'Fare' && (
                <div className="mt-6 pt-6 border-t border-dashed space-y-4">
                  <div className="flex justify-between text-[11px] font-bold text-gray-400 uppercase">
                    <span>Base Fare</span>
                    <span>₹{baseFare.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-[11px] font-bold text-gray-400 uppercase">
                    <span>Taxes (GST)</span>
                    <span>₹{taxes.toLocaleString()}</span>
                  </div>
                  <div className="pt-4 border-t flex justify-between items-center">
                    <span className="text-xs font-black text-[#2A3982] uppercase">Total Paid</span>
                    <span className="text-2xl font-black text-[#2A3982]">₹{totalAmount.toLocaleString()}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-8 bg-white p-10 rounded-3xl border border-gray-100 shadow-sm">
            <div className="flex items-center gap-3 mb-8">
                <div className="w-8 h-8 bg-blue-50 text-[#2A3982] rounded-full flex items-center justify-center font-black">i</div>
                <h4 className="font-black text-sm uppercase text-gray-800">Important Information</h4>
            </div>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[10px] text-gray-500 font-medium uppercase">
                <li className="flex gap-2"><span className="text-blue-500">•</span> Policy emailed within 24 hours.</li>
                <li className="flex gap-2"><span className="text-blue-500">•</span> Valid only for trips originating from India.</li>
                <li className="flex gap-2"><span className="text-blue-500">•</span> Subject to T&C mentioned in policy wordings.</li>
                <li className="flex gap-2"><span className="text-blue-500">•</span> 24/7 global assistance available.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InsuranceBookingConfirmationDossier;



























// import React, { useState, useEffect } from 'react';
// import { useLocation, Link } from 'react-router-dom';
// import { CheckCircle, Download, Calendar, Users, Globe, Shield, CreditCard, ChevronDown } from 'lucide-react';
// import { getInsuranceBookingDetails } from '@/api/insuranceService.api';

// const InsuranceBookingConfirmationDossier: React.FC = () => {
//   const location = useLocation();
//   const queryParams = new URLSearchParams(location.search);
//   const urlBid = queryParams.get('_id');

//   // --- CHANGE 1: Correct initial loading state ---
//   // If we have a URL ID but no state data (common on refresh), 
//   // we start in a loading state to prevent the "No Data" screen from flashing.
//   const { bookingDetails: stateDetails } = location.state || {};
//   const [isLoading, setIsLoading] = useState(!!urlBid && !stateDetails);
  
//   const [activeTab, setActiveTab] = useState('Fare');
//   const [localBookingData, setLocalBookingData] = useState<any>(null);

//   const bookingDetails = localBookingData || stateDetails;

//   // --- CHANGE 2: Dependency tracking in useEffect ---
//   useEffect(() => {
//     const recoverData = async () => {
//       // Only fetch if we have an ID and don't already have data from state
//       if (urlBid && !stateDetails) {
//         setIsLoading(true);
//         try {
//           const response = await getInsuranceBookingDetails(urlBid);
//           if (response && response.body) {
//             setLocalBookingData(response.body);
//           }
//         } catch (error) {
//           console.error("Failed to recover booking details:", error);
//         } finally {
//           setIsLoading(false);
//         }
//       } else {
//         // If data exists in state, we aren't loading
//         setIsLoading(false);
//       }
//     };
//     recoverData();
//   }, [urlBid, stateDetails]); // Added stateDetails to dependencies

//   if (isLoading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-50">
//         <div className="text-center">
//           <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
//           <p className="text-gray-500 font-bold animate-pulse">RECOVERING BOOKING DATA...</p>
//         </div>
//       </div>
//     );
//   }

//   // --- CHANGE 3: Logic Gate ---
//   // Only show the "No Booking Details" UI if loading is strictly FINISHED 
//   // and both state sources are empty.
//   if (!isLoading && !bookingDetails) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-50">
//         <div className="text-center max-w-md px-6">
//           <Shield size={40} className="text-red-500 mx-auto mb-6" />
//           <h2 className="text-2xl font-bold text-gray-800 mb-3">No Booking Details Found</h2>
//           <Link to="/" className="bg-[#2A3982] text-white px-6 py-3 rounded-xl font-bold text-sm">
//             BACK TO DASHBOARD
//           </Link>
//         </div>
//       </div>
//     );
//   }

//   // --- DATA MAPPING ---
//   const tjDetails = bookingDetails?.tjBookingDetailsResponse || {};
//   const insurance = tjDetails?.itemInfos?.INSURANCE || {};
//   const isq = insurance?.isq || {};
//   const iinfo = insurance?.iinfo?.pli?.[0]?.pi?.[0] || {};
//   const travellers = bookingDetails?.travellers || isq?.iti || [];
//   const insuranceInfo = insurance?.iinfo?.pli?.[0]?.pi?.[0] || {};
//   const fareDataFromTraveller = insuranceInfo?.iti?.[0]?.fd?.ifc;
//   const fareDataFromPlan = insurance?.iinfo?.pli?.[0]?.tfd?.ifc;
  
//   const startDate = isq?.sd || "N/A";
//   const endDate = isq?.ed || "N/A";
//   const bookingId = bookingDetails?.bookingId || tjDetails?.order?.bookingId || "N/A";
//   const region = iinfo?.rname || "International";
//   const totalAmount = bookingDetails?.amount || tjDetails?.order?.amount || 0;

//   const fareInfo = fareDataFromTraveller || fareDataFromPlan || {};
//   const baseFare = fareInfo?.SP || 0;
//   const taxes = fareInfo?.SPGST || 0;

//   const formatDate = (dateStr: string) => {
//     if (!dateStr || dateStr === 'N/A') return 'N/A';
//     try {
//       const date = new Date(dateStr);
//       return date.toLocaleDateString('en-IN', {
//         day: '2-digit', month: 'short', year: 'numeric'
//       });
//     } catch (e) { return dateStr; }
//   };

//   const calculateDays = (s: string, e: string) => {
//     if (s === 'N/A' || e === 'N/A') return '--';
//     const start = new Date(s);
//     const end = new Date(e);
//     return Math.ceil(Math.abs(end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
//   };

//   return (
//     <div className="min-h-screen bg-[#F8FAFC] font-sans text-gray-800 pb-20">
//       <div className="relative w-full bg-gradient-to-r from-[#2A3982] to-[#1a2557] text-white overflow-hidden">
//         <div className="max-w-6xl mx-auto px-6 py-12 md:py-16 flex flex-col md:flex-row items-center justify-between relative z-10">
//           <div className="text-center md:text-left">
//             <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-1.5 rounded-full mb-6">
//               <CheckCircle size={16} className="text-green-400" />
//               <span className="text-xs font-bold uppercase">Booking Confirmed</span>
//             </div>
//             <h1 className="text-3xl md:text-5xl font-black">CONGRATULATIONS!</h1>
//             <p className="mt-6 text-sm opacity-70">
//               Booking ID: <span className="font-black text-white">{bookingId}</span>
//             </p>
//             <div className="flex gap-4 mt-8">
//               <button className="bg-white text-[#2A3982] px-8 py-3 rounded-xl font-bold text-sm shadow-xl">
//                 DOWNLOAD POLICY
//               </button>
//               <Link to="/" className="border border-white/30 px-8 py-3 rounded-xl font-bold text-sm">
//                 DASHBOARD
//               </Link>
//             </div>
//           </div>
//           <Shield size={300} className="hidden lg:block absolute -right-20 top-1/2 -translate-y-1/2 opacity-5 text-white" />
//         </div>
//       </div>

//       <div className="max-w-6xl mx-auto px-6 -mt-10 relative z-20">
//         <div className="bg-white rounded-2xl shadow-xl border border-gray-100 mb-8">
//           <div className="bg-[#2A3982] text-white px-6 py-3 inline-flex items-center gap-2 rounded-br-2xl text-xs font-black uppercase">
//             <Calendar size={14} /> Trip Details
//           </div>
//           <div className="grid grid-cols-2 md:grid-cols-5 gap-8 p-8">
//             <div>
//               <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Region</p>
//               <p className="font-bold text-gray-900 flex items-center gap-2 text-xs">
//                 <Globe size={14} className="text-blue-500" /> {region}
//               </p>
//             </div>
//             <div>
//               <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Start Date</p>
//               <p className="font-bold text-gray-900">{formatDate(startDate)}</p>
//             </div>
//             <div>
//               <p className="text-[10px] font-black text-gray-400 uppercase mb-1">End Date</p>
//               <p className="font-bold text-gray-900">{formatDate(endDate)}</p>
//             </div>
//             <div>
//               <p className="text-[10px] font-black text-gray-400 uppercase mb-1">No of Days</p>
//               <p className="font-bold text-gray-900">{calculateDays(startDate, endDate)} Days</p>
//             </div>
//             <div>
//               <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Travelers</p>
//               <p className="font-bold text-gray-900 flex items-center gap-2">
//                 <Users size={14} className="text-blue-500" /> {travellers.length.toString().padStart(2, '0')}
//               </p>
//             </div>
//           </div>
//         </div>

//         <div className="bg-white rounded-2xl shadow-sm border border-gray-200 mb-12">
//           <div className="border-b border-gray-100 p-6 flex justify-between items-center bg-gray-50/50">
//             <div className="flex items-center gap-3">
//               <div className="w-10 h-10 bg-[#2A3982] rounded-xl flex items-center justify-center text-white font-black italic">T</div>
//               <div>
//                 <p className="text-sm font-black text-[#2A3982] uppercase tracking-tighter">
//                     TripSafe {iinfo?.pi || 'Titanium'}
//                 </p>
//                 <p className="text-[10px] text-gray-400 font-bold uppercase">
//                     Partner: {iinfo?.ip || 'ABHI'}
//                 </p>
//               </div>
//             </div>
//             <div className="text-xs font-black text-gray-700 bg-yellow-400/10 text-yellow-700 px-4 py-2 rounded-full border border-yellow-400/20">
//               {iinfo?.pn || '$500,000'} Coverage
//             </div>
//           </div>
          
//           <div className="p-8">
//             <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6">Passengers Covered</h4>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               {travellers.map((t: any, idx: number) => (
//                 <div key={idx} className="flex items-center justify-between p-4 bg-[#F8FAFC] rounded-xl border border-gray-100">
//                   <div className="flex items-center gap-4">
//                     <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 font-bold text-xs">{idx + 1}</div>
//                     <div>
//                       <p className="text-sm font-black text-gray-800 uppercase">{t.fn} {t.ln}</p>
//                       <p className="text-[10px] text-gray-400 font-bold uppercase">
//                         {t.gen === 'M' ? 'Male' : 'Female'} | Age: {t.age} | Passport: {t.pnum}
//                       </p>
//                     </div>
//                   </div>
//                   <div className="flex items-center gap-1 text-green-600 font-black text-[10px] uppercase">
//                     <CheckCircle size={12} /> Insured
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>
//         </div>

//         <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
//           <div className="lg:col-span-4 bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
//             <div className="p-6 bg-gray-50 border-b flex items-center gap-2">
//               <CreditCard size={18} className="text-[#2A3982]" />
//               <span className="font-black text-xs text-[#2A3982] uppercase">Fare Summary</span>
//             </div>
//             <div className="p-8">
//               <div className="flex justify-between items-center" onClick={() => setActiveTab(activeTab === 'Fare' ? '' : 'Fare')}>
//                 <span className="text-sm font-black uppercase text-gray-700">Premium</span>
//                 <span className="font-black text-gray-900 italic">₹{totalAmount.toLocaleString()}</span>
//               </div>
//               {activeTab === 'Fare' && (
//                 <div className="mt-6 pt-6 border-t border-dashed space-y-4">
//                   <div className="flex justify-between text-[11px] font-bold text-gray-400 uppercase">
//                     <span>Base Fare</span>
//                     <span>₹{baseFare.toLocaleString()}</span>
//                   </div>
//                   <div className="flex justify-between text-[11px] font-bold text-gray-400 uppercase">
//                     <span>Taxes (GST)</span>
//                     <span>₹{taxes.toLocaleString()}</span>
//                   </div>
//                   <div className="pt-4 border-t flex justify-between items-center">
//                     <span className="text-xs font-black text-[#2A3982] uppercase">Total Paid</span>
//                     <span className="text-2xl font-black text-[#2A3982]">₹{totalAmount.toLocaleString()}</span>
//                   </div>
//                 </div>
//               )}
//             </div>
//           </div>

//           <div className="lg:col-span-8 bg-white p-10 rounded-3xl border border-gray-100 shadow-sm">
//             <div className="flex items-center gap-3 mb-8">
//                 <div className="w-8 h-8 bg-blue-50 text-[#2A3982] rounded-full flex items-center justify-center font-black">i</div>
//                 <h4 className="font-black text-sm uppercase text-gray-800">Important Information</h4>
//             </div>
//             <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[10px] text-gray-500 font-medium uppercase">
//                 <li className="flex gap-2"><span className="text-blue-500">•</span> Policy emailed within 24 hours.</li>
//                 <li className="flex gap-2"><span className="text-blue-500">•</span> Valid only for trips originating from India.</li>
//                 <li className="flex gap-2"><span className="text-blue-500">•</span> Subject to T&C mentioned in policy wordings.</li>
//                 <li className="flex gap-2"><span className="text-blue-500">•</span> 24/7 global assistance available.</li>
//             </ul>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default InsuranceBookingConfirmationDossier;