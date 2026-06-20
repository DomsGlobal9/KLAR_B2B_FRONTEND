// import React, { useState, useEffect } from 'react';
// import { useLocation, Link } from 'react-router-dom';
// import { CheckCircle, Download, Calendar, Users, Globe, Shield, CreditCard, ChevronDown } from 'lucide-react';
// import { getInsuranceBookingDetails } from '@/api/insuranceService.api';

// const InsuranceBookingConfirmationDossier: React.FC = () => {
//   const [activeTab, setActiveTab] = useState('Fare');
//   const [isLoading, setIsLoading] = useState(false);
//   const [localBookingData, setLocalBookingData] = useState<any>(null);
//   const location = useLocation();
  
//   const { bookingDetails: stateDetails, plan: statePlan } = location.state || {};
//   const bookingDetails = localBookingData || stateDetails;
//   console.log("14 bookingDetails from state or local:", bookingDetails);

//   const queryParams = new URLSearchParams(location.search);
//   const urlBid = queryParams.get('_id');



//   useEffect(() => {
//     const recoverData = async () => {
//       if (urlBid) {
//         setIsLoading(true);
//         try {
//           const response = await getInsuranceBookingDetails(urlBid);
//           console.log("27 InsuranceBookingConfirationDossier response", response)
//           // Based on your JSON, the document is in response.body
//           if (response && response.body) {
//             setLocalBookingData(response.body);
//           }
//         } catch (error) {
//           console.error("Failed to recover booking details:", error);
//         } finally {
//           setIsLoading(false);
//         }
//       }
//     };
//     recoverData();
//   }, [urlBid]);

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

//   if (!bookingDetails && !isLoading) {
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

//   // --- EXACT MAPPING FROM YOUR JSON ---
//   const tjDetails = bookingDetails?.tjBookingDetailsResponse || {};
//   const insurance = tjDetails?.itemInfos?.INSURANCE || {};
//   const isq = insurance?.isq || {};
//   const iinfo = insurance?.iinfo?.pli?.[0]?.pi?.[0] || {};

//   // 1. Travelers (Top-level DB array)
//   const travellers = bookingDetails?.travellers || isq?.iti || [];

//   const insuranceInfo = insurance?.iinfo?.pli?.[0]?.pi?.[0] || {};
// const fareDataFromTraveller = insuranceInfo?.iti?.[0]?.fd?.ifc;

// const fareDataFromPlan = insurance?.iinfo?.pli?.[0]?.tfd?.ifc;

  
//   // 2. Dates (Nested inside ISQ)
//   const startDate = isq?.sd || "N/A"; // "2026-05-06"
//   const endDate = isq?.ed || "N/A";   // "2026-05-11"
  
//   // 3. Metadata & Region
//   const bookingId = bookingDetails?.bookingId || tjDetails?.order?.bookingId || "N/A";
//   const region = iinfo?.rname || "International";
//   const totalAmount = bookingDetails?.amount || tjDetails?.order?.amount || 0;
  
 

//   const fareInfo = fareDataFromTraveller || fareDataFromPlan || {};
//   const baseFare = fareInfo?.SP || 0;
// const taxes = fareInfo?.SPGST || 0;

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












































import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { CheckCircle, Download, Calendar, Users, Globe, Shield, CreditCard, ChevronDown } from 'lucide-react';
import { getInsuranceBookingDetails } from '@/api/insuranceService.api';
import InsuranceNavbar from './InsuranceNavbar';

const InsuranceBookingConfirmationDossier: React.FC = () => {
  const [activeTab, setActiveTab] = useState('Fare');
  const [isLoading, setIsLoading] = useState(false);
  const [localBookingData, setLocalBookingData] = useState<any>(null);
  const location = useLocation();
  
  const { bookingDetails: stateDetails, plan: statePlan } = location.state || {};
  
  const bookingDetails = localBookingData || stateDetails;
  console.log("14 bookingDetails resolved structure:", bookingDetails);

  const queryParams = new URLSearchParams(location.search);
  const urlBid = queryParams.get('_id');

  useEffect(() => {
    const recoverData = async () => {
      if (urlBid) {
        setIsLoading(true);
        try {
          const response = await getInsuranceBookingDetails(urlBid);
          console.log("27 API Response payload:", response);
          if (response && response.body) {
            setLocalBookingData(response.body);
          }
        } catch (error) {
          console.error("Failed to recover booking details over network:", error);
        } finally {
          setIsLoading(false);
        }
      }
    };
    recoverData();
  }, [urlBid]);

  // Helper helper function to preview or extract uploaded passport files safely
  const handleViewPassport = (traveller: any) => {
    if (traveller.passportFile instanceof File) {
      const blobUrl = URL.createObjectURL(traveller.passportFile);
      window.open(blobUrl, '_blank');
    } else if (typeof traveller.passportFile === 'string') {
      window.open(traveller.passportFile, '_blank');
    } else {
      alert("No passport file stream attached to this traveler record.");
    }
  };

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

  // --- SAFE OBJECT ACCESS EXTRACTION ---
  const tjDetails = bookingDetails?.tjBookingDetailsResponse || bookingDetails || {};
  const insurance = tjDetails?.itemInfos?.INSURANCE || bookingDetails?.itemInfos?.INSURANCE || {};
  const isq = insurance?.isq || bookingDetails?.isq || {};
  const iinfo = insurance?.iinfo?.pli?.[0]?.pi?.[0] || bookingDetails?.iinfo?.pli?.[0]?.pi?.[0] || {};

  const travellers = bookingDetails?.travellers || isq?.iti || tjDetails?.order?.iti || [];

  const insuranceInfo = insurance?.iinfo?.pli?.[0]?.pi?.[0] || bookingDetails?.iinfo?.pli?.[0]?.pi?.[0] || {};
  const fareDataFromTraveller = insuranceInfo?.iti?.[0]?.fd?.ifc;
  const fareDataFromPlan = insurance?.iinfo?.pli?.[0]?.tfd?.ifc || bookingDetails?.paymentInfos?.[0];

  // Dates
  const startDate = isq?.sd || bookingDetails?.bookingPayload?.pli?.[0]?.pi?.[0]?.sd || "N/A";
  const endDate = isq?.ed || bookingDetails?.bookingPayload?.pli?.[0]?.pi?.[0]?.ed || "N/A";
  
  // Metadata & Identifiers
  const bookingId = urlBid || bookingDetails?.bookingId || tjDetails?.order?.bookingId || "N/A";
  const region = iinfo?.rname || "International";
  const totalAmount = bookingDetails?.amount || tjDetails?.order?.amount || fareDataFromPlan?.amount || 0;

  const fareInfo = fareDataFromTraveller || {};
  const baseFare = fareInfo?.SP || totalAmount;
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
    <div className="min-h-screen bg-[#F4F6F9] font-sans text-gray-800 pb-20">
      <div className="w-full bg-white border-b border-gray-100">
        <InsuranceNavbar />
      </div>
      
      <div className="relative w-full bg-gradient-to-r from-[#2044A5] to-[#407BFF] text-white overflow-hidden min-h-[220px] flex items-center px-6 md:px-12 py-10">
        <div className="max-w-6xl w-full mx-auto flex flex-col md:flex-row items-center justify-between relative z-10 gap-6">
          <div className="text-center md:text-left space-y-3">
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-wide uppercase">CONGRATULATIONS!</h1>
            <h2 className="text-lg md:text-xl font-bold opacity-90">Your travel is secured with TripSafe.</h2>
            <p className="text-xs max-w-xl opacity-75 leading-relaxed">
              You are now covered by TripSafe, a comprehensive travel assistance package offering the best of round-the-clock assistance services along with International travel and medical insurance. A detailed pack, including a certificate of insurance, will be emailed.
            </p>
            <p className="text-xs font-bold pt-1">
              <span className="underline cursor-pointer hover:text-blue-100">Click here</span> for further information on TripSafe.
            </p>
          </div>
          <div className="hidden lg:flex items-center justify-center shrink-0 w-64 h-32 bg-white/10 rounded-xl border border-white/20 text-[10px] font-bold tracking-widest uppercase">
            <img src="/public/images/insurance_booking_conformation_banner_img.png" alt="Confirmation Banner" className="w-full h-full object-cover rounded-xl" />
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 mt-8 space-y-6">
        
        {/* Card 1: Trip Details Matrix Box */}
        <div className="bg-white rounded-xl border border-blue-200 shadow-sm overflow-hidden relative">
          <div className="bg-[#4361EE] text-white px-5 py-2.5 inline-flex items-center gap-1.5 rounded-br-lg text-[11px] font-bold tracking-wider uppercase absolute top-0 left-0">
            Trip Details :
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-x-6 gap-y-5 px-6 pt-14 pb-6 text-left">
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1">Region</p>
              <p className="font-bold text-gray-800 text-xs truncate">{region}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1">Start Date</p>
              <p className="font-bold text-gray-800 text-xs">{formatDate(startDate)}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1">End Date</p>
              <p className="font-bold text-gray-800 text-xs">{formatDate(endDate)}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1">No of Days</p>
              <p className="font-bold text-gray-800 text-xs">{calculateDays(startDate, endDate)}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1">No of Travellers</p>
              <p className="font-bold text-gray-800 text-xs">{travellers.length.toString().padStart(2, '0')}</p>
            </div>
          </div>
        </div>

        {/* Card 2: Tier Badge & Travelers Inline Accordion */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="border-b border-gray-100 p-4 bg-gray-50/50 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-gray-700">
              <Shield size={14} className="text-blue-500" />
              <span className="uppercase text-[#2044A5]">TripSafe</span>
              <span className="text-amber-600 bg-amber-50 border border-amber-200 text-[10px] px-2 py-0.5 rounded font-black uppercase">
                {statePlan?.tier || iinfo?.pi || 'GOLD PLUS'}
              </span>
            </div>
            <div className="text-[11px] font-bold text-gray-500">
              24/7 Assistance | {statePlan?.travelCoverAmount || iinfo?.pn || '$100,000'} Travel Cover
            </div>
          </div>
          
          <div className="p-5 space-y-4">
            <h4 className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Passengers Covered</h4>
            <div className="space-y-2.5">
              {travellers.length > 0 ? (
                travellers.map((t: any, idx: number) => (
                  <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-[#F8FAFC] rounded-lg border border-gray-200/60 gap-4 text-xs">
                    <div className="space-y-1">
                      <p className="font-bold text-gray-800 uppercase tracking-wide">
                        {t.fn || t.firstName} {t.ln || t.lastName}
                      </p>
                      <p className="text-[10px] text-gray-400 font-medium uppercase">
                        {t.gen === 'M' || t.gender === 'Male' ? 'M' : 'F'} , {t.age || '22'} <span className="mx-1">|</span> {t.pnum || t.passportNumber || 'XXXXXX XXXXXX'}
                      </p>
                    </div>
                    
                    <div className="flex flex-wrap gap-3 items-center">
                      {/* Document Preview Trigger Block */}
                      {(t.passportFile || bookingDetails?.passportFile) && (
                        <button 
                          onClick={() => handleViewPassport(t || bookingDetails)}
                          className="text-blue-600 font-bold text-[10px] uppercase flex items-center gap-1 hover:underline bg-white border border-blue-200 px-2.5 py-1 rounded shadow-sm"
                        >
                          📄 View Passport
                        </button>
                      )}
                      <button className="text-orange-500 font-bold text-[10px] uppercase flex items-center gap-1 hover:underline bg-transparent border-0 cursor-pointer">
                        📂 <span className="underline">TripSafe Document</span>
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs font-medium text-gray-400 p-2">No traveler context located.</p>
              )}
            </div>
          </div>
        </div>

        {/* Columns split for financial breakdown & legal context parameters */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pt-4">
          
          {/* Left Block Side: Accordion style Fare summary table */}
          <div className="lg:col-span-4 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="p-4 bg-gray-50/50 border-b border-gray-100 flex items-center gap-2">
              <CreditCard size={15} className="text-[#2044A5]" />
              <span className="font-bold text-[11px] text-gray-500 uppercase tracking-wide">Fare Summary</span>
            </div>
            <div className="p-4 space-y-3">
              <div 
                className="flex justify-between items-center bg-gray-50 p-2.5 rounded border border-gray-200/60 cursor-pointer hover:bg-gray-100/50 transition-colors"
                onClick={() => setActiveTab(activeTab === 'Fare' ? '' : 'Fare')}
              >
                <span className="text-xs font-bold uppercase text-gray-600 flex items-center gap-1">
                  Student <ChevronDown size={14} className={`transform transition-transform ${activeTab === 'Fare' ? 'rotate-180' : ''}`} />
                </span>
                <span className="text-xs font-bold text-gray-800">₹{totalAmount.toLocaleString()}</span>
              </div>
              
              {activeTab === 'Fare' && (
                <div className="bg-[#FAFBFD] p-3 rounded-lg border border-gray-100 space-y-3 animate-in fade-in duration-200">
                  <div className="flex justify-between text-[11px] font-medium text-gray-400 uppercase tracking-wide">
                    <span>Base Fare</span>
                    <span className="font-bold text-gray-600">₹{baseFare.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-[11px] font-medium text-gray-400 uppercase tracking-wide">
                    <span>Taxes (GST)</span>
                    <span className="font-bold text-gray-600">₹{taxes.toLocaleString()}</span>
                  </div>
                  <div className="pt-2.5 border-t border-dashed border-gray-200 flex justify-between items-center">
                    <div>
                      <span className="text-xs font-bold text-gray-700 uppercase block">Total</span>
                      <span className="text-[9px] text-gray-400 font-medium block lowercase">TripSafe Earnings: -₹151</span>
                      <span className="text-[9px] text-gray-400 font-medium block lowercase">Tds: +₹33</span>
                      <span className="text-[9px] text-gray-400 font-medium block lowercase">Net Price: ₹33</span>
                    </div>
                    <span className="text-xl font-black text-[#2044A5]">₹{totalAmount.toLocaleString()}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Block Side: Disclaimer Terms lists component */}
          <div className="lg:col-span-8 bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
              <div className="w-5 h-5 bg-blue-50 text-[#2044A5] rounded-full flex items-center justify-center text-xs font-black">i</div>
              <h4 className="font-bold text-xs uppercase text-gray-700 tracking-wide">Important Information</h4>
            </div>
            <ul className="space-y-2 text-[10px] text-gray-400 font-medium leading-relaxed pl-1">
              <li className="flex items-start gap-2">
                <span className="text-blue-500 mt-0.5">•</span> 
                <span>I agree to the <span className="text-blue-600 underline cursor-pointer font-bold">Terms & Conditions</span></span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 mt-0.5">•</span> 
                <span>I accept that this policy will not be valid if the origin of my trip is not India.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 mt-0.5">•</span> 
                <span>I confirm that all travelers have Indian passports or Overseas Citizenship of India (OCI), and the policy holder has an Indian bank account.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 mt-0.5">•</span> 
                <span>Insurance cover is subject to the terms and conditions mentioned in the Policy wordings provided to you with this Certificate.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 mt-0.5">•</span> 
                <span>Major exclusions: Intentional self-injury, suicide or attempted suicide whilst under the influence of intoxicating liquor or drugs, any loss arising from an act of breach of law with or without criminal intent.</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Secondary Navigation Row Action triggers */}
        <div className="flex justify-start items-center gap-4 pt-6">
          <Link to="/" className="border border-gray-300 text-gray-600 px-6 py-2.5 rounded font-bold text-xs uppercase tracking-wider hover:bg-gray-50 transition-colors">
            Dashboard
          </Link>
        </div>

      </div>
    </div>
  );
};

export default InsuranceBookingConfirmationDossier;