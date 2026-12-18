import test from 'node:test';
import assert from 'node:assert/strict';
import { roamingVsEsim, broadbandTotal, evCharging, subscriptionAudit } from './index.js';

test('roaming savings and negative savings', () => {
  assert.deepEqual(roamingVsEsim({ days: 10, dailyRoaming: 6, esimCost: 15 }), { roamingCost: 60, esimCost: 15, savings: 45 });
  assert.equal(roamingVsEsim({ days: 1, dailyRoaming: 2, esimCost: 4 }).savings, -2);
});

test('dated broadband increases on billing anniversaries', () => {
  assert.deepEqual(broadbandTotal({ startDate: '2026-01-31', monthlyRate: 28, setupFee: 10, increases: [{ date: '2027-01-31', amount: 3, type: 'fixed' }] }), { total: 718, increase: 36 });
  assert.deepEqual(broadbandTotal({ startDate: '2026-01-31', monthlyRate: 30, increases: [{ date: '2026-02-28', amount: 10, type: 'percent' }] }), { total: 789, increase: 69 });
});

test('EV loss and off-peak share', () => {
  const cost = evCharging({ distance: 600, efficiency: 4, lossPercent: 10, standardRate: 28, offPeakRate: 7, offPeakPercent: 80 });
  assert.ok(Math.abs(cost.blendedCost - 56 / 3) < 1e-9);
  assert.ok(Math.abs(cost.savings - 28) < 1e-9);
});

test('subscription annual and average totals', () => {
  assert.deepEqual(subscriptionAudit({ monthly: [12, 20, 8], annual: [60] }), { annualTotal: 540, averageMonthly: 45 });
});

test('rejects invalid inputs', () => {
  assert.throws(() => roamingVsEsim({ days: 0, dailyRoaming: 6, esimCost: 15 }));
  assert.throws(() => broadbandTotal({ startDate: '2026-02-30', monthlyRate: 30 }));
  assert.throws(() => evCharging({ distance: 600, efficiency: 4, lossPercent: 100, standardRate: 28, offPeakRate: 7, offPeakPercent: 80 }));
  assert.throws(() => subscriptionAudit({ monthly: [-1] }));
});
