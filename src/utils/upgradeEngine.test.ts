import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PAID_UPGRADE_TIERS,
  UPGRADE_COMPARISON_ROWS,
  computeOrderRevenueStats,
  formatCardNumberGroups,
  formatUpgradeAmount,
  getUpgradePrice,
  isSafeHttpsUrl,
  maskCardNumber,
  validateCardNumberFormat,
  type UpgradeOrderRecord,
} from './upgradeEngine';

test('defines all 3 paid upgrade tiers (Plus, Pro, Ultra) and comparison matrix', () => {
  assert.equal(PAID_UPGRADE_TIERS.length, 3);
  assert.deepEqual(
    PAID_UPGRADE_TIERS.map((t) => t.id),
    ['plus', 'pro', 'ultra'],
  );
  assert.ok(UPGRADE_COMPARISON_ROWS.length >= 5);
  assert.ok(PAID_UPGRADE_TIERS.every((t) => t.boosts.length >= 4));
});

test('getUpgradePrice and formatUpgradeAmount calculate monthly and annual (-25%) cleanly', () => {
  const proMonthlyUsd = getUpgradePrice('pro', 'monthly', 'USD');
  assert.equal(proMonthlyUsd.totalDue, 19);
  assert.equal(formatUpgradeAmount(proMonthlyUsd.totalDue, 'USD'), '$19');

  const ultraAnnualUzs = getUpgradePrice('ultra', 'annual', 'UZS');
  assert.equal(ultraAnnualUzs.savingsPercent, 25);
  assert.equal(ultraAnnualUzs.totalDue, 4_500_000);
  assert.equal(formatUpgradeAmount(ultraAnnualUzs.totalDue, 'UZS'), '4 500 000 so‘m');
});

test('card validation enforces 16-digit Luhn checksum and safe masking', () => {
  assert.equal(validateCardNumberFormat('8600 1204 7890 1230'), false);
  assert.equal(validateCardNumberFormat('8600 0000 0000 0007'), true);
  assert.equal(validateCardNumberFormat('1234'), false);

  assert.equal(formatCardNumberGroups('8600000000000007'), '8600 0000 0000 0007');
  assert.equal(maskCardNumber('8600000000000007'), '8600 •••• •••• 0007');
});

test('isSafeHttpsUrl blocks javascript/http schemes and allows valid https payment links', () => {
  assert.equal(isSafeHttpsUrl(''), true);
  assert.equal(isSafeHttpsUrl('https://payme.uz/fallback/checkout'), true);
  assert.equal(isSafeHttpsUrl('http://payme.uz/insecure'), false);
  assert.equal(isSafeHttpsUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpsUrl('data:text/html,xss'), false);
});

test('computeOrderRevenueStats totals approved UZS/USD and pending queue count accurately', () => {
  const sampleOrders: UpgradeOrderRecord[] = [
    {
      id: 'ORD-1',
      tierId: 'pro',
      billingCycle: 'monthly',
      currency: 'UZS',
      amount: 240_000,
      buyerName: 'Ali',
      buyerContact: '@ali',
      paymentMethod: 'card_transfer',
      receiptNote: 'Chek #1',
      status: 'approved',
      createdAt: '2026-12-06T00:00:00Z',
      updatedAt: '2026-12-06T00:00:00Z',
    },
    {
      id: 'ORD-2',
      tierId: 'ultra',
      billingCycle: 'monthly',
      currency: 'USD',
      amount: 39,
      buyerName: 'Vali',
      buyerContact: '@vali',
      paymentMethod: 'stripe',
      receiptNote: 'Stripe',
      status: 'approved',
      createdAt: '2026-12-06T00:00:00Z',
      updatedAt: '2026-12-06T00:00:00Z',
    },
    {
      id: 'ORD-3',
      tierId: 'plus',
      billingCycle: 'monthly',
      currency: 'UZS',
      amount: 120_000,
      buyerName: 'Gani',
      buyerContact: '@gani',
      paymentMethod: 'card_transfer',
      receiptNote: 'Chek #3',
      status: 'pending',
      createdAt: '2026-12-06T00:00:00Z',
      updatedAt: '2026-12-06T00:00:00Z',
    },
  ];

  const stats = computeOrderRevenueStats(sampleOrders);
  assert.equal(stats.approvedUzs, 240_000);
  assert.equal(stats.approvedUsd, 39);
  assert.equal(stats.approvedCount, 2);
  assert.equal(stats.pendingCount, 1);
});
