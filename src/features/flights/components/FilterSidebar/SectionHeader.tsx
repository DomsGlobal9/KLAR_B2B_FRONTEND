import { ChevronDown, ChevronUp } from 'lucide-react';

interface SectionHeaderProps {
    title: string;
    isOpen: boolean;
    onToggle: () => void;
    count?: number;
}

export const SectionHeader = ({ title, isOpen, onToggle, count }: SectionHeaderProps) => {
    return (
        <button
            onClick={onToggle}
            className="flex items-center justify-between w-full mb-2 sm:mb-3"
        >
            <span className="text-sm sm:text-base font-medium text-gray-900">
                {title} {count !== undefined && count > 0 && `(${count})`}
            </span>
            {isOpen ?
                <ChevronUp className="w-3 h-3 sm:w-4 sm:h-4 text-gray-500" /> :
                <ChevronDown className="w-3 h-3 sm:w-4 sm:h-4 text-gray-500" />
            }
        </button>
    );
};