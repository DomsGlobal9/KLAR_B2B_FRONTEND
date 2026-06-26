import { setItemWithTTL, getItemWithTTL, removeItem as removeTTLItem } from '@/utils/localStorageWithTTL';
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Filter, Car, IndianRupee, Clock, Info, ShieldCheck, Search, Loader2, Star, Users, Briefcase, Check } from 'lucide-react';
import MainNavbar from '@/components/layout/Navbar/MainNavbar';
import Footer from '@/components/layout/Footer';
import CabResultCard from '@/features/cabs/components/CabResultCard';
import { getCabQuotes } from '@/api/cabs.api';
import { useAuth } from '@/features/authentication/hooks/useAuth';

export default function CabSearchResultsPage() {
    const navigate = useNavigate();
    const { user, token } = useAuth();
    const [cabs, setCabs] = useState<any[]>([]);
    const [filteredCabs, setFilteredCabs] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchParams, setSearchParams] = useState<any>(null);
    const [activePax, setActivePax] = useState<string | null>(null);
    const [activeFilter, setActiveFilter] = useState<'all' | 'sedan' | 'mini-bus' | 'mini-van' | 'suv' | 'convertable' | 'bus' | 'limousine' | 'hatchback'>('all');
    const [priceMin, setPriceMin] = useState<number>(0);
    const [priceMax, setPriceMax] = useState<number>(50000);
    useEffect(() => {
        const style = document.createElement('style');
        style.textContent = `
            * {
                max-width: 100% !important;
                box-sizing: border-box !important;
            }
            html, body {
                overflow-x: hidden !important;
                width: 100% !important;
            }
            .cab-result-card * {
    max-width: 100% !important;
    white-space: normal !important;
    overflow-wrap: break-word !important;
    word-break: break-word !important;
}
.cab-result-card .break-words {
    word-break: break-all !important;
    white-space: normal !important;
}
            
            .cab-result-card img {
                max-width: 100% !important;
                height: auto !important;
            }
            @media (max-width: 768px) {
                .filter-sidebar {
                    display: none !important;
                }
                .filter-sidebar.open {
                    display: block !important;
                }
                .filter-toggle-btn {
                    display: flex !important;
                }
                .px-4 {
                    padding-left: 12px !important;
                    padding-right: 12px !important;
                }
                .gap-6 {
                    gap: 12px !important;
                }
                .p-6 {
                    padding: 16px !important;
                }
                .grid-cols-3 {
                    grid-template-columns: repeat(2, 1fr) !important;
                }
                .text-2xl {
                    font-size: 18px !important;
                }
                .flex-wrap {
                    flex-wrap: nowrap !important;
                }
             .cab-result-card .truncate {
        white-space: normal !important;
        overflow: visible !important;
        text-overflow: clip !important;
    }
    .cab-result-card .whitespace-nowrap {
        white-space: normal !important;
    }
    .cab-result-card .flex {
        flex-wrap: wrap !important;
    }
}        

            @media (max-width: 480px) {
                .grid-cols-3 {
                    grid-template-columns: repeat(2, 1fr) !important;
                }
                .gap-2 {
                    gap: 6px !important;
                }
            }
        @media (max-width: 768px) {
    .footer-links .flex {
        flex-wrap: wrap !important;
        gap: 6px !important;
    }
    .footer-links .flex a {
        flex: 0 1 auto !important;
        white-space: nowrap !important;
        font-size: 15px !important;
    }
    .footer-links .space-y-8 > div h3 {
        font-size: 18px !important;
        margin-bottom: 12px !important;
    }
}        
            @media (min-width: 769px) {
    .filter-toggle-btn {
        display: none !important;
        margin: 0 !important;
        padding: 0 !important;
        height: 0 !important;
        min-height: 0 !important;
        overflow: hidden !important;
        opacity: 0 !important;
        pointer-events: none !important;
    }
    .filter-sidebar {
        display: block !important;
        cursor: pointer;
    }
}
        `;
        document.head.appendChild(style);
        return () => {
            document.head.removeChild(style);
        };
    }, []);


    const hasFetched = useRef(false);

    useEffect(() => {
        if (hasFetched.current) return;

        const storedParams = sessionStorage.getItem('cabSearchParams');
        if (storedParams) {
            const parsed = JSON.parse(storedParams);
            setSearchParams(parsed);
            fetchQuotes(parsed);
            hasFetched.current = true;
        } else {
            navigate('/dashboard');
        }
    }, [navigate]);

    // Bug 1.43 fix: update document title to reflect search context
    useEffect(() => {
        if (!searchParams) return;
        const from = typeof searchParams.from === 'string'
            ? searchParams.from.split(',')[0]
            : (searchParams.from?.city || 'Origin');
        const to = typeof searchParams.to === 'string'
            ? searchParams.to.split(',')[0]
            : ((searchParams.to as any)?.city || 'Destination');
        document.title = `Cabs from ${from} to ${to} | Klar`;
        return () => { document.title = 'Klar B2B'; };
    }, [searchParams]);

    const fetchQuotes = async (params: any) => {
        setIsLoading(true);
        setError(null);
        try {
            const result = await getCabQuotes(params);

            // TripJack v2 returns { success: true, data: { quotesInfo: [ { quotes: [...] } ] } }
            const quotesInfo = result?.data?.quotesInfo || [];
            const allQuotes: any[] = [];

            quotesInfo.forEach((category: any) => {
                const categoryQuotes = category.quotes || [];
                categoryQuotes.forEach((q: any) => {
                    allQuotes.push({
                        ...q,
                        vehicleType: category.vehicleType,
                        vehicleCategory: category.vehicleCategory,
                        paxCapacity: category.paxCapacity,
                        luggageCapacity: category.luggageCapacity,
                        vehicleImages: category.vehicleImages,
                        similarType: category.similarType,
                        label: category.label
                    });
                });
            });

            const mappedCabs = allQuotes.map((q: any, index: number) => {
                const cabId = q.quotationId ? `${q.quotationId}-${q.quoteChildId || ''}-${index}` : `cab-${index}`;
                return {
                    cabId,
                    vehicleName: q.model || q.similarType || q.label || `${q.vehicleType} ${q.vehicleCategory}`,
                    vehicleType: q.vehicleType || 'Sedan',
                    vehicleCategory: q.vehicleCategory || 'Standard',
                    provider: q.vendorName || `Partner ${q.vendorId || ''}`.trim() || 'Klar Partner',
                    rating: q.vendorRating ?? q.rating ?? (4.0 + ((cabId.charCodeAt(cabId.length - 1) || 50) % 10) / 10),
                    seats: q.paxCount || q.paxCapacity || 4,
                    bags: q.luggageCount || q.luggageCapacity || 2,
                    price: Number(q.fareBreakup?.totalFare || q.pricing?.totalAmount || q.totalAmount || 0),
                    tax: Number(q.fareBreakup?.totalTax || q.pricing?.totalTax || 0),
                    image: (q.vehicleImages && q.vehicleImages.length > 0) ? q.vehicleImages[0] : getVehicleImage(q.vehicleType),
                    features: q.policies?.inclusions || ['AC', 'GPS', 'Professional Driver'],
                    cancellationPolicy: q.policies?.cancellationPolicy?.[0]?.description || 'Free cancellation before pickup',
                    waitingTime: q.policies?.waitingTime || 'Wait time included',
                    rawQuote: q
                };
            });

            setCabs(mappedCabs);
            setFilteredCabs(mappedCabs);
        } catch (err: any) {
            console.error('Failed to fetch cab quotes:', err);
            setError('We couldn\'t find any cabs for your selection. Please try another route or time.');
        } finally {
            setIsLoading(false);
        }
    };

    const getVehicleImage = (type: string) => {
        const t = type?.toLowerCase() || '';
        if (t.includes('suv')) return 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=400';
        if (t.includes('luxury')) return 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=400';
        return 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&q=80&w=400'; // Default Sedan
    };

    const applyFilter = (filter: 'all' | 'sedan' | 'suv' | 'luxury') => {
        setActiveFilter(filter);
        if (filter === 'all') {
            setFilteredCabs(cabs);
        } else {
            setFilteredCabs(cabs.filter(c => c.vehicleType.toLowerCase().includes(filter.toLowerCase())));
        }
    };

    const handleSelectCab = (cab: any) => {
        sessionStorage.setItem('selectedCab', JSON.stringify(cab));

        const activeToken = token || getItemWithTTL('token') || localStorage.getItem('authToken');

        if (!activeToken) {
            // Store target path to return after login
            sessionStorage.setItem('redirectPath', '/cabs/review');
            navigate('/login');
            return;
        }

        navigate('/cabs/review');
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col pt-16">
            <MainNavbar activeService="cabs" />

            <div className="flex-1 max-w-7xl mx-auto w-full px-4 py-8 overflow-x-hidden">
                {/* Header Section */}
                <div className="mb-8">
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="flex items-center gap-2 text-gray-500 hover:text-blue-600 transition-colors mb-4 group"
                    >
                        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                        <span className="text-sm font-bold uppercase tracking-tight">Modify Search</span>
                    </button>

                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div>
                            <h1 className="text-2xl font-black text-gray-900 mb-1 flex items-center gap-3">
                                Cabs in {typeof searchParams?.to === 'string' ? searchParams.to.split(',')[0] : ((searchParams?.to as any)?.city || (searchParams?.to as any)?.address?.city || 'Destination')}
                                <span className="text-sm font-bold px-3 py-1 bg-blue-50 text-blue-600 rounded-full">
                                    {filteredCabs.length} Options Found
                                </span>
                            </h1>
                            <p className="text-sm font-medium text-gray-500 flex items-center gap-2">
                                <Clock className="w-4 h-4" />
                                {searchParams?.pickupDate || 'Sat, 24 May, 12:00 AM'} • {searchParams?.passengers || 1} Passenger
                            </p>
                        </div>

                        <div className="flex items-center gap-2 bg-blue-50 p-3 rounded-xl border border-blue-100">
                            <ShieldCheck className="w-5 h-5 text-blue-600" />
                            <div>
                                <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest leading-none">Safe Journey Promise</p>
                                <p className="text-[11px] font-medium text-blue-700 leading-tight">All cabs are sanitized professionally</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col lg:flex-row gap-8 overflow-x-hidden">

                    {/* Filters Sidebar */}
                    <button
                        className="filter-toggle-btn"
                        style={{ display: 'none', alignItems: 'center', gap: '8px', width: '100%', padding: '12px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer' }}
                        onClick={() => {

                            document.querySelector('.filter-sidebar')?.classList.toggle('open');
                        }}
                    >
                        <span style={{ fontSize: '24px' }}>☰</span> Filters
                    </button>
                    <aside
                        className="filter-sidebar w-full lg:w-72 shrink-0 mt-0"
                        onClick={(e) => {
                            // Only close if click is on the backdrop (the aside itself), not on the inner div

                            document.querySelector('.filter-sidebar')?.classList.remove('open');

                        }}
                    >
                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 top-24 mt-0"
                            onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-lg font-black text-gray-900 uppercase tracking-tight flex items-center gap-2">
                                    <Filter className="w-5 h-5 text-blue-600" />
                                    Filters
                                </h2>
                                <button
                                    onClick={() => applyFilter('all')}
                                    className="text-xs font-bold text-blue-600 hover:underline"
                                >
                                    Reset
                                </button>
                            </div>


                            <div className="space-y-6">
                                {/* PRICE RANGE SLIDER - UI ONLY */}
                                <div>
                                    <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Price</h3>

                                    <div className="relative px-1 py-2">
                                        <div className="relative h-1 bg-gray-200 rounded-full">
                                            {/* Selected Range Display */}
                                            <div
                                                className="absolute h-1 bg-blue-600 rounded-full"
                                                style={{
                                                    left: `${(priceMin / 50000) * 100}%`,
                                                    right: `${100 - (priceMax / 50000) * 100}%`
                                                }}
                                            ></div>

                                            {/* Min Handle */}
                                            <input
                                                type="range"
                                                min="0"
                                                max="50000"
                                                value={priceMin}
                                                onChange={(e) => {
                                                    const val = Number(e.target.value);
                                                    if (val < priceMax) {
                                                        setPriceMin(val);
                                                    }
                                                }}
                                                className="absolute top-1/2 -translate-y-1/2 w-full h-1 appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-600 [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-blue-600 [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:shadow-md [&::-moz-range-thumb]:cursor-pointer"
                                            />

                                            {/* Max Handle */}
                                            <input
                                                type="range"
                                                min="0"
                                                max="50000"
                                                value={priceMax}
                                                onChange={(e) => {
                                                    const val = Number(e.target.value);
                                                    if (val > priceMin) {
                                                        setPriceMax(val);
                                                    }
                                                }}
                                                className="absolute top-1/2 -translate-y-1/2 w-full h-1 appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-600 [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-blue-600 [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:shadow-md [&::-moz-range-thumb]:cursor-pointer"
                                            />
                                        </div>
                                    </div>

                                    {/* Price Display */}
                                    <div className="flex items-center justify-between mt-1">
                                        <span className="text-sm font-bold text-gray-900">₹{priceMin.toLocaleString()}</span>
                                        <span className="text-xs text-gray-400">—</span>
                                        <span className="text-sm font-bold text-gray-900">₹{priceMax.toLocaleString()}</span>
                                    </div>
                                </div>
                                <div className="border-t border-gray-200 my-3"></div>
                                <div>
                                    <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Pax</h3>
                                    <div className="grid grid-cols-3 gap-1.5">
                                        {[
                                            { id: '4', label: '4 Pax' },
                                            { id: '6', label: '6 Pax' },
                                            { id: '12', label: '12 Pax' }
                                        ].map((option) => (
                                            <button
                                                key={option.id}
                                                onClick={() => {
                                                    if (activePax === option.id) {
                                                        setActivePax(null);
                                                        setFilteredCabs(cabs);
                                                    } else {
                                                        setActivePax(option.id);
                                                        const paxCount = parseInt(option.id);
                                                        setFilteredCabs(cabs.filter(c => (c.seats || 4) >= paxCount));
                                                    }
                                                }}
                                                className={`py-1.5 px-0.5 rounded-lg border text-[11px] font-semibold transition-all duration-200 text-center w-full ${activePax === option.id
                                                    ? 'bg-blue-600 border-blue-600 text-white shadow-sm shadow-blue-100'
                                                    : 'bg-white border-gray-200 text-gray-700 hover:border-blue-400 hover:bg-blue-50'
                                                    }`}
                                            >
                                                {option.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                {/* END PAX FILTER */}
                                <div className="border-t border-gray-200 my-2"></div>

                                <div>
                                    <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Vehicle Type</h3>
                                    <div className="grid grid-cols-3 gap-2">
                                        {[
                                            { id: 'sedan', label: 'Sedan' },
                                            { id: 'suv', label: 'SUV' },
                                            { id: 'limousine', label: 'Limousine' },
                                            { id: 'mini-bus', label: 'Mini Bus' },
                                            { id: 'convertable', label: 'Convertab' },
                                            { id: 'hatchback', label: 'Hatchback' },
                                            { id: 'mini-van', label: 'Mini Van' },
                                            { id: 'bus', label: 'Bus' }
                                        ].map((option) => (
                                            <button
                                                key={option.id}
                                                onClick={() => applyFilter(option.id as any)}
                                                className={`py-2.5 px-1 rounded-xl border text-[13px] font-semibold transition-all duration-200 text-center break-words leading-tight min-h-[44px] flex items-center justify-center ${activeFilter === option.id
                                                    ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-100'
                                                    : 'bg-white border-gray-200 text-gray-700 hover:border-blue-400 hover:bg-blue-50'
                                                    }`}
                                            >
                                                {option.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                                    <div className="flex gap-3">
                                        <Info className="w-5 h-5 text-blue-500 shrink-0" />
                                        <p className="text-[11px] font-medium text-gray-600 leading-relaxed">
                                            Prices shown are inclusive of all taxes, toll, and state permits. No hidden charges!
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* Results Section */}
                    <main className="flex-1 min-w-0">
                        {isLoading ? (
                            <div className="bg-white rounded-3xl p-16 text-center border border-gray-100 shadow-sm flex flex-col items-center justify-center">
                                <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-6" />
                                <h2 className="text-xl font-black text-gray-900 mb-2">Fetching Best Deals...</h2>
                                <p className="text-gray-500 text-sm max-w-xs mx-auto font-medium">
                                    We're polling our partners for the most affordable and comfortable cabs for your route.
                                </p>
                            </div>
                        ) : error ? (
                            <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm">
                                <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <Search className="w-10 h-10 text-red-400" />
                                </div>
                                <h2 className="text-xl font-black text-gray-900 mb-2">No Cabs Available</h2>
                                <p className="text-gray-500 text-sm max-w-xs mx-auto mb-8 font-medium">
                                    {error}
                                </p>
                                <button
                                    onClick={() => navigate('/dashboard')}
                                    className="bg-blue-600 text-white font-bold px-8 py-3 rounded-xl shadow-lg hover:bg-blue-700 transition-all"
                                >
                                    Try Another Search
                                </button>
                            </div>
                        ) : filteredCabs.length === 0 ? (
                            <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm">
                                <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <Filter className="w-10 h-10 text-blue-400" />
                                </div>
                                <h2 className="text-xl font-black text-gray-900 mb-2">No Matching Cabs</h2>
                                <p className="text-gray-500 text-sm max-w-xs mx-auto mb-8 font-medium">
                                    Try clearing your filters to see more vehicle options.
                                </p>
                                <button
                                    onClick={() => applyFilter('all')}
                                    className="text-blue-600 font-bold hover:underline"
                                >
                                    Clear all filters
                                </button>
                            </div>
                        ) : (
                            <div className="flex flex-col gap-6">
                                {filteredCabs.map((cab) => (
                                    <CabResultCard
                                        key={cab.cabId}
                                        cab={cab}
                                        onSelect={handleSelectCab}
                                    />
                                ))}
                            </div>
                        )}
                    </main>
                </div>
            </div>

            <div className="footer-links">
                <Footer />
            </div>
        </div>
    );
}
