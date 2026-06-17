interface ActionButtonsProps {
    onCancel: () => void;
    onContinue: () => void;
    isLoading?: boolean;
}

export default function ActionButtons({ onCancel, onContinue, isLoading = false }: ActionButtonsProps) {
    return (
        <div className="bg-white rounded-lg shadow-lg overflow-hidden border border-gray-200">
            <div className="p-4">
                <div className="flex flex-col gap-3">
                    <button
                        onClick={onContinue}
                        disabled={isLoading}
                        className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition-colors duration-200 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isLoading ? 'Processing...' : 'Continue'}
                    </button>
                    <button
                        onClick={onCancel}
                        disabled={isLoading}
                        className="w-full py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg transition-colors duration-200 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );
}