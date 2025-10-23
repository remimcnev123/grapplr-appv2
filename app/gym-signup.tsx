import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { supabase } from '@/lib/supabase';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/components/AuthContext';
import { useTheme } from '@/components/ThemeContext';
import { useUser } from '@/components/UserContext';
import { router, useLocalSearchParams } from 'expo-router';
import { claimGym, isGymClaimed } from '@/database/supabaseGymsService';

export default function GymSignupScreen() {
  const { signUp, signIn } = useAuth();
  const { colors } = useTheme();
  const { updateProfile } = useUser();
  const params = useLocalSearchParams();
  
  // If loginMode param is true, start in login mode
  const [isSignUp, setIsSignUp] = useState(params.loginMode !== 'true');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [gymId, setGymId] = useState((params.gymId as string) || '');
  const [gymName, setGymName] = useState((params.gymName as string) || '');
  const [contactName, setContactName] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Set gym data from params if provided
    if (params.gymId) setGymId(params.gymId as string);
    if (params.gymName) setGymName(params.gymName as string);
    // Set login mode if specified
    if (params.loginMode === 'true') {
      console.log('🔑 Opening in login mode');
      setIsSignUp(false);
    }
  }, [params.gymId, params.gymName, params.loginMode]);

  const handleGymAuth = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter email and password');
      return;
    }

    if (isSignUp && (!contactName || !gymName)) {
      Alert.alert('Error', 'Please fill in all fields for signup');
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {
        // Signup requires gym selection
        if (!gymId) {
          Alert.alert('Error', 'No gym selected. Please go back and select a gym.');
          setLoading(false);
          return;
        }
        
        // Check if gym is already claimed

        const alreadyClaimed = await isGymClaimed(gymId);
        if (alreadyClaimed) {
          Alert.alert(
            'Gym Already Claimed',
            `This gym already has an owner. Each gym can only have one owner account.`,
            [{ text: 'OK' }]
          );
          setLoading(false);
          return;
        }

        // Sign up user - get user data from signup response
        const { error, data } = await signUp(email, password, contactName);
        if (error) {
          Alert.alert('Sign Up Error', error.message);
          setLoading(false);
          return;
        }

        // We cannot claim the gym or create profile yet due to RLS (no session until email verified)
        // Show success and ask user to verify email, then log in
        Alert.alert(
          'Success!', 
          'Gym account created! Please check your email to verify your account before logging in.',
          [{ text: 'OK', onPress: () => router.replace('/login') }]
        );
      } else {
        // Login - no gym claiming needed
        const { error } = await signIn(email, password);
        if (error) {
          Alert.alert('Login Error', error.message);
          setLoading(false);
          return;
        }
        
        // Get user's existing profile and FORCE UPDATE to UserContext
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: profileData } = await supabase
            .from('profiles')
            .select('account_type, gym_id, gym, name, belt, location, joined_date, is_public, profile_picture')
            .eq('id', user.id)
            .single();

          console.log('📋 Profile data from Supabase:', profileData);
          
          if (!profileData) {
            // First login - create profile
            console.log('🆕 No profile found, creating new gym owner profile');
            
            const { error: insertError } = await supabase
              .from('profiles')
              .insert({
                id: user.id,
                name: contactName || user.email?.split('@')[0] || 'Gym Owner',
                belt: 'Gym Owner',
                gym: gymName || 'My Gym',
                gym_id: gymId || null,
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

            // Claim gym if we have gymId
            if (gymId) {
              const didClaim = await claimGym(gymId, user.id);
              if (didClaim) {
                console.log(`✅ Gym claimed: ${gymName} (${gymId})`);
              }
            }

            // Update local context
            await updateProfile({
              name: contactName || user.email?.split('@')[0] || 'Gym Owner',
              belt: 'Gym Owner',
              gym: gymName || 'My Gym',
              gymId: gymId || undefined,
              accountType: 'gym'
            });
          } else {
            // Existing profile - update context
            await updateProfile({
              name: profileData.name,
              belt: profileData.belt,
              gym: profileData.gym,
              gymId: profileData.gym_id,
              location: profileData.location,
              joinedDate: profileData.joined_date,
              isPublic: profileData.is_public,
              profilePicture: profileData.profile_picture,
              accountType: profileData.account_type
            });
            console.log('✅ Profile force-updated from Supabase - account type:', profileData.account_type);
          }

          // If this is a gym account without a claimed gym yet, try to claim now (after login)
          if (profileData?.account_type === 'gym' && !profileData?.gym_id) {
            if (params.gymId && params.gymName) {
              try {
                const didClaim = await claimGym(params.gymId as string, user.id);
                if (didClaim) {
                  await updateProfile({ accountType: 'gym', gymId: params.gymId as string, gym: (params.gymName as string) || '' });
                  console.log(`🏷️ Claimed gym post-login: ${params.gymName} (${params.gymId})`);
                }
              } catch (e) {
                console.warn('Failed to claim gym post-login:', e);
              }
            } else {
              // Redirect to gym selection to complete setup
              setLoading(false);
              Alert.alert('Complete Setup', 'Select your gym to finish setting up your owner account.', [
                { text: 'Choose Gym', onPress: () => router.replace('/account-type') }
              ]);
              return; // Don't redirect to dashboard yet
            }
          }

          // Explicitly redirect to gym dashboard after successful login
          console.log('🚀 Redirecting to gym dashboard');
          setLoading(false);
          router.replace('/gym-dashboard');
        }
      }
    } catch (error) {
      Alert.alert('Error', 'An unexpected error occurred');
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
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={[styles.backButton, { backgroundColor: colors.card }]}>
              <Ionicons name="arrow-back" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>

          <View style={styles.titleSection}>
            <View style={[styles.logoCircle, { backgroundColor: colors.primary }]}>
              <Ionicons name="business" size={48} color="#fff" />
            </View>
            <Text style={[styles.title, { color: colors.text }]}>
              {isSignUp ? 'Create Gym Account' : 'Gym Login'}
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {isSignUp ? 'Manage your academy with powerful tools' : 'Sign in to your gym account'}
            </Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            {isSignUp && (
              <>  
                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: colors.text }]}>Gym/Academy Name</Text>
                  <View style={[styles.selectedGymDisplay, { backgroundColor: colors.primaryLight }]}>
                    <Ionicons name="location" size={20} color={colors.primary} />
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.selectedGymName, { color: colors.primary }]}>{gymName}</Text>
                      {params.gymCity && (
                        <Text style={[styles.selectedGymCity, { color: colors.primary }]}>{params.gymCity}</Text>
                      )}
                    </View>
                    <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
                  </View>
                  <Text style={[styles.gymNote, { color: colors.textSecondary }]}>
                    Selected from account setup - only one account allowed per gym
                  </Text>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: colors.text }]}>Contact Name</Text>
                  <View style={styles.inputContainer}>
                    <Ionicons name="person-outline" size={20} color={colors.textSecondary} style={styles.inputIcon} />
                    <TextInput
                      style={[styles.input, { backgroundColor: colors.inputBackground, color: colors.text }]}
                      placeholder="Your full name"
                      placeholderTextColor={colors.textTertiary}
                      value={contactName}
                      onChangeText={setContactName}
                      autoCapitalize="words"
                    />
                  </View>
                </View>
              </>
            )}

            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.text }]}>Email</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="mail-outline" size={20} color={colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { backgroundColor: colors.inputBackground, color: colors.text }]}
                  placeholder="gym@example.com"
                  placeholderTextColor={colors.textTertiary}
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  autoComplete="email"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.text }]}>Password</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="lock-closed-outline" size={20} color={colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { backgroundColor: colors.inputBackground, color: colors.text }]}
                  placeholder="Create a password"
                  placeholderTextColor={colors.textTertiary}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  autoCapitalize="none"
                  autoComplete="password"
                />
              </View>
            </View>

            <TouchableOpacity
              style={[styles.createButton, { backgroundColor: colors.primary }]}
              onPress={handleGymAuth}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Text style={styles.createButtonText}>
                    {isSignUp ? 'Create Gym Account' : 'Sign In'}
                  </Text>
                  <Ionicons name="arrow-forward" size={20} color="#fff" />
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.switchButton}
              onPress={() => setIsSignUp(!isSignUp)}
            >
              <Text style={[styles.switchButtonText, { color: colors.textSecondary }]}>
                {isSignUp ? 'Already have a gym account? ' : "Don't have an account? "}
                <Text style={{ color: colors.primary, fontWeight: '700' }}>
                  {isSignUp ? 'Sign In' : 'Sign Up'}
                </Text>
              </Text>
            </TouchableOpacity>

            {isSignUp && (
              <View style={[styles.infoCard, { backgroundColor: colors.primaryLight }]}>
                <Ionicons name="information-circle" size={20} color={colors.primary} />
                <Text style={[styles.infoText, { color: colors.primary }]}>
                  You'll get access to member management, event creation, and analytics tools.
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  keyboardView: { flex: 1 },
  content: { flex: 1 },
  scrollContent: { paddingHorizontal: 24, paddingBottom: 40 },
  header: { paddingTop: 8, marginBottom: 16 },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center'
  },
  titleSection: { alignItems: 'center', marginBottom: 32 },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16
  },
  title: { fontSize: 28, fontWeight: '900', marginBottom: 8 },
  subtitle: { fontSize: 15, textAlign: 'center' },
  form: { gap: 20 },
  inputGroup: { gap: 8 },
  label: { fontSize: 15, fontWeight: '700', marginLeft: 4 },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative'
  },
  inputIcon: {
    position: 'absolute',
    left: 16,
    zIndex: 1
  },
  input: {
    flex: 1,
    height: 56,
    borderRadius: 14,
    paddingLeft: 48,
    paddingRight: 16,
    fontSize: 16,
    fontWeight: '600'
  },
  createButton: {
    flexDirection: 'row',
    height: 56,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
    shadowColor: '#3B82F6',
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 }
  },
  createButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '800'
  },
  infoCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 12,
    gap: 12,
    alignItems: 'flex-start'
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600'
  },
  switchButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  switchButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  selectedGymDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 12
  },
  selectedGymName: {
    fontSize: 16,
    fontWeight: '800'
  },
  selectedGymCity: {
    fontSize: 13,
    marginTop: 2
  },
  gymNote: {
    fontSize: 12,
    marginTop: 4,
    fontStyle: 'italic'
  }
});
