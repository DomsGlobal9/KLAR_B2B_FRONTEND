import React from 'react';
import { formatHotelImageUrl } from '@/utils/hotelUtils';

interface SearchInfo {
  location: string;
  checkIn: string;
  checkOut: string;
  rooms: Array<{ Adults?: number; Children?: number; numberOfRoom?: number }>;
}

interface HotelRow {
  name: string;
  city: string;
  address: string;
  starRating: number;
  price: number;
  basePrice: number;
  taxAmount: number;
  currency: string;
  mealBasis?: string;
  isRefundable?: boolean;
  allotment?: number | null;
  source?: string;
  images?: string[];
  amenities?: string[];
}

interface SearchResultsPdfTemplateProps {
  hotels: HotelRow[];
  searchInfo: SearchInfo;
  /** @deprecated Scroll position, not document identity. No longer rendered. */
  pageNo?: number;
  generatedAt?: string;
  /**
   * How many results the user is actually looking at, before the export cap.
   * The whole template is rasterised into ONE canvas and then sliced across A3
   * pages, and browsers cap canvas height (~32,767px in Chrome), so a 100-row
   * export would silently produce a blank PDF. We therefore render the top
   * `hotels.length` rows and state honestly how many matched.
   */
  totalCount?: number;
}

const formatDate = (dateString: string) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

/** One pill shape for every badge, so the row reads as a set rather than a pile. */
const badgeStyle = (bg: string, fg: string, border: string): React.CSSProperties => ({
  display: 'inline-block',
  background: bg,
  color: fg,
  border: `1px solid ${border}`,
  fontSize: '9px',
  fontWeight: 700,
  padding: '2px 8px',
  borderRadius: '20px',
  letterSpacing: '0.3px',
  textTransform: 'uppercase',
  whiteSpace: 'nowrap',
});

const SourceBadge: React.FC<{ source?: string }> = ({ source }) => {
  if (!source) return null;
  const isTJ = source === 'TJ';
  return (
    // marginTop was baked in here; now that this sits in a flex badge row it
    // would push the source pill out of line with its neighbours.
    <span
      style={badgeStyle(
        isTJ ? '#eff6ff' : '#f0fdf4',
        isTJ ? '#2563eb' : '#16a34a',
        isTJ ? '#bfdbfe' : '#bbf7d0',
      )}
    >
      {isTJ ? 'TripJack' : source === 'RG' ? 'RateGain' : source}
    </span>
  );
};

export const SearchResultsPdfTemplate = React.forwardRef<
  HTMLDivElement,
  SearchResultsPdfTemplateProps
>(({ hotels, searchInfo, generatedAt, totalCount }, ref) => {
  const shown = hotels.length;
  const matched = Math.max(totalCount ?? shown, shown);
  const isCapped = matched > shown;
  const nights =
    searchInfo.checkIn && searchInfo.checkOut
      ? Math.ceil(
          (new Date(searchInfo.checkOut).getTime() - new Date(searchInfo.checkIn).getTime()) /
            (1000 * 60 * 60 * 24),
        )
      : 0;

  const totalRooms = searchInfo.rooms?.reduce((acc, r) => acc + (r.numberOfRoom || 1), 0) || 1;
  const totalGuests =
    searchInfo.rooms?.reduce((acc, r) => acc + (r.Adults || 2) + (r.Children || 0), 0) || 2;

  const stayLabel = nights > 0 ? `${nights} Night${nights > 1 ? 's' : ''} Stay` : 'Room Rate';

  return (
    <div
      ref={ref}
      style={{
        width: '1000px',
        backgroundColor: '#f8fafc',
        color: '#0f172a',
        position: 'absolute',
        left: '-9999px',
        top: '-99999px',
        zIndex: -1000,
        paddingBottom: '30px',
      }}
    >
      {/* Load Premium Google Fonts */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link
        href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
        rel="stylesheet"
      />

      <style
        dangerouslySetInnerHTML={{
          __html: `
          #pdf-root-container, #pdf-root-container * {
            font-family: 'Plus Jakarta Sans', -apple-system, sans-serif !important;
          }
        `,
        }}
      />

      <div id="pdf-root-container">
        {/* ── HEADER ───────────────────────────────────────────────────────── */}
        <div
          style={{
            background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)',
            padding: '34px 44px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          {/* Left: Logo + Title */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
            <img
              src="/klar-logo.png"
              alt="Klar"
              style={{ height: '52px', objectFit: 'contain', filter: 'brightness(10)' }}
              crossOrigin="anonymous"
            />
            <div>
              <div
                style={{
                  color: '#ffffff',
                  fontSize: '28px',
                  fontWeight: 800,
                  letterSpacing: '-0.75px',
                  lineHeight: 1,
                }}
              >
                KLAR
              </div>
              <div
                style={{
                  color: '#cbd5e1',
                  fontSize: '12px',
                  fontWeight: 600,
                  marginTop: '5px',
                  letterSpacing: '0.5px',
                }}
              >
                HOTEL SEARCH RESULTS — B2B
              </div>
            </div>
          </div>

          {/* Right: Page info */}
          <div
            style={{
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '16px',
              padding: '14px 24px',
              textAlign: 'right',
            }}
          >
            {/* Was "RESULTS PAGE #6" — an internal scroll position that meant
                nothing to the recipient, and which contradicted the list when
                the export covered more than that page. Lead with the count. */}
            <div
              style={{
                color: '#94a3b8',
                fontSize: '9px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '1px',
              }}
            >
              PROPERTIES
            </div>
            <div style={{ color: '#ffffff', fontSize: '32px', fontWeight: 800, lineHeight: 1.1 }}>
              {shown}
            </div>
            <div style={{ color: '#cbd5e1', fontSize: '11px', marginTop: '2px', fontWeight: 500 }}>
              {isCapped ? `top ${shown} of ${matched} matches` : 'all matching options'}
            </div>
          </div>
        </div>

        {/* ── SEARCH SUMMARY ───────────────────────────────────────────────── */}
        <div style={{ padding: '24px 44px 16px' }}>
          <div
            style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '16px',
              padding: '20px 24px',
              // Was flex with `marginLeft:auto` on the GENERATED block: six
              // nowrap/ellipsis cells competing for space meant the destination
              // truncated on long city names while GENERATED pushed the row wide.
              // A fixed grid gives every cell a declared share and keeps the
              // dividers on a predictable rhythm.
              display: 'grid',
              gridTemplateColumns: '2.4fr 1.1fr 1.1fr 0.6fr 0.6fr 0.7fr 1.2fr',
              alignItems: 'center',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.02)',
            }}
          >
            {[
              { icon: '📍', label: 'DESTINATION', value: searchInfo.location || '—', wide: true },
              { icon: '📅', label: 'CHECK-IN', value: formatDate(searchInfo.checkIn) },
              { icon: '📅', label: 'CHECK-OUT', value: formatDate(searchInfo.checkOut) },
              { icon: '🌙', label: 'NIGHTS', value: String(nights) },
              { icon: '🛏', label: 'ROOMS', value: String(totalRooms) },
              { icon: '👤', label: 'GUESTS', value: String(totalGuests) },
            ].map((item, idx, arr) => (
              <React.Fragment key={idx}>
                <div
                  style={{
                    padding: '0 16px',
                    minWidth: 0, // let the ellipsis actually engage inside a grid cell
                    borderRight: idx < arr.length - 1 ? '1px solid #e2e8f0' : 'none',
                  }}
                >
                  <div
                    style={{
                      fontSize: '9px',
                      fontWeight: 800,
                      color: '#6366f1',
                      textTransform: 'uppercase',
                      letterSpacing: '0.8px',
                      marginBottom: '4px',
                    }}
                  >
                    {item.label}
                  </div>
                  <div
                    style={{
                      fontSize: item.wide ? '15px' : '13px',
                      fontWeight: 700,
                      color: '#0f172a',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {item.value}
                  </div>
                </div>
              </React.Fragment>
            ))}
            <div style={{ paddingLeft: '16px', textAlign: 'right', minWidth: 0 }}>
              <div
                style={{
                  fontSize: '9px',
                  color: '#94a3b8',
                  fontWeight: 700,
                  letterSpacing: '0.5px',
                }}
              >
                GENERATED
              </div>
              <div
                style={{ fontSize: '11px', fontWeight: 700, color: '#475569', marginTop: '4px' }}
              >
                {generatedAt || new Date().toLocaleString('en-IN')}
              </div>
            </div>
          </div>
        </div>

        {/* ── DISCLAIMER ───────────────────────────────────────────────────── */}
        <div style={{ padding: '0 44px 16px' }}>
          <div
            style={{
              background: '#fffbef',
              border: '1px solid #fde68a',
              borderRadius: '12px',
              padding: '12px 20px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <span style={{ fontSize: '14px' }}>⚠️</span>
            <span style={{ fontSize: '11px', color: '#92400e', fontWeight: 600 }}>
              Estimated prices shown below include all room rates, applicable taxes, and markup
              fees. Rates are subject to availability.
            </span>
          </div>
        </div>

        {/* ── TABLE HEADER LABEL ───────────────────────────────────────────── */}
        <div
          style={{
            padding: '8px 44px 16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              fontSize: '12px',
              fontWeight: 800,
              color: '#1e1b4b',
              textTransform: 'uppercase',
              letterSpacing: '1px',
            }}
          >
            Available Properties &amp; Rates
          </div>
          <div
            style={{
              background: '#312e81',
              color: '#ffffff',
              padding: '5px 14px',
              borderRadius: '30px',
              fontSize: '11px',
              fontWeight: 700,
            }}
          >
            {isCapped ? `Top ${shown} of ${matched}` : `${shown} Options`}
          </div>
        </div>

        {/* ── LIST ────────────────────────────────────────────────── */}
        <div style={{ padding: '0 44px 20px' }}>
          {/* List of Premium Cards */}
          {hotels.map((hotel, idx) => {
            const totalPrice = hotel.price || 0;
            const starStr = hotel.starRating > 0 ? '★'.repeat(hotel.starRating) : '';
            // Mirror the on-screen card exactly: the headline number is the
            // per-night BASE rate, with taxes/fees called out separately. The
            // PDF previously led with total-stay only, so a recipient comparing
            // it against the website saw two different numbers for one hotel.
            // `taxAmount` is unreliable at search level (TripJack reports 0
            // while its total still carries taxes + mf/mft), so trust the gap.
            const base = hotel.basePrice || totalPrice;
            const taxTotal = Math.max(hotel.taxAmount || 0, Math.round(totalPrice - base));
            const perNight = nights > 0 ? Math.round(base / nights) : Math.round(base);
            const taxPerNight = nights > 0 ? Math.round(taxTotal / nights) : Math.round(taxTotal);

            return (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  gap: '20px',
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '14px',
                  padding: '20px',
                  marginBottom: '16px',
                  alignItems: 'stretch',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.02), 0 2px 4px -1px rgba(0, 0, 0, 0.01)',
                  pageBreakInside: 'avoid',
                }}
              >
                {/* Index Badge */}
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: '#0f172a',
                    color: '#ffffff',
                    fontSize: '12px',
                    fontWeight: 800,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    alignSelf: 'flex-start',
                  }}
                >
                  {idx + 1}
                </div>

                {/* Image */}
                <div
                  style={{
                    width: '160px',
                    height: '160px',
                    borderRadius: '10px',
                    overflow: 'hidden',
                    flexShrink: 0,
                    backgroundColor: '#f1f5f9',
                    position: 'relative'
                  }}
                >
                  <img
                    src={hotel.images?.[0] ? formatHotelImageUrl(hotel.images[0]) : 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&q=80'}
                    crossOrigin="anonymous"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  {hotel.starRating > 0 && (
                     <div style={{
                       position: 'absolute', top: '8px', left: '8px', background: 'rgba(15, 23, 42, 0.85)',
                       color: '#fbbf24', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 800
                     }}>
                       {starStr}
                     </div>
                  )}
                </div>

                {/* Content */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ paddingRight: '16px', flex: 1 }}>
                      <div
                        style={{
                          fontSize: '18px',
                          fontWeight: 800,
                          color: '#0f172a',
                          lineHeight: '1.2',
                          marginBottom: '6px',
                        }}
                      >
                        {hotel.name || '—'}
                      </div>
                      <div
                        style={{
                          fontSize: '12px',
                          color: '#475569',
                          fontWeight: 500,
                          marginBottom: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                         <span style={{ color: '#ef4444', fontSize: '14px' }}>📍</span>
                         {hotel.city || hotel.address || '—'}
                      </div>
                      {/* Badge row. `mealBasis`, `isRefundable` and `allotment`
                          were all passed into this template and then never
                          rendered — the recipient lost the board basis and the
                          cancellation terms, which are the two things an agent
                          is actually comparing on. */}
                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          alignItems: 'center',
                          gap: '6px',
                          marginTop: '6px',
                        }}
                      >
                        <SourceBadge source={hotel.source} />
                        {hotel.mealBasis && (
                          <span style={badgeStyle('#f5f3ff', '#6d28d9', '#ddd6fe')}>
                            {hotel.mealBasis}
                          </span>
                        )}
                        {hotel.isRefundable === true && (
                          <span style={badgeStyle('#f0fdf4', '#15803d', '#bbf7d0')}>
                            Refundable
                          </span>
                        )}
                        {hotel.isRefundable === false && (
                          <span style={badgeStyle('#fef2f2', '#b91c1c', '#fecaca')}>
                            Non-Refundable
                          </span>
                        )}
                        {typeof hotel.allotment === 'number' && hotel.allotment > 0 && (
                          <span style={badgeStyle('#fffbeb', '#b45309', '#fde68a')}>
                            {hotel.allotment} left
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Price — fixed width so every figure in the document lines
                        up on the same right edge instead of drifting with the
                        length of the number. */}
                    <div
                      style={{
                        width: '190px',
                        flexShrink: 0,
                        textAlign: 'right',
                        borderLeft: '1px solid #e2e8f0',
                        paddingLeft: '18px',
                      }}
                    >
                      <div
                        style={{
                          fontSize: '24px',
                          fontWeight: 800,
                          color: '#1e1b4b',
                          letterSpacing: '-0.3px',
                          lineHeight: 1.1,
                        }}
                      >
                        ₹{perNight.toLocaleString('en-IN')}
                      </div>
                      <div
                        style={{
                          fontSize: '10px',
                          color: '#6366f1',
                          fontWeight: 700,
                          marginTop: '2px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px',
                        }}
                      >
                        Per Night
                      </div>
                      {taxPerNight > 0 && (
                        <div style={{ fontSize: '10px', color: '#64748b', marginTop: '3px' }}>
                          + ₹{taxPerNight.toLocaleString('en-IN')} taxes/night
                        </div>
                      )}
                      <div
                        style={{
                          marginTop: '8px',
                          paddingTop: '8px',
                          borderTop: '1px dashed #e2e8f0',
                        }}
                      >
                        <div style={{ fontSize: '13px', fontWeight: 800, color: '#0f172a' }}>
                          ₹{Math.round(totalPrice).toLocaleString('en-IN')}
                        </div>
                        <div style={{ fontSize: '9px', color: '#94a3b8', marginTop: '1px' }}>
                          {stayLabel} · incl. taxes
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Amenities */}
                  {hotel.amenities && hotel.amenities.length > 0 && (
                    <div style={{ marginTop: 'auto', paddingTop: '16px' }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {hotel.amenities.slice(0, 6).map((amenity, i) => (
                          <div key={i} style={{ fontSize: '10px', background: '#f8fafc', color: '#475569', padding: '4px 10px', borderRadius: '4px', fontWeight: 600, border: '1px solid #e2e8f0' }}>
                            {amenity}
                          </div>
                        ))}
                        {hotel.amenities.length > 6 && (
                          <div style={{ fontSize: '10px', background: '#f1f5f9', color: '#475569', padding: '4px 10px', borderRadius: '4px', fontWeight: 600 }}>
                            +{hotel.amenities.length - 6} More
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* ── FOOTER ───────────────────────────────────────────────────────── */}
        <div
          style={{
            background: '#0f172a',
            padding: '20px 44px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '20px',
          }}
        >
          <div
            style={{ color: '#94a3b8', fontSize: '10px', fontWeight: 600, letterSpacing: '0.3px' }}
          >
            © {new Date().getFullYear()} KLAR TRAVEL — CONFIDENTIAL B2B DOCUMENT
          </div>
          <div style={{ color: '#cbd5e1', fontSize: '10px', fontWeight: 700 }}>
            {isCapped
              ? `TOP ${shown} OF ${matched} MATCHING PROPERTIES`
              : `${shown} PROPERTIES LISTED`}
          </div>
        </div>
      </div>
    </div>
  );
});

SearchResultsPdfTemplate.displayName = 'SearchResultsPdfTemplate';
