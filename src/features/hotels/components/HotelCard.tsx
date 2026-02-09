import React from 'react';
import { FaStar, FaHeart, FaCheck } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

interface HotelCardProps {
    id: string;
    name: string;
    location: string;
    distance: string;
    rating: number;
    reviews: number;
    reviewScore: string;
    reviewLabel: string;
    price: number;
    originalPrice?: number;
    discount?: string;
    image: string;
    images?: string[];
    tags: string[];
    features: string[];
    badges?: string[];
}

interface HotelCardProps {
    id: string;
    name: string;
    location: string;
    distance: string;
    rating: number;
    reviews: number;
    reviewScore: string;
    reviewLabel: string;
    price: number;
    originalPrice?: number;
    discount?: string;
    image: string;
    images?: string[];
    tags: string[];
    features: string[];
    badges?: string[];
    propertyCode?: string;
    brandCode?: string;
    city?: string;
    address?: string;
    amenities?: string[];
}

const HotelCard: React.FC<HotelCardProps> = ({
    id,
    name,
    location,
    distance,
    rating,
    reviews,
    reviewScore,
    reviewLabel,
    price,
    originalPrice,
    discount,
    image,
    images = [],
    tags,
    features,
    badges,
    propertyCode,
    brandCode,
    city,
    address,
    amenities
}) => {
    const navigate = useNavigate();
    const [currentImageIndex, setCurrentImageIndex] = React.useState(0);
    const [imgSrc, setImgSrc] = React.useState(image);
    const [hasError, setHasError] = React.useState(false);

    // Reset image state when id changes
    React.useEffect(() => {
        setImgSrc(image);
        setCurrentImageIndex(0);
        setHasError(false);
    }, [id, image]);

    const handleImageError = () => {
        if (images && images.length > 0 && currentImageIndex < images.length - 1) {
            // Try next image in the list
            const nextIndex = currentImageIndex + 1;
            setCurrentImageIndex(nextIndex);
            setImgSrc(images[nextIndex]);
        } else if (!hasError) {
            // Fallback to placeholder if all images fail
            setHasError(true);
            setImgSrc('https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=600&fit=crop');
        }
    };

    const handleClick = () => {
        // Get search parameters from sessionStorage
        const searchParams = sessionStorage.getItem('hotelSearchParams');

        // Navigate with hotel data and search params
        navigate(`/hotels/${id}`, {
            state: {
                hotel: {
                    id,
                    name,
                    location,
                    city,
                    address,
                    rating,
                    images,
                    amenities,
                    propertyCode,
                    brandCode,
                    price,
                    reviewScore,
                    reviewLabel,
                    reviews
                },
                searchParams: searchParams ? JSON.parse(searchParams) : null
            }
        });
    };

    return (
        <div
            className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-4 flex flex-col md:flex-row gap-4 hover:shadow-md transition-shadow cursor-pointer"
            onClick={handleClick}
        >
            {/* Image Section */}
            <div className="relative w-full md:w-64 h-48 flex-shrink-0 bg-gray-200 rounded-lg">
                <img
                    src={imgSrc}
                    alt={name}
                    className="w-full h-full object-cover rounded-lg"
                    onError={handleImageError}
                />
                <button className="absolute top-3 right-3 p-2 bg-black/20 hover:bg-black/40 rounded-full text-white backdrop-blur-sm transition-colors">
                    <FaHeart />
                </button>
                {badges && badges.map((badge, index) => (
                    <span key={index} className="absolute top-3 left-3 bg-black/80 text-white text-[10px] uppercase font-bold px-2 py-1 rounded">
                        {badge}
                    </span>
                ))}
            </div>

            {/* Content Section */}
            <div className="flex-grow flex flex-col justify-between">
                <div className="flex justify-between items-start">
                    <div>
                        <h3 className="text-xl font-bold text-gray-900 mb-1">{name}</h3>
                        <div className="flex items-center text-gray-500 text-sm mb-2">
                            <span className="mr-2">{location}</span>
                            <div className="flex text-yellow-400 text-xs">
                                {[...Array(rating)].map((_, i) => <FaStar key={i} />)}
                            </div>
                        </div>
                        <p className="text-gray-400 text-xs mb-3">{distance}</p>

                        <div className="flex gap-2 text-xs text-gray-500 mb-3">
                            {tags.map((tag, i) => (
                                <span key={i}>{tag} {i < tags.length - 1 && '•'}</span>
                            ))}
                        </div>

                        <div className="space-y-1">
                            {features.map((feature, i) => (
                                <div key={i} className="flex items-center text-green-600 text-xs font-medium">
                                    <FaCheck className="mr-2" />
                                    {feature}
                                </div>
                            ))}

                            <div className="flex items-center text-red-500 text-xs font-medium mt-1">
                                We have 5 left at this price
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col items-end">
                        <div className="flex items-center gap-2 mb-1">
                            <div className="text-right">
                                <p className="text-sm font-bold text-gray-800">{reviewLabel}</p>
                                <p className="text-xs text-gray-500">{reviews} reviews</p>
                            </div>
                            <div className="bg-blue-900 text-white font-bold p-2 py-1 rounded-md text-sm">
                                {reviewScore}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end items-end mt-4">
                    <div className="text-right">
                        {discount && <span className="bg-green-600 text-white text-xs font-bold px-1.5 py-0.5 rounded ml-auto w-fit block mb-1">{discount}</span>}
                        {originalPrice && <p className="text-gray-400 text-sm line-through">₹ {originalPrice.toLocaleString()}</p>}
                        <p className="text-2xl font-bold text-gray-900">₹ {price.toLocaleString()}</p>
                        <p className="text-gray-400 text-[10px]">includes taxes & fees</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HotelCard;
