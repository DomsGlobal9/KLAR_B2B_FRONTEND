import { Check, ChevronLeft } from 'lucide-react';

interface CoveragePlanProps {
  onContinue: () => void;
  onBack: () => void;
}

export default function CoveragePlan({ onContinue, onBack }: CoveragePlanProps) {
  const plans = [
    {
      id: 'basic',
      name: 'Basic Protection',
      price: 299,
      features: [
        { name: 'Flight Delay', detail: 'Up to ₹5,000 after +2 hours claim limit ₹10,000' },
        { name: 'Missed Connection', detail: 'Up to ₹5,000' },
        { name: 'Baggage Loss/Delay', detail: 'Up to ₹5,000' }
      ]
    },
    {
      id: 'standard',
      name: 'Standard Coverage',
      price: 599,
      recommended: true,
      features: [
        { name: 'Flight Delay', detail: 'Up to ₹10,000 after +2 hours claim limit ₹10,000' },
        { name: 'Missed Connection', detail: 'Up to ₹10,000' },
        { name: 'Missed Connection', detail: 'Up to ₹10,000' },
        { name: 'Baggage Loss/Delay', detail: 'Up to ₹10,000' },
        { name: 'Medical Emergency', detail: 'Up to ₹50,000' }
      ]
    },
    {
      id: 'premium',
      name: 'Premium Protection',
      price: 999,
      features: [
        { name: 'Flight Delay', detail: 'Up to ₹15,000 after +1 hour claim limit ₹20,000' },
        { name: 'Missed Connection', detail: 'Up to ₹20,000' },
        { name: 'Missed Connection', detail: 'Up to ₹20,000' },
        { name: 'Baggage Loss/Delay', detail: 'Up to ₹20,000' },
        { name: 'Medical Emergency', detail: 'Up to ₹1,00,000' }
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-[#272E7C] text-white py-6 px-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-xl font-semibold">Choose Your Coverage Plan</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="flex items-center gap-2 text-sm text-gray-600 mb-6">
          <ChevronLeft size={16} />
          <span>Home</span>
          <span>&gt;</span>
          <span>Select Insurance</span>
          <span>&gt;</span>
          <span>Add Traveller details</span>
          <span>&gt;</span>
          <span>Coverage Plan</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`bg-white rounded-lg shadow-sm overflow-hidden ${
                plan.recommended ? 'ring-2 ring-blue-600 relative' : ''
              }`}
            >
              {plan.recommended && (
                <div className="bg-[#272E7C] text-white text-center py-2 text-sm font-medium">
                  Most Popular
                </div>
              )}

              <div className="p-6">
                <h3 className="text-xl font-semibold mb-2">{plan.name}</h3>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-3xl font-bold">₹{plan.price}</span>
                  <span className="text-gray-600">/trip</span>
                </div>

                <div className="space-y-4 mb-8">
                  {plan.features.map((feature, index) => (
                    <div key={index} className="flex gap-3">
                      <Check size={20} className="text-green-600 flex-shrink-0 mt-0.5" />
                      <div className="text-sm">
                        <div className="font-medium text-gray-900">{feature.name}</div>
                        <div className="text-gray-600">{feature.detail}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  onClick={onContinue}
                  className={`w-full py-3 rounded font-medium ${
                    plan.recommended
                      ? 'bg-[#272E7C] hover:bg-blue-900 text-white'
                      : 'border border-[#272E7C] text-[#272E7C] hover:bg-blue-50'
                  }`}
                >
                  Select Plan
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-8">
          <button onClick={onBack} className="flex items-center gap-2 text-gray-600 text-sm mx-auto hover:text-gray-800">
            <ChevronLeft size={16} />
            Back to Traveller Details
          </button>
        </div>
      </div>
    </div>
  );
}
