import type { PaymentMethodId } from '../passenger/types';

export const PAYMENT_METHODS: {
  id: PaymentMethodId;
  label: string;
  description: string;
}[] = [
  { id: 'cash', label: 'Cash', description: 'Pay the driver at the end' },
  {
    id: 'wallet',
    label: 'Blisscars247 Wallet',
    description: 'Paid from your wallet balance',
  },
  { id: 'jazzcash', label: 'JazzCash', description: 'Mobile wallet' },
  { id: 'easypaisa', label: 'Easypaisa', description: 'Mobile wallet' },
  {
    id: 'card',
    label: 'Debit or credit card',
    description: 'Visa or Mastercard',
  },
];

export function paymentLabel(id: PaymentMethodId): string {
  return PAYMENT_METHODS.find(method => method.id === id)?.label ?? id;
}
