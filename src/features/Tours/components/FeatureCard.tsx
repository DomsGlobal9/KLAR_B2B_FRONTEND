'use client';

interface Feature {
  id: string;
  title: string;
  description: string;
  icon: string;
}

interface FeatureCardProps {
  feature: Feature;
}

export default function FeatureCard({ feature }: FeatureCardProps) {
  return (
    <div
      className="text-center p-6 rounded-2xl hover:shadow-lg transition-all duration-300"
      style={{
        background: 'radial-gradient(50% 100% at 50% 50%, rgba(255, 255, 255, 0.217) 0%, rgba(212, 175, 55, 0.175) 100%)'
      }}
    >
      <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center">
        <img
          src={feature.icon}
          alt={feature.title}
          className="w-12 h-12 object-contain"
        />
      </div>
      <h3
        className="text-lg font-bold mb-2"
        style={{
          fontFamily: "'Inter', sans-serif",
          fontWeight: 700,
          color: '#1A1F4D'
        }}
      >
        {feature.title}
      </h3>
      <p
        className="text-sm"
        style={{
          fontFamily: "'Inter', sans-serif",
          fontWeight: 400,
          color: '#45556C',
          lineHeight: '1.5'
        }}
      >
        {feature.description}
      </p>
    </div>
  );
}