import React from 'react';
import { CheckCircle, Phone, Mail, MapPin, Plane, Clock, Luggage, IndianRupee } from 'lucide-react';
import HotelDetails from './HotelDetails';
import GuestInformation from './GuestInformation';
import FlightDetails from './FlightDetails';
import PriceInformation from './PriceInformation';

interface BookingConfirmationProps {
  bookingData?: {
    bookingId: string;
    supplierReference: string;
    hotel: {
      name: string;
      address: string;
      phone: string;
      email: string;
    };
    guest: {
      name: string;
      email: string;
      phone: string;
      employeeId: string;
    };
    flight: {
      origin: string;
      destination: string;
      airline: string;
      flightNumber: string;
      cabinClass: string;
      date: string;
      departureTime: string;
      arrivalTime: string;
      stops: number;
      departureDate: string;
      arrivalDate: string;
      duration: string;
    };
    price: {
      baseFare: number;
      taxesAndFees: number;
      commission: number;
      commissionTDS: number;
      total: number;
    };
    baggage: {
      checkIn: string;
      cabin: string;
    };
  };
}

export default function BookingConfirmation({ bookingData }: BookingConfirmationProps) {
  // Sample data - in real app, this would come from API/session storage
  const defaultData = {
    bookingId: 'BK-2025-1237',
    supplierReference: 'HB-8976543',
    hotel: {
      name: 'Indigo - Bom',
      address: 'Andheri East, Mumbai, Maharashtra',
      phone: '+91 22 1234 5678',
      email: 'info@grandplaza.com'
    },
    guest: {
      name: 'Mr. John Smith',
      email: 'john.smith@company.com',
      phone: '+91 9876543210',
      employeeId: 'EMP001'
    },
    flight: {
      origin: 'Bengaluru',
      destination: 'Goa',
      airline: 'Indigo',
      flightNumber: '6E-6045',
      cabinClass: 'Economy',
      date: '5th May 2026',
      departureTime: '02:45 PM',
      arrivalTime: '02:45 PM',
      stops: 1,
      departureDate: 'Fri, 05-12-2025',
      arrivalDate: 'Fri, 05-12-2025',
      duration: '2 Hrs 5 Mins'
    },
    price: {
      baseFare: 10284.72,
      taxesAndFees: 1503,
      commission: 210.67,
      commissionTDS: 4.21,
      total: 11787.72
    },
    baggage: {
      checkIn: '20 Kg',
      cabin: '7 Kg'
    }
  };

  const data = bookingData || defaultData;

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header Section */}
        <div className="bg-white rounded-t-lg shadow-lg p-6 border-b-4 border-green-500">
          <div className="flex items-center gap-3">
            <div className="bg-green-500 rounded-full p-2">
              <CheckCircle className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Booking Confirmed!</h1>
              <p className="text-gray-600">Your hotel reservation has been successfully completed</p>
            </div>
          </div>
          <div className="mt-3 text-sm text-gray-600">
            <span className="font-semibold">Booking ID:</span> {data.bookingId} 
            <span className="mx-2">|</span>
            <span className="font-semibold">Supplier Reference:</span> {data.supplierReference}
          </div>
        </div>

        {/* Hotel Details */}
        <HotelDetails hotel={data.hotel} />

        {/* Guest Information */}
        <GuestInformation guest={data.guest} />

        {/* Flight Details */}
        <FlightDetails flight={data.flight} baggage={data.baggage} />

        {/* Price Information */}
        <PriceInformation price={data.price} />
      </div>
    </div>
  );
}