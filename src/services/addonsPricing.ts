// Add-ons Pricing API Service
// Can integrate with external APIs or use mock data

interface MealPricing {
    id: string;
    name: string;
    category: 'veg' | 'non-veg' | 'beverage' | 'snack';
    basePrice: number;
    economyPrice: number;
    businessPrice: number;
    firstClassPrice: number;
    description: string;
}

interface BaggagePricing {
    id: string;
    weight: string;
    weightKg: number;
    economyPrice: number;
    businessPrice: number;
    firstClassPrice: number;
    description: string;
}

interface SeatPricing {
    id: string;
    seatType: 'standard' | 'extra-legroom' | 'window' | 'aisle' | 'premium';
    economyPrice: number;
    businessPrice: number;
    firstClassPrice: number;
    description: string;
}

interface ClassUpgradePricing {
    economy: {
        baseFare: number;
        mealIncluded: boolean;
        baggageIncluded: number; // in kg
        seatSelectionFee: number;
    };
    business: {
        baseFare: number;
        mealIncluded: boolean;
        baggageIncluded: number;
        seatSelectionFee: number;
        upgradeFromEconomy: number;
    };
    first: {
        baseFare: number;
        mealIncluded: boolean;
        baggageIncluded: number;
        seatSelectionFee: number;
        upgradeFromEconomy: number;
        upgradeFromBusiness: number;
    };
}

// Mock data - In production, this would come from external API
const MEAL_PRICING: MealPricing[] = [
    {
        id: 'pizza',
        name: 'Margherita Pizza',
        category: 'veg',
        basePrice: 450,
        economyPrice: 450,
        businessPrice: 0, // Included
        firstClassPrice: 0, // Included
        description: 'Fresh tomato, mozzarella, basil',
    },
    {
        id: 'burger',
        name: 'Chicken Burger',
        category: 'non-veg',
        basePrice: 380,
        economyPrice: 380,
        businessPrice: 0,
        firstClassPrice: 0,
        description: 'Grilled chicken patty with lettuce',
    },
    {
        id: 'biryani',
        name: 'Hyderabadi Biryani',
        category: 'non-veg',
        basePrice: 520,
        economyPrice: 520,
        businessPrice: 0,
        firstClassPrice: 0,
        description: 'Aromatic basmati rice with spiced chicken',
    },
    {
        id: 'sandwich',
        name: 'Veg Club Sandwich',
        category: 'veg',
        basePrice: 320,
        economyPrice: 320,
        businessPrice: 0,
        firstClassPrice: 0,
        description: 'Multi-layered with fresh vegetables',
    },
    {
        id: 'pasta',
        name: 'Penne Pasta',
        category: 'veg',
        basePrice: 410,
        economyPrice: 410,
        businessPrice: 0,
        firstClassPrice: 0,
        description: 'Creamy penne in white sauce',
    },
    {
        id: 'beverages',
        name: 'Premium Beverages',
        category: 'beverage',
        basePrice: 150,
        economyPrice: 150,
        businessPrice: 0,
        firstClassPrice: 0,
        description: 'Choice of soft drinks, juice, or coffee',
    },
];

const BAGGAGE_PRICING: BaggagePricing[] = [
    {
        id: 'bag-3kg',
        weight: '3 KG',
        weightKg: 3,
        economyPrice: 850,
        businessPrice: 0, // Included in ticket
        firstClassPrice: 0,
        description: 'Additional 3kg checked baggage',
    },
    {
        id: 'bag-5kg',
        weight: '5 KG',
        weightKg: 5,
        economyPrice: 1200,
        businessPrice: 0,
        firstClassPrice: 0,
        description: 'Additional 5kg checked baggage',
    },
    {
        id: 'bag-10kg',
        weight: '10 KG',
        weightKg: 10,
        economyPrice: 2100,
        businessPrice: 850,
        firstClassPrice: 0,
        description: 'Additional 10kg checked baggage',
    },
    {
        id: 'bag-15kg',
        weight: '15 KG',
        weightKg: 15,
        economyPrice: 2950,
        businessPrice: 1500,
        firstClassPrice: 0,
        description: 'Additional 15kg checked baggage',
    },
    {
        id: 'bag-20kg',
        weight: '20 KG',
        weightKg: 20,
        economyPrice: 3800,
        businessPrice: 2200,
        firstClassPrice: 850,
        description: 'Additional 20kg checked baggage',
    },
    {
        id: 'bag-25kg',
        weight: '25 KG',
        weightKg: 25,
        economyPrice: 4500,
        businessPrice: 2800,
        firstClassPrice: 1200,
        description: 'Additional 25kg checked baggage',
    },
];

const SEAT_PRICING: SeatPricing[] = [
    {
        id: 'standard',
        seatType: 'standard',
        economyPrice: 0,
        businessPrice: 0,
        firstClassPrice: 0,
        description: 'Standard seat selection',
    },
    {
        id: 'extra-legroom',
        seatType: 'extra-legroom',
        economyPrice: 800,
        businessPrice: 0,
        firstClassPrice: 0,
        description: 'Extra legroom seats (Exit rows)',
    },
    {
        id: 'window-preferred',
        seatType: 'window',
        economyPrice: 300,
        businessPrice: 0,
        firstClassPrice: 0,
        description: 'Preferred window seat',
    },
    {
        id: 'aisle-preferred',
        seatType: 'aisle',
        economyPrice: 300,
        businessPrice: 0,
        firstClassPrice: 0,
        description: 'Preferred aisle seat',
    },
    {
        id: 'premium',
        seatType: 'premium',
        economyPrice: 1500,
        businessPrice: 500,
        firstClassPrice: 0,
        description: 'Premium seat with extra comfort',
    },
];

const CLASS_PRICING: ClassUpgradePricing = {
    economy: {
        baseFare: 10284.72,
        mealIncluded: false,
        baggageIncluded: 15, // 15kg
        seatSelectionFee: 300,
    },
    business: {
        baseFare: 25500.0,
        mealIncluded: true,
        baggageIncluded: 30, // 30kg
        seatSelectionFee: 0,
        upgradeFromEconomy: 15215.28,
    },
    first: {
        baseFare: 45000.0,
        mealIncluded: true,
        baggageIncluded: 40, // 40kg
        seatSelectionFee: 0,
        upgradeFromEconomy: 34715.28,
        upgradeFromBusiness: 19500.0,
    },
};

// API Cache
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

/**
 * Fetch meal pricing from external API or use fallback
 */
export async function getMealPricing(
    flightClass: 'economy' | 'business' | 'first' = 'economy'
): Promise<MealPricing[]> {
    const cacheKey = `meals-${flightClass}`;
    const cached = cache.get(cacheKey);

    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
        return cached.data;
    }

    try {
        // Try to fetch from external API if configured
        const apiUrl = import.meta.env.VITE_ADDONS_API_URL;

        if (apiUrl) {
            const response = await fetch(`${apiUrl}/meals?class=${flightClass}`, {
                headers: {
                    'Authorization': `Bearer ${import.meta.env.VITE_ADDONS_API_KEY || ''}`,
                },
            });

            if (response.ok) {
                const data = await response.json();
                cache.set(cacheKey, { data, timestamp: Date.now() });
                return data;
            }
        }
    } catch (error) {
        console.warn('Failed to fetch meal pricing from API, using fallback data:', error);
    }

    // Fallback to mock data
    const pricedMeals = MEAL_PRICING.map(meal => ({
        ...meal,
        currentPrice: flightClass === 'economy' ? meal.economyPrice :
            flightClass === 'business' ? meal.businessPrice :
                meal.firstClassPrice,
    }));

    cache.set(cacheKey, { data: pricedMeals, timestamp: Date.now() });
    return pricedMeals as any;
}

/**
 * Fetch baggage pricing from external API or use fallback
 */
export async function getBaggagePricing(
    flightClass: 'economy' | 'business' | 'first' = 'economy'
): Promise<BaggagePricing[]> {
    const cacheKey = `baggage-${flightClass}`;
    const cached = cache.get(cacheKey);

    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
        return cached.data;
    }

    try {
        const apiUrl = import.meta.env.VITE_ADDONS_API_URL;

        if (apiUrl) {
            const response = await fetch(`${apiUrl}/baggage?class=${flightClass}`, {
                headers: {
                    'Authorization': `Bearer ${import.meta.env.VITE_ADDONS_API_KEY || ''}`,
                },
            });

            if (response.ok) {
                const data = await response.json();
                cache.set(cacheKey, { data, timestamp: Date.now() });
                return data;
            }
        }
    } catch (error) {
        console.warn('Failed to fetch baggage pricing from API, using fallback data:', error);
    }

    // Fallback to mock data
    const pricedBaggage = BAGGAGE_PRICING.map(bag => ({
        ...bag,
        currentPrice: flightClass === 'economy' ? bag.economyPrice :
            flightClass === 'business' ? bag.businessPrice :
                bag.firstClassPrice,
    }));

    cache.set(cacheKey, { data: pricedBaggage, timestamp: Date.now() });
    return pricedBaggage as any;
}

/**
 * Fetch seat pricing from external API or use fallback
 */
export async function getSeatPricing(
    flightClass: 'economy' | 'business' | 'first' = 'economy'
): Promise<SeatPricing[]> {
    const cacheKey = `seats-${flightClass}`;
    const cached = cache.get(cacheKey);

    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
        return cached.data;
    }

    try {
        const apiUrl = import.meta.env.VITE_ADDONS_API_URL;

        if (apiUrl) {
            const response = await fetch(`${apiUrl}/seats?class=${flightClass}`, {
                headers: {
                    'Authorization': `Bearer ${import.meta.env.VITE_ADDONS_API_KEY || ''}`,
                },
            });

            if (response.ok) {
                const data = await response.json();
                cache.set(cacheKey, { data, timestamp: Date.now() });
                return data;
            }
        }
    } catch (error) {
        console.warn('Failed to fetch seat pricing from API, using fallback data:', error);
    }

    // Fallback to mock data
    const pricedSeats = SEAT_PRICING.map(seat => ({
        ...seat,
        currentPrice: flightClass === 'economy' ? seat.economyPrice :
            flightClass === 'business' ? seat.businessPrice :
                seat.firstClassPrice,
    }));

    cache.set(cacheKey, { data: pricedSeats, timestamp: Date.now() });
    return pricedSeats as any;
}

/**
 * Get class pricing and upgrade costs
 */
export function getClassPricing(): ClassUpgradePricing {
    return CLASS_PRICING;
}

/**
 * Calculate total add-ons cost
 */
export function calculateAddonsCost(
    selectedMeals: string[],
    selectedBaggage: string[],
    seatType: string,
    flightClass: 'economy' | 'business' | 'first'
): number {
    let total = 0;

    // Meal costs
    selectedMeals.forEach(mealId => {
        const meal = MEAL_PRICING.find(m => m.id === mealId);
        if (meal) {
            total += flightClass === 'economy' ? meal.economyPrice :
                flightClass === 'business' ? meal.businessPrice :
                    meal.firstClassPrice;
        }
    });

    // Baggage costs
    selectedBaggage.forEach(bagId => {
        const bag = BAGGAGE_PRICING.find(b => b.id === bagId);
        if (bag) {
            total += flightClass === 'economy' ? bag.economyPrice :
                flightClass === 'business' ? bag.businessPrice :
                    bag.firstClassPrice;
        }
    });

    // Seat costs
    const seat = SEAT_PRICING.find(s => s.id === seatType);
    if (seat) {
        total += flightClass === 'economy' ? seat.economyPrice :
            flightClass === 'business' ? seat.businessPrice :
                seat.firstClassPrice;
    }

    return total;
}

export type { MealPricing, BaggagePricing, SeatPricing, ClassUpgradePricing };
