import { describeDomain } from './domain-catalog.js';

/* === DEMO PAYMENT RESOLUTION START === */
export function isDemoAddress(value) {
  return typeof value === 'string' && /^0x(?!0{40}$)[a-fA-F0-9]{40}$/.test(value);
}

export function resolveDemoPaymentAddress(name, holdings) {
  if (!describeDomain(name)) return null;
  const domain = holdings.find((holding) => holding.name === name);
  // Legacy receivingAddress was a comparison example, never a payment instruction.
  return !domain?.recipient && isDemoAddress(domain?.paymentAddress) ? domain.paymentAddress : null;
}
/* === DEMO PAYMENT RESOLUTION END === */

/* === LOCAL RECORD RULES START === */
export function resolveDemoDomainRecords(domain) {
  return {
    contentReference: typeof domain.contentReference === 'string' ? domain.contentReference : '',
    receivingAddress: isDemoAddress(domain.paymentAddress) && !domain.recipient ? domain.paymentAddress : '',
  };
}

export function validateDemoDomainRecords({ contentReference, receivingAddress }) {
  if (contentReference && !/^\/(?:ipfs|ipns)\/[a-zA-Z0-9.-]+(?:\/[a-zA-Z0-9._~-]+)*$/.test(contentReference)) {
    return 'Use a demo path such as /ipfs/bafyexample or /ipns/demo-key.';
  }
  if (contentReference.split('/').some((part) => part === '.' || part === '..')) {
    return 'Use an explicit content path without dot segments.';
  }
  if (receivingAddress && !isDemoAddress(receivingAddress)) {
    return 'Enter a fictional nonzero Ethereum address with 0x and 40 hexadecimal characters.';
  }
  return '';
}
/* === LOCAL RECORD RULES END === */
