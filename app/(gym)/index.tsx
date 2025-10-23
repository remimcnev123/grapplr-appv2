import { Redirect } from 'expo-router';
import { useUser } from '@/components/UserContext';
import GymDashboardScreen from '../gym-dashboard';

export default function GymIndex() {
  const { profile } = useUser();
  
  // If not gym account, redirect to main app
  if (profile.accountType !== 'gym') {
    return <Redirect href="/" />;
  }

  return <GymDashboardScreen />;
}
