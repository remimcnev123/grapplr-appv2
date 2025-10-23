import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/components/AuthContext';
import { useTheme } from '@/components/ThemeContext';
import { useUser } from '@/components/UserContext';
import { router } from 'expo-router';

export default function GymAuthScreen() {
  const { signUp, signIn } = useAuth();
  const { colors } = useTheme();
  const { updateProfile } = useUser();
  
  const [isSignUp, setIsSignUp] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [gymName, setGymName] = useState('');
  const [contactName, setContactName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAuth = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter email and password');
      return;
    }

    if (isSignUp && (!contactName || !gymName)) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {
        // Sign up new gym account
        const { error } = await signUp(email, password, contactName);
        if (error) {
          Alert.alert('Sign Up Error', error.message);
        } else {
          // Set account type to gym after signup
          await updateProfile({ 
            accountType: 'gym',
            gym: gymName || 'My Gym',
            name: contactName,
            location: '',
            belt: 'Gym Owner',
            joinedDate: new Date().toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })
          });
          
          Alert.alert('Success!', `Welcome to Grapplr, ${gymName}!`, [
            { text: 'Get Started', onPress: () => router.replace('/gym-dashboard') }
          ]);
        }
      } else {
        // Log in existing gym account
        const { error } = await signIn(email, password);
        if (error) {
          Alert.alert('Login Error', error.message);
        } else {
          // After successful login, set account type to gym
          await updateProfile({ accountType: 'gym' });
          // Navigate to gym dashboard
          router.replace('/gym-dashboard');
        }
      }
    } catch (error) {
      console.error('Auth error:', error);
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
      >
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={[styles.backButton, { backgroundColor: colors.card }]}>
              <Ionicons name="arrow-back" size={24} color={colors.text} />
            </TouchableOpacity>
            <Text style={[styles.headerTitle, { color: colors.text }]}>Gym Account</Text>
            <View style={{ width: 44 }} />
          </View>

          <View style={styles.formContainer}>
            {/* Mode Toggle */}
            <View style={[styles.modeToggle, { backgroundColor: colors.card }]}>
              <TouchableOpacity
                style={[styles.modeButton, isSignUp && { backgroundColor: colors.success }]}
                onPress={() => setIsSignUp(true)}
              >
                <Text style={[styles.modeButtonText, { color: isSignUp ? '#fff' : colors.textSecondary }]}>
                  Sign Up
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modeButton, !isSignUp && { backgroundColor: colors.success }]}
                onPress={() => setIsSignUp(false)}
              >
                <Text style={[styles.modeButtonText, { color: !isSignUp ? '#fff' : colors.textSecondary }]}>
                  Login
                </Text>
              </TouchableOpacity>
            </View>

            {/* Title */}
            <View style={styles.titleSection}>
              <View style={[styles.logoCircle, { backgroundColor: colors.successLight }]}>
                <Ionicons name="business" size={48} color={colors.success} />
              </View>
              <Text style={[styles.title, { color: colors.text }]}>
                {isSignUp ? 'Create Gym Account' : 'Welcome Back'}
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
                    <View style={styles.inputContainer}>
                      <Ionicons name="business-outline" size={20} color={colors.textSecondary} style={styles.inputIcon} />
                      <TextInput
                        style={[styles.input, { backgroundColor: colors.inputBackground, color: colors.text }]}
                        placeholder="Your gym name"
                        placeholderTextColor={colors.textTertiary}
                        value={gymName}
                        onChangeText={setGymName}
                        autoCapitalize="words"
                      />
                    </View>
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
                    placeholder={isSignUp ? 'Create a password' : 'Enter your password'}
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
                style={[styles.authButton, { backgroundColor: colors.success }]}
                onPress={handleAuth}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.authButtonText}>
                    {isSignUp ? 'Create Gym Account' : 'Sign In to Gym'}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  keyboardView: { flex: 1 },
  content: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center'
  },
  headerTitle: { fontSize: 18, fontWeight: '800' },
  formContainer: { flex: 1, paddingHorizontal: 24, justifyContent: 'center' },
  modeToggle: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 12,
    marginBottom: 24,
    gap: 4
  },
  modeButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center'
  },
  modeButtonText: {
    fontSize: 16,
    fontWeight: '800'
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
  authButton: {
    height: 56,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    shadowColor: '#10B981',
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 }
  },
  authButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '800'
  }
});
