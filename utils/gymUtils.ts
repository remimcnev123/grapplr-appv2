/**
 * Utility functions for gym name handling and normalization
 */

/**
 * Normalize gym name for consistent matching across the app
 * Removes extra whitespace, converts to lowercase for comparison
 * @param gymName - The gym name to normalize
 * @returns Normalized gym name for comparison
 */
export function normalizeGymName(gymName: string): string {
  return gymName.trim().toLowerCase();
}

/**
 * Compare two gym names for equality (case-insensitive, whitespace-insensitive)
 * @param gym1 - First gym name
 * @param gym2 - Second gym name
 * @returns true if gym names match
 */
export function gymsMatch(gym1: string, gym2: string): boolean {
  return normalizeGymName(gym1) === normalizeGymName(gym2);
}
