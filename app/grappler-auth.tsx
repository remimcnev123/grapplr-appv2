import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Platform, Alert, ActivityIndicator, KeyboardAvoidingView, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '@/components/ThemeContext';
import { useAuth } from '@/components/AuthContext';
import { useUser } from '@/components/UserContext';
import { getAllGyms } from '@/database/supabaseGymsService';

export default function GrapplerAuthScreen() {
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
        // Sign up
        const { error } = await signUp(email, password, name);
        if (error) {
          Alert.alert('Sign Up Error', error.message);
          setLoading(false);
          return;
        }

        // Update profile with gym and grappler type
        await updateProfile({
          name,
          gym: selectedGym!.name,
          gymId: selectedGym!.id,
          accountType: 'grappler'
        });

        Alert.alert('Success!', 'Account created! Please check your email to verify.', [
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

        // Check if profile exists
        const { supabase } = await import('@/lib/supabase');
        const { data: { user } } = await supabase.auth.getUser();
        
        if (user) {
          const { data: profileData } = await supabase
            .from('profiles')
            .select('id, account_type, gym, gym_id')
            .eq('id', user.id)
            .single();

          if (!profileData) {
            // First login - create profile
            console.log('🆕 No profile found, creating new grappler profile');
            
            const { error: insertError } = await supabase
              .from('profiles')
              .insert({
                id: user.id,
                name: user.email?.split('@')[0] || 'Grappler',
                belt: 'White Belt',
                gym: 'None',
                gym_id: null,
                location: '',
                joined_date: new Date().toISOString().split('T')[0],
                is_public: true,
                account_type: 'grappler'
              });

            if (insertError) {
              console.error('❌ Failed to create profile:', insertError);
              Alert.alert('Error', 'Failed to create profile. Please try again.');
              setLoading(false);
              return;
            }

            console.log('✅ Grappler profile created successfully');
          }

          // Set account type in context
          await updateProfile({ 
            accountType: 'grappler',
            gym: profileData?.gym || 'None',
            gymId: profileData?.gym_id || undefined
          });
        }
        
        // Explicitly redirect to grappler dashboard
        console.log('🚀 Redirecting grappler to home');
        setLoading(false);
        router.replace('/');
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
            <View style={[styles.logoCircle, { backgroundColor: colors.primary }]}>
              <Ionicons name="person" size={48} color="#fff" />
            </View>
            <Text style={[styles.title, { color: colors.text }]}>
              {isSignUp ? 'Create Grappler Account' : 'Grappler Login'}
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {isSignUp ? 'Track your BJJ journey' : 'Welcome back!'}
            </Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            {isSignUp && (
              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Name</Text>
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
                placeholder="your.email@example.com"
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
              </View>
            )}

            {/* Submit Button */}
            <TouchableOpacity
              style={[styles.submitButton, { backgroundColor: colors.primary }]}
              onPress={handleAuth}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.submitButtonText}>
                  {isSignUp ? 'Create Account' : 'Sign In'}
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
                <Text style={[styles.toggleTextBold, { color: colors.primary }]}>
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
                onPress={() => {
                  setSelectedGym({ id: gym.id, name: gym.name });
                  setShowGymPicker(false);
                  setGymSearch('');
                }}
              >
                <View style={[styles.gymIcon, { backgroundColor: colors.primaryLight }]}>
                  <Ionicons name="location" size={20} color={colors.primary} />
                </View>
                <View style={styles.gymInfo}>
                  <Text style={[styles.gymName, { color: colors.text }]}>{gym.name}</Text>
                  <Text style={[styles.gymCity, { color: colors.textSecondary }]}>{gym.city}</Text>
                </View>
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
