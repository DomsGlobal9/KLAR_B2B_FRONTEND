import React from 'react';

interface PriceInfoCardProps {
    priceDetails?: {
        baseFare: number;
        seatMealExtra: number;
        insurance: number;
        taxesFees: number;
        markup: number;
        commission: number;
        commissionTDS: number;
        additionalMarkup: number;
        additionalDiscount: number;
        totalAmount: number;
    };
}

export default function PriceInfoCard({ priceDetails }: PriceInfoCardProps) {
    if (!priceDetails) {
        return null;
    }

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(amount);
    };

    return (
        <div className="bg-white rounded-lg shadow-lg overflow-hidden border border-gray-200">
            <div className="p-4">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Price Information</h3>

                <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Base Fare</span>
                        <span className="font-medium">{formatCurrency(priceDetails.baseFare)}</span>
                    </div>

                    <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Seat / Meal / Extra Baggage</span>
                        <span className="font-medium">{formatCurrency(priceDetails.seatMealExtra)}</span>
                    </div>

                    <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Insurance</span>
                        <span className="font-medium">{formatCurrency(priceDetails.insurance)}</span>
                    </div>

                    <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Taxes & Fees</span>
                        <span className="font-medium">{formatCurrency(priceDetails.taxesFees)}</span>
                    </div>

                    {priceDetails.markup > 0 && (
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Markup</span>
                            <span className="font-medium">{formatCurrency(priceDetails.markup)}</span>
                        </div>
                    )}

                    {priceDetails.commission > 0 && (
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Commission</span>
                            <span className="font-medium">{formatCurrency(priceDetails.commission)}</span>
                        </div>
                    )}

                    {priceDetails.commissionTDS > 0 && (
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Commission TDS</span>
                            <span className="font-medium">{formatCurrency(priceDetails.commissionTDS)}</span>
                        </div>
                    )}

                    {priceDetails.additionalMarkup > 0 && (
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Additional Markup</span>
                            <span className="font-medium">{formatCurrency(priceDetails.additionalMarkup)}</span>
                        </div>
                    )}

                    {priceDetails.additionalDiscount > 0 && (
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Additional Discount</span>
                            <span className="font-medium text-green-600">-{formatCurrency(priceDetails.additionalDiscount)}</span>
                        </div>
                    )}
                </div>

                <div className="border-t border-gray-200 mt-3 pt-3">
                    <div className="flex justify-between items-center">
                        <span className="text-sm font-semibold text-gray-700">Total Amount</span>
                        <span className="text-lg font-bold text-blue-600">{formatCurrency(priceDetails.totalAmount)}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}