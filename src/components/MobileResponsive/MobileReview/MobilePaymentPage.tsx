import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { updateAndBook } from '@/api/flightService.api';
import PaymentHeader from './PaymentHeader';
import PriceInformation from './PriceInformation';
import BottomNav from '../DashboardPage/BottomNav';
import { Loader } from 'lucide-react';


interface MobilePaymentPageProps {
  onBack?: () => void;
  onPay?: () => void;
  onContinue?: () => void;
}

interface SelectedItem {
  segmentId: string;
  code: string;
  price: number;
  description?: string;
}

interface SelectedSeatItem extends SelectedItem {
  seatNo: string;
  isLegroom?: boolean;
  isAisle?: boolean;
  isExitRow?: boolean;
}

const MobilePaymentPage: React.FC<MobilePaymentPageProps> = ({
  onBack,
  onPay,
  onContinue
}) => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);

  const [flightDetails, setFlightDetails] = useState<any>(null);
  const [priceDetails, setPriceDetails] = useState<any>(null);
  const [selectedBaggage, setSelectedBaggage] = useState<{ [key: string]: SelectedItem | null }>({});
  const [selectedMeals, setSelectedMeals] = useState<{ [key: string]: SelectedItem | null }>({});
  const [selectedSeats, setSelectedSeats] = useState<{ [key: string]: SelectedSeatItem | null }>({});
  const [bookingId, setBookingId] = useState('');
  const [travelerInfo, setTravelerInfo] = useState<any>(null);
  const [travellerIds, setTravellerIds] = useState<string[]>([]);
  const [holdBooking, setHoldBooking] = useState(false);
  const [totalAmount, setTotalAmount] = useState(0);
  const [baseFare, setBaseFare] = useState(0);
  const [taxesFees, setTaxesFees] = useState(0);
  const [markupPrice, setMarkupPrice] = useState(0);
  const [addonsTotal, setAddonsTotal] = useState(0);
  const [totalFare, setTotalFare] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = () => {
      try {
        // 1. Load booking ID
        const storedBookingId = sessionStorage.getItem('bookingId');
        if (storedBookingId) setBookingId(storedBookingId);

        // 2. Load traveler info
        const travelerInfoStr = sessionStorage.getItem('travelerInfo');
        if (travelerInfoStr) {
          const info = JSON.parse(travelerInfoStr);
          setTravelerInfo(info);
        }

        // 3. Load traveller IDs
        const travellerIdsStr = sessionStorage.getItem('travellerIds');
        if (travellerIdsStr) {
          setTravellerIds(JSON.parse(travellerIdsStr));
        }

        // 4. Load selected items
        const selectedItemsStr = sessionStorage.getItem('selectedItems');
        if (selectedItemsStr) {
          const items = JSON.parse(selectedItemsStr);
          setSelectedBaggage(items.baggage || {});
          setSelectedMeals(items.meals || {});
          setSelectedSeats(items.seats || {});
        }

        // 5. Load flight details from reviewData
        const reviewDataStr = sessionStorage.getItem('reviewData');
        if (reviewDataStr) {
          const reviewData = JSON.parse(reviewDataStr);
          const tripInfo = reviewData?.data?.mappedData?.TripInformation?.[0];
          if (tripInfo) {
            const segmentInfo = tripInfo.SegmentInformation?.[0];
            if (segmentInfo) {
              setFlightDetails({
                fromCity: segmentInfo.DepartureAirport?.city || 'N/A',
                toCity: segmentInfo.ArrivalAirport?.city || 'N/A',
                date: segmentInfo.DepartureTime ? new Date(segmentInfo.DepartureTime).toLocaleDateString('en-US', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric'
                }) : 'N/A',
                departureTime: segmentInfo.DepartureTime ? new Date(segmentInfo.DepartureTime).toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit'
                }) : 'N/A',
                departureDate: segmentInfo.DepartureTime ? new Date(segmentInfo.DepartureTime).toLocaleDateString('en-US', {
                  weekday: 'short',
                  month: '2-digit',
                  day: '2-digit',
                  year: 'numeric'
                }) : 'N/A',
                arrivalTime: segmentInfo.ArrivalTime ? new Date(segmentInfo.ArrivalTime).toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit'
                }) : 'N/A',
                arrivalDate: segmentInfo.ArrivalTime ? new Date(segmentInfo.ArrivalTime).toLocaleDateString('en-US', {
                  weekday: 'short',
                  month: '2-digit',
                  day: '2-digit',
                  year: 'numeric'
                }) : 'N/A',
                airline: segmentInfo.FlightDetails?.AirlineInfo?.AirlineName || 'N/A',
                flightNumber: `${segmentInfo.FlightDetails?.AirlineInfo?.AirlineCode || ''}-${segmentInfo.FlightDetails?.FlightNumber || ''}`,
                cabin: segmentInfo.FlightDetails?.CabinClass || 'Economy',
                isRefundable: segmentInfo.IsRefundableSegment || false,
                baggage: '7 Kg',
                checkIn: '15 Kg'
              });
            }
          }
        }

        // 6. Load price details
        const priceInfoStr = sessionStorage.getItem('priceInfo');
        if (priceInfoStr) {
          const price = JSON.parse(priceInfoStr);
          setPriceDetails(price);
          setBaseFare(price.baseFare || 0);
          setTaxesFees(price.taxesFees || 0);
          setTotalFare(price.totalFare || 0);
          setTotalAmount(price.totalFare || 0);
        } else {
          const reviewDataStr2 = sessionStorage.getItem('reviewData');
          if (reviewDataStr2) {
            const reviewData = JSON.parse(reviewDataStr2);
            const totalPriceInfo = reviewData?.data?.mappedData?.totalPriceInfo;
            if (totalPriceInfo) {
              const fareComponents = totalPriceInfo.totalFareDetail?.FareComponents;
              const additionalFare = totalPriceInfo.totalFareDetail?.AdditionalFareComponents?.TotalAdditionalFare;

              const baseFareVal = fareComponents?.BaseFare || 0;
              const airlineGST = additionalFare?.AirlineGSTComponent || 0;
              const fuelSurcharge = additionalFare?.FuelSurcharge || 0;
              const otherTaxes = additionalFare?.OtherTaxes || 0;
              const managementFee = additionalFare?.ManagementFee || 0;
              const managementFeeTax = additionalFare?.ManagementFeeTax || 0;
              const taxesFeesVal = airlineGST + fuelSurcharge + otherTaxes + managementFee + managementFeeTax;
              const totalFareVal = fareComponents?.TotalFare || 0;

              const price = {
                baseFare: baseFareVal,
                totalFare: totalFareVal,
                taxesFees: taxesFeesVal,
                managementFee: managementFee,
                managementFeeTax: managementFeeTax,
                totalAdditionalFare: fareComponents?.TotalAdditionalFare || 0
              };
              setPriceDetails(price);
              setBaseFare(baseFareVal);
              setTaxesFees(taxesFeesVal);
              setTotalFare(totalFareVal);
              setTotalAmount(totalFareVal);
            }
          }
        }

        // 7. Load markup price
        const markupStr = sessionStorage.getItem('markupPrice');
        if (markupStr) {
          setMarkupPrice(JSON.parse(markupStr));
        }

        // 8. Load hold booking status
        const holdStr = sessionStorage.getItem('holdBooking');
        if (holdStr) {
          setHoldBooking(JSON.parse(holdStr));
        }

        // 9. Calculate add-ons total
        let addonsTotalCalc = 0;
        Object.values(selectedBaggage).forEach(item => { if (item) addonsTotalCalc += item.price; });
        Object.values(selectedMeals).forEach(item => { if (item) addonsTotalCalc += item.price; });
        Object.values(selectedSeats).forEach(item => { if (item) addonsTotalCalc += item.price; });
        setAddonsTotal(addonsTotalCalc);

      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const calculateTotalAmount = () => {
    // Total Fare = Base Fare + Taxes & Fees
    const totalFareVal = totalFare || 0;

    // Recalculate add-ons total from selected items
    let addonsTotalCalc = 0;
    Object.values(selectedBaggage).forEach(item => { if (item) addonsTotalCalc += item.price; });
    Object.values(selectedMeals).forEach(item => { if (item) addonsTotalCalc += item.price; });
    Object.values(selectedSeats).forEach(item => { if (item) addonsTotalCalc += item.price; });

    const addonsTotalVal = addonsTotalCalc || addonsTotal || 0;
    const markupVal = markupPrice || 0;

    // tripjackPrice = Total Fare + Add-ons
    const tripjackPrice = totalFareVal + addonsTotalVal;

    // Grand Total = tripjackPrice + Markup
    const grandTotal = tripjackPrice + markupVal;

    return {
      baseFare: Math.round(baseFare * 100) / 100,
      taxesFees: Math.round(taxesFees * 100) / 100,
      totalFare: Math.round(totalFareVal * 100) / 100,
      seatTotal: Math.round(addonsTotalVal * 100) / 100,
      markup: Math.round(markupVal * 100) / 100,
      tripjackPrice: Math.round(tripjackPrice * 100) / 100,
      total: Math.round(grandTotal * 100) / 100
    };
  };

  const getActualMealCode = (mealCode: string, segmentId: string): string => {
    try {
      const mealCodeMapping = JSON.parse(sessionStorage.getItem('mealCodeMapping') || '{}');
      if (mealCodeMapping[mealCode]) {
        return mealCodeMapping[mealCode];
      }
      return mealCode;
    } catch (error) {
      console.error('Error getting meal code:', error);
      return mealCode;
    }
  };

  const getActualBaggageCode = (baggageCode: string, segmentId: string): string => {
    try {
      const baggageCodeMapping = JSON.parse(sessionStorage.getItem('baggageCodeMapping') || '{}');
      if (baggageCodeMapping[baggageCode]) {
        return baggageCodeMapping[baggageCode];
      }
      return baggageCode;
    } catch (error) {
      console.error('Error getting baggage code:', error);
      return baggageCode;
    }
  };

  const handleConfirmBooking = async () => {
    setIsLoading(true);
    setBookingError(null);

    try {
      const finalBookingId = bookingId || sessionStorage.getItem('bookingId') || '';

      // Get traveler info
      let travelersList = [];
      let travellerIdsList = travellerIds;

      if (travelerInfo) {
        travelersList = travelerInfo.travelers || travelerInfo || [];
      } else {
        const travelerInfoStr = sessionStorage.getItem('travelerInfo');
        if (travelerInfoStr) {
          const info = JSON.parse(travelerInfoStr);
          travelersList = info.travelers || info || [];
        }
      }

      if (travellerIdsList.length === 0) {
        const storedIds = sessionStorage.getItem('travellerIds');
        if (storedIds) {
          travellerIdsList = JSON.parse(storedIds);
        }
      }

      // Build travelers with SSR info from selected items
      const travellers = travelersList.map((traveler: any, index: number) => {
        const passengerKey = `P${index + 1}`;
        const ssrSeatInfos: Array<{ key: string; code: string }> = [];
        const ssrMealInfos: Array<{ key: string; code: string }> = [];
        const ssrBaggageInfos: Array<{ key: string; code: string }> = [];

        // Process seat - get from selectedSeats
        const selectedSeat = selectedSeats[passengerKey];
        if (selectedSeat) {
          ssrSeatInfos.push({
            key: selectedSeat.segmentId,
            code: selectedSeat.code
          });
        }

        // Process meal - get from selectedMeals
        const selectedMeal = selectedMeals[passengerKey];
        if (selectedMeal) {
          // Get the actual meal code from the meal options
          const actualMealCode = getActualMealCode(selectedMeal.code, selectedMeal.segmentId);
          ssrMealInfos.push({
            key: selectedMeal.segmentId,
            code: actualMealCode
          });
        }

        // Process baggage - get from selectedBaggage
        const selectedBaggageItem = selectedBaggage[passengerKey];
        if (selectedBaggageItem) {
          const actualBaggageCode = getActualBaggageCode(selectedBaggageItem.code, selectedBaggageItem.segmentId);
          ssrBaggageInfos.push({
            key: selectedBaggageItem.segmentId,
            code: actualBaggageCode
          });
        }

        return {
          travellerId: travellerIdsList[index] || '',
          ssrSeatInfos,
          ssrMealInfos,
          ssrBaggageInfos
        };
      });

      const totalAmountCalc = calculateTotalAmount();

      // tripjackPrice = Total Fare (Base Fare + Taxes & Fees) + Add-ons (Seat + Meal + Baggage)
      const tripjackPrice = totalAmountCalc.totalFare + totalAmountCalc.seatTotal;

      // totalPrice = tripjackPrice + Markup
      const totalPrice = tripjackPrice + totalAmountCalc.markup;

      const updatePayload = {
        bookingId: finalBookingId,
        travellers,
        tripjackPrice: tripjackPrice,
        markupPrice: totalAmountCalc.markup || 0,
        totalPrice: totalPrice,
        ...(holdBooking && { isHold: true })
      };

      console.log('📤 Sending booking payload:', JSON.stringify(updatePayload, null, 2));
      console.log('📊 Breakdown:', {
        baseFare: totalAmountCalc.baseFare,
        taxesFees: totalAmountCalc.taxesFees,
        totalFare: totalAmountCalc.totalFare,
        seatTotal: totalAmountCalc.seatTotal,
        tripjackPrice: tripjackPrice,
        markup: totalAmountCalc.markup,
        totalPrice: totalPrice
      });

      const response = await updateAndBook(updatePayload as any);

      console.log('📥 Booking response:', JSON.stringify(response, null, 2));

      if (response.success) {
        sessionStorage.setItem('bookingConfirmation', JSON.stringify(response));
        sessionStorage.setItem('bookingData', JSON.stringify(response.data || {}));
        sessionStorage.setItem('totalAmount', JSON.stringify(totalPrice));

        if (response.data?.bookingId) {
          sessionStorage.setItem('bookingId', response.data.bookingId);
        }

        if (onContinue) {
          onContinue();
        } else {
          navigate('/mobile-confirmation');
        }
      } else {
        setBookingError(response.message || 'Booking failed. Please try again.');
      }
    } catch (error: any) {
      console.error('Booking confirmation failed:', error);
      let errorMessage = 'Unable to complete your booking. Please try again.';
      if (error.message?.includes('network') || error.message?.includes('fetch')) {
        errorMessage = 'Network connection issue. Please check your internet and try again.';
      } else if (error.message?.includes('timeout')) {
        errorMessage = 'Request timed out. Please try again.';
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      setBookingError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  const totalAmountCalc = calculateTotalAmount();
  const totalAddOns = addonsTotal;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading booking details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 pb-24">
      {isLoading && <Loader />}

      <div className="max-w-3xl mx-auto">
        <button
          className="flex items-center text-gray-600 hover:text-gray-800 mb-4 transition-colors"
          onClick={handleBack}
        >
          <svg
            className="w-5 h-5 mr-1"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          <span className="text-sm font-medium">Back</span>
        </button>

        <h1 className="text-2xl font-bold text-gray-800 mb-6">Review Booking</h1>

        <div className="block md:hidden lg:hidden">
          <PaymentHeader {...flightDetails} />
        </div>

        {/* Selected Items Summary */}
        <div className="block md:hidden lg:hidden bg-white rounded-xl border border-[#E7E2D9] p-4 sm:p-5 mb-4">
          <h3 className="text-sm font-semibold text-gray-600 mb-3">Selected Add-ons</h3>

          {Object.values(selectedBaggage).every(v => v === null) &&
            Object.values(selectedMeals).every(v => v === null) &&
            Object.values(selectedSeats).every(v => v === null) ? (
            <p className="text-sm text-gray-500 text-center py-2">No add-ons selected</p>
          ) : (
            <div className="space-y-3">
              {Object.entries(selectedBaggage).map(([key, value]) => {
                if (!value) return null;
                return (
                  <div key={`baggage-${key}`} className="flex justify-between text-sm border-b border-gray-100 pb-2">
                    <div>
                      <span className="text-gray-600">{key} - Baggage</span>
                      <span className="text-xs text-gray-400 ml-2">(Seg: {value.segmentId})</span>
                      {value.description && (
                        <span className="text-xs text-gray-500 ml-1">- {value.description}</span>
                      )}
                    </div>
                    <span className="font-medium text-gray-800">₹{value.price}</span>
                  </div>
                );
              })}

              {Object.entries(selectedMeals).map(([key, value]) => {
                if (!value) return null;
                return (
                  <div key={`meal-${key}`} className="flex justify-between text-sm border-b border-gray-100 pb-2">
                    <div>
                      <span className="text-gray-600">{key} - Meal</span>
                      <span className="text-xs text-gray-400 ml-2">(Seg: {value.segmentId})</span>
                      {value.description && (
                        <span className="text-xs text-gray-500 ml-1">- {value.description}</span>
                      )}
                    </div>
                    <span className="font-medium text-gray-800">₹{value.price}</span>
                  </div>
                );
              })}

              {Object.entries(selectedSeats).map(([key, value]) => {
                if (!value) return null;
                return (
                  <div key={`seat-${key}`} className="flex justify-between text-sm border-b border-gray-100 pb-2">
                    <div>
                      <span className="text-gray-600">{key} - Seat {value.seatNo}</span>
                      <span className="text-xs text-gray-400 ml-2">(Seg: {value.segmentId})</span>
                      {value.isLegroom && <span className="text-xs text-blue-500 ml-1">• Extra Legroom</span>}
                      {value.isExitRow && <span className="text-xs text-orange-500 ml-1">• Exit Row</span>}
                      {value.isAisle && <span className="text-xs text-yellow-500 ml-1">• Aisle</span>}
                    </div>
                    <span className="font-medium text-gray-800">₹{value.price}</span>
                  </div>
                );
              })}

              <div className="flex justify-between text-sm font-bold pt-2 border-t border-gray-200">
                <span className="text-gray-700">Total Add-ons</span>
                <span className="text-[#EF4444]">₹{totalAddOns.toFixed(2)}</span>
              </div>
            </div>
          )}
        </div>

        <div className="block md:hidden lg:hidden">
          <PriceInformation
            baseFare={priceDetails ? priceDetails.baseFare.toFixed(2) : '0.00'}
            seatMealBaggage={totalAddOns.toFixed(2)}
            insurance="0.00"
            taxesFees={priceDetails ? (priceDetails.taxesFees).toFixed(2) : '0.00'}
            totalAmount={totalAmountCalc.total.toFixed(2)}
            payAmount={totalAmountCalc.total.toFixed(2)}
            currency="INR"
          />
        </div>

        {bookingError && (
          <div className="block md:hidden lg:hidden bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
            <p className="text-sm text-red-600">{bookingError}</p>
          </div>
        )}

        <div className="block md:hidden lg:hidden">
          <button
            onClick={handleConfirmBooking}
            disabled={isLoading}
            className={`w-full font-bold py-3 px-4 rounded-lg transition-colors text-center text-lg mt-4 shadow-md hover:shadow-lg ${isLoading
              ? 'bg-gray-400 text-white cursor-not-allowed'
              : 'bg-[#001B85] hover:bg-blue-900 text-white'
              }`}
          >
            {isLoading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </span>
            ) : (
              'Confirm & Pay'
            )}
          </button>
        </div>

        <BottomNav />
      </div>
    </div>
  );
};

export default MobilePaymentPage;