'use client';

export default function CTASection() {
  return (
    <div className="w-full overflow-hidden relative mt-12">
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(135deg, #1A1F4D 0%, #1C2153 7.14%, #1E235A 14.29%, #1F2561 21.43%, #212867 28.57%, #232A6E 35.71%, #252C75 42.86%, #272E7C 50%, #2C3384 57.14%, #30378C 64.29%, #353C94 71.43%, #39419C 78.57%, #3E46A4 85.71%, #434BAD 92.86%, #4850B5 100%)'
        }}
      ></div>
      <div className="relative z-10 py-16 px-4 text-center">
        <div className="flex justify-center mb-4">
          <div
            className="inline-flex items-center px-6 py-2 rounded-full"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255, 255, 255, 0.2)'
            }}
          >
            <p
              className="text-white/80 text-sm font-semibold tracking-wider"
              style={{
                fontFamily: "'Inter', sans-serif",
                letterSpacing: '2px'
              }}
            >
              Join 500K+ Happy Travelers
            </p>
          </div>
        </div>

        <h2
          className="text-white mb-4 max-w-4xl mx-auto"
          style={{
            fontFamily: "'Playfair Display', serif",
            fontWeight: 700,
            fontSize: '42px',
            lineHeight: '1.2',
            letterSpacing: '-0.5px'
          }}
        >
          Ready to Start Your Dream Journey?
        </h2>

        <p
          className="text-white/80 max-w-2xl mx-auto mb-8"
          style={{
            fontFamily: "'Inter', sans-serif",
            fontWeight: 400,
            fontSize: '16px',
            lineHeight: '24px'
          }}
        >
          Start planning your dream getaway with exclusive offers, personalized service, and unforgettable experiences.
        </p>

        <div className="flex items-center justify-center gap-4">
          <button
            className="px-8 py-3 rounded-full font-semibold transition-all duration-300 hover:opacity-90"
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 600,
              fontSize: '14px',
              backgroundColor: '#FFFFFF',
              color: '#1A1F4D'
            }}
          >
            Start Planning
          </button>
          <button
            className="px-8 py-3 rounded-full font-semibold transition-all duration-300 hover:bg-white/40 border-2"
            style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 600,
              fontSize: '14px',
              backgroundColor: 'transparent',
              color: '#FFFFFF',
              borderColor: '#FFFFFF'
            }}
          >
            Explore Offers
          </button>
        </div>
      </div>
    </div>
  );
}