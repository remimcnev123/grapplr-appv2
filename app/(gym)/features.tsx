import { Redirect } from 'expo-router';
import { useUser } from '@/components/UserContext';
import GymFeaturesScreen from '../gym-features';

export default function GymFeatures() {
  const { profile } = useUser();
  
  if (profile.accountType !== 'gym') {
    return <Redirect href="/" />;
  }

  return <GymFeaturesScreen />;
}
