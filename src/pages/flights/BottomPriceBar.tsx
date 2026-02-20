import React from 'react';

interface BottomPriceBarProps {
    totalPrice: number;
    travellers: number;
    onBook: () => void;
    selectedFlightsText?: string; // e.g. "DEL -> BLR • BLR -> DEL"
}

const BottomPriceBar: React.FC<BottomPriceBarProps> = ({
    totalPrice,
    travellers,
    onBook,
    selectedFlightsText
}) => {
    return (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] p-4 z-40">
            <div className="max-w-7xl mx-auto flex items-center justify-between">

                {/* Info */}
                <div>
                    {selectedFlightsText && (
                        <div className="text-xs text-gray-500 mb-1 font-medium tracking-wide uppercase">
                            {selectedFlightsText}
                        </div>
                    )}
                    <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold text-gray-900">₹ {totalPrice.toLocaleString()}</span>
                        <span className="text-sm text-gray-500">for {travellers} Traveller{travellers > 1 ? 's' : ''}</span>
                    </div>
                </div>

                {/* Action */}
                <button
                    onClick={onBook}
                    className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-8 rounded-xl shadow-lg transform transition hover:-translate-y-0.5"
                >
                    Book Now
                </button>
            </div>
        </div>
    );
};

export default BottomPriceBar;
