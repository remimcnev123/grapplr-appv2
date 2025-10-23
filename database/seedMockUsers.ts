import { createOrUpdateSocialUser } from './socialService';

// Mock users for testing the social features
export const MOCK_USERS = [
  {
    userId: 'mock_user_1',
    name: 'Marcus Silva',
    belt: 'Purple Belt',
    gym: 'Alliance BJJ',
    location: 'Manchester',
    isPublic: true
  },
  {
    userId: 'mock_user_2',
    name: 'Sarah Johnson',
    belt: 'Blue Belt',
    gym: 'Gracie Barra',
    location: 'London',
    isPublic: true
  },
  {
    userId: 'mock_user_3',
    name: 'David Kim',
    belt: 'Purple Belt',
    gym: 'Roger Gracie Academy',
    location: 'London',
    isPublic: true
  },
  {
    userId: 'mock_user_4',
    name: 'Emma Thompson',
    belt: 'Blue Belt',
    gym: 'Checkmat',
    location: 'Birmingham',
    isPublic: true
  },
  {
    userId: 'mock_user_5',
    name: 'James Wilson',
    belt: 'Purple Belt',
    gym: '10th Planet',
    location: 'Edinburgh',
    isPublic: true
  },
  {
    userId: 'mock_user_6',
    name: 'Craig Hamilton',
    belt: 'Brown Belt',
    gym: 'Grapple house bjj',
    location: 'Manchester',
    isPublic: true
  },
  {
    userId: 'mock_user_7',
    name: 'Stewart Kelter',
    belt: 'Purple Belt',
    gym: 'Grapple house bjj',
    location: 'Manchester',
    isPublic: true
  },
  {
    userId: 'mock_user_8',
    name: 'Linken Kelter',
    belt: 'White Belt - 3 Stripes',
    gym: 'Grapple house bjj',
    location: 'Manchester',
    isPublic: true
  },
  {
    userId: 'mock_user_9',
    name: 'Oliver Douthwaite',
    belt: 'White Belt - 2 Stripes',
    gym: 'Grapple house bjj',
    location: 'Manchester',
    isPublic: true
  },
  {
    userId: 'mock_user_10',
    name: 'Anna Martinez',
    belt: 'White Belt - 2 Stripes',
    gym: 'Alliance BJJ',
    location: 'Liverpool',
    isPublic: true
  },
  {
    userId: 'mock_user_11',
    name: 'Jake Thompson',
    belt: 'Blue Belt - 1 Stripe',
    gym: 'Roger Gracie Academy',
    location: 'London',
    isPublic: true
  },
  {
    userId: 'mock_user_12',
    name: 'Sophie Wilson',
    belt: 'White Belt - 3 Stripes',
    gym: 'Gracie Barra',
    location: 'Bristol',
    isPublic: true
  },
  {
    userId: 'mock_user_13',
    name: 'Carlos Mendes',
    belt: 'Brown Belt',
    gym: 'Alliance BJJ',
    location: 'Manchester',
    isPublic: true
  },
  {
    userId: 'mock_user_14',
    name: 'Emily Davis',
    belt: 'Purple Belt - 1 Stripe',
    gym: 'Checkmat',
    location: 'Birmingham',
    isPublic: true
  },
  {
    userId: 'mock_user_15',
    name: 'Ryan O\'Connor',
    belt: 'Blue Belt',
    gym: '10th Planet',
    location: 'Glasgow',
    isPublic: true
  }
];

export async function seedMockUsers(): Promise<void> {
  console.log('Seeding mock users...');
  
  try {
    for (const user of MOCK_USERS) {
      await createOrUpdateSocialUser(user);
    }
    console.log(`Successfully seeded ${MOCK_USERS.length} mock users`);
  } catch (error) {
    console.error('Failed to seed mock users:', error);
  }
}
