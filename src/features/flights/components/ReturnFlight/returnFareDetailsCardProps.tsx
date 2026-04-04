import { useState } from 'react';
import { X, ArrowRight, ArrowLeft, AlertCircle } from 'lucide-react';
import { checkPriceAvailability } from '@/api/flights.api';
import { getFareRule } from '@/api/flights.api';
import FareRuleCard from './returnFareRuleCardProp';
import { useNavigate } from 'react-router-dom';

interface ReturnFareDetailsCardProps {
    isOpen: boolean;
    onClose: () => void;
    departureFlight: any;
    returnFlight: any;
    totalFare?: number;
    currency?: string;
    onConfirm: (selectedDepartureFareId: string, selectedReturnFareId: string) => void;
    fromLocation?: { code: string; city: string };
    toLocation?: { code: string; city: string };
    travelDates?: { departure: string; return: string };
}

export default function ReturnFareDetailsCard({
    isOpen,
    onClose,
    departureFlight,
    returnFlight,
    totalFare,
    currency = 'INR',
    fromLocation,
    toLocation,
    travelDates
}: ReturnFareDetailsCardProps) {
    const [selectedDepartureFare, setSelectedDepartureFare] = useState<string | null>(null);
    const [selectedReturnFare, setSelectedReturnFare] = useState<string | null>(null);
    const [activeFlightTab, setActiveFlightTab] = useState<'departure' | 'return'>('departure');
    const [showFareRuleCard, setShowFareRuleCard] = useState(false);
    const [selectedFareRuleData, setSelectedFareRuleData] = useState<any>(null);
    const [selectedFareType, setSelectedFareType] = useState<string>('');
    const [isFareLoading, setIsFareLoading] = useState(false);
    const [isConfirmLoading, setIsConfirmLoading] = useState(false);
    const navigate = useNavigate();

    if (!isOpen) return null;
    if (!departureFlight?.data || !returnFlight?.data) return null;

    const departureData = departureFlight.data;
    const returnData = returnFlight.data;

    const departureFareOptions = departureData.fareOptions || [];
    const returnFareOptions = returnData.fareOptions || [];
    const [departureFareRule, setDepartureFareRule] = useState<any>(null);
    const [returnFareRule, setReturnFareRule] = useState<any>(null);

    const formatDuration = (minutes: number) => {
        if (!minutes) return 'N/A';
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${hours}h ${mins}m`;
    };

    const formatTime = (timeString: string) => {
        if (!timeString) return 'N/A';
        if (timeString.includes('T')) {
            const date = new Date(timeString);
            return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
        }
        return timeString;
    };

    const formatDate = (dateString: string) => {
        if (!dateString) return 'N/A';
        if (dateString.includes('T')) {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short', weekday: 'short' });
        }
        if (dateString.includes('/')) {
            const [day, month, year] = dateString.split('/');
            const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
            return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short', weekday: 'short' });
        }
        return dateString;
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: currency,
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const extractFareDetails = (fare: any) => {
        if (!fare) return { baseFare: 0, taxesAndFees: 0, totalFare: 0, baggage: null, cabinClass: 'ECONOMY', fareBasis: 'N/A', isRefundable: false, bookingClass: 'N/A', seatsRemaining: 0, mealIncluded: false };
        if (fare.fd?.ADULT?.fC) {
            const fC = fare.fd.ADULT.fC;
            return {
                baseFare: fC.BF || 0,
                taxesAndFees: fC.TAF || 0,
                totalFare: fC.TF || (fC.BF + fC.TAF) || 0,
                baggage: fare.fd.ADULT.bI || null,
                cabinClass: fare.fd.ADULT.cc || 'ECONOMY',
                fareBasis: fare.fd.ADULT.fB || 'N/A',
                isRefundable: fare.fd.ADULT.rT === 1,
                bookingClass: fare.fd.ADULT.cB || 'N/A',
                seatsRemaining: fare.fd.ADULT.sR || 0,
                mealIncluded: fare.fd.ADULT.mI || false
            };
        }
        return { baseFare: 0, taxesAndFees: 0, totalFare: 0, baggage: null, cabinClass: 'ECONOMY', fareBasis: 'N/A', isRefundable: false, bookingClass: 'N/A', seatsRemaining: 0, mealIncluded: false };
    };

    const handleFareSelect = async (flightType: 'departure' | 'return', fareId: string) => {
        console.log('Fare ID clicked:', fareId);

        setIsFareLoading(true);

        try {
            const fareRuleResponse = await getFareRule(fareId);

            setSelectedFareRuleData({ ...fareRuleResponse, fareId });
            setSelectedFareType(flightType === 'departure' ? 'Departure' : 'Return');
            setShowFareRuleCard(true);

            if (flightType === 'departure') setDepartureFareRule(fareRuleResponse);
            else setReturnFareRule(fareRuleResponse);

        } catch (error) {
            console.error(`Failed to fetch fare rule:`, error);
        } finally {
            setIsFareLoading(false);
        }
    };

    const calculateTotalSelectedFare = () => {
        let total = 0;
        if (selectedDepartureFare) {
            const f = departureFareOptions.find((f: any) => f.id === selectedDepartureFare);
            if (f) total += extractFareDetails(f).totalFare;
        }
        if (selectedReturnFare) {
            const f = returnFareOptions.find((f: any) => f.id === selectedReturnFare);
            if (f) total += extractFareDetails(f).totalFare;
        }
        return total;
    };

    const handleConfirm = async () => {
        if (selectedDepartureFare && selectedReturnFare) {
            setIsConfirmLoading(true);
            try {
                const priceIds = [selectedDepartureFare, selectedReturnFare];
                const priceAvailabilityResponse = await checkPriceAvailability(priceIds);
                if (priceAvailabilityResponse?.data?.isPriceAvailable === false) {
                    alert('Some fares are no longer available at the selected price. Please choose different fares.');
                    return;
                }
                sessionStorage.setItem('selectedDepartureFareId', selectedDepartureFare);
                sessionStorage.setItem('selectedReturnFareId', selectedReturnFare);
                sessionStorage.setItem('departureFlightData', JSON.stringify(departureFlight));
                sessionStorage.setItem('returnFlightData', JSON.stringify(returnFlight));
                const departureFareIndex = departureFareOptions.findIndex((f: any) => f.id === selectedDepartureFare);
                const returnFareIndex = returnFareOptions.findIndex((f: any) => f.id === selectedReturnFare);
                sessionStorage.setItem('selectedDepartureFareIndex', departureFareIndex.toString());
                sessionStorage.setItem('selectedReturnFareIndex', returnFareIndex.toString());
                sessionStorage.setItem('totalRoundTripFare', calculateTotalSelectedFare().toString());
                sessionStorage.setItem('currency', currency);
                sessionStorage.setItem('priceAvailabilityResponse', JSON.stringify(priceAvailabilityResponse));
                const bookingData = {
                    departureFareId: selectedDepartureFare, returnFareId: selectedReturnFare,
                    departureFlight, returnFlight, totalFare: calculateTotalSelectedFare(),
                    currency, fromLocation, toLocation, travelDates,
                    priceAvailability: priceAvailabilityResponse?.data,
                    timestamp: new Date().toISOString()
                };
                sessionStorage.setItem('roundTripBookingData', JSON.stringify(bookingData));
                // onClose();
                navigate('/booking/traveller-info', {
                    state: { departureFareId: selectedDepartureFare, returnFareId: selectedReturnFare, priceAvailability: priceAvailabilityResponse?.data }
                });
            } catch (error: any) {
                console.error('Failed to check price availability:', error);
                alert(error.response?.data?.message || error.message || 'Failed to check fare availability. Please try again.');
            } finally {
                setIsConfirmLoading(false);
            }
        }
    };

    // ─── Badge config per fareIdentifier ───────────────────────────────
    const getBadgeStyle = (fareIdentifier: string) => {
        switch (fareIdentifier) {
            case 'ECO VALUE': return { bg: '#eff6ff', border: '#93c5fd', color: '#1d4ed8' };
            case 'ECO CLASSIC': return { bg: '#f0fdf4', border: '#86efac', color: '#15803d' };
            case 'PUBLISHED': return { bg: '#faf5ff', border: '#d8b4fe', color: '#7e22ce' };
            case 'SPECIAL_RETURN': return { bg: '#fff7ed', border: '#fdba74', color: '#c2410c' };
            case 'UPFRONT': return { bg: '#fdf4ff', border: '#e879f9', color: '#86198f' };
            case 'SME': return { bg: '#f0fdf4', border: '#4ade80', color: '#166534' };
            case 'FLEXI_PLUS': return { bg: '#fff7ed', border: '#fb923c', color: '#9a3412' };
            default: return { bg: '#f3f4f6', border: '#d1d5db', color: '#374151' };
        }
    };

    // ─── Inline SVG icons (no extra deps) ──────────────────────────────
    const GreenCheck = () => (
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0, marginTop: 1 }}>
            <circle cx="8" cy="8" r="8" fill="#22c55e" opacity="0.15" />
            <path d="M4.5 8l2.5 2.5 4.5-4.5" stroke="#22c55e" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
    const RedCross = () => (
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0, marginTop: 1 }}>
            <circle cx="8" cy="8" r="8" fill="#ef4444" opacity="0.12" />
            <path d="M5.5 5.5l5 5M10.5 5.5l-5 5" stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
    );
    const FeatureRow = ({ ok, label }: { ok: boolean; label: string }) => (
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 7, marginBottom: 6, fontSize: 12.5, color: '#374151', lineHeight: 1.4 }}>
            {ok ? <GreenCheck /> : <RedCross />}
            <span>{label}</span>
        </div>
    );
    const SectionLabel = ({ label }: { label: string }) => (
        <div style={{ fontSize: 11, fontWeight: 700, color: '#111827', margin: '11px 0 5px', textTransform: 'uppercase', letterSpacing: 0.5 }}>
            {label}
        </div>
    );

    // ─── Single fare card ───────────────────────────────────────────────
    const FareCard = ({ fareOption, flightType }: { fareOption: any; flightType: 'departure' | 'return' }) => {
        const selectedFare = flightType === 'departure' ? selectedDepartureFare : selectedReturnFare;
        const isSelected = selectedFare === fareOption.id;
        const details = extractFareDetails(fareOption);
        const badge = getBadgeStyle(fareOption.fareIdentifier);
        const lowSeat = details.seatsRemaining <= 4;

        return (
            <div
                onClick={() => handleFareSelect(flightType, fareOption.id)}
                style={{
                    flex: '0 0 260px', minWidth: 260,
                    border: isSelected ? '2px solid #3b82f6' : '1.5px solid #e5e7eb',
                    borderRadius: 14,
                    background: isSelected ? '#f0f7ff' : '#fff',
                    cursor: 'pointer',
                    boxShadow: isSelected ? '0 6px 24px rgba(59,130,246,0.14)' : '0 1px 4px rgba(0,0,0,0.05)',
                    transform: isSelected ? 'translateY(-3px)' : 'none',
                    transition: 'all 0.17s ease',
                    overflow: 'hidden',
                }}
            >
                {isSelected && <div style={{ height: 4, background: 'linear-gradient(90deg,#3b82f6,#60a5fa)' }} />}
                <div style={{ padding: '16px 16px 12px' }}>

                    {/* Price row */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 5 }}>
                        <div>
                            <div style={{ fontSize: 23, fontWeight: 800, color: '#111827', letterSpacing: '-0.5px', lineHeight: 1 }}>
                                {formatCurrency(details.totalFare)}
                            </div>
                            <div style={{ fontSize: 10, color: '#9ca3af', marginTop: 2 }}>
                                per adult · Base {formatCurrency(details.baseFare)} + Tax {formatCurrency(details.taxesAndFees)}
                            </div>
                        </div>
                        {isSelected && (
                            <div style={{ width: 20, height: 20, borderRadius: '50%', background: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                <svg width="10" height="10" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                            </div>
                        )}
                    </div>

                    {/* Fare badge + seats */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                        <span style={{ fontSize: 10.5, fontWeight: 700, background: badge.bg, border: `1px solid ${badge.border}`, color: badge.color, borderRadius: 20, padding: '2px 9px', letterSpacing: 0.3 }}>
                            {fareOption.fareIdentifier || 'STANDARD'}
                        </span>
                        <span style={{ fontSize: 10.5, fontWeight: 600, color: lowSeat ? '#dc2626' : '#15803d', background: lowSeat ? '#fef2f2' : '#f0fdf4', border: `1px solid ${lowSeat ? '#fca5a5' : '#86efac'}`, borderRadius: 20, padding: '2px 8px' }}>
                            {details.seatsRemaining} seats left
                        </span>
                    </div>

                    {/* Baggage — fd.ADULT.bI */}
                    <SectionLabel label="Baggage" />
                    <FeatureRow ok label={`${details.baggage?.cB || 'N/A'} Cabin Baggage`} />
                    <FeatureRow ok label={`${details.baggage?.iB || 'N/A'} Check-in Baggage`} />

                    {/* Flexibility — fd.ADULT.rT */}
                    <SectionLabel label="Flexibility" />
                    <FeatureRow ok={details.isRefundable} label={details.isRefundable ? 'Refundable' : 'Non-Refundable'} />
                    {fareOption.fareIdentifier === 'SPECIAL_RETURN' && (
                        <FeatureRow ok={!!fareOption.icca} label={`Co-traveller change: ${fareOption.icca ? 'Allowed' : 'Not allowed'}`} />
                    )}

                    {/* Seats, Meals & More — fd.ADULT.mI */}
                    <SectionLabel label="Seats, Meals & More" />
                    <FeatureRow ok label={`${details.cabinClass} · Class ${details.bookingClass}`} />
                    <FeatureRow ok={details.mealIncluded} label={details.mealIncluded ? 'Meal Included' : 'Meal Not Included'} />

                    {/* Special return pairing — msri */}
                    {fareOption.fareIdentifier === 'SPECIAL_RETURN' && fareOption.msri?.length > 0 && (
                        <>
                            <SectionLabel label="Return Pairing" />
                            <FeatureRow ok label={`Paired with: ${fareOption.msri.join(', ')}`} />
                        </>
                    )}

                    {/* Footer */}
                    <div style={{ marginTop: 10, paddingTop: 8, borderTop: '1px solid #f3f4f6', display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#9ca3af' }}>
                        <span>Fare Basis: {details.fareBasis}</span>
                    </div>
                </div>
            </div>
        );
    };

    // ─── Flight summary strip ───────────────────────────────────────────
    const FlightStrip = ({ flightData, type }: { flightData: any; type: 'departure' | 'return' }) => {
        const seg0 = flightData.segments?.[0];
        const segLast = flightData.segments?.[flightData.segments.length - 1];
        const accentColor = type === 'departure' ? '#3b82f6' : '#16a34a';
        const date = type === 'departure' ? travelDates?.departure : travelDates?.return;

        return (
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap', background: '#f9fafb', border: '1.5px solid #e5e7eb', borderRadius: 12, padding: '12px 18px', marginBottom: 20 }}>
                <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#111827' }}>{flightData.airlines?.[0]?.name}</div>
                    <div style={{ fontSize: 11, color: '#6b7280' }}>{flightData.flightNumbers?.join(' · ')}</div>
                </div>
                <div style={{ width: 1, height: 34, background: '#e5e7eb' }} />
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: 18, fontWeight: 800, color: '#111827' }}>{flightData.departure?.airportCode}</div>
                        <div style={{ fontSize: 11, fontWeight: 600, color: '#374151' }}>{formatTime(seg0?.dt)}</div>
                        <div style={{ fontSize: 10, color: '#9ca3af' }}>{flightData.departure?.city}</div>
                    </div>
                    <div style={{ textAlign: 'center', minWidth: 80 }}>
                        <div style={{ fontSize: 10, color: '#9ca3af', marginBottom: 4 }}>{formatDuration(flightData.totalDuration)}</div>
                        <div style={{ height: 2, background: '#e5e7eb', position: 'relative' }}>
                            {flightData.totalStops > 0 && (
                                <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 7, height: 7, borderRadius: '50%', background: '#f59e0b', border: '2px solid #fff', boxShadow: '0 0 0 1.5px #f59e0b' }} />
                            )}
                        </div>
                        <div style={{ fontSize: 10, color: flightData.totalStops > 0 ? '#f59e0b' : '#22c55e', marginTop: 4 }}>
                            {flightData.totalStops === 0 ? 'Non-stop' : `${flightData.totalStops} stop`}
                        </div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: 18, fontWeight: 800, color: '#111827' }}>{flightData.arrival?.airportCode}</div>
                        <div style={{ fontSize: 11, fontWeight: 600, color: '#374151' }}>{formatTime(segLast?.at)}</div>
                        <div style={{ fontSize: 10, color: '#9ca3af' }}>{flightData.arrival?.city}</div>
                    </div>
                </div>
                {date && (
                    <span style={{ fontSize: 11, fontWeight: 600, background: `${accentColor}12`, color: accentColor, border: `1px solid ${accentColor}30`, borderRadius: 20, padding: '3px 10px' }}>
                        {formatDate(date)}
                    </span>
                )}
            </div>
        );
    };

    const totalSelectedFare = calculateTotalSelectedFare();

    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(3px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 60 }}>


            {isFareLoading && (
                <div style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'rgba(255,255,255,0.7)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000
                }}>
                    <div style={{
                        padding: '14px 22px',
                        background: '#fff',
                        borderRadius: 10,
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                        fontSize: 14,
                        fontWeight: 600
                    }}>
                        Loading fare details...
                    </div>
                </div>
            )}

            <div style={{ background: '#fff', borderRadius: 18, boxShadow: '0 24px 64px rgba(0,0,0,0.18)', maxWidth: 980, width: '100%', maxHeight: '90vh', overflow: 'hidden', display: 'flex', flexDirection: 'column', fontFamily: "'DM Sans', sans-serif" }}>
                <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');`}</style>

                {/* ── Header ───────────────────────────────────────────────── */}
                <div style={{ padding: '20px 24px 0', borderBottom: '1.5px solid #f3f4f6' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14 }}>
                        <div>
                            <h2 style={{ fontSize: 19, fontWeight: 800, color: '#111827', margin: 0 }}>Select Fare Options</h2>
                            <p style={{ fontSize: 12.5, color: '#6b7280', margin: '3px 0 0' }}>Choose fare for both departure and return flights</p>
                        </div>
                        <button onClick={onClose} style={{ border: 'none', background: '#f3f4f6', borderRadius: '50%', width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                            <X size={16} color="#374151" />
                        </button>
                    </div>

                    {/* Route strip */}
                    {fromLocation && toLocation && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: 10, padding: '10px 14px', marginBottom: 14, fontSize: 12.5 }}>
                            <span style={{ fontWeight: 700, color: '#111827' }}>{fromLocation.city}</span>
                            <span style={{ color: '#9ca3af' }}>({fromLocation.code})</span>
                            <ArrowRight size={13} color="#9ca3af" />
                            <span style={{ fontWeight: 700, color: '#111827' }}>{toLocation.city}</span>
                            <span style={{ color: '#9ca3af' }}>({toLocation.code})</span>
                            {travelDates?.departure && <span style={{ fontSize: 11, background: '#eff6ff', color: '#3b82f6', border: '1px solid #bfdbfe', borderRadius: 20, padding: '2px 9px' }}>{formatDate(travelDates.departure)}</span>}
                            <span style={{ color: '#d1d5db', margin: '0 4px' }}>|</span>
                            <span style={{ fontWeight: 700, color: '#111827' }}>{toLocation.city}</span>
                            <span style={{ color: '#9ca3af' }}>({toLocation.code})</span>
                            <ArrowRight size={13} color="#9ca3af" />
                            <span style={{ fontWeight: 700, color: '#111827' }}>{fromLocation.city}</span>
                            <span style={{ color: '#9ca3af' }}>({fromLocation.code})</span>
                            {travelDates?.return && <span style={{ fontSize: 11, background: '#f0fdf4', color: '#16a34a', border: '1px solid #bbf7d0', borderRadius: 20, padding: '2px 9px' }}>{formatDate(travelDates.return)}</span>}
                        </div>
                    )}

                    {/* Tabs */}
                    <div style={{ display: 'flex', gap: 0 }}>
                        {(['departure', 'return'] as const).map(tab => {
                            const isActive = activeFlightTab === tab;
                            const isDep = tab === 'departure';
                            const hasSelection = isDep ? !!selectedDepartureFare : !!selectedReturnFare;
                            const activeColor = isDep ? '#3b82f6' : '#16a34a';
                            return (
                                <button key={tab} onClick={() => setActiveFlightTab(tab)} style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '10px 20px', fontSize: 13, fontWeight: 600, border: 'none', background: 'transparent', cursor: 'pointer', color: isActive ? activeColor : '#6b7280', borderBottom: `2.5px solid ${isActive ? activeColor : 'transparent'}`, transition: 'all 0.15s' }}>
                                    {isDep ? <ArrowRight size={14} /> : <ArrowLeft size={14} />}
                                    {isDep ? 'Departure Flight' : 'Return Flight'}
                                    {hasSelection && <span style={{ fontSize: 10, background: '#dcfce7', color: '#16a34a', border: '1px solid #bbf7d0', borderRadius: 20, padding: '1px 7px' }}>Selected</span>}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* ── Scrollable content ────────────────────────────────────── */}
                <div style={{ overflowY: 'auto', padding: '20px 24px', flex: 1 }}>

                    {activeFlightTab === 'departure' && (
                        <>
                            <FlightStrip flightData={departureData} type="departure" />
                            <div style={{ fontSize: 13, fontWeight: 700, color: '#374151', marginBottom: 14 }}>
                                Select Departure Fare ({departureFareOptions.length} options)
                            </div>
                            <div style={{ display: 'flex', gap: 14, overflowX: 'auto', paddingBottom: 8, scrollbarWidth: 'thin' }}>
                                {departureFareOptions.map((fare: any) => (
                                    <FareCard key={fare.id} fareOption={fare} flightType="departure" />
                                ))}
                            </div>
                        </>
                    )}

                    {activeFlightTab === 'return' && (
                        <>
                            <FlightStrip flightData={returnData} type="return" />
                            <div style={{ fontSize: 13, fontWeight: 700, color: '#374151', marginBottom: 14 }}>
                                Select Return Fare ({returnFareOptions.length} options)
                            </div>
                            <div style={{ display: 'flex', gap: 14, overflowX: 'auto', paddingBottom: 8, scrollbarWidth: 'thin' }}>
                                {returnFareOptions.map((fare: any) => (
                                    <FareCard key={fare.id} fareOption={fare} flightType="return" />
                                ))}
                            </div>
                        </>
                    )}
                </div>

                {/* ── Footer ───────────────────────────────────────────────── */}
                <div style={{ borderTop: '1.5px solid #f3f4f6', padding: '14px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                    <div>
                        <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 2 }}>Total for round trip</div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                            <span style={{ fontSize: 28, fontWeight: 800, color: '#111827', letterSpacing: '-0.5px' }}>
                                {formatCurrency(totalSelectedFare || totalFare || 0)}
                            </span>
                            <span style={{ fontSize: 12, color: '#9ca3af' }}>for 1 adult</span>
                        </div>
                        {(!selectedDepartureFare || !selectedReturnFare) && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 4, fontSize: 11.5, color: '#d97706' }}>
                                <AlertCircle size={12} />
                                Please select both departure and return fares to continue
                            </div>
                        )}
                    </div>
                    <div style={{ display: 'flex', gap: 10 }}>
                        <button onClick={onClose} style={{ padding: '10px 22px', border: '1.5px solid #e5e7eb', background: '#fff', color: '#374151', borderRadius: 10, fontSize: 13.5, fontWeight: 600, cursor: 'pointer' }}>
                            Cancel
                        </button>
                        <button
                            onClick={handleConfirm}
                            disabled={!selectedDepartureFare || !selectedReturnFare || isConfirmLoading}
                            style={{
                                padding: '10px 28px',
                                border: 'none',
                                borderRadius: 10,
                                fontSize: 13.5,
                                fontWeight: 700,
                                cursor: selectedDepartureFare && selectedReturnFare && !isConfirmLoading ? 'pointer' : 'not-allowed',
                                background: selectedDepartureFare && selectedReturnFare
                                    ? 'linear-gradient(135deg,#3b82f6,#1d4ed8)'
                                    : '#e5e7eb',
                                color: '#fff',
                                opacity: isConfirmLoading ? 0.7 : 1
                            }}
                        >
                            {isConfirmLoading ? 'Checking...' : 'Continue to Book'}
                        </button>
                    </div>
                </div>
            </div>

            {showFareRuleCard && selectedFareRuleData && (
                <FareRuleCard
                    isOpen={showFareRuleCard}
                    onClose={() => { console.log('Fare rule card closed without selection'); setShowFareRuleCard(false); }}
                    fareRuleData={selectedFareRuleData}
                    onSelect={() => {
                        console.log('Fare selected and confirmed');
                        const fareId = selectedFareRuleData.fareId || selectedFareRuleData.id;
                        console.log('Selected Fare ID:', fareId);
                        console.log('Fare Type:', selectedFareType);
                        console.log('Active Flight Tab:', activeFlightTab);
                        if (selectedFareType === 'Departure' || activeFlightTab === 'departure') {
                            if (fareId) { console.log('Setting departure fare ID:', fareId); setSelectedDepartureFare(fareId); }
                        }
                        if (selectedFareType === 'Return' || activeFlightTab === 'return') {
                            if (fareId) { console.log('Setting return fare ID:', fareId); setSelectedReturnFare(fareId); }
                        }
                        setShowFareRuleCard(false);
                    }}
                    onCancel={() => {
                        console.log('Fare selection cancelled');
                        if (selectedFareType === 'Departure' || activeFlightTab === 'departure') { console.log('Clearing departure fare rule data'); setDepartureFareRule(null); }
                        if (selectedFareType === 'Return' || activeFlightTab === 'return') { console.log('Clearing return fare rule data'); setReturnFareRule(null); }
                        setShowFareRuleCard(false);
                    }}
                    fareType={selectedFareType}
                    currency={currency}
                    setActiveFlightTab={setActiveFlightTab}
                />
            )}
        </div>
    );
}