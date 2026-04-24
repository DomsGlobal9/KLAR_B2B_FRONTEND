import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  CreditCard, 
  Smartphone, 
  Building2, 
  Wallet, 
  Clock, 
  HandCoins, 
  ShieldCheck, 
  Lock, 
  Zap,
  ChevronRight,
  Heart,
  BadgeCheck,
} from 'lucide-react';

type PaymentMode = 'card' | 'upi' | 'netbanking' | 'wallets' | 'emi' | 'paylater';

const InsurancePaymentVault: React.FC = () => {
  const [activeMode, setActiveMode] = useState<PaymentMode>('card');
  const [cardType, setCardType] = useState<'credit' | 'debit'>('credit');
  const [selectedSavedCard, setSelectedSavedCard] = useState<string>('visa');
  const navigate = useNavigate();

  // --- Sidebar Menu Data ---
  const paymentOptions = [
    { id: 'card', label: 'Credit/Debit Card', sub: 'Save 3% on SBI Cards', icon: <CreditCard size={18}/> },
    { id: 'upi', label: 'UPI', sub: 'Popular', icon: <Smartphone size={18}/>, badge: 'Popular' },
    { id: 'netbanking', label: 'Net Banking', icon: <Building2 size={18}/> },
    { id: 'wallets', label: 'Wallets', icon: <Wallet size={18}/> },
    { id: 'emi', label: 'EMI', sub: 'No Cost EMI Available', icon: <HandCoins size={18}/> },
    { id: 'paylater', label: 'Pay Later', icon: <Clock size={18}/> },
  ];

  return (
    <div className="min-h-screen bg-[#F3F5F7] font-sans text-[#1A2B3D] pb-20">
      {/* Blue Header Section */}
      <header className="bg-[#2A3982] text-white p-6 md:p-8 shadow-lg mb-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Select your Payment</h1>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT: MAIN PAYMENT CARD */}
        <div className="lg:col-span-8 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row overflow-hidden">
          
          {/* Sidebar Tabs */}
          <div className="w-full md:w-56 bg-gray-50 border-r border-gray-100">
            <p className="p-5 text-sm font-bold text-gray-500 uppercase tracking-wider">Select Payment Mode</p>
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
                      {opt.sub && (
                        <p className={`text-[9px] mt-0.5 ${opt.badge ? 'text-green-600 font-black' : 'text-gray-400 font-medium'}`}>
                          {opt.sub}
                        </p>
                      )}
                    </div>
                  </div>
                  <ChevronRight size={14} className="text-gray-300" />
                </button>
              ))}
            </div>
          </div>

          {/* Dynamic Content Area */}
          <div className="flex-1 p-6 md:p-8">
            {activeMode === 'card' && (
              <div className="space-y-6 animate-in fade-in duration-300">
                {/* Promo Banner */}
                <div className="bg-[#2A3982] text-white p-4 rounded-lg flex items-center gap-3 shadow-md">
                   <ShieldCheck className="text-blue-300" size={20} />
                   <span className="text-xs font-bold uppercase tracking-widest">Save 3% on SBI Credit Cards</span>
                </div>

                {/* Card Type Selector */}
                <div className="flex gap-2 p-1 bg-gray-100 rounded-xl">
                   <button 
                    onClick={() => setCardType('credit')}
                    className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${cardType === 'credit' ? 'bg-white text-blue-600 shadow-sm border border-blue-200' : 'text-gray-500'}`}
                   >Credit Card</button>
                   <button 
                    onClick={() => setCardType('debit')}
                    className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${cardType === 'debit' ? 'bg-white text-blue-600 shadow-sm border border-blue-200' : 'text-gray-500'}`}
                   >Debit Card</button>
                </div>

                {/* Saved Cards Section */}
                <div className="space-y-3">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Saved Cards</p>
                  
                  {/* Visa Card */}
                  <div className={`p-4 border rounded-xl flex items-center justify-between cursor-pointer transition-all ${selectedSavedCard === 'visa' ? 'border-blue-500 bg-blue-50/30' : 'border-gray-200'}`} onClick={() => setSelectedSavedCard('visa')}>
                    <div className="flex items-center gap-4">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedSavedCard === 'visa' ? 'border-blue-600' : 'border-gray-300'}`}>
                        {selectedSavedCard === 'visa' && <div className="w-2.5 h-2.5 rounded-full bg-blue-600" />}
                      </div>
                      <div className="bg-blue-700 text-white px-2 py-0.5 rounded italic font-black text-[10px]">VISA</div>
                      <div>
                        <p className="text-xs font-black tracking-tighter">**** **** **** 4532</p>
                        <p className="text-[9px] text-gray-400 font-bold uppercase">Expires 12/28</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[9px] font-black text-green-600 bg-green-50 px-2 py-0.5 rounded-full border border-green-100 uppercase tracking-tighter">Verified</span>
                      <Heart size={14} className="text-gray-300" />
                    </div>
                  </div>

                  {/* Mastercard */}
                  <div className={`p-4 border rounded-xl flex items-center justify-between cursor-pointer transition-all ${selectedSavedCard === 'mc' ? 'border-blue-500 bg-blue-50/30' : 'border-gray-200'}`} onClick={() => setSelectedSavedCard('mc')}>
                    <div className="flex items-center gap-4">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedSavedCard === 'mc' ? 'border-blue-600' : 'border-gray-300'}`}>
                        {selectedSavedCard === 'mc' && <div className="w-2.5 h-2.5 rounded-full bg-blue-600" />}
                      </div>
                      <div className="bg-red-500 text-white px-2 py-0.5 rounded font-black text-[10px]">MC</div>
                      <div>
                        <p className="text-xs font-black tracking-tighter">**** **** **** 8976</p>
                        <p className="text-[9px] text-gray-400 font-bold uppercase">Expires 09/26</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[9px] font-black text-green-600 bg-green-50 px-2 py-0.5 rounded-full border border-green-100 uppercase tracking-tighter">Verified</span>
                      <Heart size={14} className="text-gray-300" />
                    </div>
                  </div>

                  {/* Add New Card Button */}
                  <div className="p-4 border border-gray-200 rounded-xl flex items-center gap-4 hover:bg-gray-50 transition-all cursor-pointer">
                    <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
                    <div className="flex items-center gap-2 text-gray-500">
                      <CreditCard size={16} />
                      <span className="text-xs font-bold uppercase tracking-widest">Add New Card</span>
                    </div>
                  </div>
                </div>

                {/* New Card Input Form */}
                <div className="space-y-4 pt-6 border-t border-gray-50">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">New Card Details</p>
                  
                  <div className="relative group">
                    <label className="absolute -top-2 left-3 bg-white px-1 text-[9px] font-black text-gray-400 uppercase tracking-widest">Card Number</label>
                    <input type="text" placeholder="1234 5678 9012 3456" className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold outline-none focus:border-blue-500 transition-all" />
                  </div>

                  <div className="relative group">
                    <label className="absolute -top-2 left-3 bg-white px-1 text-[9px] font-black text-gray-400 uppercase tracking-widest">Cardholder Name</label>
                    <input type="text" placeholder="Name as on card" className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold outline-none focus:border-blue-500 transition-all" />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="relative">
                      <label className="absolute -top-2 left-3 bg-white px-1 text-[9px] font-black text-gray-400 uppercase tracking-widest">Expiry Date</label>
                      <input type="text" placeholder="MM/YY" className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold outline-none focus:border-blue-500 transition-all" />
                    </div>
                    <div className="relative">
                      <label className="absolute -top-2 left-3 bg-white px-1 text-[9px] font-black text-gray-400 uppercase tracking-widest">CVV</label>
                      <input type="password" placeholder="***" className="w-full border border-gray-300 rounded-lg p-3 text-sm font-semibold outline-none focus:border-blue-500 transition-all" />
                    </div>
                  </div>

                  <p className="text-[10px] text-gray-400 font-bold text-center">Securely save this card for faster checkout next time</p>
                <Link to="/insurance/confirmation">
                     <button 
                  // onClick={() => navigate('/insurance/confirmation')}
                  className="w-full bg-[#FF4242] hover:bg-[#e03a3a] text-white py-4 rounded-xl font-black text-sm uppercase tracking-[0.2em] shadow-lg transition-all active:scale-[0.98]">
                    Pay ₹13,295
                  </button>
                </Link>
                 
                </div>
              </div>
            )}

            {/* Other Payment Modes Placeholders */}
            {activeMode !== 'card' && (
              <div className="h-full flex flex-col items-center justify-center p-10 text-center animate-in slide-in-from-bottom-4 duration-300">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4 text-gray-400">
                  {paymentOptions.find(o => o.id === activeMode)?.icon}
                </div>
                <h3 className="font-black uppercase tracking-widest text-[#2A3982]">Payment through {activeMode.toUpperCase()}</h3>
                <p className="text-xs text-gray-400 mt-2 font-bold uppercase tracking-tight">System is ready for integration</p>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: TRUST & BADGES */}
        <div className="lg:col-span-4 space-y-6">
          {/* Security Card */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-6">
            <h4 className="text-sm font-bold text-gray-800 uppercase tracking-widest">Safe & Secure Payment</h4>
            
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
                <p className="text-xs font-black uppercase tracking-tight">PCI DSS Compliant</p>
                <p className="text-[10px] text-gray-400 font-medium">Industry standard security measures</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-2 bg-orange-50 rounded-lg text-orange-600"><Zap size={20}/></div>
              <div>
                <p className="text-xs font-black uppercase tracking-tight">Instant Confirmation</p>
                <p className="text-[10px] text-gray-400 font-medium">Get booking voucher in minutes</p>
              </div>
            </div>
          </div>

          {/* Trusted Partners */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h4 className="text-sm font-bold text-gray-800 uppercase tracking-widest mb-4">Trusted Payment Partners</h4>
            <div className="grid grid-cols-3 gap-2">
               <div className="bg-gray-50 p-3 rounded-lg text-[9px] font-black text-gray-400 text-center uppercase border border-gray-100">Razorpay</div>
               <div className="bg-gray-50 p-3 rounded-lg text-[9px] font-black text-gray-400 text-center uppercase border border-gray-100">PayU</div>
               <div className="bg-gray-50 p-3 rounded-lg text-[9px] font-black text-gray-400 text-center uppercase border border-gray-100">CCAvenue</div>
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