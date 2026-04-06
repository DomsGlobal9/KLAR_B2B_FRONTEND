const FlightLoader = () => (
  <div className="flex flex-col items-center justify-center min-h-[400px] w-full bg-[#f3f4f6] rounded-2xl overflow-hidden relative border border-gray-100 shadow-inner my-4">
    {/* Progress Bar at the Top */}
    <div className="absolute top-0 left-0 w-full h-1.5 bg-[#d1fae5]">
      <div className="h-full bg-[#10b981] animate-loader-progress"></div>
    </div>
    
    {/* Animated Plane & Trail */}
    <div className="relative mb-12 flex flex-col items-center">
      <div className="flex items-center gap-6 animate-plane-float">
        {/* Trail Lines */}
        <div className="flex flex-col gap-1.5 opacity-30 transform -translate-x-4">
          <div className="w-6 h-1 bg-gray-400 rounded-full animate-pulse-horizontal"></div>
          <div className="w-10 h-1 bg-gray-400 rounded-full animate-pulse-horizontal delay-75"></div>
          <div className="w-14 h-1 bg-gray-400 rounded-full animate-pulse-horizontal delay-150"></div>
        </div>
        
        {/* Plane SVG (Custom Hand-drawn Style) */}
        <div className="relative">
          <svg 
            width="120" 
            height="50" 
            viewBox="0 0 120 50" 
            fill="none" 
            xmlns="http://www.w3.org/2000/svg"
            className="text-gray-700 filter drop-shadow-md"
          >
            <path 
              d="M105.5 25C105.5 28.5 95.5 32 85.5 32H35.5L25.5 45H15.5L20.5 32H10.5C5.5 32 2.5 29 2.5 25C2.5 21 5.5 18 10.5 18H20.5L15.5 5H25.5L35.5 18H85.5C95.5 18 105.5 21.5 105.5 25Z" 
              fill="#E5E7EB" 
              stroke="#374151" 
              strokeWidth="2"
            />
            <circle cx="85" cy="25" r="1.5" fill="#374151"/>
            <circle cx="78" cy="25" r="1.5" fill="#374151"/>
            <circle cx="71" cy="25" r="1.5" fill="#374151"/>
            <circle cx="64" cy="25" r="1.5" fill="#374151"/>
            <circle cx="57" cy="25" r="1.5" fill="#374151"/>
            <path d="M45 32L48 37H58L55 32" fill="#E5E7EB" stroke="#374151" strokeWidth="2"/>
          </svg>
        </div>
      </div>
    </div>
    
    <h3 className="text-2xl font-bold text-gray-800 tracking-tight">Hold on, we're fetching flights for you</h3>
    
    <style dangerouslySetInnerHTML={{ __html: `
      @keyframes loader-progress {
        0% { width: 0%; }
        20% { width: 30%; }
        60% { width: 75%; }
        100% { width: 100%; }
      }
      .animate-loader-progress {
        animation: loader-progress 3s cubic-bezier(0.4, 0, 0.2, 1) infinite;
      }
      @keyframes plane-float {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-12px); }
      }
      .animate-plane-float {
        animation: plane-float 2.5s ease-in-out infinite;
      }
      @keyframes pulse-horizontal {
        0%, 100% { transform: scaleX(1); opacity: 0.3; }
        50% { transform: scaleX(1.5); opacity: 0.1; }
      }
      .animate-pulse-horizontal {
        animation: pulse-horizontal 1.5s ease-in-out infinite;
      }
    `}} />
  </div>
);

export default FlightLoader;
