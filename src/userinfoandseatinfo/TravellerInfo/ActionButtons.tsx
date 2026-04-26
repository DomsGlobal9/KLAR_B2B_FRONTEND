interface ActionButtonsProps {
    onCancel: () => void;
    onContinue: () => void;
}

export default function ActionButtons({ onCancel, onContinue }: ActionButtonsProps) {
    return (
        <div className="bg-white rounded-lg border border-gray-200">
            <div className="p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row justify-end gap-2 sm:gap-3">
                    <button
                        onClick={onCancel}
                        className="w-full sm:w-auto px-4 sm:px-6 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors text-sm sm:text-base"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onContinue}
                        className="w-full sm:w-auto px-4 sm:px-6 py-2 bg-[#234977] hover:bg-[#1a3a5c] text-white font-medium rounded-lg transition-colors text-sm sm:text-base"
                    >
                        Continue
                    </button>
                </div>
            </div>
        </div>
    );
}