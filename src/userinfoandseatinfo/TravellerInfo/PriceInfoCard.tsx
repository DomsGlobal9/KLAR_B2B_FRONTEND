import React from 'react';

interface PriceInfoCardProps {
    priceDetails?: {
        baseFare: number;
        airlineGSTComponent: number;
        fuelSurcharge: number;
        otherTaxes: number;
        managementFee: number;
        managementFeeTax: number;
        totalFare: number;
        addOnsTotal: number;
        totalAmount: number;
    };
}

export default function PriceInfoCard({ priceDetails }: PriceInfoCardProps) {
    if (!priceDetails) {
        return (
            <div className="bg-white rounded-lg shadow-lg overflow-hidden border border-gray-200">
                <div className="p-4">
                    <h3 className="text-sm font-semibold text-gray-700 mb-3">Price Information</h3>
                    <div className="text-center text-gray-500 py-4">
                        <p className="text-sm">Price details will appear here</p>
                    </div>
                </div>
            </div>
        );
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
                        <span className="text-gray-600">Airline GST Component</span>
                        <span className="font-medium">{formatCurrency(priceDetails.airlineGSTComponent)}</span>
                    </div>

                    <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Fuel Surcharge</span>
                        <span className="font-medium">{formatCurrency(priceDetails.fuelSurcharge)}</span>
                    </div>

                    <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Other Taxes</span>
                        <span className="font-medium">{formatCurrency(priceDetails.otherTaxes)}</span>
                    </div>

                    <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Management Fee</span>
                        <span className="font-medium">{formatCurrency(priceDetails.managementFee)}</span>
                    </div>

                    <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Management Fee Tax</span>
                        <span className="font-medium">{formatCurrency(priceDetails.managementFeeTax)}</span>
                    </div>
                </div>

                <div className="border-t border-gray-200 mt-3 pt-3">
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-600 font-medium">Total Fare</span>
                        <span className="font-semibold">{formatCurrency(priceDetails.totalFare)}</span>
                    </div>
                </div>

                <div className="mt-2">
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Add-ons Total</span>
                        <span className="font-medium">{formatCurrency(priceDetails.addOnsTotal)}</span>
                    </div>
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