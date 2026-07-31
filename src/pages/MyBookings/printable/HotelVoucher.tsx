import React from 'react';

interface HotelVoucherProps {
  booking: any;
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return 'N/A';
  const d = new Date(dateStr);
  return (
    d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) +
    (d.getHours()
      ? `, ${d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`
      : '')
  );
};

const formatDateOnly = (dateStr: string) => {
  if (!dateStr) return 'N/A';
  return new Date(dateStr).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const HotelVoucher: React.FC<HotelVoucherProps> = ({ booking }) => {
  if (!booking) return null;

  const hotelName =
    booking?.tripJackResponse?.itemInfos?.HOTEL?.hInfo?.name ||
    booking?.tripJackResponse?.body?.itemInfos?.HOTEL?.hInfo?.name ||
    'Hotel Name';
  const address =
    booking?.tripJackResponse?.itemInfos?.HOTEL?.hInfo?.ops?.[0]?.loc?.adr ||
    booking?.tripJackResponse?.body?.itemInfos?.HOTEL?.hInfo?.ops?.[0]?.loc?.adr ||
    'Address not available';

  const checkIn = booking?.checkIn ? formatDateOnly(booking.checkIn) : 'N/A';
  const checkOut = booking?.checkOut ? formatDateOnly(booking.checkOut) : 'N/A';
  const bookingDate = booking?.createdAt ? formatDate(booking.createdAt) : 'N/A';
  const confirmationNumber = booking?.klarBookingId || booking?.confirmationNumber || booking?.reservationId || 'PENDING';

  // Extract User Details
  const deliveryInfo =
    booking?.tripJackResponse?.order?.deliveryInfo ||
    booking?.tripJackResponse?.body?.order?.deliveryInfo;
  const email = deliveryInfo?.emails?.[0] || 'N/A';
  const phone = deliveryInfo?.contacts?.[0]
    ? `${deliveryInfo?.code?.[0] || ''} ${deliveryInfo?.contacts?.[0]}`
    : 'N/A';

  const roomTravellerInfo =
    booking?.tripJackResponse?.itemInfos?.HOTEL?.roomTravellerInfo ||
    booking?.tripJackResponse?.body?.itemInfos?.HOTEL?.roomTravellerInfo ||
    [];
  const firstTraveller = Array.isArray(roomTravellerInfo)
    ? roomTravellerInfo[0]?.travellerInfo?.[0]
    : null;
  const primaryGuest =
    booking?.guestName || (firstTraveller ? `${firstTraveller.fN} ${firstTraveller.lN}` : 'Guest');

  // Room & Guest Extraction (Robust Fallback)
  let displayRooms = [];
  if (booking?.rooms && booking.rooms.length > 0) {
    displayRooms = booking.rooms;
  } else {
    const tjRooms = booking?.tripJackRequest?.roomTravellerInfo;
    const rgRooms =
      booking?.rateGainRequest?.BookReservation?.RoomSelection ||
      booking?.rateGainRequest?.RoomSelection;

    if (tjRooms && Array.isArray(tjRooms)) {
      displayRooms = tjRooms.map((room: any) => ({
        roomType: booking?.tripJackRequest?.roomName || booking?.roomType || 'Standard Room',
        guests: room.travellerInfo?.length || 2,
        price: (booking.totalAmount || 0) / tjRooms.length,
      }));
    } else if (rgRooms && Array.isArray(rgRooms)) {
      displayRooms = rgRooms.map((room: any) => ({
        roomType:
          booking?.rateGainRequest?.BookReservation?.roomType ||
          booking?.roomType ||
          'Standard Room',
        guests: room.Guest?.length || 2,
        price: (booking.totalAmount || 0) / rgRooms.length,
      }));
    } else {
      displayRooms = [
        {
          roomType: 'Standard Room',
          guests: 2,
          price: booking?.totalAmount || 0,
        },
      ];
    }
  }

  const tjItemInfo =
    booking?.tripJackResponse?.itemInfos?.HOTEL ||
    booking?.tripJackResponse?.body?.itemInfos?.HOTEL ||
    booking?.tripJackRequest?.itemInfos?.HOTEL ||
    {};
  const ops = tjItemInfo.ops || [];
  const mealPlan = ops[0]?.ris?.[0]?.mb || 'Room Only';

  const totalRooms = displayRooms.length;
  const adults = displayRooms.reduce((acc: number, r: any) => acc + (r.guests || 2), 0);
  const children = 0; // Simplified as older bookings might not clearly split adults/children in root structure

  const roomType = displayRooms[0]?.roomType || ops[0]?.ris?.[0]?.rc || 'Standard Room';

  // Pricing Breakdown
  const firstRoomRis = ops?.[0]?.ris?.[0] || {};
  const tfcs = firstRoomRis?.tfcs || firstRoomRis?.fc || {};
  const baseFare = Number(tfcs.BF || booking?.netAmount || booking?.totalAmount || 0);
  const taxesAmount = Number(tfcs.TAF || 0);
  const totalFare = Number(tfcs.TF || booking?.netAmount || booking?.totalAmount || 0);

  return (
    <>
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print-voucher-container, .print-voucher-container * {
            visibility: visible;
          }
          .print-voucher-container {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            display: block !important;
          }
        }
      `}</style>
      <div
        className="print-voucher-container bg-white text-black p-8 max-w-4xl mx-auto hidden print:block"
        style={{ fontFamily: 'Arial, sans-serif' }}
      >
        {/* Header */}
        <div className="flex justify-between items-center border-b-2 border-blue-900 pb-6 mb-6">
          <div>
            <h1 className="text-4xl font-black text-blue-900 tracking-tighter">Klar</h1>
            <p className="text-gray-500 text-sm mt-1">Premium Travel Services</p>
          </div>
          <div className="text-right">
            <h2 className="text-3xl font-bold text-gray-800 uppercase tracking-widest">
              Hotel Voucher
            </h2>
            <p className="text-gray-600 font-medium mt-1">
              Booking ID: <span className="text-blue-600">{confirmationNumber}</span>
            </p>
            <p className="text-gray-500 text-sm">Issued On: {bookingDate}</p>
          </div>
        </div>

        {/* Status Banner */}
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg mb-8 text-center font-bold">
          Status: CONFIRMED — PAID IN FULL
        </div>

        <div className="grid grid-cols-2 gap-8 mb-8">
          {/* Guest Details */}
          <div>
            <h3 className="text-lg font-bold border-b border-gray-200 pb-2 mb-3 text-gray-800">
              Guest Information
            </h3>
            <p className="font-bold text-gray-800 text-xl mb-2">{primaryGuest}</p>
            <p className="text-gray-600 mb-1">
              <span className="font-semibold w-20 inline-block">Email:</span> {email}
            </p>
            <p className="text-gray-600 mb-1">
              <span className="font-semibold w-20 inline-block">Phone:</span> {phone}
            </p>
            <p className="text-gray-600">
              <span className="font-semibold w-20 inline-block">Guests:</span> {adults} Adult(s),{' '}
              {children} Child(ren)
            </p>
          </div>

          {/* Hotel Details */}
          <div>
            <h3 className="text-lg font-bold border-b border-gray-200 pb-2 mb-3 text-gray-800">
              Hotel Details
            </h3>
            <p className="font-bold text-blue-900 text-xl mb-2">{hotelName}</p>
            <p className="text-gray-600 mb-4 leading-relaxed">{address}</p>

            <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
              <div>
                <p className="text-xs text-gray-500 uppercase font-bold">Check-in</p>
                <p className="font-bold text-gray-800">{checkIn}</p>
                <p className="text-sm text-gray-500">14:00 PM</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase font-bold">Check-out</p>
                <p className="font-bold text-gray-800">{checkOut}</p>
                <p className="text-sm text-gray-500">12:00 PM</p>
              </div>
            </div>
          </div>
        </div>

        {/* Room Details Table */}
        <h3 className="text-lg font-bold border-b border-gray-200 pb-2 mb-3 text-gray-800">
          Accommodation Details
        </h3>
        <table className="w-full mb-8 border border-gray-200 rounded-lg overflow-hidden">
          <thead className="bg-gray-100">
            <tr>
              <th className="text-left py-3 px-4 text-sm font-bold text-gray-700">Room Type</th>
              <th className="text-left py-3 px-4 text-sm font-bold text-gray-700">Rooms</th>
              <th className="text-left py-3 px-4 text-sm font-bold text-gray-700">Meal Plan</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-gray-100">
              <td className="py-3 px-4 text-gray-800 font-medium">{roomType}</td>
              <td className="py-3 px-4 text-gray-600">{totalRooms}</td>
              <td className="py-3 px-4 text-gray-600">{mealPlan}</td>
            </tr>
          </tbody>
        </table>

        {/* Pricing Breakdown */}
        <div className="flex justify-end mb-10">
          <div className="w-1/2 bg-gray-50 p-5 rounded-lg border border-gray-100">
            <h3 className="text-sm font-bold uppercase text-gray-500 mb-4 border-b border-gray-200 pb-2">
              Payment Breakdown
            </h3>
            <div className="flex justify-between mb-2">
              <span className="text-gray-600">Base Fare</span>
              <span className="font-medium text-gray-800">
                INR {baseFare.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="flex justify-between mb-4 pb-4 border-b border-gray-200">
              <span className="text-gray-600">Taxes & Fees</span>
              <span className="font-medium text-gray-800">
                INR {taxesAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="font-bold text-gray-800 text-lg">Total Amount Paid</span>
              <span className="font-bold text-blue-600 text-2xl">
                INR {totalFare.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>

        {/* Important Information */}
        <div className="border-t border-gray-200 pt-6">
          <h3 className="text-md font-bold text-gray-800 mb-3">Important Information & Policies</h3>
          <ul className="text-sm text-gray-600 space-y-2 list-disc pl-5">
            <li>
              Please present a valid photo ID (Passport/Aadhar/Driving License) at the time of
              check-in.
            </li>
            <li>
              Early check-in and late check-out are subject to availability and may incur additional
              charges.
            </li>
            <li>
              Any extra bed/person charges, if applicable, are to be paid directly to the hotel.
            </li>
            <li>
              For any cancellation, please refer to the cancellation policy provided at the time of
              booking.
            </li>
          </ul>
        </div>

        <div className="mt-12 text-center text-xs text-gray-400 border-t border-gray-100 pt-4">
          This is an electronically generated voucher and does not require a signature. <br />
          For support, please contact Klar Travels at support@klartravels.com.
        </div>
      </div>
    </>
  );
};

export default HotelVoucher;
