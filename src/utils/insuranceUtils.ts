/**
 * Calculates total trip days based on start and end dates.
 * Formula: (ending_date - starting_date) + 1 (inclusive of both start & end dates).
 */
export const calculateTripDays = (sd?: string, ed?: string): number => {
  if (!sd || !ed) return 0;
  const startStr = String(sd).split('T')[0];
  const endStr = String(ed).split('T')[0];
  const [sYear, sMonth, sDay] = startStr.split('-').map(Number);
  const [eYear, eMonth, eDay] = endStr.split('-').map(Number);

  if (!sYear || !sMonth || !sDay || !eYear || !eMonth || !eDay) return 0;

  const utcStart = Date.UTC(sYear, sMonth - 1, sDay);
  const utcEnd = Date.UTC(eYear, eMonth - 1, eDay);
  const diffDays = Math.round((utcEnd - utcStart) / (1000 * 60 * 60 * 24));
  return Math.max(1, diffDays + 1);
};

/**
 * Resolves the per-traveller fare-component rows for the trip duration from the plan's
 * `pfd.ppd.ppdf` (search shape), picking the largest day bucket <= trip length.
 * Returns null when the plan carries no usable day bucket.
 */
const getDayFareRows = (plan: any, sd?: string, ed?: string): any[] | null => {
  const ppdf = plan?.pfd?.ppd?.ppdf;
  if (!ppdf || typeof ppdf !== 'object') return null;

  const numDays = calculateTripDays(sd, ed);
  let dayKey = String(numDays);

  // If exact day key doesn't exist, look for max key <= numDays or fallback key
  if (!ppdf[dayKey] && numDays > 0) {
    const keys = Object.keys(ppdf)
      .map(Number)
      .filter((n) => !isNaN(n))
      .sort((a, b) => a - b);
    if (keys.length > 0) {
      const validKey = keys.filter((k) => k <= numDays).pop() || keys[keys.length - 1];
      dayKey = String(validKey);
    }
  }

  const dayFareArray = ppdf[dayKey];
  return Array.isArray(dayFareArray) && dayFareArray.length > 0 ? dayFareArray : null;
};

/**
 * Extracts the correct total insurance plan price for the given trip duration (in days)
 * from the plan's `pfd.ppd.ppdf` object, falling back to `plan.ptf` if unavailable.
 */
export const getInsurancePlanPrice = (plan: any, sd?: string, ed?: string): number => {
  if (!plan) return 0;

  const dayFareArray = getDayFareRows(plan, sd, ed);
  if (dayFareArray) {
    const calculatedTotal = dayFareArray.reduce((sum: number, traveller: any) => {
      const tf = traveller?.ifc?.TF;
      if (typeof tf === 'number' && tf > 0) {
        return sum + tf;
      }
      const sp = traveller?.ifc?.SP || 0;
      const spgst = traveller?.ifc?.SPGST || 0;
      return sum + sp + spgst;
    }, 0);

    if (calculatedTotal > 0) {
      return calculatedTotal;
    }
  }

  return plan?.ptf || 0;
};

/** Sums one `ifc` key over a list of fare components, ignoring absent/non-numeric entries. */
const sumFareComponent = (fareComponents: any[], key: string): number =>
  fareComponents.reduce((sum: number, ifc: any) => {
    const value = ifc?.[key];
    return typeof value === 'number' && isFinite(value) ? sum + value : sum;
  }, 0);

/**
 * Totals a single TripSafe insurance fare component (`ifc.<key>`) across every traveller
 * on a plan, handling both the search shape (`pfd.ppd.ppdf`) and the review/book shape
 * (`iti[].fd.ifc`, with `tfd.ifc` as the pre-aggregated total).
 *
 * Returns 0 when the component is absent, so a missing key never yields NaN.
 */
export const getInsuranceFareTotal = (
  plan: any,
  key: string,
  sd?: string,
  ed?: string,
): number => {
  if (!plan) return 0;

  // Review/Book shape: one fare block per traveller.
  const travellers = plan?.iti;
  if (Array.isArray(travellers) && travellers.length > 0) {
    const total = sumFareComponent(
      travellers.map((t: any) => t?.fd?.ifc),
      key,
    );
    if (total > 0) return total;
  }

  // Review/Book plan totals (already aggregated across travellers).
  const planTotal = plan?.tfd?.ifc?.[key];
  if (typeof planTotal === 'number' && isFinite(planTotal)) return planTotal;

  // Search shape: per-day, per-age fare components.
  const dayFareArray = getDayFareRows(plan, sd, ed);
  if (dayFareArray) {
    return sumFareComponent(
      dayFareArray.map((row: any) => row?.ifc),
      key,
    );
  }

  return 0;
};

/**
 * Total Agent Commission for a plan, summed across every traveller.
 *
 * TripSafe v6.0 exposes the commission as `ifc.AC` and it is used as-is: the documented
 * agent money identity is `NF = TF - AC + ACTDS`, which closes to the paisa on every
 * sample response (search, review and book). BXP/BXPGST are *supplier cost* components
 * sitting inside the base fare (`BF = AP + BXP + IP + APGST + BXPGST + IPGST`, and
 * `BF + IMU = TF`), so they are already inside what the customer pays and are never
 * netted off `AC`. Search responses omit BXP/BXPGST entirely while the identity still
 * holds, which confirms `AC` is complete on its own.
 */
export const getInsuranceAgentCommission = (plan: any, sd?: string, ed?: string): number =>
  getInsuranceFareTotal(plan, 'AC', sd, ed);
