import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface DateWithPrice {
    dayName: string;
    monthName: string;
    day: number;
    price: number;
    dateStr: string;
    isSelected?: boolean;
}

interface DateSelectorProps {
    dates: DateWithPrice[];
    selectedDate: string;
    onSelectDate: (date: string) => void;
}

export default function DateSelector({
    dates,
    selectedDate,
    onSelectDate
}: DateSelectorProps) {
    return (
        <div className="bg-white shadow-sm">
            <div className="max-w-7xl mx-auto px-4 py-4">
                <div className="flex items-center justify-center gap-2">
                    <button className="p-2 hover:bg-gray-100 rounded">
                        <ChevronLeft className="w-5 h-5" />
                    </button>
                    {dates.map((date) => (
                        <button
                            key={date.dateStr}
                            onClick={() => onSelectDate(date.dateStr)}
                            className={`px-6 py-3 rounded-lg text-center transition-all ${date.isSelected || date.dateStr === selectedDate
                                ? 'bg-black text-white'
                                : 'bg-white hover:bg-gray-50 border border-gray-200'
                                }`}
                        >
                            <div className="text-xs font-medium">{date.dayName}</div>
                            <div className="text-base font-bold">{date.monthName} {date.day}</div>
                            <div className="text-xs">₹ {date.price.toLocaleString('en-IN')}</div>
                        </button>
                    ))}
                    <button className="p-2 hover:bg-gray-100 rounded">
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
    );
}
