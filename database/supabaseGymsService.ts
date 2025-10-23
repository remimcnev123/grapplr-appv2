import { supabase } from '@/lib/supabase';

/**
 * Supabase Gyms Service
 * Handles all gym-related operations with proper foreign key relationships
 */

export type Gym = {
  id: string;
  name: string;
  address: string;
  city: string;
  type: string;
  isActive: boolean;
  ownerId: string | null;
  createdAt: string;
  updatedAt: string;
};

export type GymListItem = {
  id: string;
  name: string;
  address: string;
  city: string;
  type: string;
  isClaimed: boolean; // Whether gym already has an owner
};

/**
 * Get all active gyms
 * @returns Array of gyms
 */
export async function getAllGyms(): Promise<GymListItem[]> {
  const { data, error } = await supabase
    .from('gyms')
    .select('*')
    .eq('is_active', true)
    .order('name');

  if (error) {
    console.error('Error fetching gyms:', error);
    return [];
  }

  return (data || []).map(gym => ({
    id: gym.id,
    name: gym.name,
    address: gym.address,
    city: gym.city,
    type: gym.type,
    isClaimed: gym.owner_id !== null
  }));
}

/**
 * Get available (unclaimed) gyms
 * @returns Array of gyms that don't have an owner yet
 */
export async function getAvailableGyms(): Promise<GymListItem[]> {
  const { data, error } = await supabase
    .from('gyms')
    .select('*')
    .eq('is_active', true)
    .is('owner_id', null) // Only gyms without an owner
    .order('name');

  if (error) {
    console.error('Error fetching available gyms:', error);
    return [];
  }

  return (data || []).map(gym => ({
    id: gym.id,
    name: gym.name,
    address: gym.address,
    city: gym.city,
    type: gym.type,
    isClaimed: false
  }));
}

/**
 * Get a single gym by ID
 * @param gymId - The gym UUID
 * @returns Gym object or null
 */
export async function getGymById(gymId: string): Promise<Gym | null> {
  const { data, error } = await supabase
    .from('gyms')
    .select('*')
    .eq('id', gymId)
    .single();

  if (error || !data) {
    console.error('Error fetching gym:', error);
    return null;
  }

  return {
    id: data.id,
    name: data.name,
    address: data.address,
    city: data.city,
    type: data.type,
    isActive: data.is_active,
    ownerId: data.owner_id,
    createdAt: data.created_at,
    updatedAt: data.updated_at
  };
}

/**
 * Get gym by name (case-insensitive)
 * @param gymName - The gym name
 * @returns Gym object or null
 */
export async function getGymByName(gymName: string): Promise<Gym | null> {
  const { data, error } = await supabase
    .from('gyms')
    .select('*')
    .ilike('name', gymName)
    .single();

  if (error || !data) {
    console.error('Error fetching gym by name:', error);
    return null;
  }

  return {
    id: data.id,
    name: data.name,
    address: data.address,
    city: data.city,
    type: data.type,
    isActive: data.is_active,
    ownerId: data.owner_id,
    createdAt: data.created_at,
    updatedAt: data.updated_at
  };
}

/**
 * Claim a gym (link gym owner to gym)
 * @param gymId - The gym UUID
 * @param ownerId - The owner's user ID
 * @returns Success boolean
 */
export async function claimGym(gymId: string, ownerId: string): Promise<boolean> {
  // First check if gym is already claimed
  const { data: existingGym } = await supabase
    .from('gyms')
    .select('owner_id')
    .eq('id', gymId)
    .single();

  if (existingGym?.owner_id) {
    console.error('Gym already claimed');
    return false;
  }

  // Claim the gym
  const { error } = await supabase
    .from('gyms')
    .update({ 
      owner_id: ownerId,
      updated_at: new Date().toISOString()
    })
    .eq('id', gymId)
    .is('owner_id', null); // Only update if still unclaimed

  if (error) {
    console.error('Error claiming gym:', error);
    return false;
  }

  return true;
}

/**
 * Check if a gym is already claimed
 * @param gymId - The gym UUID
 * @returns True if claimed, false otherwise
 */
export async function isGymClaimed(gymId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('gyms')
    .select('owner_id')
    .eq('id', gymId)
    .single();

  if (error || !data) {
    return false;
  }

  return data.owner_id !== null;
}

/**
 * Get gym owned by a specific user
 * @param ownerId - The owner's user ID
 * @returns Gym object or null
 */
export async function getGymByOwner(ownerId: string): Promise<Gym | null> {
  const { data, error } = await supabase
    .from('gyms')
    .select('*')
    .eq('owner_id', ownerId)
    .single();

  if (error || !data) {
    return null;
  }

  return {
    id: data.id,
    name: data.name,
    address: data.address,
    city: data.city,
    type: data.type,
    isActive: data.is_active,
    ownerId: data.owner_id,
    createdAt: data.created_at,
    updatedAt: data.updated_at
  };
}

/**
 * Search gyms by name or city
 * @param query - Search query
 * @returns Array of matching gyms
 */
export async function searchGyms(query: string): Promise<GymListItem[]> {
  const { data, error } = await supabase
    .from('gyms')
    .select('*')
    .eq('is_active', true)
    .or(`name.ilike.%${query}%,city.ilike.%${query}%,address.ilike.%${query}%`)
    .order('name');

  if (error) {
    console.error('Error searching gyms:', error);
    return [];
  }

  return (data || []).map(gym => ({
    id: gym.id,
    name: gym.name,
    address: gym.address,
    city: gym.city,
    type: gym.type,
    isClaimed: gym.owner_id !== null
  }));
}
