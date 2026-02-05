import { useState } from 'react';
import { ChevronLeft, HelpCircle } from 'lucide-react';

interface ProtectionPlansProps {
  onContinue: () => void;
  onBack: () => void;
}

export default function ProtectionPlans({ onContinue ,onBack}: ProtectionPlansProps) {
  const [selectedProtections, setSelectedProtections] = useState<string[]>([]);

  const protectionOptions = [
    {
      id: 'weather',
      name: 'Weather-Related Delay Cover',
      description: '+799\nAdditional trip compensation up to 5k hours in delay due to weather',
      price: 799
    },
    {
      id: 'claim',
      name: 'Claim Processing',
      description: '+799\nGet your claims processed within 24 hours',
      price: 799
    },
    {
      id: 'airline',
      name: 'Airline Strike Protection',
      description: '+Cancel\nAccess to airport lounge during flight delay/cancellation due to airline strike',
      price: 0
    },
    {
      id: 'lounge',
      name: 'Lounge Access on Delay',
      description: '+Cancel\nAccess to airport lounge during flight delay/cancellation',
      price: 0
    }
  ];

  const toggleProtection = (id: string) => {
    setSelectedProtections(prev =>
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    );
  };

  const basePlanPrice = 299;
  const totalPrice = basePlanPrice +
    protectionOptions
      .filter(p => selectedProtections.includes(p.id))
      .reduce((sum, p) => sum + p.price, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-[#272E7C] text-white py-6 px-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-xl font-semibold">Protection Plans</h1>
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
          <span>&gt;</span>
          <span>Protection plan</span>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {protectionOptions.map((option) => (
              <div
                key={option.id}
                className={`bg-white rounded-lg shadow-sm p-6 border-2 cursor-pointer transition-all ${
                  selectedProtections.includes(option.id)
                    ? 'border-blue-600'
                    : 'border-transparent hover:border-gray-200'
                }`}
                onClick={() => toggleProtection(option.id)}
              >
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-semibold text-gray-900 pr-4">{option.name}</h3>
                  <input
                    type="checkbox"
                    checked={selectedProtections.includes(option.id)}
                    onChange={() => {}}
                    className="w-5 h-5 mt-1"
                  />
                </div>
                <p className="text-sm text-gray-600 whitespace-pre-line">{option.description}</p>
              </div>
            ))}
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
            <div className="flex items-start gap-3">
              <HelpCircle className="text-blue-600 flex-shrink-0 mt-1" size={24} />
              <div>
                <h3 className="font-semibold text-blue-900 mb-2">Need Assistance?</h3>
                <p className="text-sm text-blue-800 mb-3">
                  Our travel experts are available 24/7 to guide you through your selection
                </p>
                <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm font-medium">
                  Contact Support
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-4 pb-4 border-b">
              <span className="text-gray-700">Base Plan (Basic Protection):</span>
              <span className="font-semibold">₹{basePlanPrice}</span>
            </div>

            <div className="flex items-center justify-between mb-6">
              <span className="text-lg font-semibold">Total Premium</span>
              <span className="text-2xl font-bold text-blue-600">₹{totalPrice}</span>
            </div>

            <button onClick={onBack} className="text-blue-600 text-sm mb-4 hover:underline">Back</button>

            <button
              onClick={onContinue}
              className="w-full bg-[#272E7C] hover:bg-blue-900 text-white py-3 rounded font-medium"
            >
              Continue
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
