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
    seatApiError?: boolean;
    onRetrySeatMap?: () => void;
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
    getFlightInfoBySegmentId,
    seatApiError,
    onRetrySeatMap
}: SeatSelectionComponentProps) {

    const getSeatColor = (status: Seat['status']) => {
        switch (status) {
            case 'selected':
                return 'bg-green-500 text-white border-2 border-green-600 ring-2 ring-green-300';
            case 'available':
                return 'bg-white border-2 border-gray-300 hover:border-orange-500 hover:bg-orange-50 cursor-pointer';
            case 'booked':
                return 'bg-blue-500 text-white cursor-not-allowed opacity-60';
            case 'blocked':
                return 'bg-gray-400 text-white cursor-not-allowed opacity-60';
            case 'free':
                return 'bg-teal-400 text-white border-2 border-teal-500 cursor-pointer hover:bg-teal-500';
            default:
                return 'bg-white border-2 border-gray-300';
        }
    };

    const handleSeatClick = (seat: Seat) => {
        // CRITICAL FIX: Ensure we have a valid segmentId
        let segmentId = currentSegmentId;

        // If no segmentId is set (for one-way flights), use the first available segment
        if (!segmentId && availableSegments.length > 0) {
            segmentId = availableSegments[0];
            console.log('No segmentId set, using first available segment:', segmentId);
        }

        if (!segmentId) {
            console.error('Cannot select seat: No segmentId available');
            return;
        }

        const travelerIndex = selectedTravelerForSeat;

        if (seat.status === 'booked' || seat.status === 'blocked') {
            return;
        }

        const uniqueSeatKey = `${segmentId}_${seat.id}`;
        console.log(`Selecting seat: ${seat.id} for segment: ${segmentId}, traveler: ${travelerIndex}`);

        // Check if this seat is already selected by ANY traveler for this segment
        const isAlreadySelectedByAnyone = Object.values(selectedSeatsPerTravelerPerSegment).some(
            travelerSeats => travelerSeats?.[segmentId] === seat.id
        );

        if (isAlreadySelectedByAnyone) {
            const travelerWhoHasIt = Object.keys(selectedSeatsPerTravelerPerSegment).findIndex(
                idx => selectedSeatsPerTravelerPerSegment[Number(idx)]?.[segmentId] === seat.id
            );

            if (travelerWhoHasIt !== -1) {
                console.log(`Seat ${seat.id} already taken by traveler ${travelerWhoHasIt}, removing from traveler ${travelerWhoHasIt}`);

                // Remove from selectedSeatsPerTravelerPerSegment
                setSelectedSeatsPerTravelerPerSegment(prev => {
                    const newState = { ...prev };
                    if (newState[travelerWhoHasIt]) {
                        const updatedTraveler = { ...newState[travelerWhoHasIt] };
                        delete updatedTraveler[segmentId];
                        newState[travelerWhoHasIt] = updatedTraveler;
                    }
                    return newState;
                });

                // Remove from selectedSeatPrices
                setSelectedSeatPrices(prev => prev.filter(s => s.uniqueKey !== uniqueSeatKey));
            }
            return;
        }

        // Check if current traveler already has a seat for this segment
        const currentTravelerHasSeat = !!selectedSeatsPerTravelerPerSegment[travelerIndex]?.[segmentId];

        if (currentTravelerHasSeat) {
            setShowSeatLimitWarning(true);
            setTimeout(() => setShowSeatLimitWarning(false), 2500);
            return;
        }

        // Select the seat for current traveler
        console.log(`Assigning seat ${seat.id} to traveler ${travelerIndex} for segment ${segmentId}`);

        setSelectedSeatsPerTravelerPerSegment(prev => ({
            ...prev,
            [travelerIndex]: {
                ...(prev[travelerIndex] || {}),
                [segmentId]: seat.id
            }
        }));

        // Add to selectedSeatPrices with all necessary information
        setSelectedSeatPrices(prev => {
            // Check if this exact seat for this segment is already in the array
            const alreadyExists = prev.some(item =>
                item.seatId === seat.id &&
                item.segmentId === segmentId &&
                item.uniqueKey === uniqueSeatKey
            );

            if (alreadyExists) {
                console.log('Seat already in selectedSeatPrices, skipping duplicate');
                return prev;
            }

            const newSeatPrice = {
                seatId: seat.id,
                price: seat.price || 0,
                segmentId: segmentId,
                seatNumber: seat.id,
                uniqueKey: uniqueSeatKey
            };

            console.log('Adding to selectedSeatPrices:', newSeatPrice);
            return [...prev, newSeatPrice];
        });
    };

    const seatsByRow = seats.reduce((acc, seat) => {
        if (!acc[seat.row]) {
            acc[seat.row] = [];
        }
        acc[seat.row]?.push(seat);
        return acc;
    }, {} as Record<number, Seat[]>);

    if (seatApiError) {
        return (
            <div className="bg-yellow-50 rounded-lg p-6 text-center">
                <div className="flex flex-col items-center">
                    <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mb-4">
                        <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        Seat Selection Unavailable
                    </h3>
                    <p className="text-gray-600 mb-4 max-w-md">
                        We're currently unable to load the seat map for this flight.
                        You can proceed with your booking without selecting seats and choose them later,
                        or contact our customer support for assistance.
                    </p>
                    <div className="flex gap-3">
                        {onRetrySeatMap && (
                            <button
                                onClick={onRetrySeatMap}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                Retry Loading Seats
                            </button>
                        )}
                        <button
                            onClick={() => {
                                // Proceed without seat selection
                                const continueButton = document.querySelector('button[data-continue-booking]');
                                if (continueButton) {
                                    (continueButton as HTMLButtonElement).click();
                                }
                            }}
                            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                        >
                            Proceed Without Seats
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div>
            {/* Segment Selector - Show if multiple segments */}
            {availableSegments.length > 1 && (
                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select Flight Segment
                    </label>
                    <div className="flex gap-2 flex-wrap">
                        {availableSegments.map((segmentId, index) => {
                            const flightInfo = getFlightInfoBySegmentId(segmentId);
                            const hasSelections = Object.values(selectedSeatsPerTravelerPerSegment).some(
                                traveler => traveler?.[segmentId]
                            );

                            return (
                                <button
                                    key={segmentId}
                                    onClick={() => {
                                        console.log('🔄 Switching to segment:', segmentId);

                                        // Get seat map for this segment
                                        const segmentSeatMap = allSegmentsSeatMaps[segmentId];

                                        if (!segmentSeatMap) {
                                            console.error(`No seat map for segment ${segmentId}`);
                                            return;
                                        }

                                        // Update seat statuses based on current selections
                                        const updatedSeats = segmentSeatMap.map(seat => {
                                            // Check if this seat is selected by any traveler
                                            let isSelected = false;
                                            for (let i = 0; i < travelerCount; i++) {
                                                if (selectedSeatsPerTravelerPerSegment[i]?.[segmentId] === seat.id) {
                                                    isSelected = true;
                                                    break;
                                                }
                                            }

                                            return {
                                                ...seat,
                                                status: isSelected ? 'selected' : (seat.price === 0 ? 'free' : 'available')
                                            };
                                        });

                                        // Update state
                                        setCurrentSegmentId(segmentId);
                                        setSeats(updatedSeats);
                                    }}
                                    className={`px-4 py-2 rounded-lg font-medium transition-all ${currentSegmentId === segmentId
                                            ? 'bg-blue-600 text-white shadow-md'
                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                        }`}
                                >
                                    <div className="flex flex-col items-start">
                                        <span>{flightInfo?.flightNumber || `Flight ${index + 1}`}</span>
                                        <span className="text-xs opacity-75">
                                            {flightInfo?.departure} → {flightInfo?.arrival}
                                        </span>
                                        {hasSelections && (
                                            <span className="text-xs text-green-600 mt-1">✓ Has selections</span>
                                        )}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            <div className="mb-6 flex items-center justify-between">
                <div className="text-sm text-gray-600">
                    <span className="font-semibold">{flightDetails.from}</span> -{' '}
                    <span className="font-semibold">{flightDetails.to}</span>
                    {currentSegmentId && (
                        <span className="ml-2 text-xs text-gray-500">
                            (Segment: {currentSegmentId})
                        </span>
                    )}
                </div>
                <div className="text-sm text-gray-600">
                    Flight: <span className="font-semibold">{flightDetails.flightNumber}</span>
                </div>
            </div>

            {/* Traveler Tabs for Seat Selection */}
            {travelerCount > 1 && (
                <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
                    {Array.from({ length: travelerCount }, (_, i) => {
                        const hasSeatForCurrentSegment = !!selectedSeatsPerTravelerPerSegment[i]?.[currentSegmentId];
                        return (
                            <button
                                key={i}
                                onClick={() => setSelectedTravelerForSeat(i)}
                                className={`px-5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 whitespace-nowrap shadow-sm ${selectedTravelerForSeat === i
                                    ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-200 transform scale-105'
                                    : 'bg-white text-gray-700 border border-gray-200 hover:border-orange-300 hover:bg-orange-50 hover:shadow-md'
                                    }`}
                            >
                                <div className="flex items-center gap-2">
                                    <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs">
                                        {i + 1}
                                    </span>
                                    <span>Traveler {i + 1}</span>
                                    {hasSeatForCurrentSegment && (
                                        <span className="ml-1 px-1.5 py-0.5 bg-green-500 text-white text-xs rounded-full">
                                            ✓
                                        </span>
                                    )}
                                </div>
                            </button>
                        );
                    })}
                </div>
            )}

            {/* Seat selection info */}
            {travelerCount === 1 ? (
                <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-700 flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {selectedSeatsPerTravelerPerSegment[0]?.[currentSegmentId]
                            ? `Seat selected for this segment: ${selectedSeatsPerTravelerPerSegment[0][currentSegmentId]}`
                            : `No seat selected for this segment yet`}
                    </p>
                </div>
            ) : (
                <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-700 flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="font-medium">Traveler {selectedTravelerForSeat + 1}:</span>
                        <span className={`px-3 py-1 rounded-full font-bold ml-2 ${selectedSeatsPerTravelerPerSegment[selectedTravelerForSeat]?.[currentSegmentId]
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'}`}>
                            {selectedSeatsPerTravelerPerSegment[selectedTravelerForSeat]?.[currentSegmentId]
                                ? `Seat ${selectedSeatsPerTravelerPerSegment[selectedTravelerForSeat][currentSegmentId]} selected`
                                : 'No seat selected'}
                        </span>
                        <span>for this segment</span>
                    </p>
                </div>
            )}

            {/* Warning message for exceeding seat limit */}
            {showSeatLimitWarning && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-600 flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Each traveler can only select 1 seat. Please select a different seat or deselect the current one.
                    </p>
                </div>
            )}

            {/* Seat Map */}
            {!showSeatDisclaimer && (
                <div className="bg-blue-50 p-6 rounded-lg">
                    {availableSegments.length > 1 && currentSegmentId && (
                        <div className="mb-4 pb-2 border-b border-blue-200">
                            <p className="text-sm text-blue-700 font-medium">
                                Currently showing seats for: {currentSegmentId}
                            </p>
                        </div>
                    )}

                    <div className="space-y-2 max-w-md mx-auto">


                        {Object.keys(seatsByRow).sort((a, b) => Number(a) - Number(b)).map(rowNum => (
                            <div key={rowNum} className="flex items-center gap-2">
                                <span className="w-6 text-xs font-semibold text-gray-500">{rowNum}</span>
                                <div className="flex gap-1 flex-1 justify-center">
                                    {seatsByRow[Number(rowNum)]
                                        .sort((a, b) => a.column.localeCompare(b.column))
                                        .map((seat) => (
                                            <div key={seat.id} className="flex flex-col items-center">
                                                <button
                                                    onClick={() => handleSeatClick(seat)}
                                                    disabled={seat.status === 'booked' || seat.status === 'blocked'}
                                                    className={`
                                w-10 h-10 rounded text-xs font-semibold flex items-center justify-center
                                transition-all relative group
                                ${getSeatColor(seat.status)}
                            `}
                                                    title={`${seat.row}${seat.column} - ${seat.status}${seat.price ? ` - ₹${seat.price}` : ''}`}
                                                >
                                                    <span className={`text-[10px] font-bold ${seat.status === 'selected' ? 'text-white' : 'text-gray-700'}`}>
                                                        {seat.row}{seat.column}
                                                    </span>

                                                    <div className="absolute -top-1 -right-1 flex flex-col gap-0.5">
                                                        {seat.isLegroom && (
                                                            <div className="w-3 h-3 bg-blue-800 rounded-full flex items-center justify-center" title="Extra Legroom">
                                                                <svg className="w-2 h-2 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                                                                </svg>
                                                            </div>
                                                        )}
                                                        {seat.isWindow && (
                                                            <div className="w-3 h-3 text-green-800" title="Window Seat">
                                                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12h2l.5-1.5L7 12l2.5-2.5L11 12l2-3 3 3 2-1.5L20 12" />
                                                                    <rect x="2" y="15" width="20" height="3" rx="1" stroke="currentColor" />
                                                                </svg>
                                                            </div>
                                                        )}
                                                        {seat.isAisle && (
                                                            <div className="w-3 h-3 text-yellow-800" title="Aisle Seat">
                                                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h8M4 8h16M4 16h16" />
                                                                </svg>
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none">
                                                        <div className="font-semibold">{seat.row}{seat.column}</div>
                                                        {seat.price !== undefined && seat.price > 0 && (
                                                            <div>Price: ₹{seat.price}</div>
                                                        )}
                                                        {seat.price === 0 && <div>Free</div>}
                                                    </div>
                                                </button>

                                                {/* Price display below the seat button */}
                                                <div className="text-center mt-1">
                                                    {seat.status !== 'booked' && seat.status !== 'blocked' && (
                                                        seat.price === 0 ? (
                                                            <span className="text-xs font-medium text-green-600">Free</span>
                                                        ) : seat.price ? (
                                                            <span className="text-xs font-medium text-gray-700">₹{seat.price}</span>
                                                        ) : null
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                </div>
                            </div>
                        ))}
                    </div>

                    {availableSegments.length > 1 && (
                        <div className="mt-4 pt-4 border-t border-blue-200 text-center">
                            <p className="text-xs text-blue-600">
                                💡 Tip: Select seats for each flight segment above
                            </p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}