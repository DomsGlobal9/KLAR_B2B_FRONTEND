import { SectionHeader } from './SectionHeader';

interface StopsSectionProps {
    isOpen: boolean;
    onToggle: () => void;
    selectedStops: string[];
    onStopChange: (stop: string) => void;
}

export const StopsSection = ({
    isOpen,
    onToggle,
    selectedStops,
    onStopChange,
}: StopsSectionProps) => {
    const stopOptions = [
        { key: 'NON_STOP', label: 'Non-stop' },
        { key: 'ONE_STOP', label: '1 Stop' },
        { key: 'TWO_PLUS_STOPS', label: '2+ Stops' },
    ];

    return (
        <div className="mb-5 sm:mb-6 border-b border-gray-100 pb-3 sm:pb-4">
            <SectionHeader
                title="Stops"
                isOpen={isOpen}
                onToggle={onToggle}
                count={selectedStops.length}
            />

            {isOpen && (
                <div className="grid grid-cols-3 gap-1.5 sm:gap-2 w-full">
                    {stopOptions.map((option) => (
                        <button
                            key={option.key}
                            onClick={() => onStopChange(option.key)}
                            className={`px-1.5 py-1.5 sm:px-3 sm:py-2 text-[9px] xs:text-[10px] sm:text-sm font-medium rounded-md transition-colors truncate min-w-0 ${selectedStops.includes(option.key)
                                    ? 'bg-[#1A1F4D] text-white hover:bg-[#2A2F6D]'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            {option.label} {selectedStops.includes(option.key) && '✓'}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};