
import { FlightOption, FlightSegment } from '../../types/types.multiCityFlight';

interface SegmentTabsProps {
    segments: FlightSegment[];
    currentSegment: number;
    setCurrentSegment: (index: number) => void;
    selectedFlights: Map<number, FlightOption>;
}

export default function SegmentTabs({
    segments,
    currentSegment,
    setCurrentSegment,
    selectedFlights,
}: SegmentTabsProps) {
    const getSegmentDate = (dateStr: string): string => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return `${days[date.getDay()]}, ${date.getDate().toString().padStart(2, '0')} ${months[date.getMonth()]} ${date.getFullYear()} `;
    };

    return (
        <div className="bg-white rounded-xl shadow-lg mb-6 p-4">
            <div className="flex flex-wrap gap-4">
                {segments.map((segment, index) => (
                    <button
                        key={index}
                        onClick={() => setCurrentSegment(index)}
                        className={`flex-1 min-w-[200px] px-4 py-3 rounded-lg border-2 transition-all ${currentSegment === index
                            ? 'border-blue-600 bg-blue-50'
                            : selectedFlights.has(index)
                                ? 'border-green-500 bg-green-50'
                                : 'border-gray-100 hover:border-gray-200 bg-gray-50'
                            }`}
                    >
                        <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-bold text-blue-600 uppercase">Segment {index + 1}</span>
                            {selectedFlights.has(index) && (
                                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                            )}
                        </div>
                        <div className="text-sm font-bold text-gray-900 truncate">
                            {segment.from} → {segment.to}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">{getSegmentDate(segment.date)}</div>
                    </button>
                ))}
            </div>
        </div>
    );
}
