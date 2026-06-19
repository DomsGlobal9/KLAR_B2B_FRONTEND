// import React, { useState } from 'react';
// import { useNavigate, useLocation, Link } from 'react-router-dom';
// import { ChevronLeft, Trash2, Upload, Plus, FileText, Loader2 } from 'lucide-react';
// import { bookInsurancePlan } from '@/api/insuranceService.api';

// const calculateAgeAtEntry = (dob: string, startDate: string) => {
//   const birthDate = new Date(dob);
//   const policyStart = new Date(startDate);
//   let age = policyStart.getFullYear() - birthDate.getFullYear();
//   const m = policyStart.getMonth() - birthDate.getMonth();
//   if (m < 0 || (m === 0 && policyStart.getDate() < birthDate.getDate())) {
//     age--;
//   }
//   return age;
// };

// interface TravellerData {
//   id: number;
//   firstName: string;
//   lastName: string;
//   dob: string;
//   gender: 'Male' | 'Female' | '';
//   passportNumber: string;
//   nomineeName: string;
//   relationship: string;
//   mobile: string;
//   email: string;
//   passportFile: File | null;
// }

// const KlarTravellerDossier: React.FC = () => {
//   const navigate = useNavigate();
//   const location = useLocation();

//   const { reviewData, selectedPlan, bookingId } = location.state || {};
//   console.log('36 KlarTravellerDossier received reviewData:', reviewData);

//   const [isProcessing, setIsProcessing] = useState(false);
//   const [isAgreed, setIsAgreed] = useState(false);
//   const [travellers, setTravellers] = useState<TravellerData[]>([]);

//   const handleInputChange = (id: number, field: keyof TravellerData, value: any) => {
//     setTravellers((prev) => prev.map((t) => (t.id === id ? { ...t, [field]: value } : t)));
//   };

//   const addTraveller = () => {
//     setTravellers([
//       ...travellers,
//       {
//         id: Date.now(),
//         firstName: '',
//         lastName: '',
//         dob: '',
//         gender: '',
//         passportNumber: '',
//         nomineeName: '',
//         relationship: 'Legal Heir',
//         mobile: '',
//         email: '',
//         passportFile: null,
//       },
//     ]);
//   };


//   React.useEffect(() => {
//   const planInfo = reviewData?.iinfo?.pli?.[0]?.pi?.[0];
//   console.log("68 KlarTravellerDossier planInfo on load:", planInfo);
//   // const reviewTravellers = planInfo?.iti || [];
//   const reviewTravellers = planInfo?.iti || reviewData?.isq?.iti || [];
//   console.log("71 KlarTravellerDossier reviewTravellers on load:", reviewTravellers);

//   if (reviewTravellers.length > 0) {
//     // Generate the correct number of empty form objects based on the search
//     const initialTravellers = reviewTravellers.map((rev: any, index: number) => ({
//       id: index + 1,
//       firstName: '',
//       lastName: '',
//       dob: rev.dob || '', 
//       gender: rev.gen === 'M' ? 'Male' : rev.gen === 'F' ? 'Female' : '',
//       passportNumber: '',
//       nomineeName: '',
//       relationship: 'Legal Heir',
//       mobile: '',
//       email: '',
//       passportFile: null,
//     }));
//     setTravellers(initialTravellers);
//   }
// }, [reviewData]);



//   const removeTraveller = (id: number) => {
//     if (travellers.length > 1) {
//       setTravellers(travellers.filter((t) => t.id !== id));
//     }
//   };

//   const handleFinalSubmit = async () => {
//     if (!isAgreed) {
//       alert('Please confirm the declaration to continue.');
//       return;
//     }

//     for (const t of travellers) {
//       if (
//         !t.firstName ||
//         !t.lastName ||
//         !t.dob ||
//         !t.gender ||
//         !t.passportNumber ||
//         !t.nomineeName ||
//         !t.mobile ||
//         !t.email
//       ) {
//         alert('Please fill all mandatory fields for all travellers.');
//         return;
//       }
//     }

//     setIsProcessing(true);

//     const planInfo = reviewData?.iinfo?.pli?.[0]?.pi?.[0];
//     const plid = reviewData?.iinfo?.pli?.[0]?.plid;

//     const reviewTravellers = planInfo?.iti || [];
//     let totalAmountFromReview = 0;
    
//     reviewTravellers.forEach((traveller: any) => {
//       const fare = traveller?.fd?.ifc?.TF || traveller?.fd?.ifc?.SP || 0;
//       totalAmountFromReview += fare;
//     });

//     const finalAmount = totalAmountFromReview || planInfo?.ptf || 0;

//     if (travellers.length !== reviewTravellers.length) {
//       alert(`Amount Mismatch: This plan was reviewed for ${reviewTravellers.length} traveller(s), but you are trying to book for ${travellers.length}. Please go back and search for the correct number of travellers.`);
//       setIsProcessing(false);
//       return;
//     }

//     try {
//       console.log('--- Insurance Booking Debug ---');
//       console.log('Review ITI:', reviewData?.isq?.iti);
//       console.log('Travelers Input:', travellers);

//       const payload = {
//         bookingId: reviewData.bid || bookingId,
//         ict: reviewData?.isq?.ict || 'International',
//         paymentInfos: [
//           {
//             paymentMedium: 'WALLET',
//             amount: finalAmount,
//           },
//         ],
//         pli: [
//           {
//             plid: plid,
//             pi: [
//               {
//                 pid: planInfo?.pid,
//                 iti: travellers.map((t, index) => {
//                   const reviewedAge = reviewData?.isq?.iti?.[index]?.age;
//                   const calculatedAge = calculateAgeAtEntry(t.dob, reviewData?.isq?.sd);
                  
//                   console.log(`Traveller ${index + 1}: Reviewed Age=${reviewedAge}, Calculated Age=${calculatedAge}`);

//                   // If there is a mismatch, TripJack WILL reject it.
//                   if (reviewedAge !== undefined && Number(reviewedAge) !== calculatedAge) {
//                     console.warn(`Age mismatch for traveller ${index + 1}. Review: ${reviewedAge}, Input: ${calculatedAge}`);
//                   }

//                   return {
//                     id: index + 1,
//                     dob: t.dob,
//                     age: Number(reviewedAge || calculatedAge),
//                     fn: t.firstName.trim().toUpperCase(),
//                     ln: t.lastName.trim().toUpperCase(),
//                     eid: t.email.trim(),
//                     pnum: t.passportNumber.trim().toUpperCase(),
//                     fd: planInfo?.iti?.[index]?.fd,
//                     pincode: '500001',
//                     gen: t.gender === 'Male' ? 'M' : 'F',
//                     sc: { c: 'Higher Education' },
//                     si: { n: 'Institute of Technology' },
//                     ni: [
//                       {
//                         nn: t.nomineeName.trim(),
//                         nr: t.relationship,
//                       },
//                     ],
//                   };
//                 }),
//               },
//             ],
//           },
//         ],
//         deliveryInfo: {
//           emails: [travellers[0].email.trim()],
//           contacts: [travellers[0].mobile.trim()],
//         },
//       };

//       console.log('Final Booking Payload:', payload);
      
//       // Navigate to payment page with the payload to be booked after payment
//       navigate('/insurance/payment', { 
//         state: { 
//           bookingPayload: payload,
//           amount: finalAmount,
//           selectedPlan: selectedPlan,
//           reviewData: reviewData
//         } 
//       });
//     } catch (error: any) {
//       console.log('KlarTravellerDossier Preparation error:', error);
//       alert('Something went wrong during preparation.');
//     } finally {
//       setIsProcessing(false);
//     }
//   };
//   console.log('179 KlarTravellerDossier Booking Payload:', reviewData.bid);
//   // console.log('180 KlarTravellerDossier Review Plan Info:', planInfo);

//   if (!selectedPlan) {
//     return <div className="p-20 text-center">Invalid Session. Please start a new search.</div>;
//   }


  

//   return (
//     <div className="min-h-screen bg-[#F3F5F7] pb-20 font-sans text-[#1A2B3D]">
//       <header className="bg-[#2A3982] text-white p-4 md:p-6 shadow-lg">
//         <div className="max-w-7xl mx-auto">
//           <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Passenger Details</h1>
//         </div>
//       </header>

//       <div className="max-w-7xl mx-auto px-4 py-6">
//         <nav className="flex items-center gap-2 text-xs md:text-sm text-gray-500 mb-8">
//           <ChevronLeft size={16} />
//           <span onClick={() => navigate('/')} className="hover:underline cursor-pointer">
//             Home
//           </span>
//           <span>&gt;</span>
//           <span className="text-blue-700 font-semibold">Add Traveller details</span>
//         </nav>

//         <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
//           <div className="lg:col-span-8 space-y-6">
//             {travellers.map((traveller, index) => (
//               <div
//                 key={traveller.id}
//                 className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden"
//               >
//                 <div className="bg-gray-50 px-6 py-3 flex justify-between items-center border-b border-gray-100">
//                   <h2 className="font-bold text-sm uppercase tracking-wider text-gray-600">
//                     Traveller {index + 1}
//                   </h2>
//                   {/* index > 0 && (
//                     <button
//                       onClick={() => removeTraveller(traveller.id)}
//                       className="text-gray-400 hover:text-red-500"
//                     >
//                       <Trash2 size={18} />
//                     </button>
//                   ) */}
//                 </div>

//                 <div className="p-6 space-y-6">
//                   <div className="flex flex-col md:flex-row items-center gap-4 p-4 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50/50">
//                     <FileText className="text-gray-400" size={24} />
//                     <div className="flex-1">
//                       <p className="text-sm font-bold">Upload Passport</p>
//                       <p className="text-[10px] text-gray-400 uppercase">
//                         PNG, JPG, PDF | &lt; 2MB
//                       </p>
//                     </div>
//                     <label className="bg-[#2A3982] text-white px-6 py-2 rounded-lg text-xs font-bold cursor-pointer uppercase tracking-widest">
//                       <Upload size={14} className="inline mr-2" /> Upload
//                       <input
//                         type="file"
//                         className="hidden"
//                         onChange={(e) =>
//                           handleInputChange(traveller.id, 'passportFile', e.target.files?.[0])
//                         }
//                       />
//                     </label>
//                   </div>

//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
//                     <div className="relative">
//                       <label className="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-gray-400 uppercase">
//                         First Name
//                       </label>
//                       <input
//                         type="text"
//                         value={traveller.firstName}
//                         onChange={(e) =>
//                           handleInputChange(traveller.id, 'firstName', e.target.value.toUpperCase())
//                         }
//                         className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold outline-none"
//                       />
//                     </div>

//                     <div className="relative">
//                       <label className="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-gray-400 uppercase">
//                         Last Name
//                       </label>
//                       <input
//                         type="text"
//                         value={traveller.lastName}
//                         onChange={(e) =>
//                           handleInputChange(traveller.id, 'lastName', e.target.value.toUpperCase())
//                         }
//                         className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold outline-none"
//                       />
//                     </div>

//                     <div className="flex items-center gap-6 px-3">
//                       <span className="text-[10px] font-bold text-gray-400 uppercase">Gender</span>
//                       <div className="flex gap-4">
//                         {['Male', 'Female'].map((g) => (
//                           <label key={g} className="flex items-center gap-2 cursor-pointer">
//                             <input
//                               type="radio"
//                               checked={traveller.gender === g}
//                               onChange={() => handleInputChange(traveller.id, 'gender', g)}
//                               className="w-4 h-4 text-[#2A3982]"
//                             />
//                             <span className="text-sm font-medium">{g}</span>
//                           </label>
//                         ))}
//                       </div>
//                     </div>

//                     <div className="relative">
//                       <label className="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-gray-400 uppercase">
//                         Date of Birth
//                       </label>
//                       <input
//                         type="date"
//                         value={traveller.dob}
//                         onChange={(e) => handleInputChange(traveller.id, 'dob', e.target.value)}
//                         className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold outline-none"
//                       />
//                     </div>

//                     <div className="relative">
//                       <label className="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-gray-400 uppercase">
//                         Passport Number
//                       </label>
//                       <input
//                         type="text"
//                         value={traveller.passportNumber}
//                         onChange={(e) =>
//                           handleInputChange(
//                             traveller.id,
//                             'passportNumber',
//                             e.target.value.toUpperCase(),
//                           )
//                         }
//                         className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold outline-none"
//                       />
//                     </div>

//                     <div className="relative">
//                       <label className="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-gray-400 uppercase">
//                         Nominee Name
//                       </label>
//                       <input
//                         type="text"
//                         value={traveller.nomineeName}
//                         onChange={(e) =>
//                           handleInputChange(traveller.id, 'nomineeName', e.target.value)
//                         }
//                         className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold outline-none"
//                       />
//                     </div>

//                     <div className="relative">
//                       <label className="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-gray-400 uppercase">
//                         Mobile
//                       </label>
//                       <input
//                         type="text"
//                         value={traveller.mobile}
//                         onChange={(e) => handleInputChange(traveller.id, 'mobile', e.target.value)}
//                         className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold outline-none"
//                       />
//                     </div>

//                     <div className="relative">
//                       <label className="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-gray-400 uppercase">
//                         Email
//                       </label>
//                       <input
//                         type="email"
//                         value={traveller.email}
//                         onChange={(e) => handleInputChange(traveller.id, 'email', e.target.value)}
//                         className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold outline-none"
//                       />
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             ))}

//             {/* <button
//               onClick={addTraveller}
//               className="text-blue-600 font-bold text-xs uppercase tracking-widest flex items-center gap-2 py-2"
//             >
//               <Plus size={16} /> Add Another Traveller
//             </button> */}

//             <div className="flex items-start gap-3 mt-8 bg-white p-4 rounded-xl border border-gray-100">
//               <input
//                 type="checkbox"
//                 checked={isAgreed}
//                 onChange={(e) => setIsAgreed(e.target.checked)}
//                 className="mt-1 w-4 h-4"
//               />
//               <p className="text-[11px] text-gray-500 font-medium">
//                 I confirm that all passengers are Indian nationals and agree to the{' '}
//                 <Link to="/terms-and-conditions" className="text-blue-600 underline cursor-pointer">
//                   T&C
//                 </Link>
//               </p>
//             </div>
//           </div>

//           <div className="lg:col-span-4 sticky top-6">
//             <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
//               <div className="bg-gray-50 p-4 border-b border-gray-100 font-bold text-sm text-gray-500">
//                 Plan Summary
//               </div>
//               <div className="p-4 space-y-6">
//                 <div className="grid grid-cols-2 gap-4">
//                   <div>
//                     <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Start Date</p>
//                     <p className="text-xs font-bold">{reviewData?.isq?.sd || 'N/A'}</p>
//                   </div>
//                   <div>
//                     <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">End Date</p>
//                     <p className="text-xs font-bold">{reviewData?.isq?.ed || 'N/A'}</p>
//                   </div>
//                 </div>
//                 <div className="border-t border-gray-100 pt-4">
//                   <p className="text-xs font-bold mb-3">
//                     Plan for: {travellers.length} Traveller(s)
//                   </p>
//                   <div className="border border-gray-200 rounded-xl p-3 bg-gray-50/50">
//                     <div className="flex justify-between items-start">
//                       <div>
//                         <div className="flex items-center gap-1">
//                           <span className="italic font-black text-[#2A3982] text-sm">Provider</span>
//                           <span className="text-xs font-bold text-yellow-600 uppercase">
//                             {selectedPlan.tier}
//                           </span>
//                         </div>
//                         <p className="text-[9px] font-bold text-gray-500 mt-1 uppercase">
//                           {selectedPlan.name}
//                         </p>
//                       </div>
//                       <div className="text-right">
//                         <p className="text-sm font-black">₹{selectedPlan.price.toLocaleString()}</p>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//                 <div className="flex justify-between items-center bg-[#F8F9FC] p-3 rounded-lg border-t-2 border-[#2A3982]">
//                   <p className="text-sm font-bold">Total Payable</p>
//                   <p className="text-lg font-black text-[#2A3982]">
//                     ₹{(selectedPlan.price * travellers.length).toLocaleString()}
//                   </p>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>

//         <div className="flex justify-between items-center mt-12 border-t border-gray-200 pt-8">
//           <button
//             onClick={() => navigate(-1)}
//             className="bg-gray-200 text-gray-700 px-10 py-3 rounded-lg font-black text-xs uppercase tracking-widest"
//           >
//             Back
//           </button>
//           <button
//             disabled={isProcessing}
//             onClick={handleFinalSubmit}
//             className="bg-[#2A3982] hover:bg-[#1a2557] text-white px-10 py-3 rounded-lg font-black text-xs uppercase tracking-widest flex items-center gap-2 shadow-lg"
//           >
//             {isProcessing ? <Loader2 className="animate-spin" size={16} /> : 'Continue to Payment'}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default KlarTravellerDossier;













































import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { ChevronLeft, Trash2, Upload, Plus, FileText, Loader2, ArrowLeft } from 'lucide-react';
import { bookInsurancePlan } from '@/api/insuranceService.api';

const calculateAgeAtEntry = (dob: string, startDate: string) => {
  const birthDate = new Date(dob);
  const policyStart = new Date(startDate);
  let age = policyStart.getFullYear() - birthDate.getFullYear();
  const m = policyStart.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && policyStart.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
};

interface TravellerData {
  id: number;
  firstName: string;
  lastName: string;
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
  const navigate = useNavigate();
  const location = useLocation();

  const { reviewData, selectedPlan, bookingId } = location.state || {};
  console.log('36 KlarTravellerDossier received reviewData:', reviewData);

  const [isProcessing, setIsProcessing] = useState(false);
  const [isAgreed, setIsAgreed] = useState(false);
  const [travellers, setTravellers] = useState<TravellerData[]>([]);

  const handleInputChange = (id: number, field: keyof TravellerData, value: any) => {
    setTravellers((prev) => prev.map((t) => (t.id === id ? { ...t, [field]: value } : t)));
  };

  const addTraveller = () => {
    setTravellers([
      ...travellers,
      {
        id: Date.now(),
        firstName: '',
        lastName: '',
        dob: '',
        gender: '',
        passportNumber: '',
        nomineeName: '',
        relationship: 'Legal Heir',
        mobile: '',
        email: '',
        passportFile: null,
      },
    ]);
  };

  React.useEffect(() => {
    const planInfo = reviewData?.iinfo?.pli?.[0]?.pi?.[0];
    console.log("68 KlarTravellerDossier planInfo on load:", planInfo);
    const reviewTravellers = planInfo?.iti || reviewData?.isq?.iti || [];
    console.log("71 KlarTravellerDossier reviewTravellers on load:", reviewTravellers);

    if (reviewTravellers.length > 0) {
      const initialTravellers = reviewTravellers.map((rev: any, index: number) => ({
        id: index + 1,
        firstName: '',
        lastName: '',
        dob: rev.dob || '', 
        gender: rev.gen === 'M' ? 'Male' : rev.gen === 'F' ? 'Female' : '',
        passportNumber: '',
        nomineeName: '',
        relationship: 'Legal Heir',
        mobile: '',
        email: '',
        passportFile: null,
      }));
      setTravellers(initialTravellers);
    }
  }, [reviewData]);

  const removeTraveller = (id: number) => {
    if (travellers.length > 1) {
      setTravellers(travellers.filter((t) => t.id !== id));
    }
  };

  const handleFinalSubmit = async () => {
    if (!isAgreed) {
      alert('Please confirm the declaration to continue.');
      return;
    }

    for (const t of travellers) {
      if (
        !t.firstName ||
        !t.lastName ||
        !t.dob ||
        !t.gender ||
        !t.passportNumber ||
        !t.nomineeName ||
        !t.mobile ||
        !t.email
      ) {
        alert('Please fill all mandatory fields for all travellers.');
        return;
      }
    }

    setIsProcessing(true);

    const planInfo = reviewData?.iinfo?.pli?.[0]?.pi?.[0];
    const plid = reviewData?.iinfo?.pli?.[0]?.plid;
    const reviewTravellers = planInfo?.iti || [];
    let totalAmountFromReview = 0;
    
    reviewTravellers.forEach((traveller: any) => {
      const fare = traveller?.fd?.ifc?.TF || traveller?.fd?.ifc?.SP || 0;
      totalAmountFromReview += fare;
    });

    const finalAmount = totalAmountFromReview || planInfo?.ptf || 0;

    if (travellers.length !== reviewTravellers.length) {
      alert(`Amount Mismatch: This plan was reviewed for ${reviewTravellers.length} traveller(s), but you are trying to book for ${travellers.length}. Please go back and search for the correct number of travellers.`);
      setIsProcessing(false);
      return;
    }

    try {
      console.log('--- Insurance Booking Debug ---');
      const payload = {
        bookingId: reviewData.bid || bookingId,
        ict: reviewData?.isq?.ict || 'International',
        paymentInfos: [
          {
            paymentMedium: 'WALLET',
            amount: finalAmount,
          },
        ],
        pli: [
          {
            plid: plid,
            pi: [
              {
                pid: planInfo?.pid,
                iti: travellers.map((t, index) => {
                  const reviewedAge = reviewData?.isq?.iti?.[index]?.age;
                  const calculatedAge = calculateAgeAtEntry(t.dob, reviewData?.isq?.sd);
                  
                  return {
                    id: index + 1,
                    dob: t.dob,
                    age: Number(reviewedAge || calculatedAge),
                    fn: t.firstName.trim().toUpperCase(),
                    ln: t.lastName.trim().toUpperCase(),
                    eid: t.email.trim(),
                    pnum: t.passportNumber.trim().toUpperCase(),
                    fd: planInfo?.iti?.[index]?.fd,
                    pincode: '500001',
                    gen: t.gender === 'Male' ? 'M' : 'F',
                    sc: { c: 'Higher Education' },
                    si: { n: 'Institute of Technology' },
                    ni: [
                      {
                        nn: t.nomineeName.trim(),
                        nr: t.relationship,
                      },
                    ],
                  };
                }),
              },
            ],
          },
        ],
        deliveryInfo: {
          emails: [travellers[0].email.trim()],
          contacts: [travellers[0].mobile.trim()],
        },
      };

      navigate('/insurance/payment', { 
        state: { 
          bookingPayload: payload,
          amount: finalAmount,
          selectedPlan: selectedPlan,
          reviewData: reviewData
        } 
      });
    } catch (error: any) {
      console.log('KlarTravellerDossier Preparation error:', error);
      alert('Something went wrong during preparation.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (!selectedPlan) {
    return <div className="p-20 text-center">Invalid Session. Please start a new search.</div>;
  }

  return (
    <div className="min-h-screen bg-[#F4F6F9] pb-20 font-sans text-[#1A2B3D]">
      {/* Klar Travels Header */}
      <header className="bg-white border-b border-gray-100 px-4 py-3 md:px-8 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-1">
            <span className="text-2xl font-black text-[#1E293B] tracking-tight">Klar</span>
            <span className="text-xs font-bold text-red-500 align-super bg-red-50 px-1 rounded">+ Travels</span>
          </div>
          
          <nav className="hidden md:flex items-center gap-1 bg-[#F1F5F9] p-1 rounded-full text-sm font-semibold text-gray-600">
            <button className="px-4 py-1.5 rounded-full flex items-center gap-1.5">✈ Flights</button>
            <button className="px-4 py-1.5 rounded-full flex items-center gap-1.5">🏨 Hotels</button>
            <button className="px-4 py-1.5 rounded-full flex items-center gap-1.5">📄 Visa</button>
            <button className="bg-white text-[#1A2B3D] px-5 py-1.5 rounded-full shadow-sm flex items-center gap-1.5 border border-gray-100">🛡 Insurance</button>
          </nav>

          <div className="flex items-center gap-2 border border-gray-200 rounded-full p-1.5 pr-3 hover:shadow-sm cursor-pointer">
            <div className="w-6 h-6 bg-slate-200 rounded-full flex items-center justify-center text-xs font-bold">☰</div>
            <div className="w-6 h-6 bg-slate-700 text-white rounded-full flex items-center justify-center text-xs font-bold">👤</div>
          </div>
        </div>
      </header>

      {/* Main Title Banner */}
      <section className="bg-[#1D2B6B] text-white px-4 py-6 md:px-8 md:py-8 shadow-inner">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-xl md:text-2xl font-bold tracking-normal">Passenger Details</h1>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-6 md:py-8">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-1.5 text-xs text-gray-500 mb-6">
          <ArrowLeft size={14} className="text-gray-400 cursor-pointer" onClick={() => navigate(-1)} />
          <span onClick={() => navigate('/')} className="hover:text-[#1D2B6B] transition cursor-pointer">Home</span>
          <span className="text-gray-300">›</span>
          <span onClick={() => navigate(-1)} className="hover:text-[#1D2B6B] transition cursor-pointer">Select insurance</span>
          <span className="text-gray-300">›</span>
          <span className="text-gray-800 font-medium">Add Traveller details</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Form Content Pillar */}
          <div className="lg:col-span-8 space-y-6">
            {travellers.map((traveller, index) => {
              const currentAge = traveller.dob ? calculateAgeAtEntry(traveller.dob, reviewData?.isq?.sd || new Date().toISOString()) : '22';
              return (
                <div key={traveller.id} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                  {/* Card Header Accordion style */}
                  <div className="bg-[#F8FAFC] px-5 py-3.5 flex justify-between items-center border-b border-gray-200/80">
                    <h2 className="font-bold text-xs md:text-sm text-gray-800 tracking-wide">
                      Traveller {index + 1} <span className="text-gray-400 font-normal mx-1">|</span> <span className="text-gray-500 font-medium text-xs">{currentAge} Yrs</span>
                    </h2>
                    {index > 0 && (
                      <button onClick={() => removeTraveller(traveller.id)} className="text-gray-400 hover:text-red-500 transition">
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>

                  <div className="p-5 md:p-6 space-y-6">
                    {/* Passport Drag & Drop Upload Container */}
                    <div className="flex flex-col sm:flex-row items-center gap-4 p-4 border border-dashed border-gray-300 rounded-lg bg-[#FAFBFD]">
                      <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400 shrink-0">
                        <FileText size={20} />
                      </div>
                      <div className="flex-1 text-center sm:text-left">
                        <p className="text-xs font-bold text-gray-700">Upload Passport</p>
                        <p className="text-[10px] text-gray-400 font-medium mt-0.5">PNG, JPG, PDF | Size &lt; 2MB</p>
                      </div>
                      <label className="bg-[#1D2B6B] hover:bg-[#152052] text-white px-5 py-2 rounded text-[11px] font-bold cursor-pointer tracking-wider flex items-center gap-1.5 transition uppercase shadow-sm">
                        <Upload size={13} /> Upload
                        <input
                          type="file"
                          className="hidden"
                          onChange={(e) => handleInputChange(traveller.id, 'passportFile', e.target.files?.[0])}
                        />
                      </label>
                    </div>

                    {/* Integrated Form Matrix */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-5">
                      {/* Name input - matching figma single row layout placeholder */}
                      <div className="relative border border-gray-300 rounded focus-within:border-[#1D2B6B] transition-colors bg-white px-3 py-2">
                        <label className="absolute -top-2 left-2 bg-white px-1 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                          Name
                        </label>
                        <input
                          type="text"
                          placeholder="ROHAN SHARMA"
                          value={`${traveller.firstName} ${traveller.lastName}`.trim()}
                          onChange={(e) => {
                            const names = e.target.value.split(' ');
                            handleInputChange(traveller.id, 'firstName', names[0] || '');
                            handleInputChange(traveller.id, 'lastName', names.slice(1).join(' ') || '');
                          }}
                          className="w-full text-xs font-bold text-gray-800 uppercase outline-none pt-0.5"
                        />
                      </div>

                      {/* Gender Row Block */}
                      <div className="flex items-center gap-4 px-1 min-h-[42px]">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider min-w-[50px]">Gender</span>
                        <div className="flex gap-6">
                          {['Male', 'Female'].map((g) => (
                            <label key={g} className="flex items-center gap-2 cursor-pointer group">
                              <input
                                type="radio"
                                name={`gender-${traveller.id}`}
                                checked={traveller.gender === g}
                                onChange={() => handleInputChange(traveller.id, 'gender', g)}
                                className="w-4 h-4 text-[#1D2B6B] border-gray-300 focus:ring-0"
                              />
                              <span className="text-xs font-bold text-gray-700 group-hover:text-black">{g}</span>
                            </label>
                          ))}
                        </div>
                      </div>

                      {/* Date of Birth Field */}
                      <div className="relative border border-gray-300 rounded focus-within:border-[#1D2B6B] transition-colors bg-white px-3 py-2">
                        <label className="absolute -top-2 left-2 bg-white px-1 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                          Date of Birth
                        </label>
                        <input
                          type="text"
                          placeholder="DD/MM/YYYY"
                          value={traveller.dob}
                          onChange={(e) => handleInputChange(traveller.id, 'dob', e.target.value)}
                          className="w-full text-xs font-bold text-gray-800 outline-none pt-0.5"
                        />
                      </div>

                      {/* Passport Number Input */}
                      <div className="relative border border-gray-300 rounded focus-within:border-[#1D2B6B] transition-colors bg-white px-3 py-2">
                        <label className="absolute -top-2 left-2 bg-white px-1 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                          Passport Number
                        </label>
                        <input
                          type="text"
                          placeholder="XXXXXXXX"
                          value={traveller.passportNumber}
                          onChange={(e) => handleInputChange(traveller.id, 'passportNumber', e.target.value.toUpperCase())}
                          className="w-full text-xs font-bold text-gray-800 uppercase tracking-wider outline-none pt-0.5"
                        />
                      </div>

                      {/* Nominee Input */}
                      <div className="relative border border-gray-300 rounded focus-within:border-[#1D2B6B] transition-colors bg-white px-3 py-2">
                        <label className="absolute -top-2 left-2 bg-white px-1 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                          Nominee Name
                        </label>
                        <input
                          type="text"
                          placeholder="Legal Heir"
                          value={traveller.nomineeName}
                          onChange={(e) => handleInputChange(traveller.id, 'nomineeName', e.target.value)}
                          className="w-full text-xs font-bold text-gray-800 outline-none pt-0.5"
                        />
                      </div>

                      {/* Relationship Dropdown Selection */}
                      <div className="relative border border-gray-300 rounded focus-within:border-[#1D2B6B] transition-colors bg-white px-3 py-2">
                        <label className="absolute -top-2 left-2 bg-white px-1 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                          Relationship
                        </label>
                        <select
                          value={traveller.relationship}
                          onChange={(e) => handleInputChange(traveller.id, 'relationship', e.target.value)}
                          className="w-full text-xs font-bold text-gray-800 bg-transparent outline-none pt-0.5 appearance-none cursor-pointer"
                        >
                          <option value="Legal Heir">Legal Heir</option>
                          <option value="Spouse">Spouse</option>
                          <option value="Parent">Parent</option>
                          <option value="Child">Child</option>
                        </select>
                        <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-gray-400">
                          ▼
                        </div>
                      </div>

                      {/* Mobile Number Input */}
                      <div className="relative border border-gray-300 rounded focus-within:border-[#1D2B6B] transition-colors bg-white px-3 py-2">
                        <label className="absolute -top-2 left-2 bg-white px-1 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                          Mobile Number
                        </label>
                        <input
                          type="tel"
                          placeholder="+91 XXXXXXXXXX"
                          value={traveller.mobile}
                          onChange={(e) => handleInputChange(traveller.id, 'mobile', e.target.value)}
                          className="w-full text-xs font-bold text-gray-800 outline-none pt-0.5"
                        />
                      </div>

                      {/* Email ID input */}
                      <div className="relative border border-gray-300 rounded focus-within:border-[#1D2B6B] transition-colors bg-white px-3 py-2">
                        <label className="absolute -top-2 left-2 bg-white px-1 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                          Email ID
                        </label>
                        <input
                          type="email"
                          placeholder="test@gmail.com"
                          value={traveller.email}
                          onChange={(e) => handleInputChange(traveller.id, 'email', e.target.value)}
                          className="w-full text-xs font-bold text-gray-800 outline-none pt-0.5"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Dynamic Add Traveller Trigger Button */}
            <button
              onClick={addTraveller}
              className="text-[#1D2B6B] hover:text-[#141E4B] font-bold text-xs uppercase tracking-wider flex items-center gap-1 py-1 transition mt-2"
            >
              <Plus size={14} className="stroke-[3px]" /> Add Another Traveller
            </button>

            {/* Terms and Conditions Confirmation Area */}
            <div className="flex items-start gap-3 bg-white p-4 rounded-lg border border-gray-200 mt-6 shadow-sm">
              <input
                type="checkbox"
                checked={isAgreed}
                onChange={(e) => setIsAgreed(e.target.checked)}
                className="mt-0.5 w-4 h-4 text-[#1D2B6B] border-gray-300 rounded focus:ring-0 cursor-pointer"
              />
              <p className="text-[11px] text-gray-500 leading-normal font-medium">
                I confirm that all passengers are Indian nationals between 0 to 70 years of age, have authorised me to add Insurance, and agree to the{' '}
                <Link to="/terms-and-conditions" className="text-blue-600 font-semibold hover:underline">
                  T&C
                </Link>
              </p>
            </div>
          </div>

          {/* Right Sidebar Layout: Plan Breakdown Panel */}
          <div className="lg:col-span-4 lg:sticky lg:top-6 space-y-6">
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="bg-[#F8FAFC] px-4 py-3 border-b border-gray-200 font-bold text-xs text-gray-500 uppercase tracking-wider">
                Plan Summary
              </div>
              
              <div className="p-4 space-y-4">
                {/* Meta Matrix Grid */}
                <div className="grid grid-cols-3 gap-2 pb-4 border-b border-gray-100">
                  <div>
                    <p className="text-[9px] font-bold text-gray-400 uppercase tracking-wide mb-0.5">Destination</p>
                    <p className="text-xs font-bold text-gray-800">Spain</p>
                  </div>
                  <div>
                    <p className="text-[9px] font-bold text-gray-400 uppercase tracking-wide mb-0.5">Start Date</p>
                    <p className="text-xs font-bold text-gray-800">{reviewData?.isq?.sd || 'Nov 16, 2026'}</p>
                  </div>
                  <div>
                    <p className="text-[9px] font-bold text-gray-400 uppercase tracking-wide mb-0.5">End Date</p>
                    <p className="text-xs font-bold text-gray-800">{reviewData?.isq?.ed || 'Nov 25, 2026'}</p>
                  </div>
                </div>

                {/* Plan Metadata badge mapping */}
                <div className="pt-1">
                  <div className="flex justify-between items-center mb-2">
                    <p className="text-xs font-bold text-gray-800">
                      Plan for: Traveller 1 <span className="text-gray-400 font-normal">|</span> 22 yrs
                    </p>
                    <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Price</span>
                  </div>

                  {/* Klar Gold Plus Premium UI Card component */}
                  <div className="border border-yellow-200 rounded-lg p-3 bg-gradient-to-r from-amber-50/70 to-orange-50/30 flex justify-between items-center relative overflow-hidden">
                    <div>
                      <div className="flex items-center gap-1">
                        <span className="text-sm font-black text-[#1D2B6B] italic tracking-tighter">Klar</span>
                        <span className="text-[10px] font-extrabold text-amber-600 bg-amber-100/80 px-1.5 py-0.5 rounded uppercase tracking-wider scale-90 origin-left">
                          {selectedPlan.tier || 'Gold Plus'}
                        </span>
                      </div>
                      <p className="text-[9px] font-semibold text-slate-500 mt-1">
                        24/7 Assistance | $100,000 Travel Cover
                      </p>
                    </div>
                    
                    <div className="text-right shrink-0">
                      <p className="text-sm font-black text-slate-900">₹{selectedPlan.price?.toLocaleString() || '2,025'}</p>
                      <p className="text-[8px] text-gray-400 font-medium">Inc. Gst</p>
                      <div className="mt-1 bg-green-100 text-green-700 text-[8px] font-extrabold px-1.5 py-0.5 rounded-full inline-flex items-center gap-0.5">
                        🪙 EARN ₹200*
                      </div>
                    </div>
                  </div>
                </div>

                {/* Main Total Footer Section */}
                <div className="flex justify-between items-center bg-[#F8FAFC] px-3 py-3 rounded-lg border border-gray-200/60 mt-2">
                  <span className="text-xs font-bold text-gray-700 flex items-center gap-1 cursor-pointer">
                    Total <span className="text-[10px] text-gray-400">▼</span>
                  </span>
                  <span className="text-sm font-black text-slate-900">
                    ₹{(selectedPlan.price * (travellers.length || 1)).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Global Footer Navigation Buttons */}
        <div className="flex justify-start gap-4 items-center mt-8 border-t border-gray-200 pt-6">
          <button
            onClick={() => navigate(-1)}
            className="border border-[#1D2B6B] text-[#1D2B6B] hover:bg-gray-50 px-10 py-2.5 rounded font-bold text-xs uppercase tracking-widest min-w-[120px] transition"
          >
            Back
          </button>
          <button
            disabled={isProcessing}
            onClick={handleFinalSubmit}
            className="bg-[#1D2B6B] hover:bg-[#152052] text-white px-10 py-2.5 rounded font-bold text-xs uppercase tracking-widest min-w-[140px] flex items-center justify-center gap-2 shadow-sm transition"
          >
            {isProcessing ? <Loader2 className="animate-spin" size={14} /> : 'Continue'}
          </button>
        </div>

        {/* Informative Disclaimers Section */}
        <div className="mt-10 bg-white border border-gray-200 rounded-lg p-5 shadow-sm max-w-4xl">
          <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider mb-2">Disclaimers :</h3>
          <ul className="list-disc pl-4 space-y-1.5 text-[11px] text-gray-500 font-medium leading-relaxed">
            <li>Agent earnings are on non-insurance products</li>
            <li>Insurance is through a group master policy with Aditya Birla Health Insurance.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default KlarTravellerDossier;