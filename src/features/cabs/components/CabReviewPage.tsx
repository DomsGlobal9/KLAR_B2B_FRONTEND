import { useState, useEffect } from 'react';
import { 
    ChevronDown, 
    Car, 
    User, 
    Mail, 
    Phone, 
    FileText, 
    Plus, 
    CreditCard, 
    CheckCircle2, 
    Clock, 
    Shield, 
    Info,
    ChevronRight,
    MapPin,
    ArrowRight,
    Search,
    X,
    AlertCircle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Footer from '@/components/layout/Footer';
import MainNavbar from '@/components/layout/Navbar/MainNavbar';
import { createCabBooking } from '@/api/cabs.api';
import { useAuth } from '@/features/authentication/hooks/useAuth';
import { getWalletInfo, deductWalletBalance } from '@/api/wallet.api';
import { getMyMarkups } from '@/api/markup.api';

export default function CabReviewPage() {
    const navigate = useNavigate();
    const { user, token } = useAuth();
    const [selectedCab, setSelectedCab] = useState<any>(null);
    const [searchParams, setSearchParams] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectedAddons, setSelectedAddons] = useState<string[]>(['waiting_30']);
    const [travellerForm, setTravellerForm] = useState({
        firstName: '',
        lastName: '',
        email: '',
        pan: '',
        phone: '',
        specialRequest: ''
    });
    const [showTravellerDropdown, setShowTravellerDropdown] = useState(false);
    const [confirmed, setConfirmed] = useState(false);
    const [bookingSuccess, setBookingSuccess] = useState<any>(null);
    const [walletBalance, setWalletBalance] = useState<number | null>(null);
    const [selectedPayment, setSelectedPayment] = useState('wallet'); // default to wallet
    const [markups, setMarkups] = useState<any[]>([]);
    const [showInsufficientBalanceModal, setShowInsufficientBalanceModal] = useState(false);

    useEffect(() => {
        const storedCab = sessionStorage.getItem('selectedCab');
        const storedParams = sessionStorage.getItem('cabSearchParams');

        if (storedCab && storedParams) {
            try {
                setSelectedCab(JSON.parse(storedCab));
                setSearchParams(JSON.parse(storedParams));
                setIsLoading(false);
            } catch (err) {
                console.error("Failed to parse session storage", err);
                navigate('/dashboard');
            }
        } else {
            navigate('/dashboard');
        }

        // Auth check - should have been handled by search results, but for direct access/refresh:
        const activeToken = token || localStorage.getItem('token') || localStorage.getItem('authToken');
        if (!activeToken) {
           sessionStorage.setItem('redirectPath', '/cabs/review');
           navigate('/login');
        }

        fetchWalletInfo();
        fetchMarkups();
    }, [navigate, token]);

    const fetchMarkups = async () => {
        try {
            const response = await getMyMarkups('CABS');
            if (response.data.success) {
                setMarkups(response.data.data);
            }
        } catch (error) {
            console.error('Failed to fetch markups:', error);
        }
    };

    const fetchWalletInfo = async () => {
        try {
            const response = await getWalletInfo();
            if (response.data.success) {
                setWalletBalance(response.data.data.balance);
            }
        } catch (error) {
            console.error('Failed to fetch wallet info:', error);
        }
    };

    // Removed hardcoded travellersList for strictly dynamic behavior
    const travellersList: any[] = []; 

    const toggleAddon = (id: string) => {
        setSelectedAddons(prev => 
            prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]
        );
    };

    const handleTravellerSelect = (traveller: any) => {
        const [first, ...last] = traveller.name.split(' ');
        setTravellerForm(prev => ({
            ...prev,
            firstName: first,
            lastName: last.join(' '),
            email: traveller.email,
            phone: traveller.phone
        }));
        setShowTravellerDropdown(false);
    };

    const handleBooking = async () => {
        if (!confirmed || !selectedCab || !searchParams) return;

        setIsSubmitting(true);
        try {
            const totalAmount = finalCabPrice;

            if (selectedPayment === 'wallet') {
                if (walletBalance === null || walletBalance < totalAmount) {
                    setShowInsufficientBalanceModal(true);
                    setIsSubmitting(false);
                    return;
                }

                const debitPayload = {
                    amount: Math.round(totalAmount),
                    referenceType: 'CAB_BOOKING',
                    referenceId: `cab-${Date.now()}`,
                    description: `Cab Booking from ${typeof searchParams?.from === 'string' ? searchParams.from.split(',')[0] : (searchParams?.from?.address?.city || 'Origin')} to ${typeof searchParams?.to === 'string' ? searchParams.to.split(',')[0] : (searchParams?.to?.address?.city || 'Destination')}`
                };

                const debitResponse = await deductWalletBalance(debitPayload);
                if (!debitResponse.data.success) {
                    throw new Error(debitResponse.data.message || 'Wallet deduction failed');
                }
                setWalletBalance(debitResponse.data.data.newBalance);
            }

            const q = selectedCab.rawQuote;
            const taxAmount = Number(q.fareBreakup?.totalTax || q.pricing?.totalTax || selectedCab?.tax || 0);
            const netAmount = Number(q.fareBreakup?.totalFare || q.pricing?.totalAmount || selectedCab?.price || 0);
            const grossAmount = netAmount + taxAmount;

            const bookingPayload = {
                journeyInfo: {
                    pickupDateTime: searchParams.pickupDate.replace(' ', 'T') + ':00',
                    journeyType: (searchParams.journeyType || 'airport_transfer').toUpperCase(),
                    tripType: (searchParams.tripType || 'oneway').toUpperCase(),
                    passengers: Number(searchParams.passengers || 1),
                    distance: searchParams?.distance || "10 Km",
                    duration: searchParams?.duration || 30
                },
                addons: [],
                routeDetail: {
                    isDomestic: true,
                    origin: {
                        displayAddress: searchParams?.from || 'Origin',
                        lat: searchParams.origin?.lat,
                        long: searchParams.origin?.long
                    },
                    destination: {
                        displayAddress: searchParams?.to || 'Destination',
                        lat: searchParams.destination?.lat,
                        long: searchParams.destination?.long
                    }
                },
                quotationInfo: {
                    vehicleType: q.vehicleType,
                    vehicleCategory: q.vehicleCategory,
                    quoteId: q.quotationId,
                    childQuoteId: q.quoteChildId || "",
                    paxCount: q.paxCount || searchParams.passengers || 1,
                    luggageCount: q.luggageCount || searchParams.bags || 2,
                    vendorId: q.vendorId
                },
                pricingInfo: {
                    netAmount: netAmount.toFixed(2),
                    addonsPrice: "0.00",
                    tjTaxAmount: taxAmount.toFixed(2),
                    tjManagementFee: "0.00",
                    agentMarkup: 0,
                    agentMarkupSplitup: {
                        onwardJourneyMarkup: 0,
                        returnJourneyMarkup: 0
                    },
                    grossAmount: grossAmount.toFixed(2)
                },
                passengerDetail: {
                    firstName: travellerForm.firstName,
                    lastName: travellerForm.lastName,
                    email: travellerForm.email,
                    phone: travellerForm.phone
                },
                userId: user?.userId || user?.id || user?._id || localStorage.getItem('userId'),
                consent: "yes"
            };

            console.log('Sending booking request:', bookingPayload);
            const response = await createCabBooking(bookingPayload);
            setBookingSuccess(response);
        } catch (error) {
            console.error('Booking failed:', error);
            alert('Failed to process booking. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
            </div>
        );
    }

    if (bookingSuccess) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
               <div className="bg-white rounded-3xl p-12 shadow-2xl max-w-lg w-full text-center border border-gray-100 flex flex-col items-center">
                  <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mb-8 animate-bounce">
                     <CheckCircle2 className="w-12 h-12 text-green-500" />
                  </div>
                  <h1 className="text-3xl font-black text-gray-900 mb-4">Booking Successful!</h1>
                  <p className="text-gray-500 font-medium mb-8">
                     Your trip from <span className="text-gray-900 font-bold">{typeof searchParams?.from === 'string' ? searchParams.from.split(',')[0] : (searchParams?.from?.address?.city || 'Origin')}</span> to <span className="text-gray-900 font-bold">{typeof searchParams?.to === 'string' ? searchParams.to.split(',')[0] : (searchParams?.to?.address?.city || 'Destination')}</span> has been confirmed.
                  </p>
                  <div className="w-full bg-gray-50 rounded-2xl p-6 mb-8 text-left border border-gray-100 italic font-medium text-gray-600 text-sm">
                     "Your driver details will be shared 24 hours before your trip via email and SMS."
                  </div>
                  <button 
                    onClick={() => navigate('/dashboard')}
                    className="w-full bg-blue-600 text-white font-bold py-4 rounded-2xl shadow-xl hover:bg-blue-700 transition-all active:scale-95"
                  >
                    Go Back to Dashboard
                  </button>
               </div>
            </div>
        );
    }

    const getMarkupForService = (serviceType: string) => {
        if (!Array.isArray(markups)) return { percentage: 0, fixed: 0 };
        const markup = markups.find(m => m?.serviceType === serviceType);
        if (!markup) return { percentage: 0, fixed: 0 };
        return {
            percentage: markup.percentageMarkup || 0,
            fixed: markup.fixedMarkup || 0
        };
    };

    const baseFare = Number(selectedCab?.price || selectedCab?.rawQuote?.pricing?.totalAmount || selectedCab?.rawQuote?.fareBreakup?.totalFare || 0);
    const cabTax = Number(selectedCab?.tax || selectedCab?.rawQuote?.pricing?.totalTax || selectedCab?.rawQuote?.fareBreakup?.totalTax || 0);
    const cabPrice = baseFare + cabTax;
    const cabMarkupDetails = getMarkupForService('CABS');
    const cabMarkupDisplay = cabMarkupDetails.percentage > 0 
        ? `${cabMarkupDetails.percentage}%` 
        : `₹${cabMarkupDetails.fixed}`;
    const cabMarkupAmount = (cabPrice * cabMarkupDetails.percentage / 100) + cabMarkupDetails.fixed;
    const finalCabPrice = cabPrice + cabMarkupAmount;

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col pt-16 font-outfit">
            <MainNavbar activeService="cabs" />

            {/* Top Navigation / Breadcrumb */}
            <div className="bg-white border-b border-gray-100 py-3 px-8">
                <div className="max-w-7xl mx-auto flex items-center text-xs font-medium text-gray-500 gap-2">
                    <span className="hover:text-blue-500 cursor-pointer" onClick={() => navigate('/dashboard')}>Home</span>
                    <ChevronRight className="w-3 h-3" />
                    <span className="hover:text-blue-500 cursor-pointer" onClick={() => navigate('/cabs/search')}>Cabs in Delhi</span>
                    <ChevronRight className="w-3 h-3" />
                    <span className="text-gray-900">Cab Review</span>
                </div>
            </div>

            <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    
                    {/* Left Column: Details & Forms */}
                    <div className="lg:col-span-8 space-y-6">
                        
                        {/* Header Summary */}
                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                <div className="space-y-1">
                                    <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                                        {searchParams?.journeyType === 'airport_transfer' ? 'Airport Transfers' : (searchParams?.journeyType ? String(searchParams.journeyType).toUpperCase() : 'CITY TRANSFER')} 
                                        <span className="text-gray-300 mx-2">|</span> 
                                        <span className="text-gray-500 text-lg font-semibold">{searchParams?.tripType === 'round_trip' ? 'Round Trip' : 'One Way'}</span>
                                    </h1>
                                    <div className="flex items-center gap-2 text-sm text-blue-500 font-medium">
                                        <Info className="w-4 h-4" />
                                        <span>Full details of your route and vehicle are shown below.</span>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8 relative">
                                <div className="flex items-start gap-4">
                                    <div className="mt-1 flex flex-col items-center shrink-0">
                                        <div className="w-2.5 h-2.5 rounded-full border-2 border-orange-500 bg-white" />
                                        <div className="w-0.5 h-16 border-l-2 border-dashed border-gray-200" />
                                        <div className="w-2.5 h-2.5 rounded-full border-2 border-gray-300 bg-white" />
                                    </div>
                                    <div className="flex flex-col gap-6">
                                        <div className="flex-1">
                                            <p className="text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-1">Pickup</p>
                                            <h3 className="font-bold text-gray-900 leading-tight">{searchParams?.from || 'Origin'}</h3>
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-1">Drop</p>
                                            <h3 className="font-bold text-gray-900 leading-tight">{searchParams?.to || 'Destination'}</h3>
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-6 flex items-center gap-2 text-xs font-bold text-gray-600 bg-gray-50 p-2 rounded-lg inline-flex">
                                    <Clock className="w-3.5 h-3.5" />
                                    <span>{searchParams.pickupDate}</span>
                                </div>
                            </div>
                        </div>

                        {/* Vehicle Card */}
                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col sm:flex-row gap-8">
                            <div className="w-full sm:w-48 h-32 bg-gray-50 rounded-xl flex items-center justify-center p-4 relative group overflow-hidden shrink-0">
                                <span className="absolute top-2 left-2 bg-gray-100 text-[10px] font-bold px-2 py-0.5 rounded tracking-widest text-gray-500 uppercase">{selectedCab?.vehicleType || 'Cab'}</span>
                                <img 
                                    src={selectedCab?.image || ''} 
                                    alt={selectedCab?.vehicleName || 'Vehicle'} 
                                    className="max-w-full max-h-full object-contain group-hover:scale-110 transition-transform duration-500" 
                                />
                            </div>
                            <div className="flex-1 flex flex-col justify-between">
                                <div className="space-y-4">
                                    <div className="flex items-center gap-4">
                                        <h2 className="text-2xl font-bold text-gray-900">{selectedCab?.vehicleName || 'Standard Vehicle'}</h2>
                                        <div className="flex items-center gap-1.5 bg-green-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm">
                                            {selectedCab?.rating ? Number(selectedCab.rating).toFixed(1) : '4.5'} <span className="text-white/60">★</span>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap gap-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                        <div className="flex items-center gap-1.5">
                                            <User className="w-4 h-4 text-gray-400" />
                                            <span>{selectedCab?.seats || 4} Seats</span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <Shield className="w-4 h-4 text-gray-400" />
                                            <span>{selectedCab?.bags || 2} Bags</span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <CheckCircle2 className="w-4 h-4 text-gray-400" />
                                            <span>{Array.isArray(selectedCab?.features) ? selectedCab.features[0] : 'AC'}</span>
                                        </div>
                                    </div>
                                    <button className="text-blue-500 text-xs font-bold hover:underline underline-offset-4 transition-all">View policies</button>
                                </div>
                                <div className="mt-4 sm:mt-0 pt-4 sm:pt-0 sm:text-right">
                                    <div className="text-2xl font-black text-gray-900">₹{finalCabPrice.toLocaleString()}</div>
                                    <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Inc. GST</div>
                                </div>
                            </div>
                        </div>

                        {/* Traveller Details */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="w-full px-8 py-5 flex items-center justify-between border-b border-gray-50">
                                <h2 className="text-lg font-bold text-gray-900 font-outfit">Primary traveller details</h2>
                            </div>
                            <div className="px-8 py-8 space-y-6">
                                <div className="bg-blue-50/50 rounded-xl p-4 flex items-start gap-4 border border-blue-100">
                                    <Info className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                                    <p className="text-xs font-medium text-blue-700 leading-relaxed">
                                        We will use your email and contact number to share cab and driver details 24 hours before trip start.
                                    </p>
                                </div>

                                <div className="relative">
                                    <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                                        <Search className="w-4 h-4 text-gray-400" />
                                    </div>
                                    <input 
                                        type="text" 
                                        placeholder="Search for travellers list"
                                        onFocus={() => setShowTravellerDropdown(true)}
                                        className="w-full bg-white border border-gray-100 rounded-xl py-3 pl-12 pr-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all placeholder:text-gray-400"
                                    />
                                    
                                    {showTravellerDropdown && (
                                        <>
                                            <div className="fixed inset-0 z-10" onClick={() => setShowTravellerDropdown(false)} />
                                            <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-100 rounded-xl shadow-2xl z-20 overflow-hidden animate-in fade-in zoom-in-95 duration-200 max-h-60 overflow-y-auto">
                                                {travellersList.map((t, idx) => (
                                                    <button 
                                                        key={idx}
                                                        onClick={() => handleTravellerSelect(t)}
                                                        className="w-full px-6 py-4 flex items-center gap-4 hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0 group text-left"
                                                    >
                                                        <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-500 font-bold group-hover:bg-blue-500 group-hover:text-white transition-all shrink-0">
                                                            {t.name.charAt(0)}
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <div className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors truncate">{t.name}</div>
                                                            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t.gender}, {t.age} Years</div>
                                                        </div>
                                                    </button>
                                                ))}
                                            </div>
                                        </>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">First name</label>
                                        <input 
                                            type="text" 
                                            value={travellerForm.firstName}
                                            onChange={(e) => setTravellerForm(prev => ({ ...prev, firstName: e.target.value }))}
                                            placeholder="Enter first name"
                                            className="w-full bg-gray-50 border border-gray-100 rounded-xl px-5 py-3 text-sm font-bold focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-100 transition-all font-outfit"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Last name</label>
                                        <input 
                                            type="text" 
                                            value={travellerForm.lastName}
                                            onChange={(e) => setTravellerForm(prev => ({ ...prev, lastName: e.target.value }))}
                                            placeholder="Enter last name"
                                            className="w-full bg-gray-50 border border-gray-100 rounded-xl px-5 py-3 text-sm font-bold focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-100 transition-all font-outfit"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Email address</label>
                                        <input 
                                            type="email" 
                                            value={travellerForm.email}
                                            onChange={(e) => setTravellerForm(prev => ({ ...prev, email: e.target.value }))}
                                            placeholder="Enter email address"
                                            className="w-full bg-gray-50 border border-gray-100 rounded-xl px-5 py-3 text-sm font-bold focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-100 transition-all font-outfit font-normal"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Phone number</label>
                                        <div className="flex gap-2">
                                            <div className="bg-gray-50 border border-gray-100 rounded-xl px-3 py-3 text-sm font-bold w-20 flex items-center justify-center">+91</div>
                                            <input 
                                                type="tel" 
                                                value={travellerForm.phone}
                                                onChange={(e) => setTravellerForm(prev => ({ ...prev, phone: e.target.value }))}
                                                placeholder="9876543210"
                                                className="flex-1 bg-gray-50 border border-gray-100 rounded-xl px-5 py-3 text-sm font-bold focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-100 transition-all"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Payment Options */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="w-full px-8 py-5 border-b border-gray-50">
                                <h2 className="text-lg font-bold text-gray-900 font-outfit">Payment Method</h2>
                            </div>
                            <div className="p-8 space-y-4">
                                {[
                                    { id: 'wallet', label: 'Wallet Balance', desc: walletBalance !== null ? `Available: ₹${walletBalance.toLocaleString()}` : 'Loading balance...' },
                                ].map((option) => (
                                    <label
                                        key={option.id}
                                        className={`flex items-start gap-4 p-4 border rounded-2xl cursor-pointer transition-all ${selectedPayment === option.id
                                            ? 'bg-blue-50 border-blue-400 shadow-sm'
                                            : 'border-gray-100 hover:bg-gray-50'
                                            }`}
                                    >
                                        <input
                                            type="radio"
                                            name="payment"
                                            value={option.id}
                                            checked={selectedPayment === option.id}
                                            onChange={() => setSelectedPayment(option.id)}
                                            className="mt-1 w-5 h-5 text-blue-600 focus:ring-blue-500"
                                        />
                                        <div>
                                            <p className="font-bold text-gray-900 text-sm">{option.label}</p>
                                            <p className="text-xs text-gray-500 leading-relaxed">{option.desc}</p>
                                        </div>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Process Steps */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {[
                                { step: 1, title: 'Booking Confirmed', desc: 'Instant voucher generation.', icon: CheckCircle2, color: 'bg-blue-50', iconColor: 'text-blue-500' },
                                { step: 2, title: 'Driver Details', desc: 'Shared 24 hours before.', icon: Car, color: 'bg-orange-50', iconColor: 'text-orange-500' },
                                { step: 3, title: 'Safe Pickup', desc: 'On-time guarantee.', icon: MapPin, color: 'bg-green-50', iconColor: 'text-green-500' }
                            ].map((s) => (
                                <div key={s.step} className={`${s.color} rounded-2xl p-6 border border-white/50 group`}>
                                    <div className={`${s.iconColor} mb-4 transform group-hover:scale-110 transition-transform duration-500`}>
                                        <s.icon className="w-8 h-8" />
                                    </div>
                                    <h3 className="font-bold text-gray-900 mb-1">{s.title}</h3>
                                    <p className="text-[11px] text-gray-500 font-bold">{s.desc}</p>
                                </div>
                            ))}
                        </div>

                        {/* Confirmation Checkbox */}
                        <label className="flex items-start gap-4 p-5 bg-orange-50/50 rounded-2xl border border-orange-100 cursor-pointer select-none">
                            <input 
                                type="checkbox" 
                                checked={confirmed}
                                onChange={(e) => setConfirmed(e.target.checked)}
                                className="mt-1 w-6 h-6 rounded-lg border-gray-300 text-orange-500 focus:ring-orange-500 cursor-pointer" 
                            />
                            <span className="text-[11px] font-bold text-gray-500 leading-relaxed">
                                I confirm that the booking details are accurate, the traveller has consented to this reservation and agrees to the 
                                <span className="text-blue-500 hover:underline mx-1">Terms & Conditions</span>.
                            </span>
                        </label>

                        <button 
                            disabled={!confirmed || isSubmitting}
                            onClick={handleBooking}
                            className={`w-full py-5 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all shadow-xl active:scale-95 ${
                                confirmed && !isSubmitting
                                ? 'bg-orange-500 hover:bg-orange-600 text-white' 
                                : 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none'
                            }`}
                        >
                            {isSubmitting ? (
                                <>
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                    Processing...
                                </>
                            ) : (
                                <>
                                    Pay ₹{Math.round(finalCabPrice).toLocaleString()} Now
                                    <ArrowRight className="w-5 h-5" />
                                </>
                            )}
                        </button>
                    </div>

                    {/* Right Column: Pricing Sidebar */}
                    <div className="lg:col-span-4">
                        <div className="sticky top-24 space-y-6">
                            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                                <div className="px-8 py-6 border-b border-gray-50 bg-gray-50/30">
                                    <h2 className="text-lg font-bold text-gray-900 font-outfit">Fare Summary</h2>
                                </div>
                                <div className="p-8 space-y-6">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm font-bold text-gray-500 uppercase tracking-widest">Base Fare</span>
                                        <span className="text-sm font-black text-gray-900">₹{baseFare.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm font-bold text-gray-500 uppercase tracking-widest">Taxes & Fees</span>
                                        <span className="text-sm font-black text-gray-900">₹{cabTax.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm font-bold text-gray-500 uppercase tracking-widest">Service Fee</span>
                                        <span className="text-sm font-black text-green-600 font-bold uppercase tracking-widest">Free</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm font-bold text-gray-500 uppercase tracking-widest">Admin Markup ({cabMarkupDisplay})</span>
                                        <span className="text-sm font-black text-gray-900">₹{cabMarkupAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                    </div>
                                    
                                    <div className="pt-6 border-t border-gray-100 flex justify-between items-center">
                                        <span className="text-lg font-black text-gray-900">Grand Total</span>
                                        <div className="text-right">
                                            <div className="text-3xl font-black text-orange-500">₹{Math.round(finalCabPrice).toLocaleString()}</div>
                                            <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">{selectedCab?.cancellationPolicy?.includes('Free') ? 'Partially Refundable' : 'Non-Refundable'}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />

            {/* Insufficient Balance Modal */}
            {showInsufficientBalanceModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl border border-red-100 flex flex-col items-center text-center animate-in zoom-in-95 duration-300">
                        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mb-6">
                            <AlertCircle className="w-10 h-10 text-red-500" />
                        </div>
                        <h2 className="text-2xl font-black text-gray-900 mb-2">Insufficient Balance</h2>
                        <p className="text-gray-500 font-medium mb-6">
                            Your wallet balance is not enough to complete this booking. Please top up your wallet to continue.
                        </p>
                        
                        <div className="w-full bg-gray-50 rounded-2xl p-5 mb-8 text-left space-y-2 border border-gray-100">
                            <div className="flex justify-between items-center text-sm">
                                <span className="font-bold text-gray-400 uppercase tracking-widest">Required</span>
                                <span className="font-black text-gray-900 text-lg">₹{Math.round(finalCabPrice).toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="font-bold text-gray-400 uppercase tracking-widest">Available</span>
                                <span className="font-black text-red-500 text-lg">₹{Math.round(walletBalance || 0).toLocaleString()}</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 w-full">
                            <button 
                                onClick={() => setShowInsufficientBalanceModal(false)}
                                className="px-6 py-4 bg-gray-100 text-gray-700 font-bold rounded-2xl hover:bg-gray-200 transition-all active:scale-95"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={() => {
                                    setShowInsufficientBalanceModal(false);
                                    // Normally navigate to topup page
                                    // navigate('/profile/wallet'); 
                                }}
                                className="px-6 py-4 bg-blue-600 text-white font-bold rounded-2xl shadow-xl shadow-blue-200 hover:bg-blue-700 transition-all active:scale-95"
                            >
                                Top Up Now
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
