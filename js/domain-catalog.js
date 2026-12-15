import { domainExtensions } from '../data/demo-catalog.js';
import { normalizeDomainLabel, standardRegistrationFeeWei } from './registration-pricing.js';

/* === DEMO NAME VALIDATION START === */
export function describeDomain(name) {
  if (typeof name !== 'string') return null;
  const separator = name.indexOf('.');
  if (separator < 1) return null;

  const label = normalizeDomainLabel(name.slice(0, separator));
  const extension = domainExtensions.find(({ suffix }) => suffix === name.slice(separator));
  if (!label || !extension || label + extension.suffix !== name) return null;

  return { name, label, ...extension, standardFeeWei: standardRegistrationFeeWei(label) };
}
/* === DEMO NAME VALIDATION END === */
