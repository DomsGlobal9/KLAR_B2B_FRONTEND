import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Wallet, 
  Lock, 
  ChevronRight,
  BadgeCheck,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { useAuthContext } from '@/features/authentication/context/AuthContext';
import API from '@/api/api';
import { bookInsurancePlan } from '@/api/insuranceService.api';

type PaymentMode = 'wallets';

const InsurancePaymentVault: React.FC = () => {
  const [activeMode, setActiveMode] = useState<PaymentMode>('wallets');
  const [walletBalance, setWalletBalance] = useState<number | null>(null);
  const [isFetchingWallet, setIsFetchingWallet] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuthContext();
  
  const { bookingPayload, amount, selectedPlan, reviewData } = location.state || {};

  // --- Sidebar Menu Data ---
  const paymentOptions = [
    { id: 'wallets', label: 'Wallets', icon: <Wallet size={18}/> },
  ];

  useEffect(() => {
    const fetchWallet = async () => {
      try {
        const response = await API.get(`/user/wallet`);
        // Based on your controller, data is in response.data.data
        const balance = response.data?.data?.balance ?? 0;
        setWalletBalance(balance);
      } catch (error) {
        console.error("Wallet fetch error:", error);
        setWalletBalance(0);
      } finally {
        setIsFetchingWallet(false);
      }
    };

    fetchWallet();
  }, []);

  const handlePayment = async () => {
    if (!bookingPayload) {
      alert("Booking data missing. Please restart the process.");
      return;
    }

    if (walletBalance !== null && walletBalance < amount) {
      setPaymentError("Insufficient wallet balance.");
      return;
    }

    setIsProcessing(true);
    setPaymentError(null);

    try {
      // 1. Deduct from internal wallet
      const debitResponse = await API.post('/user/wallet/debit', {
        amount: amount,
        referenceType: 'INSURANCE',
        referenceId: bookingPayload.bookingId || `INS-${Date.now()}`,
        description: `Insurance Payment: ${selectedPlan?.name || 'Policy'}`
      });

      if (!debitResponse.data?.success) {
        throw new Error(debitResponse.data?.message || "Wallet deduction failed.");
      }
      
      // 2. Call TripJack Booking API
      const response = await bookInsurancePlan(bookingPayload);
      
      if (response.status || response.statusCode === 200) {
        const bid = response.body?.order?._id || response._id || response.body?.bookingId || response.bookingId;;
        navigate(`/insurance/confirmation?_id=${bid}`, { 
          state: { 
            bookingDetails: response.body || response,
            plan: selectedPlan
          } 
        });
      } else {
        setPaymentError(response.message || "Payment failed at provider.");
      }
    } catch (error: any) {
      console.error("Payment error:", error);
      const msg = error.response?.data?.message || error.message || "An error occurred during payment.";
      setPaymentError(msg);
    } finally {
      setIsProcessing(false);
    }
  };

  if (!bookingPayload) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <AlertCircle className="text-red-500 mb-4" size={48} />
        <h2 className="text-xl font-bold">Invalid Session</h2>
        <p className="text-gray-500 mb-4">No booking information found.</p>
        <button onClick={() => navigate('/')} className="bg-[#2A3982] text-white px-6 py-2 rounded-lg font-bold">
          BACK TO HOME
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F3F5F7] font-sans text-[#1A2B3D] pb-20">
      {/* Blue Header Section */}
      <header className="bg-[#2A3982] text-white p-6 md:p-8 shadow-lg mb-8">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Checkout</h1>
          <div className="text-right">
            <p className="text-[10px] font-bold uppercase tracking-widest opacity-70">Total Amount</p>
            <p className="text-2xl font-black italic">₹{amount?.toLocaleString()}</p>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT: MAIN PAYMENT CARD */}
        <div className="lg:col-span-8 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row overflow-hidden min-h-[400px]">
          
          {/* Sidebar Tabs */}
          <div className="w-full md:w-56 bg-gray-50 border-r border-gray-100">
            <p className="p-5 text-sm font-bold text-gray-500 uppercase tracking-wider">Payment Mode</p>
            <div className="flex flex-col">
              {paymentOptions.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setActiveMode(opt.id as PaymentMode)}
                  className={`flex items-center justify-between p-4 text-left transition-all border-l-4 ${
                    activeMode === opt.id 
                    ? 'bg-white border-[#2A3982] text-[#2A3982]' 
                    : 'border-transparent text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={activeMode === opt.id ? 'text-[#2A3982]' : 'text-gray-400'}>{opt.icon}</span>
                    <div>
                      <p className="text-xs font-bold leading-tight">{opt.label}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Dynamic Content Area */}
          <div className="flex-1 p-6 md:p-10 flex flex-col justify-center">
            {activeMode === 'wallets' && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="text-center space-y-4">
                  <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto text-[#2A3982] shadow-inner">
                    <Wallet size={32} />
                  </div>
                  <div>
                    <h3 className="text-xl font-black uppercase tracking-tighter text-[#2A3982]">Pay via Wallet</h3>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Fast & Secure Deduction</p>
                  </div>
                </div>

                <div className="bg-gray-50 p-6 rounded-[2rem] border border-gray-100 flex flex-col items-center gap-2">
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Available Balance</span>
                  {isFetchingWallet ? (
                    <Loader2 className="animate-spin text-blue-600" size={24} />
                  ) : (
                    <span className="text-3xl font-black text-gray-900 tracking-tighter">₹{walletBalance?.toLocaleString() ?? '0'}</span>
                  )}
                </div>

                {paymentError && (
                  <div className="bg-red-50 text-red-600 p-4 rounded-xl text-xs font-bold border border-red-100 flex items-center gap-2">
                    <AlertCircle size={16} /> {paymentError}
                  </div>
                )}

                <button 
                  onClick={handlePayment}
                  disabled={isProcessing || isFetchingWallet || (walletBalance !== null && walletBalance < amount)}
                  className="w-full bg-[#2A3982] hover:bg-[#1a2557] disabled:bg-gray-200 text-white py-5 rounded-[1.5rem] font-black text-xs uppercase tracking-[0.3em] shadow-2xl transition-all active:scale-[0.98] flex items-center justify-center gap-3"
                >
                  {isProcessing ? (
                    <>PROCESSING... <Loader2 className="animate-spin" size={18} /></>
                  ) : (
                    <>CONFIRM PAYMENT <ChevronRight size={18} /></>
                  )}
                </button>
                
                <p className="text-[9px] text-gray-400 text-center font-bold uppercase tracking-widest leading-relaxed">
                  By clicking confirm, you authorize the deduction of ₹{amount?.toLocaleString()} from your wallet balance.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: BOOKING SUMMARY & TRUST */}
        <div className="lg:col-span-4 space-y-6">
          {/* Booking Summary */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
            <h4 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-4">Booking Summary</h4>
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-black text-[#2A3982] uppercase">{selectedPlan?.name || 'Insurance Plan'}</p>
                  <p className="text-[10px] text-gray-400 font-bold uppercase">{selectedPlan?.provider || 'TripJack'}</p>
                </div>
                <div className="text-right">
                   <p className="text-xs font-black text-gray-900">₹{amount?.toLocaleString()}</p>
                </div>
              </div>
              
              <div className="pt-4 border-t border-gray-50 space-y-2">
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-gray-400">
                  <span>Travelers</span>
                  <span>{bookingPayload.pli[0].pi[0].iti.length} Pax</span>
                </div>
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-gray-400">
                  <span>Coverage</span>
                  <span>{selectedPlan?.travelCoverAmount || 'Standard'} USD</span>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 flex justify-between items-center">
                <span className="text-xs font-black uppercase tracking-tighter">Total Payable</span>
                <span className="text-xl font-black text-[#2A3982] italic">₹{amount?.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Security Card */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-6">
            <h4 className="text-sm font-bold text-gray-800 uppercase tracking-widest">Safe & Secure</h4>
            
            <div className="flex items-start gap-4">
              <div className="p-2 bg-green-50 rounded-lg text-green-600"><Lock size={20}/></div>
              <div>
                <p className="text-xs font-black uppercase tracking-tight">SSL Encrypted</p>
                <p className="text-[10px] text-gray-400 font-medium">Your data is protected with 256-bit encryption</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-2 bg-blue-50 rounded-lg text-blue-600"><BadgeCheck size={20}/></div>
              <div>
                <p className="text-xs font-black uppercase tracking-tight">Verified Booking</p>
                <p className="text-[10px] text-gray-400 font-medium">Industry standard security measures</p>
              </div>
            </div>
          </div>

          {/* Help Card */}
          <div className="bg-blue-50/50 rounded-xl border border-blue-100 p-5">
            <h4 className="text-xs font-black text-blue-900 uppercase tracking-widest">Need Help?</h4>
            <p className="text-[10px] text-blue-700/70 mt-1 font-bold">Our customer support team is available 24/7</p>
            <button className="text-xs font-black text-[#2A3982] uppercase mt-4 hover:underline transition-all">Contact Support →</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InsurancePaymentVault;




























// import React, { useState, useEffect } from 'react';
// import { useNavigate, useLocation } from 'react-router-dom';
// import { 
//   Wallet, 
//   Lock, 
//   ChevronRight,
//   BadgeCheck,
//   Loader2,
//   AlertCircle
// } from 'lucide-react';
// import { useAuthContext } from '@/features/authentication/context/AuthContext';
// import API from '@/api/api';
// import { bookInsurancePlan } from '@/api/insuranceService.api';

// type PaymentMode = 'wallets';

// const InsurancePaymentVault: React.FC = () => {
//   const [activeMode, setActiveMode] = useState<PaymentMode>('wallets');
//   const [walletBalance, setWalletBalance] = useState<number | null>(null);
//   const [isFetchingWallet, setIsFetchingWallet] = useState(true);
//   const [isProcessing, setIsProcessing] = useState(false);
//   const [paymentError, setPaymentError] = useState<string | null>(null);
  
//   const navigate = useNavigate();
//   const location = useLocation();
//   const { user } = useAuthContext();
  
//   const { bookingPayload, amount, selectedPlan, reviewData } = location.state || {};

//   const paymentOptions = [
//     { id: 'wallets', label: 'Wallets', icon: <Wallet size={18}/> },
//   ];

//   useEffect(() => {
//     const fetchWallet = async () => {
//       try {
//         const response = await API.get(`/user/wallet`);
//         const balance = response.data?.data?.balance ?? 0;
//         setWalletBalance(balance);
//       } catch (error) {
//         console.error("Wallet fetch error:", error);
//         setWalletBalance(0);
//       } finally {
//         setIsFetchingWallet(false);
//       }
//     };

//     fetchWallet();
//   }, []);

//   const handlePayment = async () => {
//     if (!bookingPayload) {
//       alert("Booking data missing. Please restart the process.");
//       return;
//     }

//     if (walletBalance !== null && walletBalance < amount) {
//       setPaymentError("Insufficient wallet balance.");
//       return;
//     }

//     setIsProcessing(true);
//     setPaymentError(null);

//     try {
//       // 1. Deduct from internal wallet
//       const debitResponse = await API.post('/user/wallet/debit', {
//         amount: amount,
//         referenceType: 'INSURANCE',
//         referenceId: bookingPayload.bookingId || `INS-${Date.now()}`,
//         description: `Insurance Payment: ${selectedPlan?.name || 'Policy'}`
//       });

//       if (!debitResponse.data?.success) {
//         throw new Error(debitResponse.data?.message || "Wallet deduction failed.");
//       }
      
//       // 2. Call TripJack Booking API
//       const response = await bookInsurancePlan(bookingPayload);
      
//       console.log('=== Full Booking API Response ===', JSON.stringify(response, null, 2));
      
//       // Check if booking was successful - response has status: true at root level
//       if (response.status === true || response.statusCode === 200) {
//         // Extract bookingId from response - it's at the root level
//         const bookingId = response.bookingId;
        
//         console.log('=== Extracted bookingId ===', bookingId);
        
//         if (!bookingId) {
//           console.error('No bookingId found in response. Full response:', response);
//           throw new Error("No booking ID received from server");
//         }
        
//         // Navigate to confirmation page with bookingId as query parameter
//         navigate(`/insurance/confirmation?bookingId=${bookingId}`, { 
//           state: { 
//             bookingDetails: response,
//             plan: selectedPlan
//           } 
//         });
//       } else {
//         setPaymentError(response.message || "Payment failed at provider.");
//       }
//     } catch (error: any) {
//       console.error("Payment error:", error);
//       const msg = error.response?.data?.message || error.message || "An error occurred during payment.";
//       setPaymentError(msg);
//     } finally {
//       setIsProcessing(false);
//     }
//   };

//   if (!bookingPayload) {
//     return (
//       <div className="min-h-screen flex flex-col items-center justify-center p-4">
//         <AlertCircle className="text-red-500 mb-4" size={48} />
//         <h2 className="text-xl font-bold">Invalid Session</h2>
//         <p className="text-gray-500 mb-4">No booking information found.</p>
//         <button onClick={() => navigate('/')} className="bg-[#2A3982] text-white px-6 py-2 rounded-lg font-bold">
//           BACK TO HOME
//         </button>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-[#F3F5F7] font-sans text-[#1A2B3D] pb-20">
//       <header className="bg-[#2A3982] text-white p-6 md:p-8 shadow-lg mb-8">
//         <div className="max-w-6xl mx-auto flex justify-between items-center">
//           <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Checkout</h1>
//           <div className="text-right">
//             <p className="text-[10px] font-bold uppercase tracking-widest opacity-70">Total Amount</p>
//             <p className="text-2xl font-black italic">₹{amount?.toLocaleString()}</p>
//           </div>
//         </div>
//       </header>

//       <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
//         <div className="lg:col-span-8 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row overflow-hidden min-h-[400px]">
          
//           <div className="w-full md:w-56 bg-gray-50 border-r border-gray-100">
//             <p className="p-5 text-sm font-bold text-gray-500 uppercase tracking-wider">Payment Mode</p>
//             <div className="flex flex-col">
//               {paymentOptions.map((opt) => (
//                 <button
//                   key={opt.id}
//                   onClick={() => setActiveMode(opt.id as PaymentMode)}
//                   className={`flex items-center justify-between p-4 text-left transition-all border-l-4 ${
//                     activeMode === opt.id 
//                     ? 'bg-white border-[#2A3982] text-[#2A3982]' 
//                     : 'border-transparent text-gray-600 hover:bg-gray-100'
//                   }`}
//                 >
//                   <div className="flex items-center gap-3">
//                     <span className={activeMode === opt.id ? 'text-[#2A3982]' : 'text-gray-400'}>{opt.icon}</span>
//                     <div>
//                       <p className="text-xs font-bold leading-tight">{opt.label}</p>
//                     </div>
//                   </div>
//                 </button>
//               ))}
//             </div>
//           </div>

//           <div className="flex-1 p-6 md:p-10 flex flex-col justify-center">
//             {activeMode === 'wallets' && (
//               <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
//                 <div className="text-center space-y-4">
//                   <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto text-[#2A3982] shadow-inner">
//                     <Wallet size={32} />
//                   </div>
//                   <div>
//                     <h3 className="text-xl font-black uppercase tracking-tighter text-[#2A3982]">Pay via Wallet</h3>
//                     <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Fast & Secure Deduction</p>
//                   </div>
//                 </div>

//                 <div className="bg-gray-50 p-6 rounded-[2rem] border border-gray-100 flex flex-col items-center gap-2">
//                   <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Available Balance</span>
//                   {isFetchingWallet ? (
//                     <Loader2 className="animate-spin text-blue-600" size={24} />
//                   ) : (
//                     <span className="text-3xl font-black text-gray-900 tracking-tighter">₹{walletBalance?.toLocaleString() ?? '0'}</span>
//                   )}
//                 </div>

//                 {paymentError && (
//                   <div className="bg-red-50 text-red-600 p-4 rounded-xl text-xs font-bold border border-red-100 flex items-center gap-2">
//                     <AlertCircle size={16} /> {paymentError}
//                   </div>
//                 )}

//                 <button 
//                   onClick={handlePayment}
//                   disabled={isProcessing || isFetchingWallet || (walletBalance !== null && walletBalance < amount)}
//                   className="w-full bg-[#2A3982] hover:bg-[#1a2557] disabled:bg-gray-200 text-white py-5 rounded-[1.5rem] font-black text-xs uppercase tracking-[0.3em] shadow-2xl transition-all active:scale-[0.98] flex items-center justify-center gap-3"
//                 >
//                   {isProcessing ? (
//                     <>PROCESSING... <Loader2 className="animate-spin" size={18} /></>
//                   ) : (
//                     <>CONFIRM PAYMENT <ChevronRight size={18} /></>
//                   )}
//                 </button>
                
//                 <p className="text-[9px] text-gray-400 text-center font-bold uppercase tracking-widest leading-relaxed">
//                   By clicking confirm, you authorize the deduction of ₹{amount?.toLocaleString()} from your wallet balance.
//                 </p>
//               </div>
//             )}
//           </div>
//         </div>

//         <div className="lg:col-span-4 space-y-6">
//           <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
//             <h4 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-4">Booking Summary</h4>
//             <div className="space-y-4">
//               <div className="flex justify-between items-start">
//                 <div>
//                   <p className="text-sm font-black text-[#2A3982] uppercase">{selectedPlan?.name || 'Insurance Plan'}</p>
//                   <p className="text-[10px] text-gray-400 font-bold uppercase">{selectedPlan?.provider || 'TripJack'}</p>
//                 </div>
//                 <div className="text-right">
//                    <p className="text-xs font-black text-gray-900">₹{amount?.toLocaleString()}</p>
//                 </div>
//               </div>
              
//               <div className="pt-4 border-t border-gray-50 space-y-2">
//                 <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-gray-400">
//                   <span>Travelers</span>
//                   <span>{bookingPayload.pli?.[0]?.pi?.[0]?.iti?.length || 1} Pax</span>
//                 </div>
//                 <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-gray-400">
//                   <span>Coverage</span>
//                   <span>{selectedPlan?.travelCoverAmount || 'Standard'} USD</span>
//                 </div>
//               </div>

//               <div className="pt-4 border-t border-gray-100 flex justify-between items-center">
//                 <span className="text-xs font-black uppercase tracking-tighter">Total Payable</span>
//                 <span className="text-xl font-black text-[#2A3982] italic">₹{amount?.toLocaleString()}</span>
//               </div>
//             </div>
//           </div>

//           <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-6">
//             <h4 className="text-sm font-bold text-gray-800 uppercase tracking-widest">Safe & Secure</h4>
            
//             <div className="flex items-start gap-4">
//               <div className="p-2 bg-green-50 rounded-lg text-green-600"><Lock size={20}/></div>
//               <div>
//                 <p className="text-xs font-black uppercase tracking-tight">SSL Encrypted</p>
//                 <p className="text-[10px] text-gray-400 font-medium">Your data is protected with 256-bit encryption</p>
//               </div>
//             </div>

//             <div className="flex items-start gap-4">
//               <div className="p-2 bg-blue-50 rounded-lg text-blue-600"><BadgeCheck size={20}/></div>
//               <div>
//                 <p className="text-xs font-black uppercase tracking-tight">Verified Booking</p>
//                 <p className="text-[10px] text-gray-400 font-medium">Industry standard security measures</p>
//               </div>
//             </div>
//           </div>

//           <div className="bg-blue-50/50 rounded-xl border border-blue-100 p-5">
//             <h4 className="text-xs font-black text-blue-900 uppercase tracking-widest">Need Help?</h4>
//             <p className="text-[10px] text-blue-700/70 mt-1 font-bold">Our customer support team is available 24/7</p>
//             <button className="text-xs font-black text-[#2A3982] uppercase mt-4 hover:underline transition-all">Contact Support →</button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default InsurancePaymentVault;