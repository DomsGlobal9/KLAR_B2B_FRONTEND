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
 * Extracts the correct total insurance plan price for the given trip duration (in days)
 * from the plan's `pfd.ppd.ppdf` object, falling back to `plan.ptf` if unavailable.
 */
export const getInsurancePlanPrice = (plan: any, sd?: string, ed?: string): number => {
  if (!plan) return 0;

  const ppdf = plan?.pfd?.ppd?.ppdf;
  const numDays = calculateTripDays(sd, ed);

  if (ppdf && typeof ppdf === 'object') {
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
    if (Array.isArray(dayFareArray) && dayFareArray.length > 0) {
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
  }

  return plan?.ptf || 0;
};
