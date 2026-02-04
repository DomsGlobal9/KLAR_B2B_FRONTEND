import { ChevronLeft, Edit2, Info, Shield } from 'lucide-react';

interface RecommendedPlansProps {
  onSelectPlan: () => void;
}

export default function RecommendedPlans({ onSelectPlan }: RecommendedPlansProps) {
  const plans = [
    {
      id: 1,
      price: 250,
      originalPrice: 333,
      discount: 25,
      provider: 'TATA AIG General Insurance Company Ltd',
      medicalExpenses: '₹ 2,50,000',
      tripCancellation: '₹ 600',
      baggageLoss: '₹ 500',
      benefits: 20
    },
    {
      id: 2,
      price: 250,
      originalPrice: 326,
      discount: 23,
      provider: 'TATA AIG General Insurance Company Ltd',
      medicalExpenses: '₹ 2,50,000',
      tripCancellation: '₹ 600',
      baggageLoss: '₹ 500',
      benefits: 18
    },
    {
      id: 3,
      price: 250,
      originalPrice: 326,
      discount: 23,
      provider: 'TATA AIG General Insurance Company Ltd',
      medicalExpenses: '₹ 2,50,000',
      tripCancellation: '₹ 600',
      baggageLoss: '₹ 500',
      benefits: 18
    }
  ];

  const sumInsured = [50000, 100000, 250000, 500000];

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <div className="bg-[#272E7C] text-white h-[56px] flex items-center py-6 px-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-[25px] font-bold poppins">Recommended Plans for Your Trip</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="flex items-center gap-2 text-sm text-gray-600 mb-6">
          <ChevronLeft size={16} />
          <span>Home</span>
          <span>&gt;</span>
          <span>Select Insurance</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="lg:col-span-1">
            <div className="bg-white rounded-md border border-gray-200 p-4">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-[16px] font-semibold leading-tight">Thailand</h2>
                  <p className="text-[12px] text-gray-500">26 Dec 25 - 31 Jan Dec 25 | 1 Traveller</p>
                </div>
                <button className="bg-[#272E7C] hover:text-blue-700">
                  <Edit2 size={18} />
                </button>
              </div>

              <div className="border-t pt-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-red-50 rounded flex items-center justify-center flex-shrink-0">
                    <Shield className="text-red-500" size={20} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm mb-1">International Travel + Medical Insurance</h3>
                    <p className="text-[12px] text-gray-500">Comprehensive plans for travel trips, including medical coverage, trip delays and baggage coverage.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

        <div className="bg-white rounded-md border border-gray-200 p-4">
            <div className=" lg:grid-cols-2">
                <div className="bg-white rounded-md p-4">
                <h3 className="font-semibold mb-4">Choose plan for your Trip</h3>
                <span className="text-sm text-[#272E7C] mb-2 block">Sum Insured per Person</span>
                <div className="flex items-center gap-2 mb-4">
                    
                    <div className="flex gap-2">
                    {sumInsured.map((amount) => (
                        <button
                        key={amount}
                        className={`px-4 py-2 text-sm rounded ${
                            amount === 250000
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                        >
                        ₹{amount.toLocaleString()}
                        </button>
                    ))}
                    </div>
                </div>
                </div>
            </div>

            <div className="space-y-4">
              {plans.map((plan) => (
                <div key={plan.id} className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        {plan.id === 1 && (
                            <span className="bg-[#6B5AED] text-white text-[10px] px-2 py-[2px] rounded font-semibold">
                                RECOMMENDED
                            </span>
                            )}
                        <span className="bg-[#FCE7F3] text-[#E60076] text-[10px] px-2 py-[2px] rounded font-semibold">
                          INSURANCE
                        </span>
                      </div>
                      <div className="flex items-baseline gap-2 mb-2">
                        <span className="text-xl font-bold">₹{plan.price}k</span>
                        <span className="text-xl font-bold">+ OPD Travel Insurance</span>
                      </div>
                      <p className="text-[11px] text-gray-500"> Use wallet card to pay now</p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[12px]  text-[#4A5565]">Compare</span>
                      </div>
                      <div className="text-[12px]  text-[#4A5565] pt-3">You Pay</div>
                      <div className="flex items-baseline gap-1">
                        <span className="text-xs text-gray-400 line-through">₹{plan.originalPrice}</span>
                        <span className="text-xl font-bold text-black">₹{plan.price}</span>
                      </div>
                      <div className="text-[12px]  text-[#4A5565]">per person</div>
                    </div>
                  </div>

                  <button
                    onClick={onSelectPlan}
                    className="w-full bg-[#272E7C] hover:bg-[#1E2568] text-white py-[10px] rounded-md text-[13px] font-semibold mb-4"
                  >
                    BUY NOW
                  </button>

                  <div className="flex items-center gap-2 mb-3">
                    <Info size={16} className="text-blue-600" />
                    <span className="text-[12px] font-semibold text-[#272E7C]">{plan.provider}</span>
                    <span className="ml-auto text-blue-600 text-sm font-semibold">T&Cs</span>
                  </div>

                  <div className="grid grid-cols-4 gap-3 text-[12px]">
                    <div>
                      <div className="text-gray-600 mb-1">Medical Expenses</div>
                      <div className="font-semibold">{plan.medicalExpenses}</div>
                    </div>
                    <div>
                      <div className="text-gray-600 mb-1">Trip Cancellation</div>
                      <div className="font-semibold">{plan.tripCancellation}</div>
                    </div>
                    <div>
                      <div className="text-gray-600 mb-1">Baggage Loss</div>
                      <div className="font-semibold">{plan.baggageLoss}</div>
                    </div>
                  
                    <div>        
                        <button className="text-blue-600 font-medium mt-3 hover:underline">
                            {plan.benefits} More Benefits
                        </button>
                  </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}