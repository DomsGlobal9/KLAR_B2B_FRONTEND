import React from 'react';

interface PriceInformationProps {
    timeLeft: number;
    formatTime: (seconds: number) => string;
    reviewData: any;
    selectedSeatPrices: { seatId: string; price: number; segmentId?: string; seatNumber?: string }[];
    selectedMealsPerTravelerPerSegment: { [travelerIndex: number]: { [segmentId: string]: { [mealId: string]: number } } };
    selectedBaggagePerTravelerPerSegment: { [travelerIndex: number]: { [segmentId: string]: { [baggageId: string]: number } } };
    makedPrice: number;
    setMakedPrice: (price: number) => void;
    bookingError: string | React.ReactNode | null;
    isProcessing: boolean;
    handleContinue: () => void;
    getFlightInfoBySegmentId: (segmentId: string) => { flightNumber: string } | null;
}

export default function PriceInformation({
    timeLeft,
    formatTime,
    reviewData,
    selectedSeatPrices,
    selectedMealsPerTravelerPerSegment,
    selectedBaggagePerTravelerPerSegment,
    makedPrice,
    setMakedPrice,
    bookingError,
    isProcessing,
    handleContinue,
    getFlightInfoBySegmentId
}: PriceInformationProps) {

    console.log(reviewData);

    const getPricingInfo = () => {
        let totalFare = 0;
        let baseFare = 0;
        let currency = 'INR';

        let taxBreakdown = {
            AGST: 0,
            ManagementFee: 0,
            ManagementFeeTax: 0,
            OtherTaxes: 0,
            YQ: 0
        };

        const fareDetail = reviewData?.data?.mappedData?.totalPriceInfo?.totalFareDetail;

        if (fareDetail) {
            totalFare = fareDetail.FareComponents?.TotalFare || 0;
            baseFare = fareDetail.FareComponents?.BaseFare || 0;

            const additional = fareDetail.AdditionalFareComponents?.TotalAdditionalFare || {};

            taxBreakdown = {
                AGST: additional.AGST || 0,
                ManagementFee: additional.ManagementFee || 0,
                ManagementFeeTax: additional.ManagementFeeTax || 0,
                OtherTaxes: additional.OtherTaxes || 0,
                YQ: additional.YQ || 0
            };
        }

        return { totalFare, baseFare, currency, taxBreakdown };
    };

    const seatTotal = selectedSeatPrices.reduce((sum, item) => sum + (item.price || 0), 0);

    let mealTotal = 0;
    let totalMealItems = 0;

    Object.values(selectedMealsPerTravelerPerSegment).forEach((travelerSelections) => {
        Object.entries(travelerSelections || {}).forEach(([segmentId, segmentMeals]) => {
            Object.entries(segmentMeals || {}).forEach(([mealId, quantity]) => {
                if (quantity <= 0) return;
                totalMealItems += quantity;

                let pricePerItem = 0;

                if (reviewData?.data?.mappedData?.TripInformation) {
                    const trips = reviewData.data.mappedData.TripInformation;
                    for (const trip of trips) {
                        const segment = trip.SegmentInformation?.find((s: any) => s.SegmentID === segmentId);
                        if (segment?.ssrInfo?.MEAL) {
                            const mealOption = segment.ssrInfo.MEAL.find((m: any, idx: number) =>
                                `meal_${segmentId}_${idx}` === mealId
                            );
                            if (mealOption) {
                                pricePerItem = mealOption.amount || 0;
                                break;
                            }
                        }
                    }
                }

                mealTotal += pricePerItem * quantity;
            });
        });
    });

    let baggageTotal = 0;
    let totalBaggageItems = 0;

    Object.values(selectedBaggagePerTravelerPerSegment).forEach((travelerSelections) => {
        Object.entries(travelerSelections || {}).forEach(([segmentId, segmentBaggage]) => {
            Object.entries(segmentBaggage || {}).forEach(([baggageId, quantity]) => {
                if (quantity <= 0) return;
                totalBaggageItems += quantity;

                let pricePerItem = 0;

                if (reviewData?.data?.mappedData?.TripInformation) {
                    const trips = reviewData.data.mappedData.TripInformation;
                    for (const trip of trips) {
                        const segment = trip.SegmentInformation?.find((s: any) => s.SegmentID === segmentId);
                        if (segment?.ssrInfo?.BAGGAGE) {
                            const baggageOption = segment.ssrInfo.BAGGAGE.find((b: any, idx: number) =>
                                `baggage_${segmentId}_${idx}` === baggageId
                            );
                            if (baggageOption) {
                                pricePerItem = baggageOption.amount || 0;
                                break;
                            }
                        }
                    }
                }

                baggageTotal += pricePerItem * quantity;
            });
        });
    });

    const { totalFare, baseFare, currency, taxBreakdown } = getPricingInfo();
    const addonsTotal = seatTotal + mealTotal + baggageTotal;
    const grandTotal = totalFare + addonsTotal + (makedPrice || 0);

    return (
        <div className="bg-white rounded-lg shadow-sm p-6 sticky top-24">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
                <span className="text-sm text-gray-600">Time Left:</span>
                <span className={`text-sm font-semibold ${timeLeft < 120 ? 'text-red-600' : 'text-orange-600'}`}>
                    {formatTime(timeLeft)}
                </span>
            </div>

            <h3 className="text-lg font-bold text-gray-900 mb-4">Price Information</h3>

            <div className="space-y-3 mb-4">

                <div className="flex justify-between text-sm">
                    <span>Base Fare</span>
                    <span>{currency} {baseFare.toFixed(2)}</span>
                </div>

                <div className="pl-3 space-y-1 text-xs text-gray-500 border-l border-gray-200">
                    <div className="flex justify-between">
                        <span>AGST</span>
                        <span>{currency} {taxBreakdown.AGST.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>YQ</span>
                        <span>{currency} {taxBreakdown.YQ.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Other Taxes</span>
                        <span>{currency} {taxBreakdown.OtherTaxes.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Management Fee</span>
                        <span>{currency} {taxBreakdown.ManagementFee.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Management Fee Tax</span>
                        <span>{currency} {taxBreakdown.ManagementFeeTax.toFixed(2)}</span>
                    </div>
                </div>

                <div className="flex justify-between text-sm font-medium pt-2 border-t">
                    <span>Total Fare</span>
                    <span>{currency} {totalFare.toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-sm">
                    <span>Add-ons</span>
                    <span>{currency} {addonsTotal.toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-sm">
                    <span>Markup</span>
                    <input
                        type="text"
                        value={makedPrice || ''}
                        onChange={(e) => {
                            const value = e.target.value;
                            if (value === '' || /^\d*\.?\d*$/.test(value)) {
                                setMakedPrice(value === '' ? 0 : parseFloat(value));
                            }
                        }}
                        className="w-24 text-right border rounded px-2"
                    />
                </div>

            </div>

            <div className="border-t pt-4">
                <div className="flex justify-between mb-4">
                    <span className="font-bold">Total Amount</span>
                    <span className="text-xl font-bold text-blue-600">
                        {currency} {grandTotal.toFixed(2)}
                    </span>
                </div>

                {bookingError && (
                    <div className="mb-3 text-red-600 text-sm">
                        {bookingError}
                    </div>
                )}

                <button
                    onClick={handleContinue}
                    disabled={isProcessing}
                    className={`w-full py-3 rounded-lg ${isProcessing ? 'bg-gray-400' : 'bg-blue-900 text-white'}`}
                >
                    {isProcessing ? 'Processing...' : 'Continue'}
                </button>
            </div>
        </div>
    );
}