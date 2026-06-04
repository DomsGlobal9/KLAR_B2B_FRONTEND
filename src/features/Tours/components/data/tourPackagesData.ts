import { TourPackage } from "../../types";

// Import your images
import maldivesImage from '../../../../../public/images/MaldivesCard.jpg';
import BaliCard from '../../../../../public/images/BaliCard.jpg';
import HongKongCard from '../../../../../public/images/HongKongCard.png';
import Greece from '../../../../public/images/Greece.png';
import Dubai from '../../../../public/images/Dubai.png';
import Paris from '../../../../public/images/Paris.png';
import Andaman from '../../../../public/images/Andaman.png';

export const tourPackages: TourPackage[] = [
  {
    id: 'maldives',
    title: 'Amazing Andaman',
    destination: 'Andaman Islands',
    duration: '4 Days / 3 Nights',
    price: 25000,
    image: maldivesImage, 
    rating: 4.8,
    overview: 'Embark on an unforgettable journey through the stunning landscapes of the Andamans. From pristine beaches to ancient temples, this carefully curated tour blends relaxation, adventure and culture in perfect harmony. Every detail is handled by our experts so you can focus on making memories.',
    journeyPlan: [
      {
        day: 1,
        title: 'Arrival & Beach Relaxation',
        description: 'Arrive in Port Blair and unwind at Ranthambore Beach with local treats.'
      },
      {
        day: 2,
        title: 'Temple & Culture Discovery',
        description: 'Explore local temples and immerse in the island\'s culture.'
      },
      {
        day: 3,
        title: 'Terraces & Volcano Trek',
        description: 'Discover mud volcanoes and explore the volcanic terrain.'
      },
      {
        day: 4,
        title: 'Marine Life & Water Sports',
        description: 'Snorkel in vibrant coral reefs and enjoy thrilling water activities.'
      }
    ],
    bestFor: ['OCEAN LOVERS', 'COUPLES', 'ADVENTURE', 'SLOW TRAVEL'],
    highlights: [
      'SNORKELING IN CRYSTAL WATERS',
      'EXPLORE LIMESTONE CAVES',
      'DINNER BY THE SEA'
    ]
  },
  {
    id: 'bali',
    title: 'Bali Paradise Escape',
    destination: 'Bali, Indonesia',
    duration: '5 Days / 4 Nights',
    price: 35000,
    image: BaliCard,
    rating: 4.9,
    overview: 'Experience the magic of Bali with its stunning beaches, ancient temples, and vibrant culture. This package takes you through the best of Bali\'s natural beauty and spiritual heritage.',
    journeyPlan: [
      {
        day: 1,
        title: 'Arrival & Beach Relaxation',
        description: 'Arrive in Bali and check into your beachfront resort. Relax and enjoy the sunset.'
      },
      {
        day: 2,
        title: 'Temple Tour & Culture',
        description: 'Visit ancient temples and experience Balinese culture and traditions.'
      },
      {
        day: 3,
        title: 'Rice Terraces & Volcano',
        description: 'Explore the beautiful rice terraces and visit Mount Batur volcano.'
      },
      {
        day: 4,
        title: 'Water Sports & Island Tour',
        description: 'Enjoy water sports and explore nearby islands.'
      },
      {
        day: 5,
        title: 'Departure',
        description: 'Last minute shopping and departure from Bali.'
      }
    ],
    bestFor: ['HONEYMOON', 'FAMILY', 'ADVENTURE', 'CULTURE'],
    highlights: [
      'INFINITY POOL RESORTS',
      'TEMPLE TOURS',
      'TRADITIONAL MASSAGE'
    ]
  },
  {
    id: 'greece',
    title: 'Greek Island Hopping',
    destination: 'Santorini, Greece',
    duration: '6 Days / 5 Nights',
    price: 65000,
    image: HongKongCard, 
    rating: 4.9,
    overview: 'Discover the breathtaking beauty of the Greek Islands. From white-washed buildings to stunning sunsets, experience the magic of Santorini and Mykonos.',
    journeyPlan: [
      {
        day: 1,
        title: 'Arrival in Santorini',
        description: 'Arrive in Santorini and check into your cliffside hotel.'
      },
      {
        day: 2,
        title: 'Santorini Exploration',
        description: 'Explore Oia village and watch the famous sunset.'
      },
      {
        day: 3,
        title: 'Volcano Tour',
        description: 'Boat tour to the volcano and hot springs.'
      },
      {
        day: 4,
        title: 'Mykonos Excursion',
        description: 'Ferry to Mykonos and explore the vibrant nightlife.'
      },
      {
        day: 5,
        title: 'Beach Day',
        description: 'Relax on the famous beaches of Mykonos.'
      },
      {
        day: 6,
        title: 'Departure',
        description: 'Return to Santorini and departure.'
      }
    ],
    bestFor: ['COUPLES', 'LUXURY', 'PHOTOGRAPHY', 'RELAXATION'],
    highlights: [
      'CLIFF SIDE RETREATS',
      'SUNSET VIEWS',
      'ISLAND HOPPING'
    ]
  },
  {
    id: 'paris',
    title: 'Paris Romance Package',
    destination: 'Paris, France',
    duration: '5 Days / 4 Nights',
    price: 55000,
    image: Paris, // Changed from '/images/Paris.png' to imported Paris
    rating: 4.8,
    overview: 'Experience the city of love with our romantic Paris package. Visit iconic landmarks, enjoy fine dining, and create unforgettable memories.',
    journeyPlan: [
      {
        day: 1,
        title: 'Arrival & Seine Cruise',
        description: 'Arrive in Paris and evening Seine river cruise.'
      },
      {
        day: 2,
        title: 'Eiffel Tower & Museums',
        description: 'Visit Eiffel Tower and Louvre Museum.'
      },
      {
        day: 3,
        title: 'Versailles Tour',
        description: 'Day trip to Palace of Versailles.'
      },
      {
        day: 4,
        title: 'Montmartre & Shopping',
        description: 'Explore artistic Montmartre and shopping.'
      },
      {
        day: 5,
        title: 'Departure',
        description: 'Last minute sightseeing and departure.'
      }
    ],
    bestFor: ['COUPLES', 'HONEYMOON', 'ART LOVERS', 'FOODIES'],
    highlights: [
      'BOUTIQUE EXPERIENCE',
      'EIFFEL TOWER DINNER',
      'MUSEUM PASS'
    ]
  },
  {
    id: 'dubai',
    title: 'Dubai Luxury Experience',
    destination: 'Dubai, UAE',
    duration: '5 Days / 4 Nights',
    price: 45000,
    image: Dubai, // Changed from '/images/Dubai.png' to imported Dubai
    rating: 4.8,
    overview: 'Experience the ultimate luxury in Dubai. From Burj Khalifa to desert safaris, enjoy the best of this magnificent city.',
    journeyPlan: [
      {
        day: 1,
        title: 'Arrival & Dhow Cruise',
        description: 'Arrive in Dubai and evening dinner cruise.'
      },
      {
        day: 2,
        title: 'Burj Khalifa & Dubai Mall',
        description: 'Visit Burj Khalifa and shopping at Dubai Mall.'
      },
      {
        day: 3,
        title: 'Desert Safari',
        description: 'Exciting desert safari with dinner and entertainment.'
      },
      {
        day: 4,
        title: 'Palm Jumeirah & Atlantis',
        description: 'Explore Palm Jumeirah and Atlantis Aquaventure.'
      },
      {
        day: 5,
        title: 'Departure',
        description: 'Last minute shopping and departure.'
      }
    ],
    bestFor: ['LUXURY', 'ADVENTURE', 'SHOPPING', 'FAMILY'],
    highlights: [
      'STAR LUXURY HOTELS',
      'DESERT SAFARI',
      'BURJ KHALIFA'
    ]
  },
  {
    id: 'hong-kong',
    title: 'Hong Kong City Escape',
    destination: 'Hong Kong',
    duration: '4 Days / 3 Nights',
    price: 30000,
    image: HongKong, // Changed from '/images/HongKong.png' to imported HongKong
    rating: 4.7,
    overview: 'Discover the vibrant city of Hong Kong. From skyline views to cultural experiences, enjoy this dynamic destination.',
    journeyPlan: [
      {
        day: 1,
        title: 'Arrival & Victoria Harbour',
        description: 'Arrive in Hong Kong and evening harbour cruise.'
      },
      {
        day: 2,
        title: 'Peak Tram & Markets',
        description: 'Visit Victoria Peak and local markets.'
      },
      {
        day: 3,
        title: 'Disneyland Hong Kong',
        description: 'Full day at Hong Kong Disneyland.'
      },
      {
        day: 4,
        title: 'Departure',
        description: 'Last minute shopping and departure.'
      }
    ],
    bestFor: ['FAMILY', 'SHOPPING', 'CITY TOUR', 'ENTERTAINMENT'],
    highlights: [
      'SKYLINE PENTHOUSE',
      'DISNEYLAND',
      'HARBOUR CRUISE'
    ]
  }
];