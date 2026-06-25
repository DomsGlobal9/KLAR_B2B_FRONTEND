import { SectionHeader } from './SectionHeader';

interface AirlinesSectionProps {
    isOpen: boolean;
    onToggle: () => void;
    selectedAirlines: string[];
    availableAirlines: { airline: string; airlineCode: string; flights: number }[];
    onAirlineChange: (airline: string) => void;
}

export const AirlinesSection = ({
    isOpen,
    onToggle,
    selectedAirlines,
    availableAirlines,
    onAirlineChange,
}: AirlinesSectionProps) => {
    const getAirlineLogo = (airlineCode: string) => {
        try {
            return `/airline-logos/${airlineCode}.png`;
        } catch {
            return null;
        }
    };

    return (
        <div className="mb-5 sm:mb-6">
            <SectionHeader
                title="Airlines"
                isOpen={isOpen}
                onToggle={onToggle}
                count={selectedAirlines.length}
            />

            {isOpen && (
                <div className="flex flex-wrap gap-1 xs:gap-1.5 sm:gap-2 w-full">
                    {availableAirlines.length === 0 ? (
                        <div className="w-full text-xs sm:text-sm text-gray-500 text-center py-2">
                            No airlines available
                        </div>
                    ) : (
                        availableAirlines.map((airlineData) => {
                            const logoPath = getAirlineLogo(airlineData.airlineCode);
                            const isSelected = selectedAirlines.includes(airlineData.airline);

                            return (
                                <button
                                    key={airlineData.airline}
                                    onClick={() => onAirlineChange(airlineData.airline)}
                                    className={`flex-shrink-0 w-7 h-7 xs:w-8 xs:h-8 sm:w-10 sm:h-10 flex items-center justify-center rounded-full border-2 transition-all ${isSelected
                                            ? 'bg-[#1A1F4D] border-[#1A1F4D] ring-1 sm:ring-2 ring-[#1A1F4D] ring-offset-1 sm:ring-offset-2'
                                            : 'bg-white border-gray-200 hover:border-gray-300 hover:shadow-md'
                                        }`}
                                >
                                    {logoPath ? (
                                        <img
                                            src={logoPath}
                                            alt={airlineData.airline}
                                            className="w-4 h-4 xs:w-5 xs:h-5 sm:w-7 sm:h-7 object-contain rounded-full"
                                            onError={(e) => {
                                                (e.target as HTMLImageElement).style.display = 'none';
                                            }}
                                        />
                                    ) : (
                                        <div className={`w-4 h-4 xs:w-5 xs:h-5 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-[8px] xs:text-[10px] sm:text-xs font-bold ${isSelected ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-600'
                                            }`}>
                                            {airlineData.airline.charAt(0)}
                                        </div>
                                    )}
                                </button>
                            );
                        })
                    )}
                </div>
            )}
        </div>
    );
};