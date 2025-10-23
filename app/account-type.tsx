import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, Modal, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/components/ThemeContext';
import { router } from 'expo-router';
import { getAvailableGyms, GymListItem } from '@/database/supabaseGymsService';

export default function AccountTypeScreen() {
  const { colors } = useTheme();
  const [selectedType, setSelectedType] = useState<'grappler' | 'gym' | null>('gym'); // Auto-select gym
  const [showGymModal, setShowGymModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGym, setSelectedGym] = useState<GymListItem | null>(null);
  const [availableGyms, setAvailableGyms] = useState<GymListItem[]>([]);
  const [loadingGyms, setLoadingGyms] = useState(false);

  useEffect(() => {
    console.log('🎯 AccountType screen loaded - auto-selecting gym type');
    loadAvailableGyms();
    setSelectedType('gym'); // Ensure gym is selected
  }, []);

  const loadAvailableGyms = async () => {
    try {
      setLoadingGyms(true);
      // Fetch only gyms that don't have an owner (unclaimed gyms)
      const gyms = await getAvailableGyms();
      setAvailableGyms(gyms);
      console.log(`✅ Loaded ${gyms.length} available gyms from Supabase`);
    } catch (error) {
      console.error('Failed to load available gyms:', error);
      setAvailableGyms([]);
    } finally {
      setLoadingGyms(false);
    }
  };

  const filteredGyms = availableGyms.filter(gym =>
    gym.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    gym.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
    gym.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleContinue = async () => {
    if (!selectedType) return;
    
    // For grappler accounts, just go back to normal login/signup
    if (selectedType === 'grappler') {
      router.back();
      return;
    }
    
    // For gym accounts, require gym selection
    if (selectedType === 'gym' && !selectedGym) {
      setShowGymModal(true);
      return;
    }

    // Navigate to gym signup/login page
    console.log('Navigating to gym-signup with gym:', selectedGym?.name);
    router.push({
      pathname: '/gym-signup',
      params: {
        gymId: selectedGym?.id || '', // Pass gym UUID
        gymName: selectedGym?.name || '',
        gymAddress: selectedGym?.address || '',
        gymCity: selectedGym?.city || ''
      }
    } as any);
  };

  // Debug logging
  console.log('AccountType render - selectedType:', selectedType, 'selectedGym:', selectedGym?.name || 'none');

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {/* Back Button */}
        <TouchableOpacity 
          onPress={() => router.back()} 
          style={[styles.backButton, { backgroundColor: colors.card }]}
        >
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>

        {/* Header */}
        <View style={styles.header}>
          <View style={[styles.logoCircle, { backgroundColor: colors.primary }]}>
            <Ionicons name="fitness" size={48} color="#fff" />
          </View>
          <Text style={[styles.title, { color: colors.text }]}>Welcome to Grapplr</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Choose your account type to get started
          </Text>
        </View>

        {/* Account Type Cards */}
        <View style={styles.cardContainer}>
          <TouchableOpacity
            style={[
              styles.typeCard,
              { backgroundColor: colors.card, borderColor: selectedType === 'grappler' ? colors.primary : colors.border },
              selectedType === 'grappler' && styles.selectedCard
            ]}
            onPress={() => setSelectedType('grappler')}
          >
            <View style={[styles.iconCircle, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="person" size={32} color={colors.primary} />
            </View>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Grappler</Text>
            <Text style={[styles.cardDescription, { color: colors.textSecondary }]}>
              I'm an individual practitioner tracking my training journey
            </Text>
            {selectedType === 'grappler' && (
              <View style={[styles.checkmark, { backgroundColor: colors.primary }]}>
                <Ionicons name="checkmark" size={20} color="#fff" />
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.typeCard,
              { backgroundColor: colors.card, borderColor: selectedType === 'gym' ? colors.primary : colors.border },
              selectedType === 'gym' && styles.selectedCard
            ]}
            onPress={() => {
              console.log('🏢 Gym/Academy card selected');
              setSelectedType('gym');
            }}
          >
            <View style={[styles.iconCircle, { backgroundColor: colors.warningLight }]}>
              <Ionicons name="business" size={32} color={colors.warning} />
            </View>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Gym/Academy</Text>
            <Text style={[styles.cardDescription, { color: colors.textSecondary }]}>
              I represent a gym or academy managing students and classes
            </Text>
            {selectedType === 'gym' && (
              <View style={[styles.checkmark, { backgroundColor: colors.primary }]}>
                <Ionicons name="checkmark" size={20} color="#fff" />
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Gym Selection - Show if gym account type selected */}
        {(() => {
          console.log('🔍 Rendering gym selection area:', {
            selectedType,
            hasGym: !!selectedGym,
            gymName: selectedGym?.name
          });
          return null;
        })()}
        {selectedType === 'gym' && (
          selectedGym ? (
            // Show selected gym with change button
            <View style={[styles.selectedGymCard, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="location" size={20} color={colors.primary} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.selectedGymName, { color: colors.primary }]}>{selectedGym.name}</Text>
                <Text style={[styles.selectedGymAddress, { color: colors.primary }]}>{selectedGym.city}</Text>
              </View>
              <TouchableOpacity onPress={() => setShowGymModal(true)}>
                <Text style={[styles.changeText, { color: colors.primary }]}>Change</Text>
              </TouchableOpacity>
            </View>
          ) : (
            // Show "Select Gym" button if no gym selected yet
            <TouchableOpacity
              style={[styles.selectGymButton, { backgroundColor: colors.primary }]}
              onPress={() => {
                console.log('🔵 Select Your Gym button pressed!');
                setShowGymModal(true);
              }}
            >
              <Ionicons name="business" size={20} color="#fff" />
              <Text style={styles.selectGymButtonText}>Select Your Gym</Text>
              <Ionicons name="chevron-forward" size={20} color="#fff" />
            </TouchableOpacity>
          )
        )}

        {/* Continue Button */}
        <TouchableOpacity
          style={[
            styles.continueButton,
            { 
              backgroundColor: (selectedType && (selectedType === 'grappler' || selectedGym)) 
                ? colors.primary 
                : colors.buttonSecondary 
            }
          ]}
          onPress={handleContinue}
          disabled={!selectedType || (selectedType === 'gym' && !selectedGym)}
        >
          <Text style={[
            styles.continueButtonText, 
            { color: (selectedType && (selectedType === 'grappler' || selectedGym)) ? '#fff' : colors.textTertiary }
          ]}>
            Continue
          </Text>
          <Ionicons 
            name="arrow-forward" 
            size={20} 
            color={(selectedType && (selectedType === 'grappler' || selectedGym)) ? '#fff' : colors.textTertiary} 
          />
        </TouchableOpacity>
      </ScrollView>

      {/* Gym Selection Modal */}
      <Modal visible={showGymModal} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={[styles.modalContainer, { backgroundColor: colors.background }]} edges={['top']}>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Select Your Gym</Text>
            <TouchableOpacity onPress={() => setShowGymModal(false)}>
              <Ionicons name="close" size={28} color={colors.text} />
            </TouchableOpacity>
          </View>

          <View style={[styles.searchContainer, { backgroundColor: colors.inputBackground }]}>
            <Ionicons name="search" size={20} color={colors.textSecondary} />
            <TextInput
              style={[styles.searchInput, { color: colors.text }]}
              placeholder="Search gyms..."
              placeholderTextColor={colors.textTertiary}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          <ScrollView style={styles.gymList}>
            {loadingGyms ? (
              <View style={{ padding: 40, alignItems: 'center' }}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={[{ marginTop: 12, color: colors.textSecondary }]}>Loading available gyms...</Text>
              </View>
            ) : filteredGyms.length === 0 ? (
              <View style={{ padding: 40, alignItems: 'center' }}>
                <Ionicons name="business-outline" size={48} color={colors.textTertiary} />
                <Text style={[{ marginTop: 12, fontSize: 16, fontWeight: '700', color: colors.text }]}>
                  {searchQuery ? 'No gyms found' : 'All gyms have accounts'}
                </Text>
                <Text style={[{ marginTop: 4, fontSize: 14, color: colors.textSecondary, textAlign: 'center' }]}>
                  {searchQuery ? 'Try a different search' : 'All gyms in our database already have accounts'}
                </Text>
              </View>
            ) : (
              filteredGyms.map((gym, index) => (
              <TouchableOpacity
                key={index}
                style={[styles.gymItem, { backgroundColor: colors.card }]}
                onPress={() => {
                  setSelectedGym(gym);
                  setShowGymModal(false);
                }}
              >
                <View style={[styles.gymIcon, { backgroundColor: colors.primaryLight }]}>
                  <Ionicons name="location" size={20} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <Text style={[styles.gymName, { color: colors.text, flex: 1 }]}>{gym.name}</Text>
                    <View style={[styles.gymTypeBadgeLarge, { backgroundColor: colors.successLight }]}>
                      <Text style={[styles.gymTypeLarge, { color: colors.success }]}>{gym.type}</Text>
                    </View>
                  </View>
                  <Text style={[styles.gymAddress, { color: colors.textSecondary }]}>{gym.address}</Text>
                  <Text style={[styles.gymCity, { color: colors.textSecondary, marginTop: 4 }]}>{gym.city}</Text>
                </View>
              </TouchableOpacity>
              ))
            )}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1 },
  contentContainer: { paddingHorizontal: 24, paddingBottom: 24 },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    marginBottom: 16
  },
  header: { alignItems: 'center', marginTop: 20, marginBottom: 40 },
  logoCircle: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  title: { fontSize: 28, fontWeight: '900', marginBottom: 8 },
  subtitle: { fontSize: 15, textAlign: 'center', paddingHorizontal: 20 },
  cardContainer: { gap: 16, marginBottom: 24 },
  typeCard: {
    borderRadius: 20,
    padding: 24,
    borderWidth: 2,
    position: 'relative',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8
  },
  selectedCard: { shadowOpacity: 0.15, shadowRadius: 16 },
  iconCircle: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  cardTitle: { fontSize: 22, fontWeight: '900', marginBottom: 8 },
  cardDescription: { fontSize: 14, lineHeight: 20 },
  checkmark: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center'
  },
  selectedGymCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 12,
    marginBottom: 24
  },
  selectedGymName: { fontSize: 16, fontWeight: '800' },
  selectedGymAddress: { fontSize: 13, marginTop: 2 },
  changeText: { fontSize: 14, fontWeight: '700' },
  selectGymButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 18,
    borderRadius: 14,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 }
  },
  selectGymButtonText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#fff',
    flex: 1,
    textAlign: 'center'
  },
  continueButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 18,
    borderRadius: 14,
    marginTop: 32
  },
  continueButtonText: { fontSize: 18, fontWeight: '800' },
  modalContainer: { flex: 1 },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 16
  },
  modalTitle: { fontSize: 22, fontWeight: '900' },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 12,
    marginBottom: 16
  },
  searchInput: { flex: 1, fontSize: 16 },
  gymList: { flex: 1, paddingHorizontal: 20 },
  gymItem: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4
  },
  gymIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  gymName: { fontSize: 16, fontWeight: '800', marginBottom: 4 },
  gymAddress: { fontSize: 13, marginBottom: 6 },
  gymMeta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  gymCity: { fontSize: 12, fontWeight: '600' },
  gymTypeBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  gymType: { fontSize: 11, fontWeight: '800' },
  gymTypeBadgeLarge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  gymTypeLarge: { fontSize: 12, fontWeight: '800' }
});
