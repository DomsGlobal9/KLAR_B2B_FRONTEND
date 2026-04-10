import React from 'react';

interface SeatSelectionComponentProps {
    travelerCount: number;
    availableSegments: string[];
    currentSegmentId: string;
    setCurrentSegmentId: (segmentId: string) => void;
    seats: Seat[];
    setSeats: (seats: Seat[]) => void;
    allSegmentsSeatMaps: { [segmentId: string]: Seat[] };
    selectedSeatsPerTravelerPerSegment: { [travelerIndex: number]: { [segmentId: string]: string } };
    setSelectedSeatsPerTravelerPerSegment: React.Dispatch<React.SetStateAction<{ [travelerIndex: number]: { [segmentId: string]: string } }>>;
    selectedTravelerForSeat: number;
    setSelectedTravelerForSeat: (index: number) => void;
    showSeatLimitWarning: boolean;
    setShowSeatLimitWarning: (show: boolean) => void;
    showSeatDisclaimer: boolean;
    selectedSeatPrices: { seatId: string, price: number, segmentId?: string, seatNumber?: string, uniqueKey?: string }[];
    setSelectedSeatPrices: React.Dispatch<React.SetStateAction<{ seatId: string, price: number, segmentId?: string, seatNumber?: string, uniqueKey?: string }[]>>;
    flightDetails: any;
    setFlightDetails: any;
    getFlightInfoBySegmentId: (segmentId: string) => { flightNumber: string; departure: string; arrival: string } | null;
}

interface Seat {
    id: string;
    row: number;
    column: string;
    status: 'available' | 'booked' | 'blocked' | 'free' | 'selected';
    price?: number;
    currency?: string;
    features?: string[];
    isLegroom?: boolean;
    isAisle?: boolean;
    isWindow?: boolean;
}

export default function SeatSelectionComponent({
    travelerCount,
    availableSegments,
    currentSegmentId,
    setCurrentSegmentId,
    seats,
    setSeats,
    allSegmentsSeatMaps,
    selectedSeatsPerTravelerPerSegment,
    setSelectedSeatsPerTravelerPerSegment,
    selectedTravelerForSeat,
    setSelectedTravelerForSeat,
    showSeatLimitWarning,
    setShowSeatLimitWarning,
    showSeatDisclaimer,
    setSelectedSeatPrices,
    flightDetails,
    getFlightInfoBySegmentId
}: SeatSelectionComponentProps) {

    const getSeatColor = (status: Seat['status']) => {
        switch (status) {
            case 'selected':
                return 'bg-gradient-to-br from-green-500 to-green-600 text-white shadow-lg shadow-green-200 scale-105 ring-2 ring-green-400';
            case 'available':
                return 'bg-white border-2 border-gray-300 hover:border-blue-500 hover:bg-blue-50 hover:scale-105 cursor-pointer shadow-sm';
            case 'booked':
                return 'bg-gray-400 bg-gradient-to-br from-gray-400 to-gray-500 text-white cursor-not-allowed opacity-60 line-through';
            case 'blocked':
                return 'bg-gray-300 bg-gradient-to-br from-gray-300 to-gray-400 text-white cursor-not-allowed opacity-50';
            case 'free':
                return 'bg-gradient-to-br from-teal-400 to-teal-500 text-white border-2 border-teal-600 cursor-pointer hover:scale-105 hover:shadow-lg';
            default:
                return 'bg-white border-2 border-gray-300';
        }
    };

    const handleSeatClick = (seat: Seat) => {
        const segmentId = currentSegmentId;
        const travelerIndex = selectedTravelerForSeat;

        if (seat.status === 'booked' || seat.status === 'blocked') {
            return;
        }

        const uniqueSeatKey = `${segmentId}_${seat.id}`;

        const isAlreadySelectedByAnyone = Object.values(selectedSeatsPerTravelerPerSegment).some(
            travelerSeats => travelerSeats?.[segmentId] === seat.id
        );

        if (isAlreadySelectedByAnyone) {
            const travelerWhoHasIt = Object.keys(selectedSeatsPerTravelerPerSegment).findIndex(
                idx => selectedSeatsPerTravelerPerSegment[Number(idx)]?.[segmentId] === seat.id
            );

            if (travelerWhoHasIt !== -1) {
                setSelectedSeatsPerTravelerPerSegment(prev => {
                    const newState = { ...prev };
                    if (newState[travelerWhoHasIt]) {
                        const { [segmentId]: _, ...rest } = newState[travelerWhoHasIt];
                        newState[travelerWhoHasIt] = rest;
                    }
                    return newState;
                });

                setSelectedSeatPrices(prev => prev.filter(s => s.uniqueKey !== uniqueSeatKey));
            }
            return;
        }

        const currentTravelerHasSeat = !!selectedSeatsPerTravelerPerSegment[travelerIndex]?.[segmentId];

        if (currentTravelerHasSeat) {
            setShowSeatLimitWarning(true);
            setTimeout(() => setShowSeatLimitWarning(false), 2500);
            return;
        }

        setSelectedSeatsPerTravelerPerSegment(prev => ({
            ...prev,
            [travelerIndex]: {
                ...(prev[travelerIndex] || {}),
                [segmentId]: seat.id
            }
        }));

        setSelectedSeatPrices(prev => {
            if (prev.some(item => item.uniqueKey === uniqueSeatKey)) return prev;
            return [...prev, {
                seatId: seat.id,
                price: seat.price || 0,
                segmentId: segmentId,
                seatNumber: seat.id,
                uniqueKey: uniqueSeatKey
            }];
        });
    };

    const seatsByRow = seats.reduce((acc, seat) => {
        if (!acc[seat.row]) {
            acc[seat.row] = [];
        }
        acc[seat.row]?.push(seat);
        return acc;
    }, {} as Record<number, Seat[]>);

    // Group seats by column position (left, middle, right)
    const getSeatPosition = (column: string, totalColumns: number) => {
        const colIndex = column.charCodeAt(0) - 65;
        const leftColCount = Math.floor(totalColumns / 3);
        const rightColCount = Math.floor(totalColumns / 3);
        
        if (colIndex < leftColCount) return 'left';
        if (colIndex >= totalColumns - rightColCount) return 'right';
        return 'middle';
    };

    // Get max columns for consistent layout
    const maxColumns = Math.max(...Object.values(seatsByRow).map(row => row.length), 0);

    return (
        <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-2xl p-6 shadow-2xl">
            {/* Aircraft Outer Frame */}
            <div className="relative">
                {/* Aircraft Body - Fuselage */}
                <div className="relative bg-gradient-to-b from-gray-700 to-gray-800 rounded-t-[100px] rounded-b-3xl p-4 shadow-xl border-2 border-gray-600">
                    
                    {/* Cockpit Window */}
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                        <div className="w-32 h-8 bg-gradient-to-b from-blue-400 to-blue-600 rounded-t-full flex items-center justify-center gap-1">
                            <div className="w-2 h-2 bg-blue-300 rounded-full animate-pulse"></div>
                            <div className="w-2 h-2 bg-blue-300 rounded-full animate-pulse"></div>
                            <div className="w-2 h-2 bg-blue-300 rounded-full animate-pulse"></div>
                        </div>
                    </div>

                    {/* Flight Info Header */}
                    <div className="bg-gradient-to-r from-blue-900 to-blue-800 rounded-xl p-4 mb-6 mt-4 shadow-lg border border-blue-700">
                        <div className="flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-blue-700 rounded-full flex items-center justify-center">
                                    <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
                                    </svg>
                                </div>
                                <div>
                                    <div className="text-white font-bold text-xl">{flightDetails.flightNumber}</div>
                                    {/* <div className="text-blue-200 text-xs">{flightDetails.airline || 'TripJack Airlines'}</div> */}
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-white font-bold text-lg">{flightDetails.from} → {flightDetails.to}</div>
                                <div className="text-blue-200 text-xs">Flight Segment: {currentSegmentId}</div>
                            </div>
                        </div>
                    </div>

                    {/* Segment Selector - Aircraft Tabs */}
                    {availableSegments.length > 1 && (
                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                Select Flight Segment
                            </label>
                            <div className="flex gap-2 flex-wrap">
                                {availableSegments.map((segmentId, index) => {
                                    const flightInfo = getFlightInfoBySegmentId(segmentId);
                                    return (
                                        <button
                                            key={segmentId}
                                            onClick={() => {
                                                setCurrentSegmentId(segmentId);
                                                const segmentSeatMap = allSegmentsSeatMaps[segmentId] || [];

                                                const updatedSeatMap = segmentSeatMap.map(seat => {
                                                    let isSelected = false;
                                                    for (let i = 0; i < travelerCount; i++) {
                                                        if (selectedSeatsPerTravelerPerSegment[i]?.[segmentId] === seat.id) {
                                                            isSelected = true;
                                                            break;
                                                        }
                                                    }

                                                    if (isSelected) {
                                                        return { ...seat, status: 'selected' as Seat['status'] };
                                                    }
                                                    else if (seat.status === 'selected') {
                                                        return { ...seat, status: seat.price === 0 ? 'free' as Seat['status'] : 'available' as Seat['status'] };
                                                    }
                                                    return seat;
                                                });

                                                setSeats(updatedSeatMap);
                                            }}
                                            className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${currentSegmentId === segmentId
                                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30 border border-blue-400'
                                                : 'bg-gray-700 text-gray-300 hover:bg-gray-600 border border-gray-600'
                                                }`}
                                        >
                                            ✈️ {flightInfo?.flightNumber || `Segment ${index + 1}`}
                                            <span className="text-xs ml-2 opacity-75">
                                                {flightInfo?.departure} → {flightInfo?.arrival}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Traveler Tabs - Aircraft Style */}
                    {travelerCount > 1 && (
                        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                            {Array.from({ length: travelerCount }, (_, i) => {
                                const hasSeatForCurrentSegment = !!selectedSeatsPerTravelerPerSegment[i]?.[currentSegmentId];
                                return (
                                    <button
                                        key={i}
                                        onClick={() => setSelectedTravelerForSeat(i)}
                                        className={`px-5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 whitespace-nowrap shadow-lg ${selectedTravelerForSeat === i
                                            ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-orange-500/50 transform scale-105 border border-orange-300'
                                            : 'bg-gray-700 text-gray-300 border border-gray-600 hover:bg-gray-600 hover:border-gray-500'
                                            }`}
                                    >
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold">
                                                {i + 1}
                                            </div>
                                            <span>Passenger {i + 1}</span>
                                            {hasSeatForCurrentSegment && (
                                                <span className="ml-1 px-1.5 py-0.5 bg-green-500 text-white text-xs rounded-full animate-pulse">
                                                    ✓
                                                </span>
                                            )}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    )}

                    {/* Seat Map Container - Aircraft Cabin */}
                    <div className="bg-gradient-to-b from-gray-800 to-gray-900 rounded-xl p-6 shadow-inner border border-gray-700">
                        
                        {/* Cabin Header with Aisle Indicators */}
                        <div className="flex justify-between items-center mb-4 px-4">
                            <div className="text-xs text-gray-400 font-mono">LEFT</div>
                            <div className="text-xs text-gray-400 font-mono">AISLE</div>
                            <div className="text-xs text-gray-400 font-mono">CENTER</div>
                            <div className="text-xs text-gray-400 font-mono">AISLE</div>
                            <div className="text-xs text-gray-400 font-mono">RIGHT</div>
                        </div>

                        {/* Window Seats Side Decor */}
                        <div className="relative">
                            {/* Left Window Strip */}
                            <div className="absolute left-0 top-0 bottom-0 w-8 flex flex-col items-center justify-center gap-2">
                                {Array.from({ length: 12 }).map((_, i) => (
                                    <div key={i} className="w-5 h-5 bg-blue-900 rounded-full border border-blue-700 opacity-50"></div>
                                ))}
                            </div>

                            {/* Right Window Strip */}
                            <div className="absolute right-0 top-0 bottom-0 w-8 flex flex-col items-center justify-center gap-2">
                                {Array.from({ length: 12 }).map((_, i) => (
                                    <div key={i} className="w-5 h-5 bg-blue-900 rounded-full border border-blue-700 opacity-50"></div>
                                ))}
                            </div>

                            {/* Seat Grid */}
                            <div className="space-y-2 max-w-3xl mx-auto px-10">
                                {Object.keys(seatsByRow).sort((a, b) => Number(a) - Number(b)).map(rowNum => {
                                    const rowSeats = seatsByRow[Number(rowNum)].sort((a, b) => a.column.localeCompare(b.column));
                                    const totalCols = rowSeats.length;
                                    const leftSeats = rowSeats.filter(s => getSeatPosition(s.column, totalCols) === 'left');
                                    const middleSeats = rowSeats.filter(s => getSeatPosition(s.column, totalCols) === 'middle');
                                    const rightSeats = rowSeats.filter(s => getSeatPosition(s.column, totalCols) === 'right');
                                    
                                    return (
                                        <div key={rowNum} className="flex items-center gap-2">
                                            {/* Row Number */}
                                            <div className="w-8 text-center">
                                                <span className="text-xs font-bold text-gray-400 bg-gray-800 px-2 py-1 rounded">
                                                    {rowNum}
                                                </span>
                                            </div>
                                            
                                            {/* Left Block */}
                                            <div className="flex gap-1 flex-1 justify-end">
                                                {leftSeats.map((seat) => (
                                                    <div key={seat.id} className="flex flex-col items-center relative">
                                                        <button
                                                            onClick={() => handleSeatClick(seat)}
                                                            disabled={seat.status === 'booked' || seat.status === 'blocked'}
                                                            className={`
                                                                w-12 h-12 rounded-lg text-xs font-bold flex items-center justify-center
                                                                transition-all duration-200 relative group
                                                                ${getSeatColor(seat.status)}
                                                            `}
                                                            title={`${seat.row}${seat.column} - ${seat.status}${seat.price ? ` - ₹${seat.price}` : ''}`}
                                                        >
                                                            <span className="text-sm">
                                                                {seat.column}
                                                            </span>

                                                            {/* Seat Feature Icons */}
                                                            <div className="absolute -top-2 -right-2 flex flex-col gap-0.5">
                                                                {seat.isLegroom && (
                                                                    <div className="w-4 h-4 bg-blue-600 rounded-full flex items-center justify-center shadow-lg" title="Extra Legroom">
                                                                        <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                                                                        </svg>
                                                                    </div>
                                                                )}
                                                                {seat.isWindow && (
                                                                    <div className="w-4 h-4 bg-green-600 rounded-full flex items-center justify-center shadow-lg" title="Window Seat">
                                                                        <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4h16v16H4z" />
                                                                            <circle cx="12" cy="12" r="3" />
                                                                        </svg>
                                                                    </div>
                                                                )}
                                                                {seat.isAisle && (
                                                                    <div className="w-4 h-4 bg-yellow-600 rounded-full flex items-center justify-center shadow-lg" title="Aisle Seat">
                                                                        <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h8M4 8h16M4 16h16" />
                                                                        </svg>
                                                                    </div>
                                                                )}
                                                            </div>

                                                            {/* Hover Tooltip */}
                                                            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none shadow-xl">
                                                                <div className="font-bold">{seat.row}{seat.column}</div>
                                                                {seat.price !== undefined && seat.price > 0 && (
                                                                    <div className="text-green-400">₹{seat.price}</div>
                                                                )}
                                                                {seat.price === 0 && <div className="text-teal-400">Free</div>}
                                                                {seat.isLegroom && <div className="text-blue-400">✨ Extra Legroom</div>}
                                                            </div>
                                                        </button>

                                                        {/* Price Display */}
                                                        <div className="text-center mt-1">
                                                            {seat.status !== 'booked' && seat.status !== 'blocked' && seat.price !== undefined && seat.price > 0 && (
                                                                <span className="text-[10px] font-bold text-green-400 bg-gray-800 px-1 rounded">
                                                                    ₹{seat.price}
                                                                </span>
                                                            )}
                                                            {seat.status !== 'booked' && seat.status !== 'blocked' && seat.price === 0 && (
                                                                <span className="text-[10px] font-bold text-teal-400 bg-gray-800 px-1 rounded">
                                                                    FREE
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>

                                            {/* Aisle Space */}
                                            <div className="w-6 flex justify-center">
                                                <div className="w-0.5 h-8 bg-gray-600"></div>
                                            </div>

                                            {/* Middle Block */}
                                            <div className="flex gap-1">
                                                {middleSeats.map((seat) => (
                                                    <div key={seat.id} className="flex flex-col items-center relative">
                                                        <button
                                                            onClick={() => handleSeatClick(seat)}
                                                            disabled={seat.status === 'booked' || seat.status === 'blocked'}
                                                            className={`
                                                                w-12 h-12 rounded-lg text-xs font-bold flex items-center justify-center
                                                                transition-all duration-200 relative group
                                                                ${getSeatColor(seat.status)}
                                                            `}
                                                            title={`${seat.row}${seat.column} - ${seat.status}${seat.price ? ` - ₹${seat.price}` : ''}`}
                                                        >
                                                            <span className="text-sm">
                                                                {seat.column}
                                                            </span>

                                                            <div className="absolute -top-2 -right-2 flex flex-col gap-0.5">
                                                                {seat.isLegroom && (
                                                                    <div className="w-4 h-4 bg-blue-600 rounded-full flex items-center justify-center shadow-lg" title="Extra Legroom">
                                                                        <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                                                                        </svg>
                                                                    </div>
                                                                )}
                                                            </div>

                                                            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none shadow-xl">
                                                                <div className="font-bold">{seat.row}{seat.column}</div>
                                                                {seat.price !== undefined && seat.price > 0 && (
                                                                    <div className="text-green-400">₹{seat.price}</div>
                                                                )}
                                                                {seat.price === 0 && <div className="text-teal-400">Free</div>}
                                                            </div>
                                                        </button>

                                                        <div className="text-center mt-1">
                                                            {seat.status !== 'booked' && seat.status !== 'blocked' && seat.price !== undefined && seat.price > 0 && (
                                                                <span className="text-[10px] font-bold text-green-400 bg-gray-800 px-1 rounded">
                                                                    ₹{seat.price}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>

                                            {/* Aisle Space */}
                                            <div className="w-6 flex justify-center">
                                                <div className="w-0.5 h-8 bg-gray-600"></div>
                                            </div>

                                            {/* Right Block */}
                                            <div className="flex gap-1 flex-1 justify-start">
                                                {rightSeats.map((seat) => (
                                                    <div key={seat.id} className="flex flex-col items-center relative">
                                                        <button
                                                            onClick={() => handleSeatClick(seat)}
                                                            disabled={seat.status === 'booked' || seat.status === 'blocked'}
                                                            className={`
                                                                w-12 h-12 rounded-lg text-xs font-bold flex items-center justify-center
                                                                transition-all duration-200 relative group
                                                                ${getSeatColor(seat.status)}
                                                            `}
                                                            title={`${seat.row}${seat.column} - ${seat.status}${seat.price ? ` - ₹${seat.price}` : ''}`}
                                                        >
                                                            <span className="text-sm">
                                                                {seat.column}
                                                            </span>

                                                            <div className="absolute -top-2 -right-2 flex flex-col gap-0.5">
                                                                {seat.isLegroom && (
                                                                    <div className="w-4 h-4 bg-blue-600 rounded-full flex items-center justify-center shadow-lg" title="Extra Legroom">
                                                                        <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                                                                        </svg>
                                                                    </div>
                                                                )}
                                                            </div>

                                                            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none shadow-xl">
                                                                <div className="font-bold">{seat.row}{seat.column}</div>
                                                                {seat.price !== undefined && seat.price > 0 && (
                                                                    <div className="text-green-400">₹{seat.price}</div>
                                                                )}
                                                            </div>
                                                        </button>

                                                        <div className="text-center mt-1">
                                                            {seat.status !== 'booked' && seat.status !== 'blocked' && seat.price !== undefined && seat.price > 0 && (
                                                                <span className="text-[10px] font-bold text-green-400 bg-gray-800 px-1 rounded">
                                                                    ₹{seat.price}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Emergency Exit Rows Indicator */}
                        <div className="mt-6 flex justify-center gap-8 pt-4 border-t border-gray-700">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-5 bg-red-600 rounded"></div>
                                <span className="text-xs text-gray-400">Emergency Exit</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-5 bg-green-500 rounded"></div>
                                <span className="text-xs text-gray-400">Selected</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-5 bg-gray-500 rounded"></div>
                                <span className="text-xs text-gray-400">Booked</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-5 bg-white border-2 border-gray-300 rounded"></div>
                                <span className="text-xs text-gray-400">Available</span>
                            </div>
                        </div>
                    </div>

                    {/* Aircraft Tail */}
                    <div className="absolute -bottom-4 right-0 w-24 h-16 bg-gradient-to-l from-gray-700 to-gray-800 rounded-bl-3xl border-l-2 border-b-2 border-gray-600"></div>
                    
                    {/* Wing Indication */}
                    <div className="absolute left-1/2 transform -translate-x-1/2 -bottom-2 w-64 h-2 bg-gray-700 rounded-full opacity-50"></div>
                </div>
            </div>

            {/* Info Messages */}
            {showSeatLimitWarning && (
                <div className="mt-4 p-3 bg-red-900/50 border border-red-700 rounded-lg backdrop-blur-sm">
                    <p className="text-sm text-red-300 flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Each passenger can only select 1 seat per segment
                    </p>
                </div>
            )}

            {!showSeatDisclaimer && availableSegments.length > 1 && (
                <div className="mt-4 p-3 bg-blue-900/30 border border-blue-700 rounded-lg text-center">
                    <p className="text-xs text-blue-300">
                        💡 Select seats for each flight segment using the tabs above
                    </p>
                </div>
            )}
        </div>
    );
}