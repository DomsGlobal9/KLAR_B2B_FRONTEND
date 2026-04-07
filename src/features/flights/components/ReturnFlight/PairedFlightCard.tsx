import { Plane, ArrowRight, ArrowLeft, Luggage, Wifi, Coffee, Briefcase } from 'lucide-react';
import { Flight, LocationInfo, SearchParams } from '../../types/types.returnFlight';
import { formatDateForDisplay } from '../../utils/utils';

interface SingleFlightCardProps {
    flight: Flight;
    totalFare: number;
    currency: string;
    isSelected: boolean;
    onSelect: () => void;
    onDeselect: () => void;
    onViewDetails: (flight: Flight) => void;
    fromLocation: LocationInfo;
    toLocation: LocationInfo;
    activeSearchParams: SearchParams;
    flightType: 'departure' | 'return';
}

export default function SingleFlightCard({
    flight,
    totalFare,
    currency,
    isSelected,
    onSelect,
    onDeselect,
    onViewDetails,
    fromLocation,
    toLocation,
    activeSearchParams,
    flightType,
}: SingleFlightCardProps) {

    const formatDuration = (minutes: number) => {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${hours}h ${mins}m`;
    };

    const getStopsText = (stops: number) => {
        if (stops === 0) return 'Non-stop';
        if (stops === 1) return '1 Stop';
        return `${stops} Stops`;
    };

    const formatTime = (timeString: string) => {
        try {
            const date = new Date(timeString);
            return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
        } catch {
            return timeString;
        }
    };

    const formatDate = (dateString: string) => {
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
        } catch {
            return dateString;
        }
    };

    const isReturn = flightType === 'return';
    const accentColor = isReturn ? '#16a34a' : '#3b82f6';
    const iconBg = isReturn ? '#f0fdf4' : '#eff6ff';
    const borderColor = isReturn ? '#16a34a' : '#3b82f6';

    return (
        <div style={{
            background: '#fff',
            borderRadius: '5.75px',
            border: isSelected ? '2px solid #3b82f6' : '0.58px solid #e5e7eb',
            boxShadow: isSelected ? '0 8px 30px rgba(59,130,246,0.13)' : '0 1px 6px rgba(0,0,0,0.06)',
            overflow: 'hidden',
            transition: 'all 0.18s ease',
            fontFamily: "'DM Sans', sans-serif",
            width: '100%',
            maxWidth: '100%',
        }}>
            <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');`}</style>

            {/* Flight content - simplified like the image */}
            <div style={{ padding: '12px 16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                    {/* Airline section */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 120, height: '120px' }}>
                        <div style={{
                            width: 36,
                            height: 36,
                            borderRadius: '50%',
                            background: iconBg,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                        }}>
                            <Plane size={16} color={accentColor} style={{ transform: isReturn ? 'rotate(180deg)' : 'none' }} />
                        </div>
                        <div>
                            <div style={{ fontSize: 13, fontWeight: 700, color: '#111827' }}>{flight.airline}</div>
                            <div style={{ fontSize: 10, color: '#9ca3af' }}>{flight.flightNumber} · {flight.class}</div>
                        </div>
                    </div>

                    {/* Departure */}
                    <div style={{ textAlign: 'center', minWidth: 70 }}>
                        <div style={{ fontSize: 16, fontWeight: 800, color: '#111827' }}>{formatTime(flight.departure.time)}</div>
                        <div style={{ fontSize: 11, fontWeight: 600, color: '#6b7280' }}>{flight.departure.airport}</div>
                        <div style={{ fontSize: 9, color: '#9ca3af' }}>{formatDate(flight.departure.date)}</div>
                    </div>

                    {/* Duration & stops */}
                    <div style={{ textAlign: 'center', minWidth: 80 }}>
                        <div style={{ fontSize: 10, color: '#9ca3af' }}>{formatDuration(flight.duration)}</div>
                        <div style={{ fontSize: 10, fontWeight: 600, color: flight.stops === 0 ? '#22c55e' : '#f59e0b', marginTop: 2 }}>
                            {getStopsText(flight.stops)}
                        </div>
                    </div>

                    {/* Arrival */}
                    <div style={{ textAlign: 'center', minWidth: 70 }}>
                        <div style={{ fontSize: 16, fontWeight: 800, color: '#111827' }}>{formatTime(flight.arrival.time)}</div>
                        <div style={{ fontSize: 11, fontWeight: 600, color: '#6b7280' }}>{flight.arrival.airport}</div>
                        <div style={{ fontSize: 9, color: '#9ca3af' }}>{formatDate(flight.arrival.date)}</div>
                    </div>

                    {/* Price and button */}
                    <div style={{ textAlign: 'right', minWidth: 110 }}>
                        <div style={{ fontSize: 18, fontWeight: 800, color: '#111827' }}>
                            {currency || '₹'} {totalFare?.toLocaleString()}
                        </div>
                        <div style={{ fontSize: 9, color: '#9ca3af' }}>PER ADULT</div>
                        <button
                            onClick={isSelected ? onDeselect : onSelect}
                            style={{
                                marginTop: 6,
                                padding: '8px 16px',
                                fontSize: 11,
                                fontWeight: 600,
                                color: '#fff',
                                border: 'none',
                                borderRadius: 8,
                                cursor: 'pointer',
                                background: isSelected ? '#111827' : '#FF5A5F',
                                transition: 'all 0.15s',
                                width: '100%'
                            }}
                        >
                            {isSelected ? 'Selected' : 'Select'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Bottom bar with refundable and baggage info */}
            <div style={{
                background: '#f9fafb',
                borderTop: '0.58px solid #e5e7eb',
                padding: '6px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                fontSize: 10
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <span style={{
                            width: 6,
                            height: 6,
                            borderRadius: '50%',
                            background: flight.isRefundable ? '#22c55e' : '#ef4444',
                            display: 'inline-block'
                        }} />
                        <span style={{ color: '#374151', fontWeight: 500 }}>{flight.isRefundable ? 'REFUNDABLE' : 'NON-REFUNDABLE'}</span>
                    </div>

                    {flight.baggage?.checkin && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#374151' }}>
                            <Luggage size={12} color="#6b7280" />
                            <span>{flight.baggage.checkin}</span>
                        </div>
                    )}

                    {flight.baggage?.cabin && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#374151' }}>
                            <Briefcase size={12} color="#6b7280" />
                            <span>{flight.baggage.cabin}</span>
                        </div>
                    )}
                </div>

                <button
                    onClick={() => onViewDetails(flight)}
                    style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#3b82f6',
                        fontSize: 10,
                        fontWeight: 600,
                        cursor: 'pointer'
                    }}
                >
                    Flight Details
                </button>
            </div>
        </div>
    );
}