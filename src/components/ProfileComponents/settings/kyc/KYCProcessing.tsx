import React from 'react';

const KYCProcessing: React.FC = () => {
    return (
        <div className="flex flex-col items-center justify-center py-20 animate-in fade-in duration-500">
            <div className="relative w-32 h-32 mb-8">
                {/* Spinner */}
                <div className="absolute inset-0 rounded-full border-[6px] border-red-100 opacity-30"></div>
                <div className="absolute inset-0 rounded-full border-[6px] border-transparent border-t-[#FF5A5F] animate-spin"></div>

                {/* Red center circle from design */}
                <div className="absolute inset-4 bg-[#FF5A5F] rounded-full flex items-center justify-center shadow-lg shadow-red-500/30">
                    <div className="w-12 h-12 rounded-full border-4 border-white/30 border-t-white animate-spin [animation-duration:1.5s]"></div>
                </div>
            </div>

            <h2 className="text-3xl font-extrabold text-gray-900 mb-2">Processing Submission</h2>
            <p className="text-gray-500 font-medium text-lg">Submitting to KYC team...</p>

            <div className="w-full max-w-sm mt-12 px-8">
                {/* Progress Bar Container */}
                <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden mb-3">
                    <div className="h-full bg-[#FF5A5F] rounded-full animate-[progress_2s_ease-in-out_infinite]" style={{ width: '75%' }}></div>
                </div>

                <div className="flex flex-col items-center gap-6">
                    <span className="text-sm font-bold text-gray-400">Step 3 of 4</span>

                    {/* Segmented Progress bar from image */}
                    <div className="flex gap-2 w-full">
                        <div className="h-1.5 flex-1 bg-red-500 rounded-full"></div>
                        <div className="h-1.5 flex-1 bg-red-500 rounded-full"></div>
                        <div className="h-1.5 flex-1 bg-red-500 rounded-full animate-pulse"></div>
                        <div className="h-1.5 flex-1 bg-gray-200 rounded-full"></div>
                    </div>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                @keyframes progress {
                    0% { transform: translateX(-100%); }
                    100% { transform: translateX(100%); }
                }
            `}} />
        </div>
    );
};

export default KYCProcessing;
