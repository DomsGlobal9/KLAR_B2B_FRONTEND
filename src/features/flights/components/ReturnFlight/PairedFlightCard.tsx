import { Plane, ChevronDown, ArrowRight, ArrowLeft, Luggage, Wifi, Coffee, Briefcase } from 'lucide-react';
import { Flight, LocationInfo, SearchParams } from '../../types/types.returnFlight';
import { formatDateForDisplay } from '../../utils/utils';

interface PairedFlightCardProps {
    departureFlight: Flight;
    returnFlight: Flight;
    totalFare: number;
    currency: string;
    isSelected: boolean;
    onSelect: () => void;
    onDeselect: () => void;
    onViewDetails: (flight: Flight) => void;
    fromLocation: LocationInfo;
    toLocation: LocationInfo;
    activeSearchParams: SearchParams;
}

export default function PairedFlightCard({
    departureFlight,
    returnFlight,
    totalFare,
    currency,
    isSelected,
    onSelect,
    onDeselect,
    onViewDetails,
    fromLocation,
    toLocation,
    activeSearchParams,
}: PairedFlightCardProps) {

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

    const FlightRow = ({ flight, type }: { flight: Flight; type: 'departure' | 'return' }) => {
        const isReturn = type === 'return';
        const accentColor = isReturn ? '#16a34a' : '#3b82f6';
        const iconBg = isReturn ? '#f0fdf4' : '#eff6ff';

        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>

                {/* Airline */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 140 }}>
                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Plane size={14} color={accentColor} style={{ transform: isReturn ? 'rotate(180deg)' : 'none' }} />
                    </div>
                    <div>
                        <div style={{ fontSize: 12.5, fontWeight: 700, color: '#111827' }}>{flight.airline}</div>
                        <div style={{ fontSize: 10.5, color: '#9ca3af' }}>{flight.flightNumber} · {flight.class}</div>
                    </div>
                </div>

                {/* Departure time */}
                <div style={{ textAlign: 'center', minWidth: 84 }}>
                    <div style={{ fontSize: 18, fontWeight: 800, color: '#111827', lineHeight: 1 }}>{formatTime(flight.departure.time)}</div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#374151', marginTop: 2 }}>{flight.departure.airport}</div>
                    <div style={{ fontSize: 10, color: '#9ca3af', marginTop: 1 }}>{formatDate(flight.departure.date)}</div>
                    {flight.departure.terminal && (
                        <div style={{ fontSize: 10, color: '#c4c9d4', marginTop: 1 }}>T-{flight.departure.terminal}</div>
                    )}
                </div>

                {/* Duration / stops */}
                <div style={{ textAlign: 'center', minWidth: 90, padding: '0 8px' }}>
                    <div style={{ fontSize: 10.5, color: '#9ca3af', marginBottom: 5 }}>{formatDuration(flight.duration)}</div>
                    <div style={{ position: 'relative', height: 2, background: '#e5e7eb', margin: '0 auto', width: '80%' }}>
                        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 8, height: 8, borderRadius: '50%', background: flight.stops === 0 ? '#22c55e' : '#f59e0b', border: '2px solid #fff', boxShadow: `0 0 0 1.5px ${flight.stops === 0 ? '#22c55e' : '#f59e0b'}` }} />
                    </div>
                    <div style={{ fontSize: 10, fontWeight: 600, marginTop: 4, color: flight.stops === 0 ? '#22c55e' : '#f59e0b' }}>
                        {getStopsText(flight.stops)}
                    </div>
                </div>

                {/* Arrival time */}
                <div style={{ textAlign: 'center', minWidth: 84 }}>
                    <div style={{ fontSize: 18, fontWeight: 800, color: '#111827', lineHeight: 1 }}>{formatTime(flight.arrival.time)}</div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#374151', marginTop: 2 }}>{flight.arrival.airport}</div>
                    <div style={{ fontSize: 10, color: '#9ca3af', marginTop: 1 }}>{formatDate(flight.arrival.date)}</div>
                    {flight.arrival.terminal && (
                        <div style={{ fontSize: 10, color: '#c4c9d4', marginTop: 1 }}>T-{flight.arrival.terminal}</div>
                    )}
                </div>

            </div>
        );
    };

    return (
        <div style={{ background: '#fff', borderRadius: 16, border: isSelected ? '2px solid #3b82f6' : '1.5px solid #e5e7eb', boxShadow: isSelected ? '0 8px 30px rgba(59,130,246,0.13)' : '0 1px 6px rgba(0,0,0,0.06)', overflow: 'hidden', transition: 'all 0.18s ease', fontFamily: "'DM Sans', sans-serif" }}>
            <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');`}</style>

            {/* Selected top stripe */}
            <div style={{ height: 4, background: isSelected ? 'linear-gradient(90deg,#3b82f6,#60a5fa)' : 'transparent' }} />

            {/* Route header */}
            <div style={{ background: '#f9fafb', borderBottom: '1px solid #f3f4f6', padding: '10px 20px', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 12.5 }}>
                <span style={{ fontWeight: 700, color: '#111827' }}>{fromLocation.city}</span>
                <span style={{ color: '#9ca3af' }}>({fromLocation.code})</span>
                <ArrowRight size={12} color="#9ca3af" />
                <span style={{ fontWeight: 700, color: '#111827' }}>{toLocation.city}</span>
                <span style={{ color: '#9ca3af' }}>({toLocation.code})</span>
                <span style={{ fontSize: 11, fontWeight: 600, background: '#eff6ff', color: '#3b82f6', border: '1px solid #bfdbfe', borderRadius: 20, padding: '2px 9px' }}>
                    {formatDateForDisplay(activeSearchParams.departure)}
                </span>

                <span style={{ width: 1, height: 18, background: '#e5e7eb', margin: '0 4px' }} />

                <span style={{ fontWeight: 700, color: '#111827' }}>{toLocation.city}</span>
                <span style={{ color: '#9ca3af' }}>({toLocation.code})</span>
                <ArrowRight size={12} color="#9ca3af" />
                <span style={{ fontWeight: 700, color: '#111827' }}>{fromLocation.city}</span>
                <span style={{ color: '#9ca3af' }}>({fromLocation.code})</span>
                <span style={{ fontSize: 11, fontWeight: 600, background: '#f0fdf4', color: '#16a34a', border: '1px solid #bbf7d0', borderRadius: 20, padding: '2px 9px' }}>
                    {formatDateForDisplay(activeSearchParams.returnDate)}
                </span>
            </div>

            {/* Flight rows */}
            <div style={{ padding: '8px 20px' }}>

                {/* Departure section */}
                <div style={{ borderLeft: '3px solid #3b82f6', paddingLeft: 14,}}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, color: '#1d4ed8', background: '#eff6ff', borderRadius: 20, padding: '2px 9px', marginBottom: 10 }}>
                        <ArrowRight size={10} /> Departure
                    </div>
                    <FlightRow flight={departureFlight} type="departure" />
                </div>

                {/* Dashed divider */}
                <div style={{ borderTop: '1px dashed #f3f4f6' }} />

                {/* Return section */}
                <div style={{ borderLeft: '3px solid #16a34a', paddingLeft: 14 }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, color: '#15803d', background: '#f0fdf4', borderRadius: 20, padding: '2px 9px', marginBottom: 10 }}>
                        <ArrowLeft size={10} /> Return
                    </div>
                    <FlightRow flight={returnFlight} type="return" />
                </div>

            </div>

            {/* Amenities bar */}
            <div style={{ background: '#f9fafb', borderTop: '1px solid #f3f4f6', padding: '10px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#374151' }}>
                        <span style={{ width: 7, height: 7, borderRadius: '50%', background: departureFlight.isRefundable ? '#22c55e' : '#ef4444', flexShrink: 0, display: 'inline-block' }} />
                        {departureFlight.isRefundable ? 'Refundable' : 'Non-refundable'}
                    </div>

                    {departureFlight.baggage?.checkin && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#374151' }}>
                            <Luggage size={14} color="#9ca3af" />
                            {departureFlight.baggage.checkin}
                        </div>
                    )}

                    {departureFlight.baggage?.cabin && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#374151' }}>
                            <Briefcase size={14} color="#9ca3af" />
                            Cabin: {departureFlight.baggage.cabin}
                        </div>
                    )}

                    <div style={{ display: 'flex', gap: 6 }}>
                        <Wifi size={14} color="#d1d5db" />
                        <Coffee size={14} color="#d1d5db" />
                    </div>
                </div>

                {(departureFlight.fareOptions || returnFlight.fareOptions) && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11.5, color: '#3b82f6' }}>
                        <span>Multiple fare options available</span>
                        <span style={{ color: '#93c5fd' }}>·</span>
                        <span style={{ fontWeight: 600 }}>Click select to view</span>
                    </div>
                )}
            </div>

            {/* Footer */}
            <div style={{ borderTop: '1px solid #f3f4f6', padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                <div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                        <span style={{ fontSize: 26, fontWeight: 800, color: '#111827', letterSpacing: '-0.5px' }}>
                            {currency || '₹'} {totalFare?.toLocaleString()}
                        </span>
                        <span style={{ fontSize: 12, color: '#9ca3af' }}>per adult</span>
                    </div>
                    <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>Total for round trip</div>
                </div>

                <div style={{ display: 'flex', gap: 10 }}>
                    <button
                        onClick={() => onViewDetails(departureFlight)}
                        style={{ padding: '9px 18px', fontSize: 13, fontWeight: 600, color: '#3b82f6', background: '#fff', border: '1.5px solid #e5e7eb', borderRadius: 10, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5 }}
                    >
                        Details
                         {/* <ChevronDown size={14} /> */}
                    </button>

                    <button
                        onClick={isSelected ? onDeselect : onSelect}
                        style={{ padding: '9px 28px', fontSize: 13.5, fontWeight: 700, color: '#fff', border: 'none', borderRadius: 10, cursor: 'pointer', background: isSelected ? '#111827' : 'linear-gradient(135deg,#ef4444,#dc2626)', boxShadow: isSelected ? 'none' : '0 4px 14px rgba(239,68,68,0.28)', transition: 'all 0.15s', minWidth: 100 }}
                    >
                        {isSelected ? 'Selected' : 'Select'}
                    </button>
                </div>
            </div>

        </div>
    );
}