import { Redirect } from 'expo-router';
import { useUser } from '@/components/UserContext';
import GymEventsScreen from '../gym-events';

export default function GymEvents() {
  const { profile } = useUser();
  
  if (profile.accountType !== 'gym') {
    return <Redirect href="/" />;
  }

  return <GymEventsScreen />;
}
