import type { SupportCategory } from '../passenger/types';
import type { Option } from './driverRegistration';

export const SUPPORT_CATEGORIES: Option<SupportCategory>[] = [
  { id: 'safety', label: 'Safety' },
  { id: 'trip', label: 'A trip' },
  { id: 'payment', label: 'Payment or refund' },
  { id: 'lostItem', label: 'Lost item' },
  { id: 'other', label: 'Something else' },
];

export function supportCategoryLabel(id: SupportCategory): string {
  return SUPPORT_CATEGORIES.find(category => category.id === id)?.label ?? id;
}
