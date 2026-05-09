import React from 'react';
import { FaMapMarkerAlt, FaHotel } from 'react-icons/fa';
import { formatRateComments } from '@/utils/hotelUtils';

interface TemplateProps {
    hotel: any;
    booking: any;
    rooms: any[];
    search: any;
    traveler: any;
    prices: { base: number; taxes: number; total: number };
    pricingBreakdown?: {
        baseFare: number;
        taxesFees: number;
        adminMarkup: number;
        agentCommission: number;
        additionalMarkup: number;
        additionalDiscount: number;
        totalDiscount: number;
        totalAmount: number;
        markupActive: boolean;
    };
}

const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

const HotelImage: React.FC<{ src: string; alt: string }> = ({ src, alt }) => {
    const [error, setError] = React.useState(false);
    
    if (error || !src) {
        return (
            <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                <FaHotel className="text-gray-400 text-3xl" />
            </div>
        );
    }

    return (
        <img 
            src={src} 
            alt={alt} 
            className="w-full h-full object-cover" 
            crossOrigin="anonymous"
            onError={() => {
                console.warn("PDF Image failed to load, using placeholder");
                setError(true);
            }}
        />
    );
};

// VOUCHER TEMPLATE (Includes Prices)
export const VoucherTemplate: React.FC<TemplateProps> = ({ hotel, booking, rooms, search, traveler, pricingBreakdown, prices }) => {
    const finalPricing = pricingBreakdown || {
        baseFare: prices?.base || 0,
        taxesFees: prices?.taxes || 0,
        adminMarkup: 0,
        agentCommission: 0,
        additionalMarkup: 0,
        additionalDiscount: 0,
        totalDiscount: 0,
        totalAmount: prices?.total || 0,
        markupActive: true
    };

    return (
        <div className="bg-white text-black p-8 max-w-4xl mx-auto font-sans" style={{ width: '800px' }}>
            {/* Header */}
            <div className="flex justify-between items-start border-b-2 border-gray-200 pb-6 mb-6">
                <div>
                    <h1 className="text-3xl font-black text-[#1e1e6e] tracking-tight uppercase">Booking Voucher</h1>
                    <p className="text-sm text-gray-500 mt-1 uppercase font-semibold">Confirmed Reservation</p>
                </div>
                <div className="text-right">
                    <p className="text-xs text-gray-400 font-bold uppercase mb-1">Confirmation Details</p>
                    <p className="font-bold text-lg text-gray-900 border border-gray-200 px-3 py-1 rounded bg-gray-50">
                        Booking Confirmation#: {booking?.id}
                    </p>
                    <p className="text-sm text-gray-600 mt-1 font-mono">Supplier Ref: {booking?.supplierRef}</p>
                </div>
            </div>

            {/* Hotel Info */}
            <div className="flex gap-6 mb-8">
                <div className="w-40 h-40 rounded-lg overflow-hidden shrink-0 border border-gray-200 shadow-sm">
                    <HotelImage src={hotel?.images?.[0]} alt={hotel?.name} />
                </div>
                <div className="flex-grow">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">{hotel?.name}</h2>
                    <div className="flex items-start gap-2 text-sm text-gray-700 mb-4">
                        <FaMapMarkerAlt className="text-red-500 mt-1 shrink-0" />
                        <span className="leading-snug">{hotel?.address}, {hotel?.city}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-gray-50 border border-gray-100 p-3 rounded-xl">
                            <p className="text-[10px] uppercase font-bold text-gray-400 mb-1">Check-in Date</p>
                            <p className="font-bold text-gray-900">{formatDate(search?.checkIn)}</p>
                            { (rooms?.[0]?.checkInTime) && <p className="text-xs text-blue-600 font-semibold mt-0.5">{rooms?.[0]?.checkInTime}</p> }
                        </div>
                        <div className="bg-gray-50 border border-gray-100 p-3 rounded-xl">
                            <p className="text-[10px] uppercase font-bold text-gray-400 mb-1">Check-out Date</p>
                            <p className="font-bold text-gray-900">{formatDate(search?.checkOut)}</p>
                            { (rooms?.[0]?.checkOutTime) && <p className="text-xs text-blue-600 font-semibold mt-0.5">{rooms?.[0]?.checkOutTime}</p> }
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Details Grid */}
            <div className="grid grid-cols-2 gap-6 mb-8">
                {/* Guest Info */}
                <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                    <div className="bg-gray-50 px-4 py-2 border-b border-gray-200">
                        <h3 className="font-bold text-xs uppercase tracking-wider text-gray-600">Guest Information</h3>
                    </div>
                    <div className="p-4">
                        <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">Lead Passenger</p>
                        <p className="font-bold text-lg text-gray-900">{traveler?.firstName} {traveler?.lastName}</p>
                        
                        <div className="mt-4 grid grid-cols-2 gap-2">
                            <div>
                                <p className="text-[10px] text-gray-400 uppercase font-bold mb-0.5">Contact Email</p>
                                <p className="text-xs font-semibold text-gray-700 truncate">{traveler?.email}</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-gray-400 uppercase font-bold mb-0.5">Phone Number</p>
                                <p className="text-xs font-semibold text-gray-700">{traveler?.mobile}</p>
                            </div>
                        </div>

                        <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between">
                            <div>
                                <p className="text-[10px] text-gray-400 uppercase font-bold mb-0.5">Stay Length</p>
                                <p className="text-xs font-bold text-gray-900">
                                    {(() => {
                                        const start = new Date(search?.checkIn);
                                        const end = new Date(search?.checkOut);
                                        const diff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
                                        return `${diff} Night${diff > 1 ? 's' : ''}`;
                                    })()}
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="text-[10px] text-gray-400 uppercase font-bold mb-0.5">Total Guests</p>
                                <p className="text-xs font-bold text-gray-900">
                                    {rooms?.reduce((sum, r) => sum + (Number(r.adults) || 1) + (Number(r.children) || 0), 0)} Guests
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Price Breakdown */}
                <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                    <div className="bg-[#1e1e6e] px-4 py-2 border-b border-[#1e1e6e]">
                        <h3 className="font-bold text-xs uppercase tracking-wider text-white">Payment Summary</h3>
                    </div>
                    <div className="p-4 space-y-2">
                        <div className="flex justify-between text-xs font-medium text-gray-600">
                            <span>Room Charges</span>
                            <span>INR {finalPricing.baseFare?.toLocaleString() || '0'}</span>
                        </div>
                        {finalPricing.totalDiscount > 0 && (
                            <div className="flex justify-between text-xs font-medium text-green-600">
                                <span>Discounts/Offers</span>
                                <span>- INR {finalPricing.totalDiscount?.toLocaleString() || '0'}</span>
                            </div>
                        )}
                        <div className="flex justify-between text-xs font-medium text-gray-600">
                            <span>Taxes & Fees</span>
                            <span>INR {finalPricing.taxesFees?.toLocaleString() || '0'}</span>
                        </div>
                        <div className="flex justify-between text-xs font-medium text-blue-600">
                            <span>Service Markup</span>
                            <span>INR {( (Number(finalPricing.adminMarkup) || 0) + (Number(finalPricing.agentCommission) || 0) + (finalPricing.markupActive ? (Number(finalPricing.additionalMarkup) || 0) : -(Number(finalPricing.additionalDiscount) || 0)) ).toLocaleString()}</span>
                        </div>
                        <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between items-end">
                            <p className="text-[10px] text-gray-400 uppercase font-bold">Total Amount Paid</p>
                            <p className="text-xl font-black text-[#1e1e6e]">INR {Math.round(finalPricing.totalAmount || 0).toLocaleString()}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Room Details */}
            <div className="mb-8 border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                <div className="bg-gray-50 px-4 py-2 border-b border-gray-200 flex justify-between items-center">
                    <h3 className="font-bold text-xs uppercase tracking-wider text-gray-600">Room Details</h3>
                    <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                        {rooms?.length} Room{rooms?.length > 1 ? 's' : ''}
                    </span>
                </div>
                <div className="divide-y divide-gray-100">
                    {rooms?.map((room, idx) => (
                        <div key={idx} className="p-4">
                            <div className="flex justify-between items-start mb-2">
                                <div>
                                    <p className="text-[10px] font-bold text-[#1e1e6e] uppercase mb-1">Room {idx + 1}</p>
                                    <p className="font-bold text-gray-900 text-sm whitespace-nowrap">{room?.title || room?.roomName || ''}</p>
                                    <p className="text-xs text-gray-600 mt-1">
                                        <span className="font-semibold text-gray-800">{room?.boardName || ''}</span> { (room?.boardName) ? '•' : '' } {room?.adults || 1} Adult{room?.adults > 1 ? 's' : ''}
                                        {room?.children ? `, ${room.children} Child${room.children > 1 ? 'ren' : ''}` : ''}
                                    </p>
                                </div>
                            </div>
                            {room?.rateComments && (
                                <div className="mt-3 bg-yellow-50 p-3 rounded-lg border border-yellow-100">
                                    <p className="text-[10px] uppercase font-bold text-yellow-800 mb-1 tracking-tight">Tariff Notes</p>
                                    <ul className="space-y-1 ml-4 list-disc text-[11px] text-gray-700 leading-relaxed italic">
                                        {formatRateComments(room.rateComments).map((comment: string, i: number) => (
                                            <li key={i}>{comment}</li>
                                        ))}
                                    </ul>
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
export const InvoiceTemplate: React.FC<TemplateProps> = ({ hotel, booking, rooms, search, traveler, prices, pricingBreakdown }) => {
    const finalPricing = pricingBreakdown || {
        baseFare: prices.base,
        taxesFees: prices.taxes,
        adminMarkup: 0,
        agentCommission: 0,
        additionalMarkup: 0,
        additionalDiscount: 0,
        totalDiscount: 0,
        totalAmount: prices.total,
        markupActive: true
    };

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
                                <p className="text-xs text-gray-500 mt-1">{rooms?.[0]?.boardName || ''}</p>
                            </td>
                            <td className="px-4 py-4 text-center text-sm font-medium text-gray-900">{formatDate(search?.checkIn)}</td>
                            <td className="px-4 py-4 text-center text-sm font-medium text-gray-900">{formatDate(search?.checkOut)}</td>
                            <td className="px-4 py-4 text-right text-sm font-bold text-gray-900">INR {prices?.base?.toLocaleString() || '0'}</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            {/* Total Calculations */}
            <div className="w-1/2 ml-auto mb-12">
                <div className="space-y-3">
                    <div className="flex justify-between text-sm text-gray-600">
                        <span>Base Room Rate</span>
                        <span>INR {finalPricing.baseFare?.toLocaleString() || '0'}</span>
                    </div>
                    {finalPricing.totalDiscount > 0 && (
                        <div className="flex justify-between text-sm text-green-600">
                            <span>Special Offers / Discounts</span>
                            <span>- INR {finalPricing.totalDiscount?.toLocaleString() || '0'}</span>
                        </div>
                    )}
                    <div className="flex justify-between text-sm text-gray-600">
                        <span>Taxes & Fees</span>
                        <span>INR {finalPricing.taxesFees?.toLocaleString() || '0'}</span>
                    </div>
                    <div className="flex justify-between text-sm text-blue-600">
                        <span>Admin Markup</span>
                        <span>INR {finalPricing.adminMarkup?.toLocaleString() || '0'}</span>
                    </div>
                    {finalPricing.agentCommission > 0 && (
                        <div className="flex justify-between text-sm text-blue-600">
                            <span>Agent Commission</span>
                            <span>INR {finalPricing.agentCommission?.toLocaleString() || '0'}</span>
                        </div>
                    )}
                    {finalPricing.markupActive ? (
                        (Number(finalPricing.additionalMarkup) || 0) > 0 && (
                            <div className="flex justify-between text-sm text-blue-600">
                                <span>Service Increment</span>
                                <span>INR {finalPricing.additionalMarkup?.toLocaleString() || '0'}</span>
                            </div>
                        )
                    ) : (
                        (Number(finalPricing.additionalDiscount) || 0) > 0 && (
                            <div className="flex justify-between text-sm text-green-600">
                                <span>Service Discount</span>
                                <span>- INR {finalPricing.additionalDiscount?.toLocaleString() || '0'}</span>
                            </div>
                        )
                    )}
                    <div className="flex justify-between text-lg font-black text-gray-900 pt-3 border-t border-gray-200">
                        <span>Total Amount Paid</span>
                        <span>INR {Math.round(finalPricing.totalAmount || 0).toLocaleString()}</span>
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
