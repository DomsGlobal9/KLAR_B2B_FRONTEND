import { useState } from 'react';
import { ChevronLeft, Edit2, Check, ChevronDown, Plus } from 'lucide-react';

interface AddTravellersProps {
  onContinue: () => void;
}

export default function AddTravellers({ onContinue }: AddTravellersProps) {
  const [selectedTravellers, setSelectedTravellers] = useState<string[]>([]);
  const [mobileNumber, setMobileNumber] = useState('7702590686');
  const [email, setEmail] = useState('adityapanchadria@gmail.com');

  const savedTravellers = [
    { id: '1', name: 'Aditya singh', age: 'Male, 24Yrs, 31-10-2001' },
    { id: '2', name: 'Aditya Aditya', age: 'Male, 24Yrs, 31-10-2001' },
    { id: '3', name: 'Aditya panchadria', age: 'Male, DOB, 01-10-2001' }
  ];

  const toggleTraveller = (id: string) => {
    setSelectedTravellers(prev =>
      prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-[#272E7C] text-white py-6 px-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-xl font-semibold">Add Travellers</h1>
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
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-xl font-semibold mb-1">Thailand</h2>
                  <p className="text-sm text-gray-600">26 Dec 25 - 31 Dec 25 | 1 Traveller</p>
                </div>
                <button className="text-blue-600 hover:text-blue-700">
                  <Edit2 size={18} />
                </button>
              </div>

              <div className="border-t pt-4 mb-4">
                <div className="text-sm mb-1">INSURANCE</div>
                <div className="text-lg font-semibold mb-2">₹250k + OPD Travel Insurance</div>
                <div className="text-sm text-gray-600 mb-4">Sum insured: ₹ 2,50,000</div>
                <div className="flex items-baseline gap-2">
                  <span className="text-sm text-gray-600">Amount Due:</span>
                  <span className="text-xs text-gray-400 line-through">₹ 333</span>
                  <span className="text-xl font-bold">₹ 333</span>
                  <span className="text-blue-600 text-sm">T&Cs</span>
                </div>
              </div>

              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-start gap-2">
                  <Check className="text-green-600 mt-1 flex-shrink-0" size={20} />
                  <div>
                    <div className="font-semibold text-green-900 text-sm mb-1">Great Choice!</div>
                    <div className="text-xs text-green-800">
                      Valid for Thailand travel. OPD+ Medical Support insured in last two months
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="font-semibold mb-2">Traveller Details</h3>
              <p className="text-sm text-gray-600 mb-6">
                Choose traveller details between age of 6 months and 70 years
              </p>

              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-semibold">Saved Travellers</h4>
                  <span className="text-sm text-gray-600">{selectedTravellers.length}/3 Added</span>
                </div>

                <div className="space-y-3">
                  {savedTravellers.map((traveller) => (
                    <div
                      key={traveller.id}
                      className="flex items-center justify-between p-4 border border-gray-200 rounded hover:border-blue-300 cursor-pointer"
                      onClick={() => toggleTraveller(traveller.id)}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={selectedTravellers.includes(traveller.id)}
                          onChange={() => {}}
                          className="w-5 h-5"
                        />
                        <div>
                          <div className="font-medium">{traveller.name}</div>
                          <div className="text-sm text-gray-600">{traveller.age}</div>
                        </div>
                      </div>
                      <ChevronDown size={20} className="text-gray-400" />
                    </div>
                  ))}
                </div>

                <button className="flex items-center gap-2 text-blue-600 text-sm font-medium mt-4 hover:text-blue-700">
                  <Plus size={16} />
                  ADD ANOTHER TRAVELLER
                </button>
              </div>

              <div className="border-t pt-6">
                <h4 className="font-semibold mb-2">Primary Contact Details</h4>
                <p className="text-sm text-gray-600 mb-4">
                  All communication related to insurance and assistance will be sent to this contact.
                </p>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Mobile No.*</label>
                    <div className="flex">
                      <span className="inline-flex items-center px-3 bg-gray-100 border border-r-0 border-gray-300 rounded-l text-sm">
                        +91
                      </span>
                      <input
                        type="text"
                        value={mobileNumber}
                        onChange={(e) => setMobileNumber(e.target.value)}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-r focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Email ID*</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="text-xs text-gray-600 mb-4">
                  I declare and submit that I/we am/are residents between 18 months to 70 years of age. Journey originates in India & the nominee is not a carrier for insurance has been obtained from all travellers listed. Plan Definitions and terms and conditions published on our website are acceptable to me.
                </div>

                <div className="text-xs text-gray-500 mb-6">
                  Mahindra Trip Benefits disclaims information or any claim whatsoever required on medical, including but not limited to, pre-existing medical conditions or fitness of any particular purpose. It is travel and death proceeding medical conditions or fitness for a particular purpose with the terms shall continue to be platform.
                </div>

                <button
                  onClick={() => {
                        console.log('BUY FOR clicked');
                        onContinue();
                    }}
                  className="w-full bg-[#272E7C] hover:bg-[#272E7C] text-white py-3 rounded font-medium"
                >
                  BUY FOR ₹ 333
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
