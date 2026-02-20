
import { Plane } from 'lucide-react';

export default function TrendingFlights() {
  const flights = [
    {
      badge: 'HOT DEAL',
      badgeColor: 'bg-red-500',
      from: 'Mumbai',
      to: 'Goa',
      dates: 'Feb 12 - 15',
      price: '3,400',
      gradient: 'from-red-400 via-purple-500 to-blue-900'
    },
    {
      badge: 'POPULAR',
      badgeColor: 'bg-red-500',
      from: 'Delhi',
      to: 'Bangalore',
      dates: 'Feb 14 - 16',
      price: '4,200',
      gradient: 'from-red-400 via-purple-500 to-blue-900'
    },
    {
      badge: 'BEST PRICE',
      badgeColor: 'bg-red-500',
      from: 'Bangalore',
      to: 'Kochi',
      dates: 'Feb 20 - 22',
      price: '2,800',
      gradient: 'from-red-400 via-purple-500 to-blue-900'
    },
    {
      badge: 'SAVER',
      badgeColor: 'bg-red-500',
      from: 'Chennai',
      to: 'Hyderabad',
      dates: 'Feb 18 - 19',
      price: '2,100',
      gradient: 'from-red-400 via-purple-500 to-blue-900'
    }
  ];

  return (
    <div className="page-container py-8">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-4xl font-serif font-bold text-gray-900">Trending Flights</h2>
        <button className="text-red-500 font-semibold hover:underline">View All</button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-[30px]">
        {flights.map((flight, index) => (
          <div 
            key={index}
            className={`relative bg-gradient-to-br ${flight.gradient} rounded-2xl p-6 text-white overflow-hidden h-[160px] flex flex-col justify-between hover:shadow-xl transition-shadow cursor-pointer`}
          >
            {/* Badge and Plane Icon */}
            <div className="flex justify-between items-start">
              <span className={`${flight.badgeColor} text-white text-xs font-bold px-3 py-1 rounded-full uppercase`}>
                {flight.badge}
              </span>
              <Plane className="w-5 h-5" />
            </div>
            
            {/* Route */}
            <div className="mt-4">
              <div className="flex items-center gap-2 text-lg font-semibold">
                <span>{flight.from}</span>
                <span>→</span>
                <span>{flight.to}</span>
              </div>
              <p className="text-sm text-white/80 mt-1">{flight.dates}</p>
            </div>
            
            {/* Price */}
            <div className="mt-auto">
              <p className="text-2xl font-bold">
                ₹ {flight.price} <span className="text-sm font-normal text-white/80">/ person</span>
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}