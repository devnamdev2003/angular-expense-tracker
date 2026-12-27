import { WishlistPriority } from '../../../service/localStorage/wishlist.service';

/** Look & feel of each priority level (shared by the list, details and form screens). */
export interface PriorityMeta {
  key: WishlistPriority;
  label: string;
  icon: string;
  /** Classes for the small badge */
  badge: string;
  /** Left border colour of a list card */
  dot: string;
}

export const PRIORITIES: PriorityMeta[] = [
  { key: 'high', label: 'High', icon: 'fa-fire', badge: 'bg-red-500/10 text-red-500 border-red-500/20', dot: 'border-red-500' },
  { key: 'medium', label: 'Medium', icon: 'fa-bolt', badge: 'bg-amber-500/10 text-amber-500 border-amber-500/20', dot: 'border-amber-500' },
  { key: 'low', label: 'Low', icon: 'fa-leaf', badge: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20', dot: 'border-emerald-500' }
];

export function priorityMeta(p: WishlistPriority | undefined): PriorityMeta {
  return PRIORITIES.find(x => x.key === p) || PRIORITIES[1];
}

/** Formats a money amount without decimals, e.g. 12,500 (used inside generated sentences). */
export function fmtMoney(n: number): string {
  return Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 });
}
