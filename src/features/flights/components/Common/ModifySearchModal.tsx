import { useRef, useState } from 'react';
import {
  X, Calendar, Users, ArrowRightLeft,
  Plus, Minus, Search, ChevronDown,
} from 'lucide-react';
import LocationAutocomplete from './LocationAutocomplete'; 

// ── Types ─────────────────────────────────────────────────────────────
type TripType = 'oneway' | 'return' | 'multicity';

interface PaxInfo {
  ADULT: number;
  CHILD: number;
  INFANT: number;
}

interface Segment {
  from: string;
  to: string;
  date: string;
}

export interface ModifySearchValues {
  tripType: TripType;
  from: string;
  to: string;
  departureDate: string;
  returnDate: string;
  paxInfo: PaxInfo;
  cabinClass: string;
  segments: Segment[];
}

interface ModifySearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Current search values to pre-fill the form */
  initialValues: ModifySearchValues;
  /** Called with the updated values when the user clicks Search */
  onSearch: (values: ModifySearchValues) => void | Promise<void>;
}

// ── Helpers ───────────────────────────────────────────────────────────
const today = new Date().toISOString().split('T')[0];

const cabinLabel: Record<string, string> = {
  ECONOMY: 'Economy',
  PREMIUM_ECONOMY: 'Prem. Economy',
  BUSINESS: 'Business',
  FIRST: 'First',
};

// ── Component ─────────────────────────────────────────────────────────
export default function ModifySearchModal({
  isOpen,
  onClose,
  initialValues,
  onSearch,
}: ModifySearchModalProps) {

  // ── Local state (pre-filled from initialValues) ───────────────────
  const [tripType, setTripType]         = useState<TripType>(initialValues.tripType);
  const [from, setFrom]                 = useState(initialValues.from);
  const [to, setTo]                     = useState(initialValues.to);
  const [departureDate, setDepartureDate] = useState(initialValues.departureDate);
  const [returnDate, setReturnDate]     = useState(initialValues.returnDate);
  const [paxInfo, setPaxInfo]           = useState<PaxInfo>(initialValues.paxInfo);
  const [cabinClass, setCabinClass]     = useState(initialValues.cabinClass);
  const [segments, setSegments]         = useState<Segment[]>(initialValues.segments);
  const [showTravelerDropdown, setShowTravelerDropdown] = useState(false);
  const [isLoading, setIsLoading]       = useState(false);

  const travelerRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  // ── Helpers ─────────────────────────────────────────────────────────
  const travelersLabel = (() => {
    const total = paxInfo.ADULT + paxInfo.CHILD + paxInfo.INFANT;
    return `${total} Traveller${total > 1 ? 's' : ''} · ${cabinLabel[cabinClass] ?? cabinClass}`;
  })();

  const handleSwapLocations = () => {
    setFrom(to);
    setTo(from);
  };

  const updateSegment = (index: number, field: keyof Segment, value: string) => {
    setSegments(prev => prev.map((s, i) => i === index ? { ...s, [field]: value } : s));
  };

  const handleAddSegment = () => {
    if (segments.length < 5) {
      setSegments(prev => [...prev, { from: '', to: '', date: '' }]);
    }
  };

  const handleRemoveSegment = (index: number) => {
    setSegments(prev => prev.filter((_, i) => i !== index));
  };

  const handleSearch = async () => {
    setIsLoading(true);
    try {
      await onSearch({ tripType, from, to, departureDate, returnDate, paxInfo, cabinClass, segments });
      onClose();
    } catch (err) {
      console.error('Search failed:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // ── Sub-components ───────────────────────────────────────────────────
  const FieldLabel = ({ children }: { children: string }) => (
    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">{children}</p>
  );

  const DateInput = ({
    value, min, onChange,
  }: { value: string; min: string; onChange: (v: string) => void }) => (
    <div className="relative">
      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
      <input
        type="date"
        value={value}
        min={min}
        onChange={(e) => onChange(e.target.value)}
        className="w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl text-sm focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none transition"
      />
    </div>
  );

  const PaxRow = ({
    label, sub, count, onDec, onInc,
  }: { label: string; sub: string; count: number; onDec: () => void; onInc: () => void }) => (
    <div className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
      <div>
        <p className="text-sm font-bold text-gray-900" style={{ fontFamily: "'Sora', sans-serif" }}>{label}</p>
        <p className="text-xs text-gray-400">{sub}</p>
      </div>
      <div className="flex items-center gap-3">
        <button onClick={onDec} className="w-8 h-8 rounded-full border border-gray-200 hover:bg-gray-100 flex items-center justify-center transition">
          <Minus className="w-3.5 h-3.5 text-gray-600" />
        </button>
        <span className="w-5 text-center text-sm font-black text-gray-900" style={{ fontFamily: "'Sora', sans-serif" }}>
          {count}
        </span>
        <button onClick={onInc} className="w-8 h-8 rounded-full border border-gray-200 hover:bg-gray-100 flex items-center justify-center transition">
          <Plus className="w-3.5 h-3.5 text-gray-600" />
        </button>
      </div>
    </div>
  );

  // ── Render ────────────────────────────────────────────────────────────
  return (
    <>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=Inter:wght@400;500;600;700&display=swap');`}</style>

      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center px-4"
        style={{ fontFamily: "'Inter', sans-serif" }}
      >
        <div className="bg-white rounded-3xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col">

          {/* Top accent bar */}
          <div className="h-1 shrink-0 bg-gradient-to-r from-indigo-500 via-blue-500 to-cyan-400" />

          {/* Header */}
          <div className="shrink-0 px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-black text-gray-900" style={{ fontFamily: "'Sora', sans-serif" }}>
                Modify Search
              </h2>
              <p className="text-xs text-gray-400 mt-0.5">Update your travel preferences</p>
            </div>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4 text-gray-600" />
            </button>
          </div>

          {/* Trip type tabs */}
          <div className="shrink-0 flex bg-gray-50 border-b border-gray-100 px-6">
            {(['oneway', 'return', 'multicity'] as TripType[]).map((type) => {
              const label = type === 'oneway' ? 'One Way' : type === 'return' ? 'Round Trip' : 'Multi City';
              const active = tripType === type;
              return (
                <button
                  key={type}
                  onClick={() => setTripType(type)}
                  className={`relative py-3.5 px-5 text-sm font-bold transition-colors mr-1 ${active ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
                  style={{ fontFamily: "'Sora', sans-serif" }}
                >
                  {label}
                  {active && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full" />}
                </button>
              );
            })}
          </div>

          {/* Scrollable form */}
          <div className="flex-1 overflow-y-auto p-6 space-y-5">

            {tripType === 'multicity' ? (

              /* ── Multi-city ──────────────────────────────────── */
              <div className="space-y-4">
                {segments.map((segment, index) => (
                  <div
                    key={index}
                    className="relative grid grid-cols-1 md:grid-cols-12 gap-4 items-end bg-gradient-to-br from-gray-50 to-blue-50/40 border border-gray-200 p-5 pt-7 rounded-2xl"
                  >
                    {/* Segment badge */}
                    <div className="absolute top-0 left-4 -translate-y-1/2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-sm" style={{ fontFamily: "'Sora', sans-serif" }}>
                      Flight {index + 1}
                    </div>

                    <div className="md:col-span-5">
                      <FieldLabel>From</FieldLabel>
                      <LocationAutocomplete value={segment.from} onChange={(v) => updateSegment(index, 'from', v)} placeholder="Origin city or airport" />
                    </div>

                    <div className="md:col-span-1 flex justify-center items-end pb-1">
                      <div className="w-8 h-8 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center">
                        <ArrowRightLeft className="w-4 h-4 text-gray-400" />
                      </div>
                    </div>

                    <div className="md:col-span-4">
                      <FieldLabel>To</FieldLabel>
                      <LocationAutocomplete value={segment.to} onChange={(v) => updateSegment(index, 'to', v)} placeholder="Destination city or airport" />
                    </div>

                    <div className="md:col-span-2">
                      <FieldLabel>Date</FieldLabel>
                      <DateInput value={segment.date} min={today} onChange={(v) => updateSegment(index, 'date', v)} />
                    </div>

                    {index > 1 && (
                      <button
                        onClick={() => handleRemoveSegment(index)}
                        className="absolute -right-2.5 -top-2.5 w-7 h-7 bg-red-50 hover:bg-red-100 text-red-500 rounded-full flex items-center justify-center shadow-sm border border-red-200 transition"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}

                <button
                  onClick={handleAddSegment}
                  disabled={segments.length >= 5}
                  className="flex items-center gap-2 text-blue-600 font-semibold text-sm hover:text-blue-700 disabled:opacity-40 transition-colors"
                >
                  <div className="w-6 h-6 rounded-full border-2 border-blue-400 flex items-center justify-center">
                    <Plus className="w-3.5 h-3.5" />
                  </div>
                  Add another city
                </button>
              </div>

            ) : (

              /* ── One-way / Return ─────────────────────────────── */
              <div className="space-y-5">

                {/* From / Swap / To */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-3 items-end">
                  <div className="lg:col-span-3">
                    <FieldLabel>From</FieldLabel>
                    <LocationAutocomplete value={from} onChange={setFrom} placeholder="Mumbai (BOM)" />
                  </div>

                  <div className="flex justify-center items-end pb-1">
                    <button
                      onClick={handleSwapLocations}
                      className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-50 to-indigo-100 border border-blue-200 hover:from-blue-100 hover:to-indigo-200 flex items-center justify-center shadow-sm transition-all active:scale-90"
                    >
                      <ArrowRightLeft className="w-4 h-4 text-blue-600" />
                    </button>
                  </div>

                  <div className="lg:col-span-3">
                    <FieldLabel>To</FieldLabel>
                    <LocationAutocomplete value={to} onChange={setTo} placeholder="Chandigarh (IXC)" />
                  </div>
                </div>

                {/* Dates + Travelers */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">

                  <div>
                    <FieldLabel>Departure</FieldLabel>
                    <DateInput value={departureDate} min={today} onChange={setDepartureDate} />
                  </div>

                  {tripType === 'return' && (
                    <div>
                      <FieldLabel>Return</FieldLabel>
                      <DateInput value={returnDate} min={departureDate || today} onChange={setReturnDate} />
                    </div>
                  )}

                  <div className={tripType === 'return' ? '' : 'lg:col-span-3'}>
                    <FieldLabel>Travelers & Class</FieldLabel>
                    <div className="relative" ref={travelerRef}>
                      <button
                        onClick={() => setShowTravelerDropdown(!showTravelerDropdown)}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl flex items-center justify-between text-sm bg-white hover:border-blue-300 hover:ring-2 hover:ring-blue-100 transition-all"
                      >
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-gray-400" />
                          <span className="font-semibold text-gray-700">{travelersLabel}</span>
                        </div>
                        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${showTravelerDropdown ? 'rotate-180' : ''}`} />
                      </button>

                      {showTravelerDropdown && (
                        <div className="absolute z-50 mt-2 w-80 right-0 bg-white border border-gray-100 rounded-2xl shadow-2xl p-5">

                          <PaxRow
                            label="Adults" sub="12+ years"
                            count={paxInfo.ADULT}
                            onDec={() => setPaxInfo({ ...paxInfo, ADULT: Math.max(1, paxInfo.ADULT - 1) })}
                            onInc={() => setPaxInfo({ ...paxInfo, ADULT: paxInfo.ADULT + 1 })}
                          />
                          <PaxRow
                            label="Children" sub="2–11 years"
                            count={paxInfo.CHILD}
                            onDec={() => setPaxInfo({ ...paxInfo, CHILD: Math.max(0, paxInfo.CHILD - 1) })}
                            onInc={() => setPaxInfo({ ...paxInfo, CHILD: paxInfo.CHILD + 1 })}
                          />
                          <PaxRow
                            label="Infants" sub="Under 2 years"
                            count={paxInfo.INFANT}
                            onDec={() => setPaxInfo({ ...paxInfo, INFANT: Math.max(0, paxInfo.INFANT - 1) })}
                            onInc={() => setPaxInfo({ ...paxInfo, INFANT: paxInfo.INFANT + 1 })}
                          />

                          {/* Cabin class */}
                          <div className="pt-4 mt-2 border-t border-gray-100">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Cabin Class</p>
                            <div className="grid grid-cols-2 gap-2">
                              {(['ECONOMY', 'PREMIUM_ECONOMY', 'BUSINESS', 'FIRST'] as const).map((cls) => (
                                <button
                                  key={cls}
                                  onClick={() => setCabinClass(cls)}
                                  className={`py-2 px-3 text-xs font-bold rounded-xl border-2 transition-all ${
                                    cabinClass === cls
                                      ? 'bg-gradient-to-br from-blue-500 to-indigo-600 border-transparent text-white shadow-md shadow-blue-100'
                                      : 'border-gray-200 text-gray-600 hover:border-blue-200 hover:text-blue-600'
                                  }`}
                                  style={{ fontFamily: "'Sora', sans-serif" }}
                                >
                                  {cabinLabel[cls]}
                                </button>
                              ))}
                            </div>
                          </div>

                          <button
                            onClick={() => setShowTravelerDropdown(false)}
                            className="mt-5 w-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white py-2.5 rounded-xl font-bold text-sm hover:from-blue-600 hover:to-indigo-700 shadow-md shadow-blue-100 transition-all"
                            style={{ fontFamily: "'Sora', sans-serif" }}
                          >
                            Done
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex gap-3 pt-5 border-t border-gray-100">
              <button
                onClick={onClose}
                className="flex-1 px-6 py-3 border border-gray-200 rounded-xl font-semibold text-sm text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSearch}
                disabled={isLoading}
                className="flex-1 bg-gradient-to-br from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white px-6 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-blue-200 transition-all disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.98]"
                style={{ fontFamily: "'Sora', sans-serif" }}
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Searching…
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    Search Flights
                  </>
                )}
              </button>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}