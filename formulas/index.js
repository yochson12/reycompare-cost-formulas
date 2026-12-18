function nonnegative(value, name) {
  if (!Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be a nonnegative finite number`);
  return value;
}

function date(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new RangeError('Use YYYY-MM-DD dates');
  const parsed = new Date(`${value}T00:00:00Z`);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) throw new RangeError('Invalid date');
  return parsed;
}

export function roamingVsEsim({ days, dailyRoaming, esimCost }) {
  if (!Number.isInteger(days) || days < 1) throw new RangeError('days must be a positive whole number');
  const roamingCost = days * nonnegative(dailyRoaming, 'dailyRoaming');
  return { roamingCost, esimCost: nonnegative(esimCost, 'esimCost'), savings: roamingCost - esimCost };
}

export function broadbandTotal({ startDate, monthlyRate, setupFee = 0, increases = [] }) {
  const start = date(startDate);
  const initial = Math.round(nonnegative(monthlyRate, 'monthlyRate') * 100);
  const setup = Math.round(nonnegative(setupFee, 'setupFee') * 100);
  const steps = increases.map(step => {
    const when = date(step.date);
    const amount = nonnegative(step.amount, 'increase amount');
    if (when < start || !['fixed', 'percent'].includes(step.type) || (step.type === 'percent' && amount > 100)) {
      throw new RangeError('Invalid scheduled increase');
    }
    return { when, amount, type: step.type };
  }).sort((a, b) => a.when - b.when);
  if (steps.some((step, i) => i > 0 && +step.when === +steps[i - 1].when)) throw new RangeError('Duplicate increase dates');
  let monthly = initial;
  let total = setup;
  let next = 0;
  for (let month = 0; month < 24; month++) {
    const year = start.getUTCFullYear();
    const offset = start.getUTCMonth() + month;
    const lastDay = new Date(Date.UTC(year, offset + 1, 0)).getUTCDate();
    const bill = new Date(Date.UTC(year, offset, Math.min(lastDay, start.getUTCDate())));
    while (steps[next] && steps[next].when <= bill) {
      const step = steps[next++];
      monthly = step.type === 'fixed' ? monthly + Math.round(step.amount * 100) : Math.round(monthly * (1 + step.amount / 100));
    }
    total += monthly;
  }
  return { total: total / 100, increase: (total - setup - initial * 24) / 100 };
}

export function evCharging({ distance, efficiency, lossPercent, standardRate, offPeakRate, offPeakPercent }) {
  nonnegative(distance, 'distance');
  if (!Number.isFinite(efficiency) || efficiency <= 0) throw new RangeError('efficiency must be positive');
  if (nonnegative(lossPercent, 'lossPercent') >= 100) throw new RangeError('lossPercent must be below 100');
  if (nonnegative(offPeakPercent, 'offPeakPercent') > 100) throw new RangeError('offPeakPercent must be at most 100');
  nonnegative(standardRate, 'standardRate');
  nonnegative(offPeakRate, 'offPeakRate');
  const gridKwh = distance / efficiency / (1 - lossPercent / 100);
  const standardCost = gridKwh * standardRate / 100;
  const blendedCost = gridKwh * (standardRate * (1 - offPeakPercent / 100) + offPeakRate * offPeakPercent / 100) / 100;
  return { gridKwh, standardCost, blendedCost, savings: standardCost - blendedCost };
}

export function subscriptionAudit({ monthly = [], annual = [] }) {
  const sum = (values) => values.reduce((total, value) => total + nonnegative(value, 'subscription cost'), 0);
  const annualTotal = 12 * sum(monthly) + sum(annual);
  return { annualTotal, averageMonthly: annualTotal / 12 };
}
