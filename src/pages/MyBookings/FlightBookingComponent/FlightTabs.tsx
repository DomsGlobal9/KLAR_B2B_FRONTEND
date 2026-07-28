import React from 'react';

interface FlightTabsProps {
    subTab: string;
    onSubTabChange: (tab: string) => void;
    counts: {
        all: number;
        upcoming: number;
        past: number;
        cancelled: number;
    };
}

const FlightTabs: React.FC<FlightTabsProps> = ({ subTab, onSubTabChange, counts }) => {
    const subTabs = [
        { id: 'all', label: 'All Bookings' },
        { id: 'upcoming', label: 'Upcoming' },
        { id: 'past', label: 'Past' },
        { id: 'cancelled', label: 'Cancelled' },
    ];

    return (
        <div className="mb-6">
            <div className="border-b border-gray-200 flex-1">
                <div className="relative">
                    <nav className="flex space-x-3 sm:space-x-4 md:space-x-6 overflow-x-auto pb-2 scrollbar-hide">
                        {subTabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => onSubTabChange(tab.id)}
                                className={`py-2.5 sm:py-3 md:py-4 px-2 sm:px-3 border-b-2 font-medium text-xs sm:text-sm transition-colors relative whitespace-nowrap ${
                                    subTab === tab.id
                                        ? 'border-blue-600 text-blue-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                            >
                                {tab.label}
                                {counts[tab.id as keyof typeof counts] > 0 && (
                                    <span
                                        className={`ml-1 sm:ml-2 py-0.5 px-1.5 sm:px-2 rounded-full text-[10px] sm:text-xs ${
                                            subTab === tab.id
                                                ? 'bg-blue-100 text-blue-600'
                                                : 'bg-gray-100 text-gray-600'
                                        }`}
                                    >
                                        {counts[tab.id as keyof typeof counts]}
                                    </span>
                                )}
                            </button>
                        ))}
                    </nav>
                </div>
            </div>
        </div>
    );
};

export default FlightTabs;