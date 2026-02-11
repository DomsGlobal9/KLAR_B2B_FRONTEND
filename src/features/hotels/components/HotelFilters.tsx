import React from "react";
import { useState } from 'react';
import { FaSearch } from 'react-icons/fa';

interface HotelFiltersProps {
    onFilterChange?: (filters: FilterState) => void;
}

export interface FilterState {
    starRatings: number[];
    priceRange: [number, number];
    mealTypes: string[];
    propertyTypes: string[];
    amenities: string[];
}

const HotelFilters = ({ onFilterChange }: HotelFiltersProps) => {
    const [filters, setFilters] = useState<FilterState>({
        starRatings: [],
        priceRange: [5475, 50000],
        mealTypes: [],
        propertyTypes: [],
        amenities: []
    });

    const handleStarChange = (star: number) => {
        const newStars = filters.starRatings.includes(star)
            ? filters.starRatings.filter(s => s !== star)
            : [...filters.starRatings, star];

        const newFilters = { ...filters, starRatings: newStars };
        setFilters(newFilters);
        onFilterChange?.(newFilters);
    };

    const handleMealTypeChange = (type: string) => {
        const newMealTypes = filters.mealTypes.includes(type)
            ? filters.mealTypes.filter(t => t !== type)
            : [...filters.mealTypes, type];

        const newFilters = { ...filters, mealTypes: newMealTypes };
        setFilters(newFilters);
        onFilterChange?.(newFilters);
    };

    const handlePropertyTypeChange = (type: string) => {
        const newPropertyTypes = filters.propertyTypes.includes(type)
            ? filters.propertyTypes.filter(t => t !== type)
            : [...filters.propertyTypes, type];

        const newFilters = { ...filters, propertyTypes: newPropertyTypes };
        setFilters(newFilters);
        onFilterChange?.(newFilters);
    };

    const handleAmenityChange = (amenity: string) => {
        const newAmenities = filters.amenities.includes(amenity)
            ? filters.amenities.filter(a => a !== amenity)
            : [...filters.amenities, amenity];

        const newFilters = { ...filters, amenities: newAmenities };
        setFilters(newFilters);
        onFilterChange?.(newFilters);
    };

    const handleClearAll = () => {
        const clearedFilters: FilterState = {
            starRatings: [],
            priceRange: [5475, 50000],
            mealTypes: [],
            propertyTypes: [],
            amenities: []
        };
        setFilters(clearedFilters);
        onFilterChange?.(clearedFilters);
    };

    return (
        <div className="w-full bg-white rounded-lg shadow-sm p-4 border border-gray-100">
            {/* Header */}
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-gray-800">Filters</h3>
                <button
                    onClick={handleClearAll}
                    className="text-blue-600 text-sm hover:underline"
                >
                    Clear All
                </button>
            </div>

            {/* Location Search Input */}
            <div className="relative mb-6">
                <FaSearch className="absolute left-3 top-3 text-gray-400" />
                <input
                    type="text"
                    placeholder="location / hotel name"
                    className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
            </div>

            {/* Star Category */}
            <div className="mb-6">
                <h4 className="font-medium mb-3 text-gray-700">Star Category</h4>
                <div className="space-y-2">
                    {[5, 4, 3, 2, 1].map((star) => (
                        <div key={star} className="flex items-center justify-between">
                            <label className="flex items-center space-x-2 text-gray-600 text-sm cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={filters.starRatings.includes(star)}
                                    onChange={() => handleStarChange(star)}
                                    className="rounded text-blue-600 focus:ring-blue-500 border-gray-300"
                                />
                                <span>{star} Star</span>
                            </label>
                            <span className="text-gray-400 text-xs">({Math.floor(Math.random() * 20) + 1})</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Meal Type */}
            <div className="mb-6">
                <h4 className="font-medium mb-3 text-gray-700">Meal Type</h4>
                <div className="space-y-2">
                    {['Room Only', 'Bed and Breakfast', 'Half Board', 'Full Board', 'All Inclusive'].map((type) => (
                        <div key={type} className="flex items-center justify-between">
                            <label className="flex items-center space-x-2 text-gray-600 text-sm cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={filters.mealTypes.includes(type)}
                                    onChange={() => handleMealTypeChange(type)}
                                    className="rounded text-blue-600 focus:ring-blue-500 border-gray-300"
                                />
                                <span>{type}</span>
                            </label>
                            <span className="text-gray-400 text-xs">({Math.floor(Math.random() * 20) + 1})</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Property Type */}
            <div className="mb-6">
                <h4 className="font-medium mb-3 text-gray-700">Property Type</h4>
                <div className="space-y-2">
                    {['Apartment', 'Hotel'].map((type) => (
                        <div key={type} className="flex items-center justify-between">
                            <label className="flex items-center space-x-2 text-gray-600 text-sm cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={filters.propertyTypes.includes(type)}
                                    onChange={() => handlePropertyTypeChange(type)}
                                    className="rounded text-blue-600 focus:ring-blue-500 border-gray-300"
                                />
                                <span>{type}</span>
                            </label>
                            <span className="text-gray-400 text-xs">({Math.floor(Math.random() * 20) + 1})</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Price Range */}
            <div className="mb-6">
                <h4 className="font-medium mb-3 text-gray-700">Price Range</h4>
                <input
                    type="range"
                    min="5475"
                    max="50000"
                    value={filters.priceRange[1]}
                    onChange={(e) => {
                        const newFilters = { ...filters, priceRange: [filters.priceRange[0], parseInt(e.target.value)] as [number, number] };
                        setFilters(newFilters);
                        onFilterChange?.(newFilters);
                    }}
                    className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-2">
                    <span>₹ {filters.priceRange[0].toLocaleString()}</span>
                    <span>₹ {filters.priceRange[1].toLocaleString()}+</span>
                </div>
            </div>

            {/* Amenities */}
            <div className="mb-6">
                <h4 className="font-medium mb-3 text-gray-700">Amenities</h4>
                <div className="space-y-2">
                    {['Bottle of water', 'Coffee shop', 'Fitness center', 'Free Wi-Fi in all rooms', 'Internet'].map((item) => (
                        <div key={item} className="flex items-center justify-between">
                            <label className="flex items-center space-x-2 text-gray-600 text-sm cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={filters.amenities.includes(item)}
                                    onChange={() => handleAmenityChange(item)}
                                    className="rounded text-blue-600 focus:ring-blue-500 border-gray-300"
                                />
                                <span>{item}</span>
                            </label>
                            <span className="text-gray-400 text-xs">({Math.floor(Math.random() * 20) + 1})</span>
                        </div>
                    ))}
                </div>
                <button className="text-blue-500 text-xs mt-2 hover:underline">Show 5 More</button>
            </div>

        </div>
    );
};

export default HotelFilters;
