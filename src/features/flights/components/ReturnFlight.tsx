import React from "react";
import { useState, useMemo, useEffect, useCallback } from 'react';
import { ArrowLeft } from 'lucide-react';
import { searchFlights } from '../../../api/flights.api';
import { Flight, ReturnFlightProps } from '../types/types.returnFlight';
import { parseLocation } from '../utils/utils';
import CommonSearchBar from './Common/CommonSearchBar';
import FlightList from './ReturnFlight/FlightList';
import BookingFooter from './ReturnFlight/BookingFooter';
import FareOptionsModal from './modals/FareOptionsModal';
import FlightDetailsModal from './modals/FlightDetailsModal';
import DateStrip from "./Common/DateStrip";

export default function ReturnFlight({ searchParams, onBack, onBookNow }: ReturnFlightProps) {
  const [activeSearchParams, setActiveSearchParams] = useState({
    from: searchParams.from,
    to: searchParams.to,
    departure: searchParams.departure,
    returnDate: (() => {
      if (!searchParams.departure) return '';
      const date = new Date(searchParams.departure);
      date.setDate(date.getDate() + 3);
      return date.toISOString().split('T')[0];
    })(),
    travelers: searchParams.travelers,
  });


  const fromLocation = useMemo(() => parseLocation(activeSearchParams.from), [activeSearchParams.from]);
  const toLocation = useMemo(() => parseLocation(activeSearchParams.to), [activeSearchParams.to]);

  const [departureFlights, setDepartureFlights] = useState<Flight[]>([]);
  const [returnFlights, setReturnFlights] = useState<Flight[]>([]);
  const [selectedDepartureFlight, setSelectedDepartureFlight] = useState<Flight | null>(null);
  const [selectedReturnFlight, setSelectedReturnFlight] = useState<Flight | null>(null);
  const [showFareOptionsModal, setShowFareOptionsModal] = useState(false);
  const [selectedFareClass, setSelectedFareClass] = useState('economy');
  const [showFlightDetailsModal, setShowFlightDetailsModal] = useState(false);
  const [modalFlight, setModalFlight] = useState<Flight | null>(null);
  const [activeModalTab, setActiveModalTab] = useState('flight-details');
  const [fareModalType, setFareModalType] = useState<'departure' | 'return'>('departure');
  const [isFetching, setIsFetching] = useState(false);
  const [fetchError, setFetchError] = useState('');

  const fetchFlights = useCallback(async (payload: any) => {
    setIsFetching(true);
    setFetchError('');
    try {
      const response = await searchFlights(payload);

      if (response.success && response.data && Array.isArray(response.data.flights)) {
        const allFlights = response.data.flights;

        // Get from code from payload
        const fromCode = payload.searchQuery?.routeInfos[0]?.fromCityOrAirport?.code;

        const departure = allFlights.filter((f: any) => f.departure?.airport === fromCode);
        const returns = allFlights.filter((f: any) => f.departure?.airport !== fromCode);

        setDepartureFlights(departure);
        setReturnFlights(returns);
      } else {
        setFetchError('No flights found for the selected route');
      }
    } catch (err) {
      console.error('Error fetching flights:', err);
      setFetchError('An error occurred while searching for flights');
    } finally {
      setIsFetching(false);
    }
  }, []);

  useEffect(() => {
    const paramsString = sessionStorage.getItem('flightSearchParams');
    if (paramsString) {
      const parsedParams = JSON.parse(paramsString);
      const initialReturnDate = parsedParams.departure ? (() => {
        const date = new Date(parsedParams.departure);
        date.setDate(date.getDate() + 3);
        return date.toISOString().split('T')[0];
      })() : '';

      fetchFlights({
        searchQuery: {
          cabinClass: 'ECONOMY',
          paxInfo: { ADULT: "1", CHILD: "0", INFANT: "0" },
          routeInfos: [
            { fromCityOrAirport: { code: parseLocation(parsedParams.from).code }, toCityOrAirport: { code: parseLocation(parsedParams.to).code }, travelDate: parsedParams.departure },
            { fromCityOrAirport: { code: parseLocation(parsedParams.to).code }, toCityOrAirport: { code: parseLocation(parsedParams.from).code }, travelDate: initialReturnDate }
          ],
          searchModifiers: { isDirectFlight: false, isConnectingFlight: true }
        }
      });
    }
  }, [fetchFlights]);

  useEffect(() => {
    if (departureFlights.length > 0 && !selectedDepartureFlight) {
      setSelectedDepartureFlight(departureFlights[0]);
    }
  }, [departureFlights]);

  const handleSearch = async (payload: any) => {
    const sq = payload.searchQuery;
    const firstRoute = sq.routeInfos[0];
    const secondRoute = sq.routeInfos[1];

    setActiveSearchParams({
      from: firstRoute.fromCityOrAirport.code,
      to: firstRoute.toCityOrAirport.code,
      departure: firstRoute.travelDate,
      returnDate: secondRoute?.travelDate || '',
      travelers: `${sq.paxInfo.ADULT} Adult, ${sq.cabinClass}`,
    });

    setSelectedDepartureFlight(null);
    setSelectedReturnFlight(null);

    fetchFlights(payload);
  };

  const handleBookNow = () => {
    sessionStorage.setItem('selectedFlight', JSON.stringify({
      tripType: 'return',
      airline: selectedDepartureFlight?.airline,
      flightNumber: selectedDepartureFlight?.flightNumber,
      from: fromLocation.code,
      to: toLocation.code,
      departureDate: activeSearchParams.departure,
      departureTime: selectedDepartureFlight?.departure.time,
      returnDate: activeSearchParams.returnDate,
      returnTime: selectedReturnFlight?.arrival.time,
      duration: selectedDepartureFlight?.duration,
      stops: selectedDepartureFlight?.stops,
      basefare: totalPrice,
      taxes: Math.floor(totalPrice * 0.25),
      insurance: 0,
      // Store flight details separately for reference
      departureFlight: {
        airline: selectedDepartureFlight?.airline,
        flightNumber: selectedDepartureFlight?.flightNumber,
        departure: selectedDepartureFlight?.departure,
        arrival: selectedDepartureFlight?.arrival,
        price: selectedDepartureFlight?.price,
      },
      returnFlight: {
        airline: selectedReturnFlight?.airline,
        flightNumber: selectedReturnFlight?.flightNumber,
        departure: selectedReturnFlight?.departure,
        arrival: selectedReturnFlight?.arrival,
        price: selectedReturnFlight?.price,
      },
    }));
    onBookNow?.();
  };


  const totalPrice = (selectedDepartureFlight?.price || 0) + (selectedReturnFlight?.price || 0);

  return (
    <div className="min-h-screen bg-gray-50 mt-24">
      <div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 text-white mb-8">
            <button
              onClick={onBack}
              className="p-2 hover:bg-white/10 rounded-full transition-colors"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <h1 className="text-2xl font-bold">Search Results</h1>
          </div>
          <CommonSearchBar
            onSearch={handleSearch}
            isLoading={isFetching}
            initialParams={{
              tripType: 'return',
              from: activeSearchParams.from,
              to: activeSearchParams.to,
              departureDate: activeSearchParams.departure,
              returnDate: activeSearchParams.returnDate,
              cabinClass: 'ECONOMY'
            }}
          />
        </div>
      </div>

      <DateStrip />


      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeSearchParams.returnDate && (
          <FlightList
            departureFlights={departureFlights}
            returnFlights={returnFlights}
            selectedDepartureFlight={selectedDepartureFlight}
            selectedReturnFlight={selectedReturnFlight}
            setSelectedDepartureFlight={setSelectedDepartureFlight}
            setSelectedReturnFlight={setSelectedReturnFlight}
            fromLocation={fromLocation}
            toLocation={toLocation}
            activeSearchParams={activeSearchParams}
            isFetching={isFetching}
            fetchError={fetchError}
            setModalFlight={setModalFlight}
            setShowFareOptionsModal={setShowFareOptionsModal}
            setShowFlightDetailsModal={setShowFlightDetailsModal}
            setFareModalType={setFareModalType}
          />
        )}

        {selectedDepartureFlight && selectedReturnFlight && (
          <BookingFooter
            selectedDepartureFlight={selectedDepartureFlight}
            selectedReturnFlight={selectedReturnFlight}
            fromLocation={fromLocation}
            toLocation={toLocation}
            activeSearchParams={activeSearchParams}
            totalPrice={totalPrice}
            onBookNow={handleBookNow}
          />
        )}

        {showFareOptionsModal && modalFlight && (
          <FareOptionsModal
            modalFlight={modalFlight}
            fareModalType={fareModalType}
            selectedFareClass={selectedFareClass}
            setSelectedFareClass={setSelectedFareClass}
            setSelectedDepartureFlight={setSelectedDepartureFlight}
            setSelectedReturnFlight={setSelectedReturnFlight}
            setShowFareOptionsModal={setShowFareOptionsModal}
            onBookNow={onBookNow}
          />
        )}

        {showFlightDetailsModal && modalFlight && (
          <FlightDetailsModal
            modalFlight={modalFlight}
            activeModalTab={activeModalTab}
            setActiveModalTab={setActiveModalTab}
            setShowFlightDetailsModal={setShowFlightDetailsModal}
          />
        )}
      </div>
    </div>
  );
}