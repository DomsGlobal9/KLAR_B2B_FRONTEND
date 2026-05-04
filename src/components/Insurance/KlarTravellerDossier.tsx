import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronLeft, Trash2, Upload, Plus, FileText, Loader2 } from 'lucide-react';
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
  console.log('36 KlarTravellerDossier received reviewData:', bookingId);

  const [isProcessing, setIsProcessing] = useState(false);
  const [isAgreed, setIsAgreed] = useState(false);
  const [travellers, setTravellers] = useState<TravellerData[]>([
    {
      id: 1,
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
      console.log('Review ITI:', reviewData?.isq?.iti);
      console.log('Travelers Input:', travellers);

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
                  
                  console.log(`Traveller ${index + 1}: Reviewed Age=${reviewedAge}, Calculated Age=${calculatedAge}`);

                  // If there is a mismatch, TripJack WILL reject it.
                  if (reviewedAge !== undefined && Number(reviewedAge) !== calculatedAge) {
                    console.warn(`Age mismatch for traveller ${index + 1}. Review: ${reviewedAge}, Input: ${calculatedAge}`);
                  }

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

      console.log('Final Booking Payload:', payload);
      
      // Navigate to payment page with the payload to be booked after payment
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
  console.log('179 KlarTravellerDossier Booking Payload:', reviewData.bid);
  // console.log('180 KlarTravellerDossier Review Plan Info:', planInfo);

  if (!selectedPlan) {
    return <div className="p-20 text-center">Invalid Session. Please start a new search.</div>;
  }

  return (
    <div className="min-h-screen bg-[#F3F5F7] pb-20 font-sans text-[#1A2B3D]">
      <header className="bg-[#2A3982] text-white p-4 md:p-6 shadow-lg">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Passenger Details</h1>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <nav className="flex items-center gap-2 text-xs md:text-sm text-gray-500 mb-8">
          <ChevronLeft size={16} />
          <span onClick={() => navigate('/')} className="hover:underline cursor-pointer">
            Home
          </span>
          <span>&gt;</span>
          <span className="text-blue-700 font-semibold">Add Traveller details</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-6">
            {travellers.map((traveller, index) => (
              <div
                key={traveller.id}
                className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden"
              >
                <div className="bg-gray-50 px-6 py-3 flex justify-between items-center border-b border-gray-100">
                  <h2 className="font-bold text-sm uppercase tracking-wider text-gray-600">
                    Traveller {index + 1}
                  </h2>
                  {/* index > 0 && (
                    <button
                      onClick={() => removeTraveller(traveller.id)}
                      className="text-gray-400 hover:text-red-500"
                    >
                      <Trash2 size={18} />
                    </button>
                  ) */}
                </div>

                <div className="p-6 space-y-6">
                  <div className="flex flex-col md:flex-row items-center gap-4 p-4 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50/50">
                    <FileText className="text-gray-400" size={24} />
                    <div className="flex-1">
                      <p className="text-sm font-bold">Upload Passport</p>
                      <p className="text-[10px] text-gray-400 uppercase">
                        PNG, JPG, PDF | &lt; 2MB
                      </p>
                    </div>
                    <label className="bg-[#2A3982] text-white px-6 py-2 rounded-lg text-xs font-bold cursor-pointer uppercase tracking-widest">
                      <Upload size={14} className="inline mr-2" /> Upload
                      <input
                        type="file"
                        className="hidden"
                        onChange={(e) =>
                          handleInputChange(traveller.id, 'passportFile', e.target.files?.[0])
                        }
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                    <div className="relative">
                      <label className="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-gray-400 uppercase">
                        First Name
                      </label>
                      <input
                        type="text"
                        value={traveller.firstName}
                        onChange={(e) =>
                          handleInputChange(traveller.id, 'firstName', e.target.value.toUpperCase())
                        }
                        className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold outline-none"
                      />
                    </div>

                    <div className="relative">
                      <label className="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-gray-400 uppercase">
                        Last Name
                      </label>
                      <input
                        type="text"
                        value={traveller.lastName}
                        onChange={(e) =>
                          handleInputChange(traveller.id, 'lastName', e.target.value.toUpperCase())
                        }
                        className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold outline-none"
                      />
                    </div>

                    <div className="flex items-center gap-6 px-3">
                      <span className="text-[10px] font-bold text-gray-400 uppercase">Gender</span>
                      <div className="flex gap-4">
                        {['Male', 'Female'].map((g) => (
                          <label key={g} className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="radio"
                              checked={traveller.gender === g}
                              onChange={() => handleInputChange(traveller.id, 'gender', g)}
                              className="w-4 h-4 text-[#2A3982]"
                            />
                            <span className="text-sm font-medium">{g}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="relative">
                      <label className="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-gray-400 uppercase">
                        Date of Birth
                      </label>
                      <input
                        type="date"
                        value={traveller.dob}
                        onChange={(e) => handleInputChange(traveller.id, 'dob', e.target.value)}
                        className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold outline-none"
                      />
                    </div>

                    <div className="relative">
                      <label className="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-gray-400 uppercase">
                        Passport Number
                      </label>
                      <input
                        type="text"
                        value={traveller.passportNumber}
                        onChange={(e) =>
                          handleInputChange(
                            traveller.id,
                            'passportNumber',
                            e.target.value.toUpperCase(),
                          )
                        }
                        className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold outline-none"
                      />
                    </div>

                    <div className="relative">
                      <label className="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-gray-400 uppercase">
                        Nominee Name
                      </label>
                      <input
                        type="text"
                        value={traveller.nomineeName}
                        onChange={(e) =>
                          handleInputChange(traveller.id, 'nomineeName', e.target.value)
                        }
                        className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold outline-none"
                      />
                    </div>

                    <div className="relative">
                      <label className="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-gray-400 uppercase">
                        Mobile
                      </label>
                      <input
                        type="text"
                        value={traveller.mobile}
                        onChange={(e) => handleInputChange(traveller.id, 'mobile', e.target.value)}
                        className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold outline-none"
                      />
                    </div>

                    <div className="relative">
                      <label className="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-gray-400 uppercase">
                        Email
                      </label>
                      <input
                        type="email"
                        value={traveller.email}
                        onChange={(e) => handleInputChange(traveller.id, 'email', e.target.value)}
                        className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* <button
              onClick={addTraveller}
              className="text-blue-600 font-bold text-xs uppercase tracking-widest flex items-center gap-2 py-2"
            >
              <Plus size={16} /> Add Another Traveller
            </button> */}

            <div className="flex items-start gap-3 mt-8 bg-white p-4 rounded-xl border border-gray-100">
              <input
                type="checkbox"
                checked={isAgreed}
                onChange={(e) => setIsAgreed(e.target.checked)}
                className="mt-1 w-4 h-4"
              />
              <p className="text-[11px] text-gray-500 font-medium">
                I confirm that all passengers are Indian nationals and agree to the{' '}
                <span className="text-blue-600 underline cursor-pointer">T&C</span>
              </p>
            </div>
          </div>

          <div className="lg:col-span-4 sticky top-6">
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="bg-gray-50 p-4 border-b border-gray-100 font-bold text-sm text-gray-500">
                Plan Summary
              </div>
              <div className="p-4 space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Start Date</p>
                    <p className="text-xs font-bold">{reviewData?.isq?.sd || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">End Date</p>
                    <p className="text-xs font-bold">{reviewData?.isq?.ed || 'N/A'}</p>
                  </div>
                </div>
                <div className="border-t border-gray-100 pt-4">
                  <p className="text-xs font-bold mb-3">
                    Plan for: {travellers.length} Traveller(s)
                  </p>
                  <div className="border border-gray-200 rounded-xl p-3 bg-gray-50/50">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-1">
                          <span className="italic font-black text-[#2A3982] text-sm">Provider</span>
                          <span className="text-xs font-bold text-yellow-600 uppercase">
                            {selectedPlan.tier}
                          </span>
                        </div>
                        <p className="text-[9px] font-bold text-gray-500 mt-1 uppercase">
                          {selectedPlan.name}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-black">₹{selectedPlan.price.toLocaleString()}</p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex justify-between items-center bg-[#F8F9FC] p-3 rounded-lg border-t-2 border-[#2A3982]">
                  <p className="text-sm font-bold">Total Payable</p>
                  <p className="text-lg font-black text-[#2A3982]">
                    ₹{(selectedPlan.price * travellers.length).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-between items-center mt-12 border-t border-gray-200 pt-8">
          <button
            onClick={() => navigate(-1)}
            className="bg-gray-200 text-gray-700 px-10 py-3 rounded-lg font-black text-xs uppercase tracking-widest"
          >
            Back
          </button>
          <button
            disabled={isProcessing}
            onClick={handleFinalSubmit}
            className="bg-[#2A3982] hover:bg-[#1a2557] text-white px-10 py-3 rounded-lg font-black text-xs uppercase tracking-widest flex items-center gap-2 shadow-lg"
          >
            {isProcessing ? <Loader2 className="animate-spin" size={16} /> : 'Continue to Payment'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default KlarTravellerDossier;




















// import React, { useState } from 'react';
// import { useNavigate, useLocation } from 'react-router-dom';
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

//   const [isProcessing, setIsProcessing] = useState(false);
//   const [isAgreed, setIsAgreed] = useState(false);
//   const [travellers, setTravellers] = useState<TravellerData[]>([
//     {
//       id: 1,
//       firstName: '',
//       lastName: '',
//       dob: '',
//       gender: '',
//       passportNumber: '',
//       nomineeName: '',
//       relationship: 'Legal Heir',
//       mobile: '',
//       email: '',
//       passportFile: null,
//     },
//   ]);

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
//     const reviewTravellers = planInfo?.iti || [];

//     console.log('=== REVIEW DATA ===');
//     console.log('Review travellers:', JSON.stringify(reviewTravellers, null, 2));

//     // Calculate exact total from fd objects (preserve decimals)
//     let totalAmountFromReview = 0;

//     reviewTravellers.forEach((traveller: any, index: number) => {
//       const fd = traveller?.fd;
//       if (fd?.ifc?.SP) {
//         totalAmountFromReview += fd.ifc.SP;
//         console.log(`Traveller ${index + 1} SP:`, fd.ifc.SP);
//       } else if (fd?.ifc?.TF) {
//         totalAmountFromReview += fd.ifc.TF;
//         console.log(`Traveller ${index + 1} TF:`, fd.ifc.TF);
//       }
//     });

//     console.log('Total from review (exact):', totalAmountFromReview);

//     // Calculate per traveller amount (preserve exact decimal)
//     const perTravellerAmount = totalAmountFromReview / (reviewTravellers.length || 1);

//     // Calculate final amount (preserve exact decimal)
//     const finalAmount = perTravellerAmount * travellers.length;

//     console.log('Per traveller amount:', perTravellerAmount);
//     console.log('Number of travellers:', travellers.length);
//     console.log('Final amount (exact):', finalAmount);

//     try {
//       // Build ITI array with EXACT fd from review
//       const itiWithPricing = travellers.map((t, index) => {
//         const reviewTraveller = reviewTravellers[index] || reviewTravellers[0];

//         // CRITICAL: Copy the EXACT fd object as-is
//         const fareDetails = reviewTraveller?.fd ? { ...reviewTraveller.fd } : null;

//         return {
//           id: index + 1,
//           dob: t.dob,
//           age: Number(calculateAgeAtEntry(t.dob, reviewData?.isq?.sd)),
//           fn: t.firstName.trim().toUpperCase(),
//           ln: t.lastName.trim().toUpperCase(),
//           eid: t.email.trim(),
//           pnum: t.mobile.trim(),
//           pincode: '500001',
//           gen: t.gender === 'Male' ? 'M' : 'F',
//           sc: { c: 'Higher Education' },
//           si: { n: 'Institute of Technology' },
//           ni: [
//             {
//               nn: t.nomineeName.trim(),
//               nr: 'Legal Heir',
//             },
//           ],
//           ...(fareDetails && { fd: fareDetails }),
//         };
//       });

//       const payload = {
//         bookingId: bookingId,
//         sd: reviewData?.isq?.sd,
//         ed: reviewData?.isq?.ed,
//         paymentInfos: [
//           {
//             paymentMedium: 'WALLET',
//             amount: finalAmount, // Send EXACT amount, don't round
//           },
//         ],
//         pli: [
//           {
//             plid: selectedPlan?.plid,
//             pi: [
//               {
//                 pid: selectedPlan?.id,
//                 iti: itiWithPricing,
//               },
//             ],
//           },
//         ],
//         deliveryInfo: {
//           emails: [travellers[0].email.trim()],
//           contacts: [travellers[0].mobile.trim()],
//         },
//       };

//       console.log('=== FINAL PAYLOAD ===');
//       console.log('Payment amount (exact):', payload.paymentInfos[0].amount);
//       console.log('Payment amount type:', typeof payload.paymentInfos[0].amount);
//       console.log('Full Payload:', JSON.stringify(payload, null, 2));

//       const response = await bookInsurancePlan(payload);
//       console.log('Booking Response:', response);

//       if (response.status) {
//         navigate('/insurance/payment', { state: { bookingResponse: response } });
//       } else {
//         alert(response.message || 'Booking failed.');
//       }
//     } catch (error: any) {
//       console.error('Booking error:', error);

//       if (error.response?.data) {
//         console.error('Error response:', JSON.stringify(error.response.data, null, 2));
//       }

//       const errorMessage = error.response?.data?.message ||
//                           error.response?.data?.details?.errors?.[0]?.message ||
//                           error.response?.data?.errors?.[0]?.message ||
//                           'Something went wrong during booking.';
//       alert(errorMessage);
//     } finally {
//       setIsProcessing(false);
//     }
//   };

//   if (!selectedPlan || !reviewData) {
//     return <div className="p-20 text-center">Invalid Session. Please start a new search.</div>;
//   }

//   // Calculate display price (rounded for UI only)
//   const planInfo = reviewData?.iinfo?.pli?.[0]?.pi?.[0];
//   const reviewTravellers = planInfo?.iti || [];
//   let reviewTotal = 0;

//   reviewTravellers.forEach((traveller: any) => {
//     if (traveller?.fd?.ifc?.SP) {
//       reviewTotal += traveller.fd.ifc.SP;
//     } else if (traveller?.fd?.ifc?.TF) {
//       reviewTotal += traveller.fd.ifc.TF;
//     }
//   });

//   const perTravellerDisplay = reviewTotal / (reviewTravellers.length || 1);
//   const totalDisplay = perTravellerDisplay * travellers.length;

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
//                   {index > 0 && (
//                     <button
//                       onClick={() => removeTraveller(traveller.id)}
//                       className="text-gray-400 hover:text-red-500"
//                     >
//                       <Trash2 size={18} />
//                     </button>
//                   )}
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
//                         className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold outline-none focus:border-[#2A3982] focus:ring-1 focus:ring-[#2A3982]"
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
//                         className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold outline-none focus:border-[#2A3982] focus:ring-1 focus:ring-[#2A3982]"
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
//                         className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold outline-none focus:border-[#2A3982] focus:ring-1 focus:ring-[#2A3982]"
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
//                         className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold outline-none focus:border-[#2A3982] focus:ring-1 focus:ring-[#2A3982]"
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
//                         className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold outline-none focus:border-[#2A3982] focus:ring-1 focus:ring-[#2A3982]"
//                       />
//                     </div>

//                     <div className="relative">
//                       <label className="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-gray-400 uppercase">
//                         Mobile
//                       </label>
//                       <input
//                         type="tel"
//                         value={traveller.mobile}
//                         onChange={(e) => handleInputChange(traveller.id, 'mobile', e.target.value)}
//                         className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold outline-none focus:border-[#2A3982] focus:ring-1 focus:ring-[#2A3982]"
//                       />
//                     </div>

//                     <div className="relative">
//                       <label className="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-gray-400 uppercase">
//                         Email
//                       </label>
//                       <input
//                         type="email"
//                         value={traveller.email}
//                         onChange={(e) =>
//                           handleInputChange(traveller.id, 'email', e.target.value)
//                         }
//                         className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold outline-none focus:border-[#2A3982] focus:ring-1 focus:ring-[#2A3982]"
//                       />
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             ))}

//             <button
//               onClick={addTraveller}
//               className="text-blue-600 font-bold text-xs uppercase tracking-widest flex items-center gap-2 py-2"
//             >
//               <Plus size={16} /> Add Another Traveller
//             </button>

//             <div className="flex items-start gap-3 mt-8 bg-white p-4 rounded-xl border border-gray-100">
//               <input
//                 type="checkbox"
//                 checked={isAgreed}
//                 onChange={(e) => setIsAgreed(e.target.checked)}
//                 className="mt-1 w-4 h-4"
//               />
//               <p className="text-[11px] text-gray-500 font-medium">
//                 I confirm that all passengers are Indian nationals and agree to the{' '}
//                 <span className="text-blue-600 underline cursor-pointer">T&C</span>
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
//                         <p className="text-[10px] text-gray-500 mt-1">
//                           ₹{Math.round(perTravellerDisplay).toLocaleString()} per traveller
//                         </p>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//                 <div className="flex justify-between items-center bg-[#F8F9FC] p-3 rounded-lg border-t-2 border-[#2A3982]">
//                   <p className="text-sm font-bold">Total Payable</p>
//                   <p className="text-lg font-black text-[#2A3982]">
//                     ₹{Math.round(totalDisplay).toLocaleString()}
//                   </p>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>

//         <div className="flex justify-between items-center mt-12 border-t border-gray-200 pt-8">
//           <button
//             onClick={() => navigate(-1)}
//             className="bg-gray-200 text-gray-700 px-10 py-3 rounded-lg font-black text-xs uppercase tracking-widest hover:bg-gray-300 transition-colors"
//           >
//             Back
//           </button>
//           <button
//             disabled={isProcessing}
//             onClick={handleFinalSubmit}
//             className="bg-[#2A3982] hover:bg-[#1a2557] disabled:opacity-50 disabled:cursor-not-allowed text-white px-10 py-3 rounded-lg font-black text-xs uppercase tracking-widest flex items-center gap-2 shadow-lg transition-all"
//           >
//             {isProcessing ? <Loader2 className="animate-spin" size={16} /> : 'Continue to Payment'}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default KlarTravellerDossier;

// import React, { useState } from 'react';
// import { useNavigate, useLocation } from 'react-router-dom';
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

//   const [isProcessing, setIsProcessing] = useState(false);
//   const [isAgreed, setIsAgreed] = useState(false);
//   const [travellers, setTravellers] = useState<TravellerData[]>([
//     {
//       id: 1,
//       firstName: '',
//       lastName: '',
//       dob: '',
//       gender: '',
//       passportNumber: '',
//       nomineeName: '',
//       relationship: 'Legal Heir',
//       mobile: '',
//       email: '',
//       passportFile: null,
//     },
//   ]);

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
//     const reviewTravellers = planInfo?.iti || [];

//     console.log('=== REVIEW DATA ===');
//     console.log('Review travellers:', JSON.stringify(reviewTravellers, null, 2));

//     // Calculate exact total from fd objects (preserve decimals)
//     let totalAmountFromReview = 0;

//     reviewTravellers.forEach((traveller: any, index: number) => {
//       const fd = traveller?.fd;
//       if (fd?.ifc?.SP) {
//         totalAmountFromReview += fd.ifc.SP;
//         console.log(`Traveller ${index + 1} SP:`, fd.ifc.SP);
//       } else if (fd?.ifc?.TF) {
//         totalAmountFromReview += fd.ifc.TF;
//         console.log(`Traveller ${index + 1} TF:`, fd.ifc.TF);
//       }
//     });

//     console.log('Total from review (exact):', totalAmountFromReview);

//     // Calculate per traveller amount (preserve exact decimal)
//     const perTravellerAmount = totalAmountFromReview / (reviewTravellers.length || 1);

//     // Calculate final amount (preserve exact decimal)
//     let finalAmount = perTravellerAmount * travellers.length;

//     // CRITICAL FIX: TripJack expects integer amount (no decimals)
//     // Convert to integer by rounding to nearest whole number
//     finalAmount = Math.round(finalAmount);

//     console.log('Per traveller amount:', perTravellerAmount);
//     console.log('Number of travellers:', travellers.length);
//     console.log('Final amount (rounded to integer):', finalAmount);

//     try {
//       // Build ITI array with EXACT fd from review
//       const itiWithPricing = travellers.map((t, index) => {
//         const reviewTraveller = reviewTravellers[index] || reviewTravellers[0];

//         // CRITICAL: Copy the EXACT fd object as-is
//         const fareDetails = reviewTraveller?.fd ? { ...reviewTraveller.fd } : null;

//         return {
//           id: index + 1,
//           dob: t.dob,
//           age: Number(calculateAgeAtEntry(t.dob, reviewData?.isq?.sd)),
//           fn: t.firstName.trim().toUpperCase(),
//           ln: t.lastName.trim().toUpperCase(),
//           eid: t.email.trim(),
//           pnum: t.mobile.trim(),
//           pincode: '500001',
//           gen: t.gender === 'Male' ? 'M' : 'F',
//           sc: { c: 'Higher Education' },
//           si: { n: 'Institute of Technology' },
//           ni: [
//             {
//               nn: t.nomineeName.trim(),
//               nr: 'Legal Heir',
//             },
//           ],
//           ...(fareDetails && { fd: fareDetails }),
//         };
//       });

//       const payload = {
//         bookingId: bookingId,
//         sd: reviewData?.isq?.sd,
//         ed: reviewData?.isq?.ed,
//         paymentInfos: [
//           {
//             paymentMedium: 'WALLET',
//             amount: finalAmount, // Send ROUNDED integer amount
//           },
//         ],
//         pli: [
//           {
//             plid: selectedPlan?.plid,
//             pi: [
//               {
//                 pid: selectedPlan?.id,
//                 iti: itiWithPricing,
//               },
//             ],
//           },
//         ],
//         deliveryInfo: {
//           emails: [travellers[0].email.trim()],
//           contacts: [travellers[0].mobile.trim()],
//         },
//       };

//       console.log('=== FINAL PAYLOAD ===');
//       console.log('Payment amount (integer):', payload.paymentInfos[0].amount);
//       console.log('Payment amount type:', typeof payload.paymentInfos[0].amount);
//       console.log('Full Payload:', JSON.stringify(payload, null, 2));

//       const response = await bookInsurancePlan(payload);
//       console.log('Booking Response:', response);

//       if (response.status) {
//         navigate('/insurance/payment', { state: { bookingResponse: response } });
//       } else {
//         alert(response.message || 'Booking failed.');
//       }
//     } catch (error: any) {
//       console.error('Booking error:', error);

//       if (error.response?.data) {
//         console.error('Error response:', JSON.stringify(error.response.data, null, 2));
//       }

//       const errorMessage = error.response?.data?.message ||
//                           error.response?.data?.details?.errors?.[0]?.message ||
//                           error.response?.data?.errors?.[0]?.message ||
//                           'Something went wrong during booking.';
//       alert(errorMessage);
//     } finally {
//       setIsProcessing(false);
//     }
//   };

//   if (!selectedPlan || !reviewData) {
//     return <div className="p-20 text-center">Invalid Session. Please start a new search.</div>;
//   }

//   // Calculate display price (rounded for UI only)
//   const planInfo = reviewData?.iinfo?.pli?.[0]?.pi?.[0];
//   const reviewTravellers = planInfo?.iti || [];
//   let reviewTotal = 0;

//   reviewTravellers.forEach((traveller: any) => {
//     if (traveller?.fd?.ifc?.SP) {
//       reviewTotal += traveller.fd.ifc.SP;
//     } else if (traveller?.fd?.ifc?.TF) {
//       reviewTotal += traveller.fd.ifc.TF;
//     }
//   });

//   const perTravellerDisplay = reviewTotal / (reviewTravellers.length || 1);
//   const totalDisplay = perTravellerDisplay * travellers.length;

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
//                   {index > 0 && (
//                     <button
//                       onClick={() => removeTraveller(traveller.id)}
//                       className="text-gray-400 hover:text-red-500"
//                     >
//                       <Trash2 size={18} />
//                     </button>
//                   )}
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
//                         className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold outline-none focus:border-[#2A3982] focus:ring-1 focus:ring-[#2A3982]"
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
//                         className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold outline-none focus:border-[#2A3982] focus:ring-1 focus:ring-[#2A3982]"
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
//                         className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold outline-none focus:border-[#2A3982] focus:ring-1 focus:ring-[#2A3982]"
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
//                         className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold outline-none focus:border-[#2A3982] focus:ring-1 focus:ring-[#2A3982]"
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
//                         className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold outline-none focus:border-[#2A3982] focus:ring-1 focus:ring-[#2A3982]"
//                       />
//                     </div>

//                     <div className="relative">
//                       <label className="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-gray-400 uppercase">
//                         Mobile
//                       </label>
//                       <input
//                         type="tel"
//                         value={traveller.mobile}
//                         onChange={(e) => handleInputChange(traveller.id, 'mobile', e.target.value)}
//                         className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold outline-none focus:border-[#2A3982] focus:ring-1 focus:ring-[#2A3982]"
//                       />
//                     </div>

//                     <div className="relative">
//                       <label className="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-gray-400 uppercase">
//                         Email
//                       </label>
//                       <input
//                         type="email"
//                         value={traveller.email}
//                         onChange={(e) =>
//                           handleInputChange(traveller.id, 'email', e.target.value)
//                         }
//                         className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold outline-none focus:border-[#2A3982] focus:ring-1 focus:ring-[#2A3982]"
//                       />
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             ))}

//             <button
//               onClick={addTraveller}
//               className="text-blue-600 font-bold text-xs uppercase tracking-widest flex items-center gap-2 py-2"
//             >
//               <Plus size={16} /> Add Another Traveller
//             </button>

//             <div className="flex items-start gap-3 mt-8 bg-white p-4 rounded-xl border border-gray-100">
//               <input
//                 type="checkbox"
//                 checked={isAgreed}
//                 onChange={(e) => setIsAgreed(e.target.checked)}
//                 className="mt-1 w-4 h-4"
//               />
//               <p className="text-[11px] text-gray-500 font-medium">
//                 I confirm that all passengers are Indian nationals and agree to the{' '}
//                 <span className="text-blue-600 underline cursor-pointer">T&C</span>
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
//                         <p className="text-[10px] text-gray-500 mt-1">
//                           ₹{Math.round(perTravellerDisplay).toLocaleString()} per traveller
//                         </p>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//                 <div className="flex justify-between items-center bg-[#F8F9FC] p-3 rounded-lg border-t-2 border-[#2A3982]">
//                   <p className="text-sm font-bold">Total Payable</p>
//                   <p className="text-lg font-black text-[#2A3982]">
//                     ₹{Math.round(totalDisplay).toLocaleString()}
//                   </p>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>

//         <div className="flex justify-between items-center mt-12 border-t border-gray-200 pt-8">
//           <button
//             onClick={() => navigate(-1)}
//             className="bg-gray-200 text-gray-700 px-10 py-3 rounded-lg font-black text-xs uppercase tracking-widest hover:bg-gray-300 transition-colors"
//           >
//             Back
//           </button>
//           <button
//             disabled={isProcessing}
//             onClick={handleFinalSubmit}
//             className="bg-[#2A3982] hover:bg-[#1a2557] disabled:opacity-50 disabled:cursor-not-allowed text-white px-10 py-3 rounded-lg font-black text-xs uppercase tracking-widest flex items-center gap-2 shadow-lg transition-all"
//           >
//             {isProcessing ? <Loader2 className="animate-spin" size={16} /> : 'Continue to Payment'}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default KlarTravellerDossier;
