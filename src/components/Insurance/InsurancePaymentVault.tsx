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
import { useAuth } from '@/features/authentication/hooks/useAuth';
import API from '@/api/api';
import { bookInsurancePlan } from '@/api/insuranceService.api';
import InsuranceNavbar from './InsuranceNavbar';

type PaymentMode = 'wallets';

const InsurancePaymentVault: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();

  const [activeMode, setActiveMode] = useState<PaymentMode>('wallets');
  const [walletBalance, setWalletBalance] = useState<number | null>(null);
  const [isFetchingWallet, setIsFetchingWallet] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  
  // ===== HYBRIDS DATA STATE TRACKERS: CHECKS ROUTE AND LOCAL CACHE =====
const [bookingPayload, setBookingPayload] = useState<any>(() => {
  if (location.state?.bookingPayload) return location.state.bookingPayload;
  
  // 1. Check if we just redirected here from an authentication loop
  const postLoginStr = sessionStorage.getItem('insurance_postLoginPayload');
  if (postLoginStr) {
    try {
      return JSON.parse(postLoginStr).payload;
    } catch { return null; }
  }
  
  // 2. Fall back to standard payment cache fallback key
  const cached = sessionStorage.getItem('insurance_payment_bookingPayload');
  return cached ? JSON.parse(cached) : null;
});

const [amount, setAmount] = useState<number | null>(() => {
  if (location.state?.amount !== undefined) return location.state.amount;

  const postLoginStr = sessionStorage.getItem('insurance_postLoginPayload');
  if (postLoginStr) {
    try {
      return Number(JSON.parse(postLoginStr).finalAmount);
    } catch { return null; }
  }

  const cached = sessionStorage.getItem('insurance_payment_amount');
  return cached ? Number(cached) : null;
});

const [selectedPlan, setSelectedPlan] = useState<any>(() => {
  if (location.state?.selectedPlan) return location.state.selectedPlan;

  const postLoginStr = sessionStorage.getItem('insurance_postLoginPayload');
  if (postLoginStr) {
    try {
      return JSON.parse(postLoginStr).selectedPlan;
    } catch { return null; }
  }

  const cached = sessionStorage.getItem('insurance_selectedPlan');
  return cached ? JSON.parse(cached) : null;
});

const [reviewData, setReviewData] = useState<any>(() => {
  if (location.state?.reviewData) return location.state.reviewData;

  const postLoginStr = sessionStorage.getItem('insurance_postLoginPayload');
  if (postLoginStr) {
    try {
      return JSON.parse(postLoginStr).reviewData;
    } catch { return null; }
  }

  const cached = sessionStorage.getItem('insurance_reviewData');
  return cached ? JSON.parse(cached) : null;
});







  const paymentOptions = [
    { id: 'wallets', label: 'Wallets', icon: <Wallet size={18}/> },
  ];

  // Helper method to resolve fallback stringified local values
  const getFreshToken = (): string => {
    try {
      const rawToken = localStorage.getItem('token') || sessionStorage.getItem('token');
      if (!rawToken) return '';
      if (rawToken.startsWith('{')) {
        const parsed = JSON.parse(rawToken);
        return parsed.value || parsed.token || rawToken;
      }
      return rawToken;
    } catch {
      return '';
    }
  };

  // Sync cache records on load or route parameters change
  useEffect(() => {
    if (location.state?.bookingPayload) {
      sessionStorage.setItem('insurance_payment_bookingPayload', JSON.stringify(location.state.bookingPayload));
      setBookingPayload(location.state.bookingPayload);
    }
    if (location.state?.amount !== undefined) {
      sessionStorage.setItem('insurance_payment_amount', String(location.state.amount));
      setAmount(location.state.amount);
    }
    if (location.state?.selectedPlan) {
      sessionStorage.setItem('insurance_selectedPlan', JSON.stringify(location.state.selectedPlan));
      setSelectedPlan(location.state.selectedPlan);
    }
    if (location.state?.reviewData) {
      sessionStorage.setItem('insurance_reviewData', JSON.stringify(location.state.reviewData));
      setReviewData(location.state.reviewData);
    }
  }, [location.state]);

  useEffect(() => {
    const fetchWallet = async () => {
      if (!isAuthenticated) return;
      
      try {
        setIsFetchingWallet(true);
        const token = getFreshToken();
        
        // ===== EXPLICIT AUTH HEADER RE-INJECTION TIMING LOCK =====
        const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
        
        const response = await API.get(`/user/wallet`, config);
        const balance = response.data?.data?.balance ?? 0;
        setWalletBalance(balance);
        setPaymentError(null);
      } catch (error: any) {

        setWalletBalance(0);
        if (error.response?.status === 401) {
          setPaymentError("Session authorization failed. Please refresh your login status.");
        }
      } finally {
        setIsFetchingWallet(false);
      }
    };

    if (!isAuthLoading) {
      fetchWallet();
    }
  }, [isAuthenticated, isAuthLoading]);

  const handlePayment = async () => {
    if (!bookingPayload || amount === null) {
      alert("Booking data missing. Please restart the process.");
      return;
    }

    const payloadAmount = Number(bookingPayload.paymentInfos?.[0]?.amount);
    if (payloadAmount && Math.abs(payloadAmount - amount) > 0.01) {
      setPaymentError("Payment amount mismatch. Please re-select plan and try again.");
      return;
    }

    if (walletBalance !== null && walletBalance < amount) {
      setPaymentError('Insufficient wallet balance.');
      return;
    }

    if (isProcessing) return;

    setIsProcessing(true);
    setPaymentError(null);

    let debitSuccess = false;
    const debitRefId = bookingPayload.bookingId || `INS-${Date.now()}`;

    try {
      const token = getFreshToken();
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};

      // 1. Deduct from internal wallet using fresh context headers
      const debitResponse = await API.post('/user/wallet/debit', {
        amount: amount,
        referenceType: 'INSURANCE',
        referenceId: debitRefId,
        description: `Insurance Payment: ${selectedPlan?.name || 'Policy'}`
      }, config);

      if (!debitResponse.data?.success) {
        throw new Error(debitResponse.data?.message || 'Wallet deduction failed.');
      }

      debitSuccess = true;
      
      // 2. Call TripJack Booking API with fresh headers
      let response;
      try {
        response = await bookInsurancePlan(bookingPayload, config);
      } catch (bookingError: any) {
        console.error('Insurance booking API call threw error:', bookingError);
        
        // Attempt automatic reversal/refund to wallet
        try {
          const refundResponse = await API.post('/user/wallet/credit', {
            amount: amount,
            type: 'REFUND',
            paymentMethod: 'WALLET_REFUND',
            referenceType: 'INSURANCE_REFUND',
            referenceId: debitRefId,
            description: `Refund for failed Insurance Booking: ${selectedPlan?.name || 'Policy'}`
          }, config);

          if (refundResponse.data?.success) {
            setPaymentError(
              `Insurance booking failed. Your wallet payment of ₹${amount.toLocaleString()} has been automatically refunded to your wallet balance.`
            );
          } else {
            setPaymentError(
              `Insurance booking failed. If your wallet was debited, please contact support with reference ${debitRefId} for immediate assistance.`
            );
          }
        } catch (refundErr) {
          setPaymentError(
            `Insurance booking failed. If your wallet was debited, please contact support with reference ${debitRefId} for immediate assistance.`
          );
        }
        return;
      }
      
      if (response && (response.status || response.statusCode === 200)) {
        const bid = response.recordId;
        
        sessionStorage.removeItem('insurance_payment_bookingPayload');
        sessionStorage.removeItem('insurance_payment_amount');
        sessionStorage.removeItem('insurance_selectedPlan');
        sessionStorage.removeItem('insurance_reviewData');

        navigate(`/insurance/confirmation?_id=${bid || response.bookingId}`, {
          state: {
            bookingDetails: response.body || response,
            plan: selectedPlan,
          },
        });
      } else {
        const failMsg = response?.message || 'Payment failed at provider.';
        
        // Attempt automatic reversal/refund to wallet
        try {
          const refundResponse = await API.post('/user/wallet/credit', {
            amount: amount,
            type: 'REFUND',
            paymentMethod: 'WALLET_REFUND',
            referenceType: 'INSURANCE_REFUND',
            referenceId: debitRefId,
            description: `Refund for failed Insurance Booking: ${selectedPlan?.name || 'Policy'}`
          }, config);

          if (refundResponse.data?.success) {
            setPaymentError(
              `Insurance booking failed (${failMsg}). Your wallet payment of ₹${amount.toLocaleString()} has been automatically refunded.`
            );
          } else {
            setPaymentError(
              `Insurance booking failed (${failMsg}). Please contact support with reference ${debitRefId}.`
            );
          }
        } catch (refundErr) {
          setPaymentError(
            `Insurance booking failed (${failMsg}). Please contact support with reference ${debitRefId}.`
          );
        }
      }
    } catch (error: any) {
      if (!debitSuccess) {
        const msg =
          error.response?.data?.message || error.message || 'An error occurred during payment.';
        setPaymentError(msg);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  if (isAuthLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center space-y-3">
          <Loader2 className="animate-spin text-[#1D2B6B] mx-auto" size={40} />
          <p className="text-sm font-medium text-gray-500">Securing payment connection...</p>
        </div>
      </div>
    );
  }

  if (!bookingPayload) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 font-sans bg-gray-50">
        <AlertCircle className="text-red-500 mb-4" size={48} />
        <h2 className="text-xl font-bold">Invalid Session</h2>
        <p className="text-gray-500 mb-4">No booking information found.</p>
        <button onClick={() => navigate('/')} className="bg-[#1D2B6B] text-white px-6 py-2 rounded-lg font-bold transition-colors hover:bg-[#152052]">
          BACK TO HOME
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F6F9] font-sans text-[#1A2B3D] pb-20">
      <InsuranceNavbar />
      
      <header className="bg-[#1D2B6B] text-white p-6 md:p-8 shadow-md mb-6 md:mb-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <h1 className="text-xl md:text-2xl font-bold tracking-normal">Checkout</h1>
          <div className="text-left sm:text-right">
            <p className="text-[9px] font-bold uppercase tracking-widest opacity-70 mb-0.5">
              Total Amount
            </p>
            <p className="text-2xl font-black italic">₹{amount?.toLocaleString()}</p>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8">
        <div className="lg:col-span-8 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col md:flex-row min-h-[380px] md:min-h-[420px]">
          
          <div className="w-full md:w-56 bg-gray-50 border-b md:border-b-0 md:border-r border-gray-200">
            <p className="p-4 md:p-5 text-xs font-bold text-gray-400 uppercase tracking-wider hidden sm:block">
              Payment Mode
            </p>
            <div className="flex flex-row overflow-x-auto md:flex-col scrollbar-none">
              {paymentOptions.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setActiveMode(opt.id as PaymentMode)}
                  className={`flex items-center justify-between p-4 text-left transition-all shrink-0 md:shrink border-b-2 md:border-b-0 md:border-l-4 ${
                    activeMode === opt.id
                      ? 'bg-white border-[#1D2B6B] text-[#1D2B6B] md:border-l-[#1D2B6B]'
                      : 'border-transparent text-gray-500 hover:bg-gray-100/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={activeMode === opt.id ? 'text-[#1D2B6B]' : 'text-gray-400'}>
                      {opt.icon}
                    </span>
                    <p className="text-xs font-bold tracking-wide leading-tight">{opt.label}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 p-6 sm:p-8 md:p-10 flex flex-col justify-center">
            {activeMode === 'wallets' && (
              <div className="space-y-6 sm:space-y-8">
                <div className="text-center space-y-3">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 bg-blue-50/80 rounded-full flex items-center justify-center mx-auto text-[#1D2B6B] shadow-inner">
                    <Wallet size={28} className="sm:size-8" />
                  </div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-bold tracking-tight text-[#1D2B6B]">
                      Pay via Wallet
                    </h3>
                    <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider mt-1">
                      Fast & Secure Deduction
                    </p>
                  </div>
                </div>

                <div className="bg-gray-50 p-4 sm:p-6 rounded-xl border border-gray-200/60 flex flex-col items-center gap-1">
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">
                    Available Balance
                  </span>
                  {isFetchingWallet ? (
                    <Loader2 className="animate-spin text-blue-600 my-1" size={20} />
                  ) : (
                    <span className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">
                      ₹{walletBalance?.toLocaleString() ?? '0'}
                    </span>
                  )}
                </div>

                {paymentError && (
                  <div className="bg-red-50 text-red-600 p-3.5 rounded-lg text-xs font-semibold border border-red-100 flex items-center gap-2">
                    <AlertCircle size={15} className="shrink-0" /> {paymentError}
                  </div>
                )}

                <button
                  onClick={handlePayment}
                  disabled={isProcessing || isFetchingWallet || (walletBalance !== null && walletBalance < (amount || 0))}
                  className="w-full bg-[#1D2B6B] hover:bg-[#152052] disabled:bg-gray-200 disabled:text-gray-400 py-4 sm:py-5 rounded-lg font-bold text-xs uppercase tracking-widest shadow-md transition-all active:scale-[0.99] flex items-center justify-center gap-2.5 text-white"
                >
                  {isProcessing ? (
                    <>
                      PROCESSING... <Loader2 className="animate-spin" size={16} />
                    </>
                  ) : (
                    <>
                      CONFIRM PAYMENT <ChevronRight size={16} />
                    </>
                  )}
                </button>

                <p className="text-[9px] text-gray-400 text-center font-medium max-w-sm mx-auto leading-normal">
                  By clicking confirm, you authorize the deduction of ₹{amount?.toLocaleString()}{' '}
                  from your wallet balance.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-5 md:space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-5 sm:p-6 shadow-sm">
            <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">
              Booking Summary
            </h4>
            <div className="space-y-4">
              <div className="flex justify-between items-start gap-2">
                <div>
                  <p className="text-xs sm:text-sm font-bold text-[#1D2B6B] uppercase">
                    {selectedPlan?.name || 'Insurance Plan'}
                  </p>
                  <p className="text-[9px] text-gray-400 font-bold uppercase mt-0.5">
                    {selectedPlan?.provider || 'TripJack'}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs sm:text-sm font-bold text-slate-800">
                    ₹{amount?.toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-gray-100 space-y-2">
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-gray-400">
                  <span>Travelers</span>
                  <span className="text-slate-700">{bookingPayload?.pli?.[0]?.pi?.[0]?.iti?.length || 1} Pax</span>
                </div>
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-gray-400">
                  <span>Coverage</span>
                  <span className="text-slate-700">
                    {selectedPlan?.travelCoverAmount || 'Standard'} USD
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200 flex justify-between items-center">
                <span className="text-xs font-bold uppercase text-slate-700">Total Payable</span>
                <span className="text-lg sm:text-xl font-black text-[#1D2B6B] italic">
                  ₹{amount?.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4 shadow-sm">
            <h4 className="text-[10px] font-bold text-gray-800 uppercase tracking-widest">
              Safe & Secure
            </h4>

            <div className="flex items-start gap-3">
              <div className="p-2 bg-green-50 rounded text-green-600 shrink-0">
                <Lock size={16} />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-800 uppercase">SSL Encrypted</p>
                <p className="text-[10px] text-gray-400 font-medium mt-0.5 leading-normal">
                  Your data is protected with 256-bit encryption
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 bg-blue-50 rounded text-blue-600 shrink-0">
                <BadgeCheck size={16} />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-800 uppercase">Verified Booking</p>
                <p className="text-[10px] text-gray-400 font-medium mt-0.5 leading-normal">
                  Industry standard security measures applied
                </p>
              </div>
            </div>
          </div>

          <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-5 shadow-sm">
            <h4 className="text-[10px] font-bold text-blue-900 uppercase tracking-widest">
              Need Help?
            </h4>
            <p className="text-[10px] text-blue-700/80 mt-1 font-medium leading-normal">
              Our customer support team is available 24/7
            </p>
            <button className="text-xs font-bold text-[#1D2B6B] uppercase mt-3.5 hover:underline flex items-center transition-all bg-transparent border-0 cursor-pointer">
              Contact Support →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InsurancePaymentVault;
