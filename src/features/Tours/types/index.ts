// app/toursPackages/types/index.ts
export interface Destination {
  id: string;
  name: string;
  location: string;
  image: string;
  rating: number;
  description: string;
  price?: number;
  type?: string;
}

export interface Deal {
  id: string;
  title: string;
  discount: number;
  badge: string;
  image: string;
  rating: number;
}

export interface PremiumStay {
  id: string;
  title: string;
  location: string;
  image: string;
  rating: number;
  price: number;
  type: string;
  reviews: number;
}

export interface TourPackage {
  id: string;
  title: string;
  destination: string;
  duration: string;
  price: number;
  image: string;
  rating: number;
  overview: string;
  journeyPlan: {
    day: number;
    title: string;
    description: string;
  }[];
  bestFor: string[];
  highlights: string[];
}