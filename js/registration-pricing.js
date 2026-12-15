/* === EXPERIMENTAL REGISTRATION PRICING START === */
const weiPerEth = 10n ** 18n;
export const oneMoopInBaseUnits = 10n ** 18n;
export const moopDiscountBasisPoints = 2_000n;

export const pricingTiers = [
  { label: '1–2', maxLength: 2, feeWei: 200_000_000_000_000_000n },
  { label: '3', maxLength: 3, feeWei: 100_000_000_000_000_000n },
  { label: '4', maxLength: 4, feeWei: 50_000_000_000_000_000n },
  { label: '5', maxLength: 5, feeWei: 20_000_000_000_000_000n },
  { label: '6', maxLength: 6, feeWei: 10_000_000_000_000_000n },
  { label: '7', maxLength: 7, feeWei: 8_000_000_000_000_000n },
  { label: '8+', maxLength: 63, feeWei: 4_000_000_000_000_000n },
];

export function normalizeDomainLabel(value) {
  const label = typeof value === 'string' ? value.trim() : '';
  return /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/.test(label)
    ? label.toLowerCase()
    : '';
}

export function standardRegistrationFeeWei(canonicalLabel) {
  if (!canonicalLabel || normalizeDomainLabel(canonicalLabel) !== canonicalLabel) {
    throw new RangeError('A validated canonical label is required.');
  }
  return pricingTiers.find(({ maxLength }) => canonicalLabel.length <= maxLength).feeWei;
}

export function priceRegistration(standardFeeWei, mode) {
  if (typeof standardFeeWei !== 'bigint' || standardFeeWei <= 0n) {
    throw new RangeError('A positive fee in wei is required.');
  }
  if (mode !== 'standard' && mode !== 'moop') throw new RangeError('Unknown registration mode.');

  const discountWei = mode === 'moop' ? standardFeeWei * moopDiscountBasisPoints / 10_000n : 0n;
  return { standardFeeWei, discountWei, registrationFeeWei: standardFeeWei - discountWei };
}

export function formatEth(feeWei) {
  const whole = feeWei / weiPerEth;
  const fraction = String(feeWei % weiPerEth).padStart(18, '0').replace(/0+$/, '');
  return (fraction ? whole + '.' + fraction : String(whole)) + ' ETH';
}
/* === EXPERIMENTAL REGISTRATION PRICING END === */
