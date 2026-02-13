import { Heart } from 'lucide-react';

export default function TrendingFlights() {
    return (
        <div className="mb-12">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Trending Flights</h2>
                <button className="text-blue-600 hover:text-blue-700 font-medium text-sm">View All</button>
            </div>
            <div className="grid grid-cols-4 gap-4">
                <div className="bg-gradient-to-br from-red-600 to-red-800 rounded-xl p-5 text-white shadow-lg hover:shadow-xl transition-shadow cursor-pointer relative">
                    <div className="absolute top-3 right-3">
                        <Heart className="w-5 h-5 text-white" />
                    </div>
                    <div className="mb-2">
                        <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">POPULAR</span>
                    </div>
                    <div className="mb-3">
                        <div className="text-sm opacity-90">Delhi to Bangalore</div>
                    </div>
                    <div className="flex items-baseline gap-1">
                        <span className="text-xs">₹</span>
                        <span className="text-3xl font-bold">2,400</span>
                    </div>
                </div>
                <div className="bg-gradient-to-br from-purple-600 to-purple-800 rounded-xl p-5 text-white shadow-lg hover:shadow-xl transition-shadow cursor-pointer relative">
                    <div className="absolute top-3 right-3">
                        <Heart className="w-5 h-5 text-white" />
                    </div>
                    <div className="mb-2">
                        <span className="bg-purple-500 text-white text-xs px-2 py-1 rounded-full">POPULAR</span>
                    </div>
                    <div className="mb-3">
                        <div className="text-sm opacity-90">Chennai to Bangalore</div>
                    </div>
                    <div className="flex items-baseline gap-1">
                        <span className="text-xs">₹</span>
                        <span className="text-3xl font-bold">2,200</span>
                    </div>
                </div>
                <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl p-5 text-white shadow-lg hover:shadow-xl transition-shadow cursor-pointer relative">
                    <div className="absolute top-3 right-3">
                        <Heart className="w-5 h-5 text-white" />
                    </div>
                    <div className="mb-2">
                        <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full">POPULAR</span>
                    </div>
                    <div className="mb-3">
                        <div className="text-sm opacity-90">Delhi to Kochi</div>
                    </div>
                    <div className="flex items-baseline gap-1">
                        <span className="text-xs">₹</span>
                        <span className="text-3xl font-bold">2,800</span>
                    </div>
                </div>
                <div className="bg-gradient-to-br from-pink-600 to-pink-800 rounded-xl p-5 text-white shadow-lg hover:shadow-xl transition-shadow cursor-pointer relative">
                    <div className="absolute top-3 right-3">
                        <Heart className="w-5 h-5 text-white" />
                    </div>
                    <div className="mb-2">
                        <span className="bg-pink-500 text-white text-xs px-2 py-1 rounded-full">SALE</span>
                    </div>
                    <div className="mb-3">
                        <div className="text-sm opacity-90">Bangalore to Hyderabad</div>
                    </div>
                    <div className="flex items-baseline gap-1">
                        <span className="text-xs">₹</span>
                        <span className="text-3xl font-bold">2,100</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
