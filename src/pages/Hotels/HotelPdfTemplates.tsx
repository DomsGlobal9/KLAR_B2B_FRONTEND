import React from 'react';
import { FaMapMarkerAlt, FaCalendarAlt, FaHotel } from 'react-icons/fa';

interface TemplateProps {
    hotel: any;
    booking: any;
    rooms: any[];
    search: any;
    traveler: any;
    prices: { base: number; taxes: number; total: number };
}

const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

// VOUCHER TEMPLATE (No Prices)
export const VoucherTemplate: React.FC<TemplateProps> = ({ hotel, booking, rooms, search, traveler }) => {
    return (
        <div className="bg-white text-black p-8 max-w-4xl mx-auto font-sans" style={{ width: '800px' }}>
            {/* Header */}
            <div className="flex justify-between items-start border-b-2 border-gray-200 pb-6 mb-6">
                <div>
                    <h1 className="text-3xl font-black text-[#1e1e6e] tracking-tight uppercase">Booking Voucher</h1>
                    <p className="text-sm text-gray-500 mt-1 uppercase font-semibold">Please present this at check-in</p>
                </div>
                <div className="text-right">
                    <p className="text-xs text-gray-400 font-bold uppercase mb-1">Confirmation Details</p>
                    <p className="font-bold text-lg text-gray-900 border border-gray-200 px-3 py-1 rounded bg-gray-50">
                        Booking ID: {booking?.id}
                    </p>
                    <p className="text-sm text-gray-600 mt-1 font-mono">Supplier Ref: {booking?.supplierRef}</p>
                </div>
            </div>

            {/* Hotel Info */}
            <div className="flex gap-6 mb-8">
                <div className="w-32 h-32 rounded-lg overflow-hidden shrink-0 border border-gray-200">
                    {hotel?.images?.[0] ? (
                        <img src={hotel.images[0]} alt={hotel.name} className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                            <FaHotel className="text-gray-400 text-3xl" />
                        </div>
                    )}
                </div>
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">{hotel?.name}</h2>
                    <div className="flex items-start gap-2 text-sm text-gray-700 mb-2">
                        <FaMapMarkerAlt className="text-red-500 mt-1" />
                        <span>{hotel?.address}, {hotel?.city}</span>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-4">
                        <div className="bg-gray-50 border border-gray-200 p-3 rounded-lg">
                            <p className="text-[10px] uppercase font-bold text-gray-500 mb-1">Check-in</p>
                            <p className="font-bold text-gray-900">{formatDate(search?.checkIn)}</p>
                            <p className="text-xs text-gray-500 mt-0.5">{rooms?.[0]?.checkInTime || 'After 2:00 PM'}</p>
                        </div>
                        <div className="bg-gray-50 border border-gray-200 p-3 rounded-lg">
                            <p className="text-[10px] uppercase font-bold text-gray-500 mb-1">Check-out</p>
                            <p className="font-bold text-gray-900">{formatDate(search?.checkOut)}</p>
                            <p className="text-xs text-gray-500 mt-0.5">{rooms?.[0]?.checkOutTime || 'Before 11:00 AM'}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Guest Info */}
            <div className="mb-8 border border-gray-200 rounded-lg overflow-hidden">
                <div className="bg-gray-50 px-4 py-2 border-b border-gray-200">
                    <h3 className="font-bold text-sm uppercase tracking-wider text-gray-700">Guest Information</h3>
                </div>
                <div className="p-4 grid grid-cols-2 gap-4">
                    <div>
                        <p className="text-xs text-gray-500 uppercase font-bold mb-1">Primary Guest</p>
                        <p className="font-semibold text-lg text-gray-900">{traveler?.firstName} {traveler?.lastName}</p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500 uppercase font-bold mb-1">Contact</p>
                        <p className="text-sm font-medium text-gray-900">{traveler?.email}</p>
                        <p className="text-sm font-medium text-gray-900">{traveler?.mobile}</p>
                    </div>
                </div>
            </div>

            {/* Room Details */}
            <div className="mb-8 border border-gray-200 rounded-lg overflow-hidden">
                <div className="bg-gray-50 px-4 py-2 border-b border-gray-200">
                    <h3 className="font-bold text-sm uppercase tracking-wider text-gray-700">Room Details ({rooms?.length} Room{rooms?.length > 1 ? 's' : ''})</h3>
                </div>
                <div className="divide-y divide-gray-100">
                    {rooms?.map((room, idx) => (
                        <div key={idx} className="p-4">
                            <div className="flex justify-between items-start mb-2">
                                <div>
                                    <p className="text-xs font-bold text-[#1e1e6e] uppercase mb-1">Room {idx + 1}</p>
                                    <p className="font-bold text-gray-900">{room?.title || room?.roomName || 'Standard Room'}</p>
                                    <p className="text-sm text-gray-600 mt-1">
                                        {room?.boardName || 'Room Only'} • {room?.adults || 1} Adult{room?.adults > 1 ? 's' : ''}
                                        {room?.children ? `, ${room.children} Child${room.children > 1 ? 'ren' : ''}` : ''}
                                    </p>
                                </div>
                            </div>
                            {room?.rateComments && (
                                <div className="mt-2 text-xs text-gray-600 italic border-l-2 border-gray-300 pl-2">
                                    {room.rateComments}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* Footer */}
            <div className="mt-12 text-center text-xs text-gray-500 border-t border-gray-200 pt-6">
                <p className="font-semibold mb-1">Important Information</p>
                <p>A valid government-issued photo ID is required upon check-in.</p>
                <p>This reservation is guaranteed for arrival on the confirmed check-in date.</p>
            </div>
        </div>
    );
};

// INVOICE TEMPLATE (With Prices)
export const InvoiceTemplate: React.FC<TemplateProps> = ({ hotel, booking, rooms, search, traveler, prices }) => {
    return (
        <div className="bg-white text-black p-8 max-w-4xl mx-auto font-sans" style={{ width: '800px' }}>
            {/* Header */}
            <div className="flex justify-between items-start border-b-2 border-gray-200 pb-6 mb-6">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight uppercase">Tax Invoice</h1>
                    <p className="text-sm text-gray-500 mt-1 font-mono">Invoice Date: {new Date().toLocaleDateString('en-GB')}</p>
                </div>
                <div className="text-right">
                    <p className="font-bold text-lg text-gray-900">
                        Booking ID: {booking?.id}
                    </p>
                    <p className="text-sm text-gray-600 mt-1 font-mono">Supplier Ref: {booking?.supplierRef}</p>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-8 mb-8">
                <div>
                    <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Billed To</h3>
                    <p className="font-bold text-gray-900">{traveler?.firstName} {traveler?.lastName}</p>
                    <p className="text-sm text-gray-600">{traveler?.email}</p>
                    <p className="text-sm text-gray-600">{traveler?.mobile}</p>
                </div>
                <div>
                    <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Hotel Provider</h3>
                    <p className="font-bold text-gray-900">{hotel?.name}</p>
                    <p className="text-sm text-gray-600">{hotel?.address}</p>
                    <p className="text-sm text-gray-600">{hotel?.city}</p>
                </div>
            </div>

            {/* Stay Details */}
            <div className="mb-8 border border-gray-200 rounded-lg overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                            <th className="px-4 py-3 text-xs font-bold text-gray-500 uppercase">Description</th>
                            <th className="px-4 py-3 text-xs font-bold text-gray-500 uppercase text-center">Check-in</th>
                            <th className="px-4 py-3 text-xs font-bold text-gray-500 uppercase text-center">Check-out</th>
                            <th className="px-4 py-3 text-xs font-bold text-gray-500 uppercase text-right">Amount</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        <tr>
                            <td className="px-4 py-4">
                                <p className="font-bold text-gray-900 text-sm">{rooms?.length} Room{rooms?.length > 1 ? 's' : ''}</p>
                                <p className="text-xs text-gray-500 mt-1">{rooms?.[0]?.boardName || 'Room Only'}</p>
                            </td>
                            <td className="px-4 py-4 text-center text-sm font-medium text-gray-900">{formatDate(search?.checkIn)}</td>
                            <td className="px-4 py-4 text-center text-sm font-medium text-gray-900">{formatDate(search?.checkOut)}</td>
                            <td className="px-4 py-4 text-right text-sm font-bold text-gray-900">INR {prices?.base.toLocaleString()}</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            {/* Total Calculations */}
            <div className="w-1/2 ml-auto mb-12">
                <div className="space-y-3">
                    <div className="flex justify-between text-sm text-gray-600">
                        <span>Base Room Rate</span>
                        <span>INR {prices?.base.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm text-gray-600">
                        <span>Taxes & Fees</span>
                        <span>INR {prices?.taxes.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-lg font-black text-gray-900 pt-3 border-t border-gray-200">
                        <span>Total Amount Paid</span>
                        <span>INR {prices?.total.toLocaleString()}</span>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div className="mt-auto text-center text-[10px] text-gray-400 border-t border-gray-200 pt-6 uppercase tracking-wider">
                This is a computer-generated invoice and does not require a signature.
            </div>
        </div>
    );
};
