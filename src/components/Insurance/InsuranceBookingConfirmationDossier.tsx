import React, { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { CheckCircle, Download, Calendar, Users, Globe, Shield, CreditCard, ChevronDown } from 'lucide-react';
import { getInsuranceBookingDetailsFromDb } from '@/api/insuranceService.api';

const InsuranceBookingConfirmationDossier: React.FC = () => {
  const [activeTab, setActiveTab] = useState('Fare');
  const [isLoading, setIsLoading] = useState(false);
  const [localBookingData, setLocalBookingData] = useState<any>(null);
  const location = useLocation();
  
  // Get data from location state or fallback to local state
  const { bookingDetails: stateDetails, plan: statePlan } = location.state || {};
  const bookingDetails = stateDetails || localBookingData;
  const plan = statePlan;

  // Extract booking ID from URL query params
  const queryParams = new URLSearchParams(location.search);
  const urlBid = queryParams.get('_id');

  console.log('Debug Info:', {
    hasStateDetails: !!stateDetails,
    urlBid: urlBid,
    fullUrl: window.location.href,
    search: location.search
  });

  React.useEffect(() => {
    const recoverData = async () => {
      // Always try to fetch if we have a bid in URL, even if we have stateDetails
      // This ensures fresh data from the server
      if (urlBid) {
        setIsLoading(true);
        try {
          console.log('Calling API with bid:', urlBid);
          const data = await getInsuranceBookingDetailsFromDb(urlBid);
          console.log('API Response:', JSON.stringify(data, null, 2));
          if (data) {
            // If we have API data, use it (prefer fresh data)
            setLocalBookingData(data.body || data);
          } else if (stateDetails) {
            // Fallback to state details if API returns nothing
            setLocalBookingData(stateDetails);
          }
        } catch (error) {
          console.error("Failed to recover booking details:", error);
          // If API fails, fallback to state details if available
          if (stateDetails) {
            setLocalBookingData(stateDetails);
          }
        } finally {
          setIsLoading(false);
        }
      } else if (stateDetails) {
        // No bid in URL but we have state details
        console.log('Using state details, no bid in URL');
        setLocalBookingData(stateDetails);
      } else {
        console.log('No bid in URL and no state details available');
        setIsLoading(false);
      }
    };

    recoverData();
  }, [urlBid, stateDetails]);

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

  // If no booking data and no loading, show error or message
  if (!bookingDetails && !isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-md px-6">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Shield size={40} className="text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-3">No Booking Details Found</h2>
          <p className="text-gray-600 mb-6">We couldn't find any booking information. Please check your booking ID or contact support.</p>
          <Link to="/" className="inline-flex items-center gap-2 bg-[#2A3982] text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-[#1a2557] transition-all">
            BACK TO DASHBOARD
          </Link>
        </div>
      </div>
    );
  }

  // Extract info from response - FIXED DATA MAPPING
  // Check if we have tjBookingDetailsResponse (TripJack response) or direct data
  const tjResponse = bookingDetails?.tjBookingDetailsResponse;
  
  // If we have tjBookingDetailsResponse, use that structure
  if (tjResponse) {
    console.log('Using tjBookingDetailsResponse structure');
    // Extract data from tjBookingDetailsResponse
    const orderData = tjResponse.order || {};
    const insuranceItemData = tjResponse.itemInfos?.INSURANCE || {};
    const travellersData = insuranceItemData?.isq?.iti || [];
    
    // Re-assign variables with correct data
    var order = orderData;
    var insuranceItem = insuranceItemData;
    var travellers = travellersData;
  } else {
    // Fallback to direct structure from database
    console.log('Using direct database structure');
    var order = bookingDetails?.order || {};
    var insuranceItem = bookingDetails?.itemInfos?.INSURANCE || {};
    var travellers = bookingDetails?.travellers || insuranceItem?.ti || insuranceItem?.isq?.iti || [];
  }
  
  // Extract plan info
  const planInfo = insuranceItem?.iinfo?.pli?.[0]?.pi?.[0] || insuranceItem?.pli?.[0]?.pi?.[0] || {};
  
  // Extract isq data
  const isqData = insuranceItem?.isq || {};
  
  // Formatted data with correct fallbacks
  const bookingId = bookingDetails?.bookingId || order?.bookingId || urlBid || 'N/A';
  const totalAmount = bookingDetails?.amount || order?.amount || 0;
  
  // Get region from various possible locations
  const region = isqData?.isc?.iri?.[0]?.rkey || 
                 insuranceItem?.isq?.isc?.iri?.[0]?.rkey || 
                 bookingDetails?.tjBookPayload?.ict || 
                 'International';
  
  // Get dates from various possible locations
  const startDate = isqData?.sd || 
                    insuranceItem?.isq?.sd || 
                    bookingDetails?.tjBookingDetailsResponse?.itemInfos?.INSURANCE?.isq?.sd || 
                    'N/A';
                    
  const endDate = isqData?.ed || 
                  insuranceItem?.isq?.ed || 
                  bookingDetails?.tjBookingDetailsResponse?.itemInfos?.INSURANCE?.isq?.ed || 
                  'N/A';
  
  const travelerCount = travellers?.length || 0;

  console.log('Extracted Data:', {
    bookingId,
    totalAmount,
    region,
    startDate,
    endDate,
    travelerCount,
    travellers
  });

  // Partners data with SVG placeholders instead of external images
  const partners = [
    { 
      name: 'A-M', 
      desc: '24 x 7 Travel Assistance from A-M', 
      icon: '🛡️',
      bgColor: 'bg-blue-50'
    },
    { 
      name: 'Aditya Birla', 
      desc: 'Comprehensive Travel Insurance from Aditya Birla Health Insurance', 
      icon: '🏥',
      bgColor: 'bg-green-50'
    },
    { 
      name: 'Blue Ribbon', 
      desc: 'Baggage Protection', 
      icon: '🎒',
      bgColor: 'bg-purple-50'
    },
    { 
      name: 'Zetexa', 
      desc: 'International eSIM', 
      icon: '📱',
      bgColor: 'bg-orange-50'
    },
  ];

  const formatDate = (dateStr: string) => {
    if (!dateStr || dateStr === 'N/A') return 'N/A';
    try {
      return new Date(dateStr).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
    } catch (e) { return dateStr; }
  };

  // Calculate number of days
  const calculateNumberOfDays = () => {
    if (startDate !== 'N/A' && endDate !== 'N/A') {
      try {
        const start = new Date(startDate);
        const end = new Date(endDate);
        const diffTime = Math.abs(end.getTime() - start.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 3600 * 24)) + 1;
        return diffDays;
      } catch (e) {
        return '--';
      }
    }
    return '--';
  };

  // Calculate fare breakdown
  const calculateFareBreakdown = () => {
    const baseFare = totalAmount * 0.85;
    const taxes = totalAmount * 0.15;
    return {
      baseFare: baseFare.toFixed(2),
      taxes: taxes.toFixed(2)
    };
  };

  const fareBreakdown = calculateFareBreakdown();
  const numberOfDays = calculateNumberOfDays();

  // Handle download policy
  const handleDownloadPolicy = () => {
    console.log('Downloading policy for booking:', bookingId);
    alert('Policy download will be available soon.');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans text-gray-800 pb-20">
      {/* 1. Hero Banner Section */}
      <div className="relative w-full bg-gradient-to-r from-[#2A3982] to-[#1a2557] text-white overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 py-12 md:py-16 flex flex-col md:flex-row items-center justify-between relative z-10">
          <div className="text-center md:text-left md:max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-1.5 rounded-full backdrop-blur-sm mb-6">
              <CheckCircle size={16} className="text-green-400" />
              <span className="text-xs font-bold uppercase tracking-widest">Booking Confirmed</span>
            </div>
            <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight leading-none">CONGRATULATIONS!</h1>
            <h2 className="text-xl md:text-2xl mt-4 font-medium opacity-90">Your travel is secured with TripSafe.</h2>
            <p className="mt-6 text-sm opacity-70 leading-relaxed max-w-xl">
              Booking ID: <span className="font-black text-white">{bookingId}</span>. 
              You are now covered by TripSafe, a comprehensive travel assistance package. 
              A detailed pack, including a certificate of insurance, will be emailed to your registered address.
            </p>
            <div className="flex flex-wrap gap-4 mt-8">
              <button 
                onClick={handleDownloadPolicy}
                className="bg-white text-[#2A3982] px-8 py-3 rounded-xl font-bold text-sm shadow-xl hover:bg-blue-50 transition-all flex items-center gap-2"
              >
                <Download size={18} /> DOWNLOAD POLICY
              </button>
              <Link to="/" className="border border-white/30 hover:bg-white/10 px-8 py-3 rounded-xl font-bold text-sm transition-all">
                BACK TO DASHBOARD
              </Link>
            </div>
          </div>
          
          <div className="hidden lg:block w-72 h-72 bg-white/5 rounded-full absolute -right-10 -bottom-10 blur-3xl"></div>
          <Shield size={300} className="hidden lg:block absolute -right-20 top-1/2 -translate-y-1/2 opacity-5 text-white" />
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 -mt-10 relative z-20">
        {/* 2. Trip Details Section */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden mb-8">
          <div className="bg-[#2A3982] text-white px-6 py-3 inline-flex items-center gap-2 rounded-br-2xl text-xs font-black uppercase tracking-widest">
            <Calendar size={14} /> Trip Details
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 p-8">
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Region</p>
              <p className="font-bold text-gray-900 flex items-center gap-2"><Globe size={14} className="text-blue-500" /> {region}</p>
            </div>
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Start Date</p>
              <p className="font-bold text-gray-900">{formatDate(startDate)}</p>
            </div>
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">End Date</p>
              <p className="font-bold text-gray-900">{formatDate(endDate)}</p>
            </div>
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">No of Days</p>
              <p className="font-bold text-gray-900">
                {numberOfDays !== '--' ? `${numberOfDays} Days` : '--'}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">No of Travelers</p>
              <p className="font-bold text-gray-900 flex items-center gap-2"><Users size={14} className="text-blue-500" /> {travelerCount.toString().padStart(2, '0')}</p>
            </div>
          </div>
        </div>

        {/* 3. Policy Info Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden mb-12">
          <div className="border-b border-gray-100 p-6 flex flex-wrap justify-between items-center bg-gray-50/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#2A3982] rounded-xl flex items-center justify-center text-white font-black italic shadow-lg">T</div>
              <div>
                <p className="text-sm font-black text-[#2A3982] uppercase tracking-tighter">TripSafe {plan?.name || planInfo?.pn || 'GOLD PLUS'}</p>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Insurance Partner: {plan?.provider || planInfo?.ip || 'TripJack'}</p>
              </div>
            </div>
            <div className="text-xs font-black text-gray-700 bg-yellow-400/10 text-yellow-700 px-4 py-2 rounded-full border border-yellow-400/20">
              24/7 Assistance | ${plan?.travelCoverAmount || planInfo?.pn || '100,000'} Travel Cover
            </div>
          </div>
          
          <div className="p-8 space-y-6">
            <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Passengers Covered</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {travellers && travellers.length > 0 ? (
                travellers.map((t: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between p-4 bg-[#F8FAFC] rounded-xl border border-gray-100">
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 font-bold text-xs">{idx + 1}</div>
                      <div>
                        <p className="text-sm font-black text-gray-800 uppercase">{t.fn || t.firstName || 'N/A'} {t.ln || t.lastName || ''}</p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase">
                          {t.gen === 'M' ? 'Male' : t.gen === 'F' ? 'Female' : (t.gender === 'M' ? 'Male' : 'Female')} 
                          {t.age ? ` | Age: ${t.age}` : t.dob ? ` | Age: ${t.age || new Date().getFullYear() - new Date(t.dob).getFullYear()}` : ''} 
                          {t.pnum || t.passportNumber ? ` | Passport: ${t.pnum || t.passportNumber}` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-green-600 font-black text-[10px] uppercase tracking-tighter">
                      <CheckCircle size={12} />
                      Insured
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-2">
                  <p className="text-sm text-gray-400 italic text-center py-8">No traveler details found in session.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 4. Partners Branding Section */}
        <div className="text-center mb-16">
          <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.3em] mb-10">Your TripSafe is powered by:</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {partners.map((p, idx) => (
              <div key={idx} className="bg-white p-8 rounded-3xl shadow-sm flex flex-col items-center justify-center text-center border border-gray-100 transition-all hover:shadow-md hover:-translate-y-1">
                <div className={`w-16 h-16 ${p.bgColor} rounded-2xl flex items-center justify-center text-3xl mb-4`}>
                  {p.icon}
                </div>
                <p className="text-xs font-black text-gray-800 mb-2">{p.name}</p>
                <p className="text-[10px] font-medium text-gray-500 leading-tight">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 5. Fare Summary & Important Info */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          <div className="lg:col-span-4 bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="p-6 bg-gray-50 border-b border-gray-100 flex items-center gap-2">
              <CreditCard size={18} className="text-[#2A3982]" />
              <span className="font-black text-xs text-[#2A3982] uppercase tracking-widest">Fare Summary</span>
            </div>
            
            <div className="p-8">
              <div 
                className="flex justify-between items-center cursor-pointer group"
                onClick={() => setActiveTab(activeTab === 'Fare' ? '' : 'Fare')}
              >
                <div className="flex items-center gap-2">
                  <span className="text-sm font-black uppercase text-gray-700">Insurance Premium</span>
                  <ChevronDown className={`w-4 h-4 transition-transform text-gray-400 group-hover:text-blue-500 ${activeTab === 'Fare' ? 'rotate-180' : ''}`} />
                </div>
                <span className="font-black text-gray-900">₹{totalAmount.toLocaleString()}</span>
              </div>

              {activeTab === 'Fare' && (
                <div className="mt-6 pt-6 border-t border-dashed border-gray-200 space-y-4 animate-in slide-in-from-top-2 duration-300">
                  <div className="flex justify-between text-[11px] font-bold uppercase tracking-widest text-gray-400">
                    <span>Base Fare</span>
                    <span>₹{fareBreakdown.baseFare}</span>
                  </div>
                  <div className="flex justify-between text-[11px] font-bold uppercase tracking-widest text-gray-400">
                    <span>Taxes (GST)</span>
                    <span>₹{fareBreakdown.taxes}</span>
                  </div>
                  <div className="pt-4 border-t border-gray-100 flex justify-between items-center">
                    <span className="text-xs font-black uppercase text-[#2A3982]">Total Paid</span>
                    <span className="text-2xl font-black text-[#2A3982]">₹{totalAmount.toLocaleString()}</span>
                  </div>
                  <p className="text-[9px] text-green-600 font-bold text-center uppercase tracking-widest bg-green-50 py-2 rounded-lg">
                    Paid via Wallet Balance
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-8 bg-white p-10 rounded-3xl border border-gray-100 shadow-sm">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-8 h-8 bg-blue-50 text-[#2A3982] rounded-full flex items-center justify-center font-black text-xs">i</div>
              <h4 className="font-black text-sm uppercase tracking-widest text-gray-800">Important Information</h4>
            </div>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-4 text-[10px] text-gray-500 font-medium uppercase tracking-tight">
              <li className="flex gap-2">
                <span className="text-blue-500 font-bold">•</span>
                <span>The policy will be emailed to your registered address within 24 hours.</span>
              </li>
              <li className="flex gap-2">
                <span className="text-blue-500 font-bold">•</span>
                <span>The origin of the trip must be India for the insurance to be valid.</span>
              </li>
              <li className="flex gap-2">
                <span className="text-blue-500 font-bold">•</span>
                <span>Insurance cover is subject to the terms and conditions in the policy wordings.</span>
              </li>
              <li className="flex gap-2">
                <span className="text-blue-500 font-bold">•</span>
                <span>Exclusions include self-injury, intoxication, and breach of law.</span>
              </li>
            </ul>
          </div>

        </div>
      </div>
    </div>
  );
};

export default InsuranceBookingConfirmationDossier;



































// import React, { useState } from 'react';
// import { useLocation, Link } from 'react-router-dom';
// import { CheckCircle, Download, Calendar, Users, Globe, Shield, CreditCard, ChevronDown } from 'lucide-react';
// import { getInsuranceBookingDetails } from '@/api/insuranceService.api';

// // Country code mapping for display
// const getCountryName = (countryCode: string): string => {
//   if (!countryCode || countryCode === 'N/A') return 'International';
  
//   try {
//     const regionNames = new Intl.DisplayNames(['en'], { type: 'region' });
//     const countryName = regionNames.of(countryCode.toUpperCase());
//     return countryName || countryCode.toUpperCase();
//   } catch (error) {
//     console.error('Error getting country name:', error);
//     return countryCode.toUpperCase();
//   }
// };

// const InsuranceBookingConfirmationDossier: React.FC = () => {
//   const [activeTab, setActiveTab] = useState('Fare');
//   const [isLoading, setIsLoading] = useState(false);
//   const [localBookingData, setLocalBookingData] = useState<any>(null);
//   const location = useLocation();
  
//   const { bookingDetails: stateDetails, plan: statePlan } = location.state || {};
//   const bookingDetails = stateDetails || localBookingData;
//   const plan = statePlan;

//   // Extract bookingId from URL query params
//   const queryParams = new URLSearchParams(location.search);
//   const urlBookingId = queryParams.get('bookingId');

//   console.log('=== Confirmation Page Debug ===', {
//     hasStateDetails: !!stateDetails,
//     urlBookingId: urlBookingId,
//     fullUrl: window.location.href,
//     search: location.search
//   });

//   React.useEffect(() => {
//     const recoverData = async () => {
//       if (urlBookingId) {
//         setIsLoading(true);
//         try {
//           console.log('Calling TripJack API with bookingId:', urlBookingId);
//           const response = await getInsuranceBookingDetails(urlBookingId);
//           console.log('TripJack API Response:', JSON.stringify(response, null, 2));
          
//           if (response && response.body) {
//             setLocalBookingData({
//               tjBookingDetailsResponse: response.body,
//               bookingId: urlBookingId
//             });
//           } else if (stateDetails) {
//             console.log('Falling back to state details');
//             setLocalBookingData(stateDetails);
//           } else {
//             console.error('No data received from API and no state details');
//           }
//         } catch (error) {
//           console.error("Failed to recover booking details:", error);
//           if (stateDetails) {
//             setLocalBookingData(stateDetails);
//           }
//         } finally {
//           setIsLoading(false);
//         }
//       } else if (stateDetails) {
//         console.log('Using state details, no bookingId in URL');
//         setLocalBookingData(stateDetails);
//         setIsLoading(false);
//       } else {
//         console.log('No bookingId in URL and no state details available');
//         setIsLoading(false);
//       }
//     };

//     recoverData();
//   }, [urlBookingId, stateDetails]);

//   if (isLoading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-50">
//         <div className="text-center">
//           <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
//           <p className="text-gray-500 font-bold animate-pulse">LOADING BOOKING DETAILS...</p>
//         </div>
//       </div>
//     );
//   }

//   if (!bookingDetails && !isLoading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-50">
//         <div className="text-center max-w-md px-6">
//           <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
//             <Shield size={40} className="text-red-500" />
//           </div>
//           <h2 className="text-2xl font-bold text-gray-800 mb-3">No Booking Details Found</h2>
//           <p className="text-gray-600 mb-6">We couldn't find any booking information. Please check your booking ID or contact support.</p>
//           <Link to="/" className="inline-flex items-center gap-2 bg-[#2A3982] text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-[#1a2557] transition-all">
//             BACK TO DASHBOARD
//           </Link>
//         </div>
//       </div>
//     );
//   }

//   // Extract data from response
//   const tjResponse = bookingDetails?.tjBookingDetailsResponse;
  
//   let order = {};
//   let insuranceItem = {};
//   let travellers = [];
  
//   if (tjResponse) {
//     console.log('Using tjBookingDetailsResponse structure');
//     order = tjResponse.order || {};
//     insuranceItem = tjResponse.itemInfos?.INSURANCE || {};
//     travellers = insuranceItem?.isq?.iti || [];
//   } else {
//     console.log('Using direct structure from booking response');
//     // Try to extract from the booking response directly
//     const bookingData = bookingDetails;
//     order = bookingData?.order || {};
//     insuranceItem = bookingData?.itemInfos?.INSURANCE || {};
//     travellers = bookingData?.travellers || insuranceItem?.isq?.iti || [];
//   }
  
//   const planInfo = insuranceItem?.iinfo?.pli?.[0]?.pi?.[0] || insuranceItem?.pli?.[0]?.pi?.[0] || {};
//   const isqData = insuranceItem?.isq || {};
  
//   const displayBookingId = urlBookingId || bookingDetails?.bookingId || 'N/A';
//   const totalAmount = bookingDetails?.amount || order?.amount || 0;
  
//   const regionCode = isqData?.isc?.iri?.[0]?.rkey || 
//                      insuranceItem?.isq?.isc?.iri?.[0]?.rkey || 
//                      'International';
  
//   const region = getCountryName(regionCode);
  
//   const startDate = isqData?.sd || insuranceItem?.isq?.sd || 'N/A';
//   const endDate = isqData?.ed || insuranceItem?.isq?.ed || 'N/A';
//   const travelerCount = travellers?.length || 0;

//   const formatDate = (dateStr: string) => {
//     if (!dateStr || dateStr === 'N/A') return 'N/A';
//     try {
//       return new Date(dateStr).toLocaleDateString('en-IN', {
//         day: '2-digit',
//         month: 'short',
//         year: 'numeric'
//       });
//     } catch (e) { return dateStr; }
//   };

//   const calculateNumberOfDays = () => {
//     if (startDate !== 'N/A' && endDate !== 'N/A') {
//       try {
//         const start = new Date(startDate);
//         const end = new Date(endDate);
//         const diffTime = Math.abs(end.getTime() - start.getTime());
//         const diffDays = Math.ceil(diffTime / (1000 * 3600 * 24)) + 1;
//         return diffDays;
//       } catch (e) {
//         return '--';
//       }
//     }
//     return '--';
//   };

//   const calculateFareBreakdown = () => {
//     const baseFare = totalAmount * 0.85;
//     const taxes = totalAmount * 0.15;
//     return {
//       baseFare: baseFare.toFixed(2),
//       taxes: taxes.toFixed(2)
//     };
//   };

//   const fareBreakdown = calculateFareBreakdown();
//   const numberOfDays = calculateNumberOfDays();

//   const partners = [
//     { name: 'A-M', desc: '24 x 7 Travel Assistance from A-M', icon: '🛡️', bgColor: 'bg-blue-50' },
//     { name: 'Aditya Birla', desc: 'Comprehensive Travel Insurance from Aditya Birla Health Insurance', icon: '🏥', bgColor: 'bg-green-50' },
//     { name: 'Blue Ribbon', desc: 'Baggage Protection', icon: '🎒', bgColor: 'bg-purple-50' },
//     { name: 'Zetexa', desc: 'International eSIM', icon: '📱', bgColor: 'bg-orange-50' },
//   ];

//   const handleDownloadPolicy = () => {
//     console.log('Downloading policy for booking:', displayBookingId);
//     alert('Policy download will be available soon.');
//   };

//   return (
//     <div className="min-h-screen bg-[#F8FAFC] font-sans text-gray-800 pb-20">
//       <div className="relative w-full bg-gradient-to-r from-[#2A3982] to-[#1a2557] text-white overflow-hidden">
//         <div className="max-w-6xl mx-auto px-6 py-12 md:py-16 flex flex-col md:flex-row items-center justify-between relative z-10">
//           <div className="text-center md:text-left md:max-w-2xl">
//             <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-1.5 rounded-full backdrop-blur-sm mb-6">
//               <CheckCircle size={16} className="text-green-400" />
//               <span className="text-xs font-bold uppercase tracking-widest">Booking Confirmed</span>
//             </div>
//             <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight leading-none">CONGRATULATIONS!</h1>
//             <h2 className="text-xl md:text-2xl mt-4 font-medium opacity-90">Your travel is secured with TripSafe.</h2>
//             <p className="mt-6 text-sm opacity-70 leading-relaxed max-w-xl">
//               Booking ID: <span className="font-black text-white">{displayBookingId}</span>. 
//               You are now covered by TripSafe, a comprehensive travel assistance package. 
//               A detailed pack, including a certificate of insurance, will be emailed to your registered address.
//             </p>
//             <div className="flex flex-wrap gap-4 mt-8">
//               <button 
//                 onClick={handleDownloadPolicy}
//                 className="bg-white text-[#2A3982] px-8 py-3 rounded-xl font-bold text-sm shadow-xl hover:bg-blue-50 transition-all flex items-center gap-2"
//               >
//                 <Download size={18} /> DOWNLOAD POLICY
//               </button>
//               <Link to="/" className="border border-white/30 hover:bg-white/10 px-8 py-3 rounded-xl font-bold text-sm transition-all">
//                 BACK TO DASHBOARD
//               </Link>
//             </div>
//           </div>
          
//           <div className="hidden lg:block w-72 h-72 bg-white/5 rounded-full absolute -right-10 -bottom-10 blur-3xl"></div>
//           <Shield size={300} className="hidden lg:block absolute -right-20 top-1/2 -translate-y-1/2 opacity-5 text-white" />
//         </div>
//       </div>

//       <div className="max-w-6xl mx-auto px-6 -mt-10 relative z-20">
//         <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden mb-8">
//           <div className="bg-[#2A3982] text-white px-6 py-3 inline-flex items-center gap-2 rounded-br-2xl text-xs font-black uppercase tracking-widest">
//             <Calendar size={14} /> Trip Details
//           </div>
//           <div className="grid grid-cols-2 md:grid-cols-5 gap-8 p-8">
//             <div>
//               <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Destination</p>
//               <p className="font-bold text-gray-900 flex items-center gap-2"><Globe size={14} className="text-blue-500" /> {region}</p>
//             </div>
//             <div>
//               <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Start Date</p>
//               <p className="font-bold text-gray-900">{formatDate(startDate)}</p>
//             </div>
//             <div>
//               <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">End Date</p>
//               <p className="font-bold text-gray-900">{formatDate(endDate)}</p>
//             </div>
//             <div>
//               <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">No of Days</p>
//               <p className="font-bold text-gray-900">{numberOfDays !== '--' ? `${numberOfDays} Days` : '--'}</p>
//             </div>
//             <div>
//               <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">No of Travelers</p>
//               <p className="font-bold text-gray-900 flex items-center gap-2"><Users size={14} className="text-blue-500" /> {travelerCount.toString().padStart(2, '0')}</p>
//             </div>
//           </div>
//         </div>

//         <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden mb-12">
//           <div className="border-b border-gray-100 p-6 flex flex-wrap justify-between items-center bg-gray-50/50">
//             <div className="flex items-center gap-3">
//               <div className="w-10 h-10 bg-[#2A3982] rounded-xl flex items-center justify-center text-white font-black italic shadow-lg">T</div>
//               <div>
//                 <p className="text-sm font-black text-[#2A3982] uppercase tracking-tighter">TripSafe {plan?.name || planInfo?.pn || 'GOLD PLUS'}</p>
//                 <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Insurance Partner: {plan?.provider || planInfo?.ip || 'TripJack'}</p>
//               </div>
//             </div>
//             <div className="text-xs font-black text-gray-700 bg-yellow-400/10 text-yellow-700 px-4 py-2 rounded-full border border-yellow-400/20">
//               24/7 Assistance | ${plan?.travelCoverAmount || planInfo?.pn || '100,000'} Travel Cover
//             </div>
//           </div>
          
//           <div className="p-8 space-y-6">
//             <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Passengers Covered</h4>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               {travellers && travellers.length > 0 ? (
//                 travellers.map((t: any, idx: number) => (
//                   <div key={idx} className="flex items-center justify-between p-4 bg-[#F8FAFC] rounded-xl border border-gray-100">
//                     <div className="flex items-center gap-4">
//                       <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 font-bold text-xs">{idx + 1}</div>
//                       <div>
//                         <p className="text-sm font-black text-gray-800 uppercase">{t.fn || t.firstName || 'N/A'} {t.ln || t.lastName || ''}</p>
//                         <p className="text-[10px] text-gray-400 font-bold uppercase">
//                           {t.gen === 'M' ? 'Male' : t.gen === 'F' ? 'Female' : (t.gender === 'M' ? 'Male' : 'Female')} 
//                           {t.age ? ` | Age: ${t.age}` : t.dob ? ` | Age: ${new Date().getFullYear() - new Date(t.dob).getFullYear()}` : ''}
//                         </p>
//                       </div>
//                     </div>
//                     <div className="flex items-center gap-1 text-green-600 font-black text-[10px] uppercase tracking-tighter">
//                       <CheckCircle size={12} />
//                       Insured
//                     </div>
//                   </div>
//                 ))
//               ) : (
//                 <div className="col-span-2">
//                   <p className="text-sm text-gray-400 italic text-center py-8">No traveler details found.</p>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>

//         <div className="text-center mb-16">
//           <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.3em] mb-10">Your TripSafe is powered by:</h3>
//           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
//             {partners.map((p, idx) => (
//               <div key={idx} className="bg-white p-8 rounded-3xl shadow-sm flex flex-col items-center justify-center text-center border border-gray-100 transition-all hover:shadow-md hover:-translate-y-1">
//                 <div className={`w-16 h-16 ${p.bgColor} rounded-2xl flex items-center justify-center text-3xl mb-4`}>
//                   {p.icon}
//                 </div>
//                 <p className="text-xs font-black text-gray-800 mb-2">{p.name}</p>
//                 <p className="text-[10px] font-medium text-gray-500 leading-tight">{p.desc}</p>
//               </div>
//             ))}
//           </div>
//         </div>

//         <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
//           <div className="lg:col-span-4 bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
//             <div className="p-6 bg-gray-50 border-b border-gray-100 flex items-center gap-2">
//               <CreditCard size={18} className="text-[#2A3982]" />
//               <span className="font-black text-xs text-[#2A3982] uppercase tracking-widest">Fare Summary</span>
//             </div>
            
//             <div className="p-8">
//               <div 
//                 className="flex justify-between items-center cursor-pointer group"
//                 onClick={() => setActiveTab(activeTab === 'Fare' ? '' : 'Fare')}
//               >
//                 <div className="flex items-center gap-2">
//                   <span className="text-sm font-black uppercase text-gray-700">Insurance Premium</span>
//                   <ChevronDown className={`w-4 h-4 transition-transform text-gray-400 group-hover:text-blue-500 ${activeTab === 'Fare' ? 'rotate-180' : ''}`} />
//                 </div>
//                 <span className="font-black text-gray-900">₹{totalAmount.toLocaleString()}</span>
//               </div>

//               {activeTab === 'Fare' && (
//                 <div className="mt-6 pt-6 border-t border-dashed border-gray-200 space-y-4 animate-in slide-in-from-top-2 duration-300">
//                   <div className="flex justify-between text-[11px] font-bold uppercase tracking-widest text-gray-400">
//                     <span>Base Fare</span>
//                     <span>₹{fareBreakdown.baseFare}</span>
//                   </div>
//                   <div className="flex justify-between text-[11px] font-bold uppercase tracking-widest text-gray-400">
//                     <span>Taxes (GST)</span>
//                     <span>₹{fareBreakdown.taxes}</span>
//                   </div>
//                   <div className="pt-4 border-t border-gray-100 flex justify-between items-center">
//                     <span className="text-xs font-black uppercase text-[#2A3982]">Total Paid</span>
//                     <span className="text-2xl font-black text-[#2A3982]">₹{totalAmount.toLocaleString()}</span>
//                   </div>
//                   <p className="text-[9px] text-green-600 font-bold text-center uppercase tracking-widest bg-green-50 py-2 rounded-lg">
//                     Paid via Wallet Balance
//                   </p>
//                 </div>
//               )}
//             </div>
//           </div>

//           <div className="lg:col-span-8 bg-white p-10 rounded-3xl border border-gray-100 shadow-sm">
//             <div className="flex items-center gap-3 mb-8">
//               <div className="w-8 h-8 bg-blue-50 text-[#2A3982] rounded-full flex items-center justify-center font-black text-xs">i</div>
//               <h4 className="font-black text-sm uppercase tracking-widest text-gray-800">Important Information</h4>
//             </div>
//             <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-4 text-[10px] text-gray-500 font-medium uppercase tracking-tight">
//               <li className="flex gap-2"><span className="text-blue-500 font-bold">•</span><span>The policy will be emailed to your registered address within 24 hours.</span></li>
//               <li className="flex gap-2"><span className="text-blue-500 font-bold">•</span><span>The origin of the trip must be India for the insurance to be valid.</span></li>
//               <li className="flex gap-2"><span className="text-blue-500 font-bold">•</span><span>Insurance cover is subject to the terms and conditions in the policy wordings.</span></li>
//               <li className="flex gap-2"><span className="text-blue-500 font-bold">•</span><span>Exclusions include self-injury, intoxication, and breach of law.</span></li>
//             </ul>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default InsuranceBookingConfirmationDossier;