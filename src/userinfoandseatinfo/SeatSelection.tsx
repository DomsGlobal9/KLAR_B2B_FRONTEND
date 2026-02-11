import React from "react";
import { useState, useEffect } from 'react';
import { Plane, Hotel, FileText, Shield, User, ArmchairIcon as SeatIcon, Package, Utensils } from 'lucide-react';
import { getMealPricing, getBaggagePricing, getClassPricing, type MealPricing, type BaggagePricing } from '../services/addonsPricing';

interface SeatSelectionProps {
    onBack?: () => void;
    onContinue?: () => void;
}

interface Seat {
    id: string;
    row: number;
    column: string;
    status: 'available' | 'booked' | 'blocked' | 'free' | 'selected';
    price?: number;
}

export default function SeatSelection({ onBack, onContinue }: SeatSelectionProps) {
    const [activeMainTab, setActiveMainTab] = useState('flights');
    const [activeSubTab, setActiveSubTab] = useState<'seat' | 'baggage' | 'meal'>('meal');
    const [selectedClass, setSelectedClass] = useState<'economy' | 'business' | 'first'>('economy');
    const [selectedSeat, setSelectedSeat] = useState<string>('AE-205');
    const [selectedMeals, setSelectedMeals] = useState<string[]>([]);
    const [selectedBaggage, setSelectedBaggage] = useState<string[]>([]);
    const [additionalMarkup, setAdditionalMarkup] = useState(0);

    // Dynamic pricing from API
    const [mealOptions, setMealOptions] = useState<MealPricing[]>([]);
    const [baggageOptions, setBaggageOptions] = useState<BaggagePricing[]>([]);


    // Timer state - 10 minutes countdown (continuing from previous page)
    const [timeLeft, setTimeLeft] = useState(10 * 60); // 10 minutes in seconds

    // Countdown timer effect
    useEffect(() => {
        if (timeLeft <= 0) return;

        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [timeLeft]);

    // Format time as MM:SS
    const formatTime = (seconds: number): string => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    // Load pricing when class changes
    useEffect(() => {
        const loadPricing = async () => {
            try {
                const [meals, baggage] = await Promise.all([
                    getMealPricing(selectedClass),
                    getBaggagePricing(selectedClass),
                ]);
                setMealOptions(meals);
                setBaggageOptions(baggage);
            } catch (error) {
                console.error('Failed to load pricing:', error);
            }
        };

        loadPricing();
        // Clear selections when class changes
        setSelectedMeals([]);
        setSelectedBaggage([]);
    }, [selectedClass]);

    const currentStep = 3; // Seat & Meal step

    const steps = [
        { id: 1, name: 'Flights', completed: true },
        { id: 2, name: 'Traveller Information', completed: true },
        { id: 3, name: 'Seat & Meal', completed: false },
        { id: 4, name: 'Payment method', completed: false },
        { id: 5, name: 'Booking Confirmed', completed: false },
    ];

    // Generate seat map
    const generateSeats = (): Seat[] => {
        const seats: Seat[] = [];
        const rows = 20;
        const columns = ['A', 'B', 'C', 'D', 'E', 'F'];

        for (let row = 1; row <= rows; row++) {
            for (const col of columns) {
                let status: Seat['status'] = 'available';

                // Randomly assign statuses for demo
                const rand = Math.random();
                if (row === 7 && (col === 'B' || col === 'C')) {
                    status = 'selected';
                } else if (rand < 0.2) {
                    status = 'booked';
                } else if (rand < 0.25) {
                    status = 'blocked';
                } else if (rand < 0.3) {
                    status = 'free';
                }

                seats.push({
                    id: `${row}${col}`,
                    row,
                    column: col,
                    status,
                    price: status === 'free' ? 0 : 500,
                });
            }
        }

        return seats;
    };

    const [seats] = useState<Seat[]>(generateSeats());

    const handleSeatClick = (seat: Seat) => {
        if (seat.status === 'available' || seat.status === 'free') {
            setSelectedSeat(`${seat.row}${seat.column}`);
        }
    };

    const toggleMeal = (mealId: string) => {
        setSelectedMeals(prev =>
            prev.includes(mealId)
                ? prev.filter(id => id !== mealId)
                : [...prev, mealId]
        );
    };

    const toggleBaggage = (baggageId: string) => {
        setSelectedBaggage(prev =>
            prev.includes(baggageId)
                ? prev.filter(id => id !== baggageId)
                : [...prev, baggageId]
        );
    };

    const calculateTotal = () => {
        const classPricing = getClassPricing();
        const baseFare = selectedClass === 'economy' ? classPricing.economy.baseFare :
            selectedClass === 'business' ? classPricing.business.baseFare :
                classPricing.first.baseFare;

        // Calculate meal costs
        let mealCost = 0;
        selectedMeals.forEach(mealId => {
            const meal = mealOptions.find(m => m.id === mealId);
            if (meal) {
                const price = selectedClass === 'economy' ? meal.economyPrice :
                    selectedClass === 'business' ? meal.businessPrice :
                        meal.firstClassPrice;
                mealCost += price;
            }
        });

        // Calculate baggage costs
        let baggageCost = 0;
        selectedBaggage.forEach(bagId => {
            const bag = baggageOptions.find(b => b.id === bagId);
            if (bag) {
                const price = selectedClass === 'economy' ? bag.economyPrice :
                    selectedClass === 'business' ? bag.businessPrice :
                        bag.firstClassPrice;
                baggageCost += price;
            }
        });

        const taxes = 1503;
        const commission = 210.67;
        const commissionTax = 4.21;

        return baseFare + mealCost + baggageCost + taxes + commission + commissionTax + additionalMarkup;
    };

    const getSeatColor = (status: Seat['status']) => {
        switch (status) {
            case 'selected':
                return 'bg-green-500 text-white';
            case 'available':
                return 'bg-white border border-gray-300 hover:bg-gray-100';
            case 'booked':
                return 'bg-blue-500 text-white cursor-not-allowed';
            case 'blocked':
                return 'bg-gray-400 text-white cursor-not-allowed';
            case 'free':
                return 'bg-teal-400 text-white';
            default:
                return 'bg-white border border-gray-300';
        }
    };

    const handleContinue = () => {
        // Save seat/meal/baggage selections
        sessionStorage.setItem('seatSelection', JSON.stringify({
            seat: selectedSeat,
            meals: selectedMeals,
            baggage: selectedBaggage,
            class: selectedClass,
        }));

        onContinue?.();
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-8">
                            <h1 className="text-2xl font-bold text-blue-600">Klar</h1>
                            <nav className="flex gap-6">
                                <button
                                    onClick={() => setActiveMainTab('flights')}
                                    className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${activeMainTab === 'flights' ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50'
                                        }`}
                                >
                                    <Plane className="w-4 h-4" />
                                    <span className="text-sm font-medium">Flights</span>
                                </button>
                                <button
                                    onClick={() => setActiveMainTab('hotels')}
                                    className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${activeMainTab === 'hotels' ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50'
                                        }`}
                                >
                                    <Hotel className="w-4 h-4" />
                                    <span className="text-sm font-medium">Hotels</span>
                                </button>
                                <button
                                    onClick={() => setActiveMainTab('visa')}
                                    className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${activeMainTab === 'visa' ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50'
                                        }`}
                                >
                                    <FileText className="w-4 h-4" />
                                    <span className="text-sm font-medium">Visa</span>
                                </button>
                                <button
                                    onClick={() => setActiveMainTab('insurance')}
                                    className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${activeMainTab === 'insurance' ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50'
                                        }`}
                                >
                                    <Shield className="w-4 h-4" />
                                    <span className="text-sm font-medium">Insurance</span>
                                </button>
                            </nav>
                        </div>
                        <button className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center">
                            <User className="w-5 h-5 text-white" />
                        </button>
                    </div>
                </div>
            </header>

            {/* Progress Steps */}
            <div className="bg-white border-b border-gray-200 py-6">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="flex items-center justify-between">
                        {steps.map((step, index) => (
                            <div key={step.id} className="flex items-center flex-1">
                                <div className="flex flex-col items-center flex-1">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${step.id < currentStep ? 'bg-orange-500 text-white' :
                                        step.id === currentStep ? 'bg-orange-500 text-white' :
                                            'bg-gray-200 text-gray-600'
                                        }`}>
                                        {step.id < currentStep ? '✓' : step.id}
                                    </div>
                                    <span className={`text-xs mt-2 text-center ${step.id === currentStep ? 'text-gray-900 font-semibold' : 'text-gray-600'
                                        }`}>
                                        {step.name}
                                    </span>
                                </div>
                                {index < steps.length - 1 && (
                                    <div className={`flex-1 h-1 mx-2 ${step.id < currentStep ? 'bg-orange-500' : 'bg-gray-200'
                                        }`} />
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-6 py-6">
                <div className="flex gap-6">
                    {/* Left Side - Selection Area */}
                    <div className="flex-1">
                        {/* Back Button */}
                        {onBack && (
                            <button
                                onClick={onBack}
                                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                </svg>
                                <span className="font-medium">Back to Traveller Info</span>
                            </button>
                        )}

                        {/* Sub Tabs */}
                        <div className="flex items-center gap-6 mb-6">
                            <button
                                onClick={() => setActiveSubTab('seat')}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${activeSubTab === 'seat' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-600'
                                    }`}
                            >
                                <SeatIcon className="w-5 h-5" />
                                Seat
                            </button>
                            <button
                                onClick={() => setActiveSubTab('baggage')}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${activeSubTab === 'baggage' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-600'
                                    }`}
                            >
                                <Package className="w-5 h-5" />
                                Baggage
                            </button>
                            <button
                                onClick={() => setActiveSubTab('meal')}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${activeSubTab === 'meal' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-600'
                                    }`}
                            >
                                <Utensils className="w-5 h-5" />
                                Meal
                            </button>

                            <button className="ml-auto text-blue-600 hover:text-blue-700 text-sm font-medium">
                                Skip to Payment &gt;
                            </button>
                        </div>

                        {/* Class Selection */}
                        <div className="flex gap-3 mb-6">
                            <button
                                onClick={() => setSelectedClass('economy')}
                                className={`px-6 py-2 rounded-full font-medium transition-colors ${selectedClass === 'economy'
                                    ? 'bg-blue-900 text-white'
                                    : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                                    }`}
                            >
                                Economy Class
                            </button>
                            <button
                                onClick={() => setSelectedClass('business')}
                                className={`px-6 py-2 rounded-full font-medium transition-colors ${selectedClass === 'business'
                                    ? 'bg-blue-900 text-white'
                                    : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                                    }`}
                            >
                                Business Class
                            </button>
                            <button
                                onClick={() => setSelectedClass('first')}
                                className={`px-6 py-2 rounded-full font-medium transition-colors ${selectedClass === 'first'
                                    ? 'bg-blue-900 text-white'
                                    : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                                    }`}
                            >
                                First Class
                            </button>
                        </div>

                        {/* Content Area */}
                        <div className="bg-white rounded-lg shadow-sm p-6">
                            {/* Meal Tab */}
                            {activeSubTab === 'meal' && (
                                <div className="space-y-3">
                                    {mealOptions.map((meal) => (
                                        <div
                                            key={meal.id}
                                            className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                                                    <Utensils className="w-6 h-6 text-blue-600" />
                                                </div>
                                                <div>
                                                    <div className="font-semibold text-gray-900">{meal.name}</div>
                                                    <div className="text-sm text-gray-600">
                                                        INR {selectedClass === 'economy' ? meal.economyPrice :
                                                            selectedClass === 'business' ? meal.businessPrice :
                                                                meal.firstClassPrice}
                                                        {selectedClass !== 'economy' && (selectedClass === 'business' ? meal.businessPrice : meal.firstClassPrice) === 0 &&
                                                            <span className="ml-2 text-green-600 font-semibold">Included</span>
                                                        }
                                                    </div>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => toggleMeal(meal.id)}
                                                className={`px-6 py-2 rounded-lg font-medium transition-colors ${selectedMeals.includes(meal.id)
                                                    ? 'bg-green-600 text-white'
                                                    : 'bg-white border-2 border-orange-500 text-orange-500 hover:bg-orange-50'
                                                    }`}
                                            >
                                                {selectedMeals.includes(meal.id) ? '✓ ADDED' : '+ ADD'}
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Baggage Tab */}
                            {activeSubTab === 'baggage' && (
                                <div className="space-y-3">
                                    {baggageOptions.map((baggage) => (
                                        <div
                                            key={baggage.id}
                                            className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                                                    <Package className="w-6 h-6 text-orange-600" />
                                                </div>
                                                <div>
                                                    <div className="font-semibold text-gray-900">{baggage.weight}</div>
                                                    <div className="text-sm text-gray-600">
                                                        INR {selectedClass === 'economy' ? baggage.economyPrice :
                                                            selectedClass === 'business' ? baggage.businessPrice :
                                                                baggage.firstClassPrice}
                                                        {selectedClass !== 'economy' && (selectedClass === 'business' ? baggage.businessPrice : baggage.firstClassPrice) === 0 &&
                                                            <span className="ml-2 text-green-600 font-semibold">Included</span>
                                                        }
                                                    </div>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => toggleBaggage(baggage.id)}
                                                className={`px-6 py-2 rounded-lg font-medium transition-colors ${selectedBaggage.includes(baggage.id)
                                                    ? 'bg-green-600 text-white'
                                                    : 'bg-white border-2 border-orange-500 text-orange-500 hover:bg-orange-50'
                                                    }`}
                                            >
                                                {selectedBaggage.includes(baggage.id) ? '✓ ADDED' : '+ ADD'}
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Seat Tab */}
                            {activeSubTab === 'seat' && (
                                <div>
                                    <div className="mb-6 flex items-center justify-between">
                                        <div className="text-sm text-gray-600">
                                            <span className="font-semibold">BOM</span> - <span className="font-semibold">AMD</span>
                                        </div>
                                        <div className="text-sm text-gray-600">
                                            Flight: <span className="font-semibold">{selectedSeat.split('-')[0]}-{selectedSeat.split('-')[1] || '2915'}</span>
                                        </div>
                                    </div>

                                    {/* Seat Map */}
                                    <div className="bg-blue-50 p-6 rounded-lg">
                                        <div className="grid grid-cols-6 gap-2 max-w-md mx-auto">
                                            {seats.slice(0, 120).map((seat) => (
                                                <button
                                                    key={seat.id}
                                                    onClick={() => handleSeatClick(seat)}
                                                    disabled={seat.status === 'booked' || seat.status === 'blocked'}
                                                    className={`
                            w-10 h-10 rounded text-xs font-semibold flex items-center justify-center
                            transition-all
                            ${getSeatColor(seat.status)}
                          `}
                                                    title={`${seat.row}${seat.column} - ${seat.status}`}
                                                >
                                                    {seat.row}{seat.column}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Side - Summary and Legend */}
                    <div className="w-96">
                        {/* Selected Seat Display */}
                        <div className="bg-white rounded-lg shadow-sm p-6 mb-4">
                            <div className="text-center">
                                <div className="text-4xl font-bold text-blue-900 mb-2">{selectedSeat}</div>
                                <div className="text-sm text-gray-600">Selected Seat</div>
                            </div>
                        </div>

                        {/* Seat Type Legend */}
                        <div className="bg-white rounded-lg shadow-sm p-6 mb-4">
                            <div className="flex items-center gap-2 mb-3">
                                <SeatIcon className="w-5 h-5 text-gray-700" />
                                <h3 className="font-semibold text-gray-900">Seat Type</h3>
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center gap-3">
                                    <div className="w-6 h-6 bg-green-500 rounded"></div>
                                    <span className="text-sm text-gray-700">Selected</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-6 h-6 bg-white border border-gray-300 rounded"></div>
                                    <span className="text-sm text-gray-700">Available</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-6 h-6 bg-blue-500 rounded"></div>
                                    <span className="text-sm text-gray-700">Booked</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-6 h-6 bg-gray-400 rounded"></div>
                                    <span className="text-sm text-gray-700">Blocked</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-6 h-6 bg-teal-400 rounded"></div>
                                    <span className="text-sm text-gray-700">Free</span>
                                </div>
                            </div>
                        </div>

                        {/* Price Information */}
                        <div className="bg-white rounded-lg shadow-sm p-6 sticky top-24">
                            <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
                                <span className="text-sm text-gray-600">Time Left:</span>
                                <span className={`text-sm font-semibold ${timeLeft < 120 ? 'text-red-600' : 'text-orange-600'}`}>
                                    {formatTime(timeLeft)}
                                </span>
                            </div>

                            <h3 className="text-lg font-bold text-gray-900 mb-4">Price Information</h3>

                            <div className="space-y-3 mb-4">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-600">Base Fare ({selectedClass.charAt(0).toUpperCase() + selectedClass.slice(1)})</span>
                                    <span className="text-gray-900">
                                        INR {(selectedClass === 'economy' ? getClassPricing().economy.baseFare :
                                            selectedClass === 'business' ? getClassPricing().business.baseFare :
                                                getClassPricing().first.baseFare).toFixed(2)}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-600">Seat / Meal / Extra Baggage</span>
                                    <span className="text-gray-900">
                                        INR {(() => {
                                            let total = 0;
                                            selectedMeals.forEach(mealId => {
                                                const meal = mealOptions.find(m => m.id === mealId);
                                                if (meal) {
                                                    total += selectedClass === 'economy' ? meal.economyPrice :
                                                        selectedClass === 'business' ? meal.businessPrice :
                                                            meal.firstClassPrice;
                                                }
                                            });
                                            selectedBaggage.forEach(bagId => {
                                                const bag = baggageOptions.find(b => b.id === bagId);
                                                if (bag) {
                                                    total += selectedClass === 'economy' ? bag.economyPrice :
                                                        selectedClass === 'business' ? bag.businessPrice :
                                                            bag.firstClassPrice;
                                                }
                                            });
                                            return total.toFixed(2);
                                        })()}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-600">Insurance</span>
                                    <span className="text-gray-900">INR 0.00</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-600">Taxes & Fees</span>
                                    <span className="text-gray-900">INR 1503</span>
                                </div>
                            </div>

                            <div className="border-t border-gray-200 pt-4 mb-4">
                                <h4 className="text-sm font-semibold text-gray-900 mb-3">Markup</h4>
                                <div className="space-y-3">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-600">Commission</span>
                                        <span className="text-gray-900">INR 210.67</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-600">Commission TDS</span>
                                        <span className="text-gray-900">INR 4.21</span>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="flex items-center gap-2">
                                            <input type="radio" name="markup" className="w-4 h-4" defaultChecked />
                                            <span className="text-sm text-gray-700">Additional Markup</span>
                                        </label>
                                        <label className="flex items-center gap-2">
                                            <input type="radio" name="markup" className="w-4 h-4" />
                                            <span className="text-sm text-gray-700">Additional Discount</span>
                                        </label>
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => setAdditionalMarkup(Math.max(0, additionalMarkup - 1))}
                                                className="w-8 h-8 rounded border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                                            >
                                                -
                                            </button>
                                            <input
                                                type="number"
                                                value={additionalMarkup}
                                                onChange={(e) => setAdditionalMarkup(Number(e.target.value))}
                                                className="flex-1 px-3 py-2 border border-gray-300 rounded text-center"
                                            />
                                            <button
                                                onClick={() => setAdditionalMarkup(additionalMarkup + 1)}
                                                className="w-8 h-8 rounded border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="border-t border-gray-200 pt-4">
                                <div className="flex justify-between items-center mb-6">
                                    <span className="text-lg font-bold text-gray-900">Total Amount</span>
                                    <span className="text-2xl font-bold text-blue-600">INR {calculateTotal().toFixed(2)}</span>
                                </div>

                                <button
                                    onClick={handleContinue}
                                    className="w-full bg-blue-900 hover:bg-blue-800 text-white py-4 rounded-lg font-semibold text-lg transition-colors"
                                >
                                    Continue
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
