// components/InflightMeals.tsx
import React, { useState } from 'react';

interface InflightMealsProps {
  onAddMeal?: (mealName: string, price: string) => void;
  onViewMenu?: () => void; // Add this prop
  price?: string;
}

interface MealOption {
  id: string;
  name: string;
  price: string;
}

const MobileInflightMeals: React.FC<InflightMealsProps> = ({ 
  onAddMeal,
  onViewMenu,
  price = '₹350'
}) => {
  const [selectedMeals, setSelectedMeals] = useState<string[]>([]);

  const mealOptions: MealOption[] = [
    { id: 'pizza', name: 'Pizza', price: '2730' },
    { id: 'burger', name: 'Burger', price: '2730' },
    { id: 'biryani', name: 'Biryani', price: '2730' },
    { id: 'sandwich', name: 'Sandwich', price: '2730' }
  ];

  const handleAddMeal = (meal: MealOption) => {
    if (selectedMeals.includes(meal.id)) {
      setSelectedMeals(prev => prev.filter(id => id !== meal.id));
    } else {
      setSelectedMeals(prev => [...prev, meal.id]);
      onAddMeal?.(meal.name, meal.price);
    }
  };

  const isMealSelected = (mealId: string) => {
    return selectedMeals.includes(mealId);
  };

  return (
    <div>
      <h3 className="text-lg font-bold text-gray-800 mb-2">In-flight Meals</h3>
      <p className="text-sm text-gray-600 mb-4">
        Gourmet meals and snacks prepared by our curated kitchen.
      </p>

      {/* View Menu Button */}
      {onViewMenu && (
        <div className="flex items-center justify-between mb-4">
          <span className="text-2xl font-bold text-[#EF4444]">From {price}</span>
          <button 
            onClick={onViewMenu}
            className="bg-[#001B85] hover:bg-blue-900 text-white px-6 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            View Menu
          </button>
        </div>
      )}

      {/* Meal Options List */}
      <div className="space-y-3">
        {mealOptions.map((meal) => (
          <div
            key={meal.id}
            className={`flex items-center justify-between p-4 rounded-xl border transition-all duration-200 ${
              isMealSelected(meal.id)
                ? 'border-[#001B85] bg-blue-50'
                : 'border-[#E7E2D9] bg-white hover:border-[#001B85]'
            }`}
          >
            <span className="text-base font-semibold text-gray-800">
              {meal.name}
            </span>
            <div className="flex items-center space-x-4">
              <span className="text-sm font-bold text-gray-800">
                INR {meal.price}
              </span>
              <button
                onClick={() => handleAddMeal(meal)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  isMealSelected(meal.id)
                    ? 'bg-[#7F0909] text-white border border-[#ECBDBD]'
                    : 'border border-[#ECBDBD] text-[#7F0909] bg-white hover:bg-[#ECBDBD] hover:text-white'
                }`}
              >
                {isMealSelected(meal.id) ? 'ADDED ✓' : '+ ADD'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Selected Meals Summary */}
      {selectedMeals.length > 0 && (
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-sm text-green-700">
            ✓ {selectedMeals.length} meal{selectedMeals.length > 1 ? 's' : ''} selected
          </p>
          <div className="flex flex-wrap gap-2 mt-1">
            {selectedMeals.map(id => {
              const meal = mealOptions.find(m => m.id === id);
              return meal ? (
                <span key={id} className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                  {meal.name} (INR {meal.price})
                </span>
              ) : null;
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default MobileInflightMeals;