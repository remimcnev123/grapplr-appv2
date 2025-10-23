import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Platform, Alert, ActivityIndicator, KeyboardAvoidingView, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '@/components/ThemeContext';
import { useAuth } from '@/components/AuthContext';
import { useUser } from '@/components/UserContext';
import { getAllGyms, claimGym, isGymClaimed } from '@/database/supabaseGymsService';

export default function GymOwnerAuthScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { signUp, signIn } = useAuth();
  const { updateProfile } = useUser();
  
  const [isSignUp, setIsSignUp] = useState(true);
  const [loading, setLoading] = useState(false);
  
  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedGym, setSelectedGym] = useState<{ id: string; name: string } | null>(null);
  
  // Gym picker
  const [showGymPicker, setShowGymPicker] = useState(false);
  const [gyms, setGyms] = useState<any[]>([]);
  const [gymSearch, setGymSearch] = useState('');

  useEffect(() => {
    loadGyms();
  }, []);

  const loadGyms = async () => {
    try {
      const allGyms = await getAllGyms();
      setGyms(allGyms);
    } catch (error) {
      console.error('Failed to load gyms:', error);
    }
  };

  const filteredGyms = gyms.filter(g =>
    g.name.toLowerCase().includes(gymSearch.toLowerCase()) ||
    g.city.toLowerCase().includes(gymSearch.toLowerCase())
  );

  const handleGymSelection = async (gym: { id: string; name: string }) => {
    try {
      setLoading(true);
      
      // Check if already claimed
      const claimed = await isGymClaimed(gym.id);
      if (claimed) {
        Alert.alert('Gym Already Claimed', 'This gym already has an owner.');
        setLoading(false);
        return;
      }

      // Get current user
      const { supabase } = await import('@/lib/supabase');
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        Alert.alert('Error', 'You must be logged in to claim a gym');
        setLoading(false);
        return;
      }

      // Check if profile exists
      const { data: existingProfile } = await supabase
        .from('profiles')
        .select('id')
        .eq('id', user.id)
        .single();

      // Create profile if it doesn't exist (first login)
      if (!existingProfile) {
        console.log('🆕 Creating profile for first-time gym owner');
        
        const { error: insertError } = await supabase
          .from('profiles')
          .insert({
            id: user.id,
            name: name || user.email?.split('@')[0] || 'Gym Owner',
            belt: 'Gym Owner',
            gym: gym.name,
            gym_id: gym.id,
            location: '',
            joined_date: new Date().toISOString().split('T')[0],
            is_public: true,
            account_type: 'gym'
          });

        if (insertError) {
          console.error('❌ Failed to create profile:', insertError);
          Alert.alert('Error', 'Failed to create profile. Please try again.');
          setLoading(false);
          return;
        }

        console.log('✅ Profile created successfully');
      }

      // Claim the gym
      const didClaim = await claimGym(gym.id, user.id);
      if (!didClaim) {
        Alert.alert('Error', 'Failed to claim gym. Please try again.');
        setLoading(false);
        return;
      }

      // Update profile (or update context if profile already existed)
      await updateProfile({
        accountType: 'gym',
        gymId: gym.id,
        gym: gym.name,
        name: name || user.email?.split('@')[0] || 'Gym Owner',
        belt: 'Gym Owner'
      });

      console.log(`✅ Gym claimed successfully: ${gym.name} (${gym.id})`);
      
      setSelectedGym(gym);
      setShowGymPicker(false);
      setLoading(false);

      // Navigate to gym dashboard
      router.replace('/gym-dashboard');
    } catch (error: any) {
      console.error('Error claiming gym:', error);
      Alert.alert('Error', error.message || 'Failed to claim gym');
      setLoading(false);
    }
  };

  const handleAuth = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Invalid Email', 'Please enter a valid email address (e.g., user@example.com)');
      return;
    }

    // Check for common typos
    const commonTypos = ['.con', '.cpm', '.co,', '.om', '.comm'];
    if (commonTypos.some(typo => email.toLowerCase().endsWith(typo))) {
      Alert.alert(
        'Check Your Email',
        'Did you mean .com? Please double-check your email address.',
        [
          { text: 'Let me fix it', style: 'cancel' },
          { text: 'No, it\'s correct', onPress: () => proceedWithAuth() }
        ]
      );
      return;
    }

    await proceedWithAuth();
  };

  const proceedWithAuth = async () => {
    if (isSignUp && (!name || !selectedGym)) {
      Alert.alert('Error', 'Please fill in all fields and select your gym');
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {
        // Check if gym is already claimed
        const claimed = await isGymClaimed(selectedGym!.id);
        if (claimed) {
          Alert.alert('Gym Already Claimed', 'This gym already has an owner. Each gym can only have one owner account.');
          setLoading(false);
          return;
        }

        // Sign up
        const { error, data } = await signUp(email, password, name);
        if (error) {
          Alert.alert('Sign Up Error', error.message);
          setLoading(false);
          return;
        }

        Alert.alert('Success!', 'Account created! Please check your email to verify, then log in to complete setup.', [
          { text: 'OK', onPress: () => {
            setIsSignUp(false);
            setPassword('');
          }}
        ]);
      } else {
        // Sign in
        const { error } = await signIn(email, password);
        if (error) {
          Alert.alert('Login Error', error.message);
          setLoading(false);
          return;
        }

        // Check if this gym account already has a gym assigned
        const { supabase } = await import('@/lib/supabase');
        const { data: { user } } = await supabase.auth.getUser();
        
        if (user) {
          const { data: profileData } = await supabase
            .from('profiles')
            .select('gym_id, gym, account_type')
            .eq('id', user.id)
            .single();

          console.log('📋 Gym owner profile on login:', profileData);

          if (!profileData) {
            // First login - create profile
            console.log('🆕 No profile found, creating new gym owner profile');
            
            // Always prompt for gym selection on first login
            Alert.alert(
              'Welcome!',
              'Please select the gym you own to complete your account setup.',
              [
                {
                  text: 'Select Gym',
                  onPress: () => {
                    setLoading(false);
                    setShowGymPicker(true);
                  }
                }
              ]
            );
            return;
          }

          // If gym account has no gym_id, they need to select a gym
          if (profileData?.account_type === 'gym' && !profileData?.gym_id) {
            Alert.alert(
              'Select Your Gym',
              'Please select the gym you own to complete your account setup.',
              [
                {
                  text: 'Select Gym',
                  onPress: () => {
                    setLoading(false);
                    setShowGymPicker(true);
                  }
                }
              ]
            );
            return;
          }

          // Update profile with existing gym info
          await updateProfile({
            accountType: 'gym',
            gymId: profileData?.gym_id || undefined,
            gym: profileData?.gym || undefined
          });
          
          // Explicitly redirect to gym dashboard
          console.log('🚀 Redirecting gym owner to dashboard');
          setLoading(false);
          router.replace('/gym-dashboard');
        }
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Back Button */}
          <TouchableOpacity onPress={() => router.push('/start')} style={[styles.backButton, { backgroundColor: colors.card }]}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>

          {/* Header */}
          <View style={styles.header}>
            <View style={[styles.logoCircle, { backgroundColor: colors.success }]}>
              <Ionicons name="business" size={48} color="#fff" />
            </View>
            <Text style={[styles.title, { color: colors.text }]}>
              {isSignUp ? 'Create Gym Owner Account' : 'Gym Owner Login'}
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {isSignUp ? 'Manage your academy' : 'Welcome back!'}
            </Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            {isSignUp && (
              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Contact Name</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.card, color: colors.text }]}
                  value={name}
                  onChangeText={setName}
                  placeholder="Your name"
                  placeholderTextColor={colors.textTertiary}
                />
              </View>
            )}

            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.text }]}>Email</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.card, color: colors.text }]}
                value={email}
                onChangeText={setEmail}
                placeholder="gym.owner@example.com"
                placeholderTextColor={colors.textTertiary}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.text }]}>Password</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.card, color: colors.text }]}
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor={colors.textTertiary}
                secureTextEntry
              />
            </View>

            {isSignUp && (
              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Your Gym</Text>
                <TouchableOpacity
                  style={[styles.input, styles.gymSelector, { backgroundColor: colors.card }]}
                  onPress={() => setShowGymPicker(true)}
                >
                  <Text style={[styles.gymSelectorText, { color: selectedGym ? colors.text : colors.textTertiary }]}>
                    {selectedGym ? selectedGym.name : 'Select your gym'}
                  </Text>
                  <Ionicons name="chevron-down" size={20} color={colors.textSecondary} />
                </TouchableOpacity>
                {selectedGym && (
                  <View style={[styles.infoBox, { backgroundColor: colors.primaryLight }]}>
                    <Ionicons name="information-circle" size={16} color={colors.primary} />
                    <Text style={[styles.infoText, { color: colors.primary }]}>
                      This gym will be permanently linked to your account
                    </Text>
                  </View>
                )}
              </View>
            )}

            {/* Submit Button */}
            <TouchableOpacity
              style={[styles.submitButton, { backgroundColor: colors.success }]}
              onPress={handleAuth}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.submitButtonText}>
                  {isSignUp ? 'Create Owner Account' : 'Sign In'}
                </Text>
              )}
            </TouchableOpacity>

            {/* Toggle Sign Up/Login */}
            <TouchableOpacity
              style={styles.toggleButton}
              onPress={() => setIsSignUp(!isSignUp)}
            >
              <Text style={[styles.toggleText, { color: colors.textSecondary }]}>
                {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
                <Text style={[styles.toggleTextBold, { color: colors.success }]}>
                  {isSignUp ? 'Sign In' : 'Sign Up'}
                </Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Gym Picker Modal */}
      <Modal visible={showGymPicker} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={[styles.modalContainer, { backgroundColor: colors.background }]} edges={['top']}>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Select Your Gym</Text>
            <TouchableOpacity onPress={() => setShowGymPicker(false)}>
              <Ionicons name="close" size={28} color={colors.text} />
            </TouchableOpacity>
          </View>

          <View style={[styles.searchContainer, { backgroundColor: colors.inputBackground }]}>
            <Ionicons name="search" size={20} color={colors.textSecondary} />
            <TextInput
              style={[styles.searchInput, { color: colors.text }]}
              placeholder="Search gyms..."
              placeholderTextColor={colors.textTertiary}
              value={gymSearch}
              onChangeText={setGymSearch}
              autoFocus
            />
          </View>

          <ScrollView style={styles.gymList}>
            {filteredGyms.map((gym) => (
              <TouchableOpacity
                key={gym.id}
                style={[styles.gymItem, { backgroundColor: colors.card }]}
                onPress={async () => {
                  // Check if user is logged in (post-login gym selection)
                  const { supabase } = await import('@/lib/supabase');
                  const { data: { user } } = await supabase.auth.getUser();
                  
                  if (user && !isSignUp) {
                    // User is logged in and needs to complete setup
                    await handleGymSelection({ id: gym.id, name: gym.name });
                  } else {
                    // User is signing up, just set selection
                    setSelectedGym({ id: gym.id, name: gym.name });
                    setShowGymPicker(false);
                    setGymSearch('');
                  }
                }}
              >
                <View style={[styles.gymIcon, { backgroundColor: colors.successLight }]}>
                  <Ionicons name="location" size={20} color={colors.success} />
                </View>
                <View style={styles.gymInfo}>
                  <Text style={[styles.gymName, { color: colors.text }]}>{gym.name}</Text>
                  <Text style={[styles.gymCity, { color: colors.textSecondary }]}>{gym.city}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
              </TouchableOpacity>
            ))}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  keyboardView: { flex: 1 },
  content: { flex: 1 },
  scrollContent: { paddingHorizontal: 24, paddingBottom: 40 },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
  },
  form: {
    gap: 20,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
  input: {
    height: 52,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  gymSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  gymSelectorText: {
    fontSize: 16,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 8,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
  },
  submitButton: {
    height: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  toggleButton: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  toggleText: {
    fontSize: 15,
  },
  toggleTextBold: {
    fontWeight: '700',
  },
  modalContainer: {
    flex: 1,
    padding: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    gap: 8,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  gymList: {
    flex: 1,
  },
  gymItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    gap: 12,
  },
  gymIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gymInfo: {
    flex: 1,
  },
  gymName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  gymCity: {
    fontSize: 14,
  },
});
