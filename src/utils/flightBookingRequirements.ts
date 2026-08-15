/**
 * TripJack Review `conditions` → booking field requirements (C-4).
 *
 * The Review response is the source of truth for which traveller fields a
 * booking actually needs. The form previously hardcoded these — GST was
 * decided by substring-matching the fare identifier, emergency contact was
 * always mandatory — which both blocked bookings TripJack would have accepted
 * and omitted fields it requires.
 *
 * This mirrors `reviewConditions.util.ts` in flight-service so the form and
 * the server enforce exactly the same rules. The backend now returns a
 * resolved `bookingRequirements` object; this reads that when present and
 * otherwise resolves the raw `conditions` itself, so it works against either
 * shape of stored review data.
 *
 * Field definitions — Flights 1.8.2 pp. 32, 37-38; Air 2.0 pp. 42, 57-58.
 */

export interface FlightBookingRequirements {
  passport: {
    required: boolean;
    expiryRequired: boolean;
    issueDateRequired: boolean;
  };
  dob: {
    adult: boolean;
    child: boolean;
    infant: boolean;
  };
  gst: {
    applicable: boolean;
    mandatory: boolean;
  };
  emergencyContact: {
    required: boolean;
  };
  documentId: {
    applicable: boolean;
    mandatory: boolean;
  };
  pan: {
    applicable: boolean;
  };
  seat: {
    /** Seat selection is offered for this itinerary (conditions.isa). */
    applicable: boolean;
    /**
     * Seat selection is *mandatory* — IndiGo Upfront fare. Distinct from
     * `applicable`: that says seats can be chosen, this says they must be.
     * Driven by the per-trip `ism` flag, not by `conditions`.
     */
    mandatory: boolean;
    /**
     * Segment ids belonging to trips flagged `ism: true`. Every adult and
     * child needs a seat on each; infants are exempt.
     */
    mandatorySegmentIds: string[];
  };
  hold: {
    allowed: boolean;
  };
}

/** Nothing conditional is required until TripJack says so. */
export const NO_REQUIREMENTS: FlightBookingRequirements = {
  passport: { required: false, expiryRequired: false, issueDateRequired: false },
  dob: { adult: false, child: false, infant: false },
  gst: { applicable: false, mandatory: false },
  emergencyContact: { required: false },
  documentId: { applicable: false, mandatory: false },
  pan: { applicable: false },
  seat: { applicable: false, mandatory: false, mandatorySegmentIds: [] },
  hold: { allowed: false },
};

/** Pax types that must hold a seat on an Upfront segment. Infants are exempt. */
export const SEAT_MANDATE_PAX_TYPES = ['ADULT', 'CHILD'];

/**
 * Segment ids on trips where seat selection is mandatory (IndiGo Upfront).
 *
 * `ism` arrives per trip (`tripInfos[].ism`, mapped to `TripInformation[].ism`),
 * so the mandate covers every segment of that trip. Trips without the flag are
 * untouched — the rule applies only to Upfront fares.
 */
export function mandatorySeatSegmentIds(reviewData: any): string[] {
  const root =
    reviewData?.mappedData ||
    reviewData?.data?.mappedData ||
    reviewData?.data ||
    reviewData;
  const trips = root?.TripInformation || root?.tripInfos || [];
  const ids: string[] = [];

  for (const trip of trips) {
    if (!flag(trip?.ism)) continue;
    for (const seg of trip?.SegmentInformation || trip?.sI || []) {
      const id = seg?.SegmentID ?? seg?.id;
      if (id !== undefined && id !== null) ids.push(String(id));
    }
  }

  return Array.from(new Set(ids));
}

function flag(value: unknown): boolean {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') return value.toLowerCase() === 'true';
  return false;
}

/** Dig the raw `conditions` out of whichever review shape we were handed. */
function findConditions(reviewData: any): any {
  return (
    reviewData?.conditions ||
    reviewData?.mappedData?.conditions ||
    reviewData?.data?.mappedData?.conditions ||
    reviewData?.data?.conditions ||
    {}
  );
}

/** A backend-resolved requirements object, if the response carried one. */
function findServerRequirements(reviewData: any): any {
  return (
    reviewData?.bookingRequirements ||
    reviewData?.data?.bookingRequirements ||
    null
  );
}

/**
 * Resolve the booking requirements implied by a Review response.
 *
 * Prefers the backend's resolved object so client and server cannot drift;
 * falls back to interpreting `conditions` directly.
 */
export function resolveFlightBookingRequirements(
  reviewData: any,
): FlightBookingRequirements {
  // `ism` always comes from the review body itself, so it is resolved the same
  // way whether or not the backend supplied a requirements object.
  const mandatorySegmentIds = mandatorySeatSegmentIds(reviewData);

  const fromServer = findServerRequirements(reviewData);
  if (fromServer?.passport && fromServer?.gst) {
    const serverSegmentIds: string[] = Array.isArray(fromServer.seat?.mandatorySegmentIds)
      ? fromServer.seat.mandatorySegmentIds.map(String)
      : [];
    const seatSegmentIds = serverSegmentIds.length ? serverSegmentIds : mandatorySegmentIds;

    return {
      passport: {
        required: flag(fromServer.passport.required),
        expiryRequired: flag(fromServer.passport.expiryRequired),
        issueDateRequired: flag(fromServer.passport.issueDateRequired),
      },
      dob: {
        adult: flag(fromServer.dob?.adult),
        child: flag(fromServer.dob?.child),
        infant: flag(fromServer.dob?.infant),
      },
      gst: {
        applicable: flag(fromServer.gst.applicable),
        mandatory: flag(fromServer.gst.mandatory),
      },
      emergencyContact: { required: flag(fromServer.emergencyContact?.required) },
      documentId: {
        applicable: flag(fromServer.documentId?.applicable),
        mandatory: flag(fromServer.documentId?.mandatory),
      },
      pan: { applicable: flag(fromServer.pan?.applicable) },
      seat: {
        applicable: flag(fromServer.seat?.applicable),
        mandatory: seatSegmentIds.length > 0,
        mandatorySegmentIds: seatSegmentIds,
      },
      hold: { allowed: flag(fromServer.hold?.allowed) },
    };
  }

  const c = findConditions(reviewData);
  const pcs = c.pcs || {};
  const dob = c.dob || {};
  const gst = c.gst || {};
  const dc = c.dc || {};

  // `dobe` makes DOB mandatory for every passenger regardless of the
  // per-paxtype flags (1.8.2 p. 32).
  const dobEveryone = flag(pcs.dobe);

  return {
    passport: {
      required: flag(pcs.pm),
      expiryRequired: flag(pcs.pped),
      issueDateRequired: flag(pcs.pid),
    },
    dob: {
      adult: dobEveryone || flag(dob.adobr),
      child: dobEveryone || flag(dob.cdobr),
      infant: dobEveryone || flag(dob.idobr),
    },
    gst: {
      applicable: flag(gst.gstappl) || flag(gst.igm),
      mandatory: flag(gst.igm),
    },
    emergencyContact: { required: flag(c.iecr) },
    documentId: {
      applicable: flag(dc.ida) || flag(dc.idm),
      mandatory: flag(dc.idm),
    },
    pan: { applicable: flag(c.ipa) },
    seat: {
      applicable: flag(c.isa),
      mandatory: mandatorySegmentIds.length > 0,
      mandatorySegmentIds,
    },
    hold: { allowed: flag(c.isBA) },
  };
}

/**
 * Which travellers still need a seat, given the current selection.
 *
 * `selectedSeatsPerTravelerPerSegment` is the shape SeatSelection already
 * keeps: { [travellerIndex]: { [segmentId]: seatCode } }.
 *
 * Returns one entry per traveller who is short a seat, so the UI can name the
 * traveller and the segment rather than showing a bare "seats required".
 */
export function findMissingMandatorySeats(
  requirements: FlightBookingRequirements,
  paxTypes: string[],
  selectedSeatsPerTravelerPerSegment: { [travelerIndex: number]: { [segmentId: string]: string } },
): Array<{ travellerIndex: number; missingSegmentIds: string[] }> {
  const mandatory = requirements.seat.mandatorySegmentIds;
  if (!mandatory.length) return [];

  const missing: Array<{ travellerIndex: number; missingSegmentIds: string[] }> = [];

  paxTypes.forEach((paxType, travellerIndex) => {
    if (!SEAT_MANDATE_PAX_TYPES.includes(String(paxType).toUpperCase())) return;

    const seats = selectedSeatsPerTravelerPerSegment?.[travellerIndex] || {};
    const missingSegmentIds = mandatory.filter((segmentId) => !seats[segmentId]);

    if (missingSegmentIds.length) {
      missing.push({ travellerIndex, missingSegmentIds });
    }
  });

  return missing;
}

/** Whether DOB is required for a given passenger type. */
export function isDobRequired(
  paxType: string | undefined,
  requirements: FlightBookingRequirements,
): boolean {
  const type = String(paxType || '').toUpperCase();
  if (type === 'CHILD') return requirements.dob.child;
  if (type === 'INFANT') return requirements.dob.infant;
  return requirements.dob.adult;
}
