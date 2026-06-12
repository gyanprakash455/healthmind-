import type { NavItem } from "./types";

/**
 * Deduplicates navigation items by href to prevent React key collisions
 * and ensure stable rendering. Issues a warning if a duplicate is found.
 */
export const dedupeNavItems = (items: NavItem[]): NavItem[] => {
  const seen = new Set<string>();

  return items.filter(item => {
    // If href is not a string, we might just use the id for deduplication
    const dedupeKey = typeof item.href === 'string' ? item.href : item.id;
    
    if (seen.has(dedupeKey)) {
      console.warn(`[Navbar] Duplicate href/key detected: ${dedupeKey} (Item ID: ${item.id})`);
      return false;
    }

    seen.add(dedupeKey);
    return true;
  });
};
