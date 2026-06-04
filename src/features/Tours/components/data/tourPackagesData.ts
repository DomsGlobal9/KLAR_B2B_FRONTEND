import { TourPackage } from "../../types";

// Import your images
import MaldivesCard from '../../../../../public/images/MaldivesCard.jpg';
import BaliCard from '../../../../../public/images/BaliCard.jpg';
import HongKongCard from '../../../../../public/images/HongKongCard.jpeg';
import GreeceCard from '../../../../../public/images/GreeceCard.jpeg';
import DubaiCard from '../../../../../public/images/DubaiCard.jpg';
import ParisCard from '../../../../../public/images/ParisCard.jpg';
import PhuketCard from '../../../../../public/images/PhuketCard.avif';

export const tourPackages: TourPackage[] = [
  {
    id: 'maldives',
    title: 'Overwater Paradise',
    destination: 'Maldives',
    duration: '4 Days / 3 Nights',
    price: 25000,
    image: MaldivesCard,
    rating: 4.8,
    overview: 'Embark on an unforgettable journey through the stunning landscapes of the Andamans. From pristine beaches to ancient temples, this carefully curated tour blends relaxation, adventure and culture in perfect harmony. Every detail is handled by our experts so you can focus on making memories.',
    journeyPlan: [
      {
        day: 1,
        title: 'Arrival & Resort Check-in',
        description: 'Arrive in Maldives, transfer by speedboat or seaplane to your luxury water villa, and enjoy a sunset by the beach.'
      },
      {
        day: 2,
        title: 'Snorkeling Adventure',
        description: 'Explore colorful coral reefs, tropical fish, and crystal-clear lagoons with a guided snorkeling session.'
      },
      {
        day: 3,
        title: 'Island Exploration & Spa',
        description: 'Visit a local island, experience Maldivian culture, and relax with a rejuvenating spa treatment.'
      },
      {
        day: 4,
        title: 'Water Sports & Departure',
        description: 'Enjoy kayaking or jet skiing before your transfer back to the airport.'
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
        title: 'Arrival in Bali',
        description: 'Check into your resort and enjoy a relaxing evening at Kuta Beach.'
      },
      {
        day: 2,
        title: 'Ubud & Rice Terraces',
        description: 'Visit Ubud Monkey Forest, Tegallalang Rice Terraces, and local art markets.'
      },
      {
        day: 3,
        title: 'Temple Trail',
        description: 'Explore Tanah Lot Temple and Uluwatu Temple with a traditional Kecak dance performance.'
      },
      {
        day: 4,
        title: 'Island Adventure',
        description: 'Take a day trip to Nusa Penida for snorkeling and breathtaking coastal views.'
      },
      {
        day: 5,
        title: 'Shopping & Departure',
        description: 'Enjoy local shopping and transfer to the airport.'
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
    image: GreeceCard,
    rating: 4.9,
    overview: 'Discover the breathtaking beauty of the Greek Islands. From white-washed buildings to stunning sunsets, experience the magic of Santorini and Mykonos.',
    journeyPlan: [
      {
        day: 1,
        title: 'Arrival in Santorini',
        description: 'Check into your cliffside hotel and enjoy panoramic views of the Aegean Sea.'
      },
      {
        day: 2,
        title: 'Oia Village Exploration',
        description: 'Walk through the charming streets of Oia and witness the world-famous sunset.'
      },
      {
        day: 3,
        title: 'Volcano & Hot Springs Tour',
        description: 'Take a boat excursion to Santorini’s volcanic islands and natural hot springs.'
      },
      {
        day: 4,
        title: 'Beach & Winery Experience',
        description: 'Relax at Red Beach and enjoy wine tasting at a traditional Greek vineyard.'
      },
      {
        day: 5,
        title: 'Mykonos Excursion',
        description: 'Explore the beautiful island of Mykonos and its iconic windmills.'
      },
      {
        day: 6,
        title: 'Departure',
        description: 'Transfer to the airport after breakfast.'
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
    image: ParisCard, // Changed from '/images/Paris.png' to imported Paris
    rating: 4.8,
    overview: 'Experience the city of love with our romantic Paris package. Visit iconic landmarks, enjoy fine dining, and create unforgettable memories.',
    journeyPlan: [
      {
        day: 1,
        title: 'Arrival & Seine River Cruise',
        description: 'Arrive in Paris and enjoy a romantic evening cruise on the Seine.'
      },
      {
        day: 2,
        title: 'Eiffel Tower & Louvre',
        description: 'Visit the Eiffel Tower, Louvre Museum, and Tuileries Garden.'
      },
      {
        day: 3,
        title: 'Versailles Palace Tour',
        description: 'Explore the magnificent Palace of Versailles and its gardens.'
      },
      {
        day: 4,
        title: 'Montmartre & Shopping',
        description: 'Discover Montmartre, Sacré-Cœur Basilica, and Parisian boutiques.'
      },
      {
        day: 5,
        title: 'Departure',
        description: 'Enjoy a final Parisian breakfast before airport transfer.'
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
    image: DubaiCard,
    rating: 4.8,
    overview: 'Experience the ultimate luxury in Dubai. From Burj Khalifa to desert safaris, enjoy the best of this magnificent city.',
    journeyPlan: [
      {
        day: 1,
        title: 'Arrival & Marina Cruise',
        description: 'Check into your hotel and enjoy a luxurious Dubai Marina dinner cruise.'
      },
      {
        day: 2,
        title: 'Burj Khalifa Experience',
        description: 'Visit Burj Khalifa, Dubai Mall, and watch the Dubai Fountain show.'
      },
      {
        day: 3,
        title: 'Desert Safari Adventure',
        description: 'Experience dune bashing, camel rides, and a traditional Arabian dinner.'
      },
      {
        day: 4,
        title: 'Palm Jumeirah & Atlantis',
        description: 'Explore Palm Jumeirah, Atlantis Resort, and Aquaventure Waterpark.'
      },
      {
        day: 5,
        title: 'Global Village & Departure',
        description: 'Visit Global Village or Miracle Garden before airport transfer.'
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
    image: HongKongCard,
    rating: 4.7,
    overview: 'Discover the vibrant city of Hong Kong. From skyline views to cultural experiences, enjoy this dynamic destination.',
    journeyPlan: [
      {
        day: 1,
        title: 'Arrival & Victoria Harbour',
        description: 'Arrive in Hong Kong and enjoy the Symphony of Lights at Victoria Harbour.'
      },
      {
        day: 2,
        title: 'Victoria Peak & City Tour',
        description: 'Ride the Peak Tram and enjoy panoramic city views from Victoria Peak.'
      },
      {
        day: 3,
        title: 'Hong Kong Disneyland',
        description: 'Spend a magical day exploring Hong Kong Disneyland.'
      },
      {
        day: 4,
        title: 'Markets & Departure',
        description: 'Visit Temple Street Night Market and transfer to the airport.'
      }
    ],
    bestFor: ['FAMILY', 'SHOPPING', 'CITY TOUR', 'ENTERTAINMENT'],
    highlights: [
      'SKYLINE PENTHOUSE',
      'DISNEYLAND',
      'HARBOUR CRUISE'
    ]
  },
  {
    id: 'phuket',
    title: 'Phuket Tropical Escape',
    destination: 'Phuket, Thailand',
    duration: '5 Days / 4 Nights',
    price: 40000,
    image: PhuketCard, // import your Phuket card image
    rating: 4.8,
    overview: 'Experience the tropical paradise of Phuket with its crystal-clear waters, stunning beaches, vibrant nightlife, and luxurious resorts. This package combines relaxation, adventure, and authentic Thai culture for an unforgettable getaway.',
    journeyPlan: [
      {
        day: 1,
        title: 'Arrival in Phuket',
        description: 'Arrive in Phuket, check into your beachfront resort, and enjoy a relaxing evening by Patong Beach.'
      },
      {
        day: 2,
        title: 'Phi Phi Islands Tour',
        description: 'Take a speedboat excursion to the famous Phi Phi Islands and enjoy snorkeling in turquoise waters.'
      },
      {
        day: 3,
        title: 'Big Buddha & Old Town',
        description: 'Visit the iconic Big Buddha, Wat Chalong Temple, and explore the colorful streets of Phuket Old Town.'
      },
      {
        day: 4,
        title: 'Adventure & Sunset Cruise',
        description: 'Enjoy water sports, island activities, and a luxury sunset cruise across the Andaman Sea.'
      },
      {
        day: 5,
        title: 'Shopping & Departure',
        description: 'Visit local markets for souvenirs before transferring to the airport.'
      }
    ],
    bestFor: [
      'BEACH LOVERS',
      'FAMILY',
      'ADVENTURE',
      'HONEYMOON'
    ],
    highlights: [
      'PHI PHI ISLAND TOUR',
      'LUXURY BEACH RESORTS',
      'SUNSET CRUISE'
    ]
  }
];