import React from 'react';
import { AlertCircle, RefreshCw, Search, XCircle } from 'lucide-react';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  onModifySearch?: () => void;
  type?: 'error' | 'no-results';
}

const ErrorState = ({ 
  title, 
  message, 
  onRetry, 
  onModifySearch,
  type = 'error'
}: ErrorStateProps): JSX.Element => {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-6 bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden relative min-h-[400px]">
      {/* Decorative Background Elements */}
      <div className={`absolute top-0 left-0 w-full h-2 ${type === 'error' ? 'bg-red-50' : 'bg-amber-50'}`}>
        <div className={`h-full ${type === 'error' ? 'bg-red-500' : 'bg-amber-500'} animate-pulse w-3/4`}></div>
      </div>
      
      <div className={`mb-8 p-6 rounded-full ${type === 'error' ? 'bg-red-50' : 'bg-amber-50'} relative`}>
        {type === 'error' ? (
          <XCircle className="w-16 h-16 text-red-500 animate-bounce-subtle" />
        ) : (
          <Search className="w-16 h-16 text-amber-500 animate-pulse" />
        )}
        <div className={`absolute -bottom-2 -right-2 p-2 rounded-full bg-white shadow-lg`}>
          <AlertCircle className={`w-6 h-6 ${type === 'error' ? 'text-red-600' : 'text-amber-600'}`} />
        </div>
      </div>

      <div className="text-center max-w-md space-y-4">
        <h3 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">
          {title || (type === 'error' ? "Something went wrong" : "No flights found")}
        </h3>
        <p className="text-gray-500 text-sm md:text-base leading-relaxed">
          {message}
        </p>
      </div>

      <div className="mt-10 flex flex-col sm:flex-row gap-4 w-full max-w-xs sm:max-w-md">
        {onRetry && (
          <button
            onClick={onRetry}
            className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold transition-all duration-300 transform hover:scale-105 active:scale-95 ${
              type === 'error' 
                ? 'bg-red-600 text-white hover:bg-red-700 shadow-lg shadow-red-200' 
                : 'bg-amber-600 text-white hover:bg-amber-700 shadow-lg shadow-amber-200'
            }`}
          >
            <RefreshCw className="w-5 h-5" />
            Try Again
          </button>
        )}
        
        {onModifySearch && (
          <button
            onClick={onModifySearch}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-white text-gray-700 border-2 border-gray-100 rounded-xl font-bold hover:bg-gray-50 hover:border-gray-200 transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-sm"
          >
            <Search className="w-5 h-5" />
            Modify Search
          </button>
        )}
      </div>

      <style>{`
        @keyframes bounce-subtle {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .animate-bounce-subtle {
          animation: bounce-subtle 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default ErrorState;
