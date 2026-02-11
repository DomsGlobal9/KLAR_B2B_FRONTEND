import React from "react";
import { useState, useMemo, useEffect, useCallback } from 'react';
import { searchFlights } from '../../../api/flights.api';
import { Flight, ReturnFlightProps } from '../types/types.returnFlight';
import { parseLocation } from '../utils/utils';
import SearchBar from './ReturnFlight/SearchBar';
import FlightList from './ReturnFlight/FlightList';
import BookingFooter from './ReturnFlight/BookingFooter';
import FareOptionsModal from './modals/FareOptionsModal';
import FlightDetailsModal from './modals/FlightDetailsModal';

export default function ReturnFlight({ searchParams, onBack, onBookNow }: ReturnFlightProps) {
  const [editableFrom, setEditableFrom] = useState(searchParams.from);
  const [editableTo, setEditableTo] = useState(searchParams.to);
  const [editableDeparture, setEditableDeparture] = useState(searchParams.departure);
  const [editableReturnDate, setEditableReturnDate] = useState(() => {
    if (!searchParams.departure) return '';
    const date = new Date(searchParams.departure);
    date.setDate(date.getDate() + 3);
    return date.toISOString().split('T')[0];
  });
  const [editableTravelers, setEditableTravelers] = useState(searchParams.travelers);
  const [tripType, setTripType] = useState('Return');

  const [activeSearchParams, setActiveSearchParams] = useState({
    from: searchParams.from,
    to: searchParams.to,
    departure: searchParams.departure,
    returnDate: editableReturnDate,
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

  const fetchFlights = useCallback(async (params: any) => {
    setIsFetching(true);
    setFetchError('');
    try {
      const response = await searchFlights({
        ...params,
        departureDate: params.departure,
        returnDate: params.returnDate
      });

      if (response.success && response.data && Array.isArray(response.data.flights)) {
        const allFlights = response.data.flights;
        const fromCode = params.fromCode || params.from?.match(/\(([A-Z]{3})\)/)?.[1] || params.from;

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
    const params = sessionStorage.getItem('flightSearchParams');
    if (params) {
      const parsedParams = JSON.parse(params);
      const initialReturnDate = parsedParams.departure ? (() => {
        const date = new Date(parsedParams.departure);
        date.setDate(date.getDate() + 3);
        return date.toISOString().split('T')[0];
      })() : '';

      fetchFlights({
        ...parsedParams,
        returnDate: initialReturnDate
      });
    }
  }, [fetchFlights]);

  useEffect(() => {
    if (departureFlights.length > 0 && !selectedDepartureFlight) {
      setSelectedDepartureFlight(departureFlights[0]);
    }
  }, [departureFlights]);

  const handleSearch = async () => {
    const newReturnDate = editableReturnDate;
    setEditableReturnDate(newReturnDate);
    setActiveSearchParams({
      from: editableFrom,
      to: editableTo,
      departure: editableDeparture,
      returnDate: newReturnDate,
      travelers: editableTravelers,
    });
    setSelectedDepartureFlight(null);
    setSelectedReturnFlight(null);

    const travelersCount = parseInt(editableTravelers.split(' ')[0]) || 1;

    fetchFlights({
      from: editableFrom,
      to: editableTo,
      departure: editableDeparture,
      returnDate: newReturnDate,
      travelers: travelersCount,
      class: editableTravelers.split(', ')[1]
    });
  };

  const handleBookNow = () => {
    sessionStorage.setItem('selectedFlight', JSON.stringify({
      tripType: 'return',
      departure: selectedDepartureFlight,
      return: selectedReturnFlight,
      airline: selectedDepartureFlight?.airline,
      flightNumber: selectedDepartureFlight?.flightNumber,
      from: fromLocation.code,
      to: toLocation.code,
      departureDate: activeSearchParams.departure,
      departureTime: selectedDepartureFlight?.departure.time,
      arrivalDate: activeSearchParams.returnDate,
      arrivalTime: selectedReturnFlight?.arrival.time,
      duration: selectedDepartureFlight?.duration,
      stops: selectedDepartureFlight?.stops,
      basefare: totalPrice,
      taxes: Math.floor(totalPrice * 0.25),
      insurance: 0,
    }));
    onBookNow?.();
  };

  const totalPrice = (selectedDepartureFlight?.price || 0) + (selectedReturnFlight?.price || 0);

  return (
    <div className="min-h-screen bg-gray-50 mt-24">
      <SearchBar
        tripType={tripType}
        setTripType={setTripType}
        editableFrom={editableFrom}
        setEditableFrom={setEditableFrom}
        editableTo={editableTo}
        setEditableTo={setEditableTo}
        editableDeparture={editableDeparture}
        setEditableDeparture={setEditableDeparture}
        editableReturnDate={editableReturnDate}
        setEditableReturnDate={setEditableReturnDate}
        editableTravelers={editableTravelers}
        setEditableTravelers={setEditableTravelers}
        handleSearch={handleSearch}
        isFetching={isFetching}
        onBack={onBack}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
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