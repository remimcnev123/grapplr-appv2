import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal, Alert, Image, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/components/ThemeContext';
import { ProfileHeader } from '@/components/ProfileHeader';
import { PremiumCard } from '@/components/PremiumCard';
import { useUser } from '@/components/UserContext';
import { useSocial } from '@/components/SocialContext';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { getUserEvents, type Event } from '@/database/eventsService';
import { uploadProfileImage } from '@/database/storageService';
import { supabase } from '@/lib/supabase';
import { getUserProfile as getDBUserProfile } from '@/database/userService';
import { getAllGyms } from '@/database/supabaseGymsService';
import { useCallback } from 'react';

function EditProfileModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { colors } = useTheme();
  const { profile, updateProfile } = useUser();
  const [name, setName] = useState(profile.name);
  const [belt, setBelt] = useState(profile.belt);
  const [gym, setGym] = useState(profile.gym);
  const [gymId, setGymId] = useState(profile.gymId); // CRITICAL: Track gym UUID
  const [location, setLocation] = useState(profile.location);
  const [profilePicture, setProfilePicture] = useState(profile.profilePicture);
  const [showGymPicker, setShowGymPicker] = useState(false);
  const [gymSearchQuery, setGymSearchQuery] = useState('');
  const [availableGyms, setAvailableGyms] = useState<any[]>([]);

  // Load gyms from Supabase when picker opens
  useEffect(() => {
    if (showGymPicker) {
      loadGyms();
    }
  }, [showGymPicker]);

  const loadGyms = async () => {
    try {
      const gyms = await getAllGyms();
      setAvailableGyms(gyms);
      console.log(`📍 Loaded ${gyms.length} gyms from Supabase`);
    } catch (error) {
      console.error('Failed to load gyms:', error);
    }
  };

  const handlePickImage = async () => {
    const ImagePicker = (await import('expo-image-picker')).default;

    const doUpload = async (localUri: string) => {
      try {
        // Upload to Supabase Storage and get public URL
        const { data: { user } } = await supabase.auth.getUser();
        const userId = user?.id || 'local-user';
        const publicUrl = await uploadProfileImage(localUri, userId);
        setProfilePicture(publicUrl);
        // Persist so others can see it
        updateProfile({ profilePicture: publicUrl });
      } catch (e: any) {
        console.error('Profile image upload failed:', e);
        Alert.alert('Upload failed', 'Could not upload your profile picture. Please try again.');
      }
    };

    Alert.alert(
      'Profile Picture',
      'Choose an option',
      [
        {
          text: 'Take Photo',
          onPress: async () => {
            const { status } = await ImagePicker.requestCameraPermissionsAsync();
            if (status !== 'granted') {
              Alert.alert('Permission needed', 'Camera permission is required');
              return;
            }
            const result = await ImagePicker.launchCameraAsync({
              mediaTypes: ImagePicker.MediaTypeOptions.Images,
              allowsEditing: true,
              aspect: [1, 1],
              quality: 0.8
            });
            if (!result.canceled) {
              await doUpload(result.assets[0].uri);
            }
          }
        },
        {
          text: 'Choose from Library',
          onPress: async () => {
            const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (status !== 'granted') {
              Alert.alert('Permission needed', 'Media library permission is required');
              return;
            }
            const result = await ImagePicker.launchImageLibraryAsync({
              mediaTypes: ImagePicker.MediaTypeOptions.Images,
              allowsEditing: true,
              aspect: [1, 1],
              quality: 0.8
            });
            if (!result.canceled) {
              await doUpload(result.assets[0].uri);
            }
          }
        },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const handleSave = () => {
    updateProfile({ 
      name, 
      belt, 
      gym, 
      gymId, // CRITICAL: Save gym UUID for foreign key relationship
      location, 
      profilePicture 
    });
    onClose();
  };

  const filteredGyms = availableGyms.filter((g: any) =>
    g.name.toLowerCase().includes(gymSearchQuery.toLowerCase()) ||
    g.city.toLowerCase().includes(gymSearchQuery.toLowerCase())
  );

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={[styles.modalContainer, { backgroundColor: colors.background }]} edges={['top']}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={[styles.cancelText, { color: colors.textSecondary }]}>Cancel</Text>
          </TouchableOpacity>
          <Text style={[styles.modalTitle, { color: colors.text }]}>Edit Profile</Text>
          <TouchableOpacity onPress={handleSave} style={styles.saveBtn}>
            <Text style={[styles.saveText, { color: colors.primary }]}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalContent}>
          {/* Profile Picture */}
          <View style={[styles.inputGroup, { alignItems: 'center' }]}>
            <TouchableOpacity onPress={handlePickImage} style={[styles.profilePicContainer, { backgroundColor: colors.primaryLight }]}>
              {profilePicture ? (
                <Image source={{ uri: profilePicture }} style={styles.profilePic} />
              ) : (
                <View style={styles.profilePicPlaceholder}>
                  <Ionicons name="camera" size={32} color={colors.primary} />
                  <Text style={[styles.profilePicText, { color: colors.primary }]}>Add Photo</Text>
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity onPress={handlePickImage} style={{ marginTop: 8 }}>
              <Text style={[styles.changePhotoText, { color: colors.primary }]}>Change Profile Picture</Text>
            </TouchableOpacity>
          </View>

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

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Belt</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: colors.text }]}
              value={belt}
              onChangeText={setBelt}
              placeholder="e.g., White Belt - 2 Stripes"
              placeholderTextColor={colors.textTertiary}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Gym</Text>
            <TouchableOpacity
              style={[styles.input, { backgroundColor: colors.card, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}
              onPress={() => setShowGymPicker(true)}
            >
              <Text style={[{ color: gym ? colors.text : colors.textTertiary, fontSize: 16 }]}>
                {gym || 'Select your gym'}
              </Text>
              <Ionicons name="chevron-down" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Location</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: colors.text }]}
              value={location}
              onChangeText={setLocation}
              placeholder="City or area"
              placeholderTextColor={colors.textTertiary}
            />
          </View>

          <View style={[styles.tipCard, { backgroundColor: colors.primary + '22' }]}>
            <Ionicons name="information-circle" size={20} color={colors.primary} />
            <Text style={[styles.tipText, { color: colors.primary }]}>Your profile information is visible to other users in the community and challenges.</Text>
          </View>
        </ScrollView>

        {/* Gym Picker Modal */}
        <Modal visible={showGymPicker} animationType="slide" presentationStyle="overFullScreen" transparent={true}>
          <View style={styles.pickerOverlay}>
            <KeyboardAvoidingView 
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
              style={{ flex: 1, justifyContent: 'flex-end' }}
            >
              <View style={[styles.pickerContainer, { backgroundColor: colors.background }]}>
                <View style={styles.pickerHeader}>
                  <Text style={[styles.pickerTitle, { color: colors.text }]}>Select Your Gym</Text>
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
                    value={gymSearchQuery}
                    onChangeText={setGymSearchQuery}
                    autoFocus
                  />
                </View>

                <ScrollView style={styles.gymList} keyboardShouldPersistTaps="handled">
                {filteredGyms.map((gymItem: any, index: number) => (
                  <TouchableOpacity
                    key={index}
                    style={[styles.gymItem, { backgroundColor: colors.card }]}
                    onPress={() => {
                      setGym(gymItem.name);
                      setGymId(gymItem.id); // CRITICAL: Set gym UUID for foreign key
                      setShowGymPicker(false);
                      setGymSearchQuery('');
                      console.log(`✅ Grappler selected gym: ${gymItem.name} (${gymItem.id})`);
                    }}
                  >
                    <View style={[styles.gymIcon, { backgroundColor: colors.primaryLight }]}>
                      <Ionicons name="location" size={20} color={colors.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <Text style={[styles.gymName, { color: colors.text, flex: 1 }]}>{gymItem.name}</Text>
                        <View style={[styles.gymTypeBadgeLarge, { backgroundColor: colors.successLight }]}>
                          <Text style={[styles.gymTypeLarge, { color: colors.success }]}>{gymItem.type}</Text>
                        </View>
                      </View>
                      <Text style={[styles.gymAddress, { color: colors.textSecondary }]}>{gymItem.address}</Text>
                      <Text style={[styles.gymCity, { color: colors.textSecondary, marginTop: 4 }]}>{gymItem.city}</Text>
                    </View>
                    {gym === gymItem.name && (
                      <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
                    )}
                  </TouchableOpacity>
                ))}
                </ScrollView>
              </View>
            </KeyboardAvoidingView>
          </View>
        </Modal>
      </SafeAreaView>
    </Modal>
  );
}

export default function ProfileScreen() {
  const { colors } = useTheme();
  const { socialStats } = useSocial();
  const router = useRouter();
  const [showEditModal, setShowEditModal] = useState(false);
  const [userEvents, setUserEvents] = useState<Event[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(true);

  useEffect(() => {
    loadUserEvents();
  }, []);

  useFocusEffect(
    useCallback(() => {
      // Reload events when returning to profile (in case user registered for new events)
      loadUserEvents();
    }, [])
  );

  const loadUserEvents = async () => {
    try {
      setLoadingEvents(true);
      const dbProfile = await getDBUserProfile();
      if (dbProfile) {
        const events = await getUserEvents(dbProfile.id);
        setUserEvents(events);
      }
    } catch (error) {
      console.error('Failed to load user events:', error);
    } finally {
      setLoadingEvents(false);
    }
  };

  const handlePremiumPress = () => {
    Alert.alert(
      '🚀 Upgrade to Premium',
      'Get unlimited access to:\n\n• Ad-free experience\n• AI-powered training insights\n• Personalized technique recommendations\n• Custom training programs\n• Advanced analytics\n\n7-day free trial, then £6.99/month.\nCancel anytime.',
      [
        { text: 'Maybe Later', style: 'cancel' },
        { text: 'Start Free Trial', onPress: () => Alert.alert('Coming Soon!', 'Premium features launching soon. Stay tuned!') }
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Profile</Text>
        <TouchableOpacity onPress={() => setShowEditModal(true)} style={[styles.editBtn, { backgroundColor: colors.primary + '22' }]}>
          <Ionicons name="create-outline" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}>
        <ProfileHeader />
        
        {/* Social Stats - Clickable */}
        <View style={[styles.socialStats, { backgroundColor: colors.card }]}>
          <TouchableOpacity 
            style={styles.statItem}
            onPress={() => router.push('/followers-list' as any)}
          >
            <Text style={[styles.statNumber, { color: colors.text }]}>{socialStats.followersCount}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Followers</Text>
          </TouchableOpacity>
          <View style={[styles.statDivider, { backgroundColor: colors.divider }]} />
          <TouchableOpacity 
            style={styles.statItem}
            onPress={() => router.push('/followers-list' as any)}
          >
            <Text style={[styles.statNumber, { color: colors.text }]}>{socialStats.followingCount}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Following</Text>
          </TouchableOpacity>
          <View style={[styles.statDivider, { backgroundColor: colors.divider }]} />
          <TouchableOpacity 
            style={styles.statItem}
            onPress={() => router.push('/followers-list' as any)}
          >
            <Text style={[styles.statNumber, { color: colors.text }]}>{socialStats.friendsCount}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Friends</Text>
          </TouchableOpacity>
        </View>

        {/* Badges Button */}
        <TouchableOpacity 
          style={[styles.badgesButton, { backgroundColor: colors.card }]}
          onPress={() => router.push('/badges' as any)}
        >
          <View style={[styles.badgesIcon, { backgroundColor: colors.warning + '22' }]}>
            <Ionicons name="ribbon" size={24} color={colors.warning} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.badgesTitle, { color: colors.text }]}>My Badges</Text>
            <Text style={[styles.badgesSubtitle, { color: colors.textSecondary }]}>View your achievements</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color={colors.textTertiary} />
        </TouchableOpacity>

        {/* Upcoming Events */}
        <View style={[styles.eventsSection, { backgroundColor: colors.card }]}>
          <View style={styles.eventsSectionHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Ionicons name="calendar" size={22} color={colors.primary} />
              <Text style={[styles.eventsSectionTitle, { color: colors.text }]}>My Events</Text>
            </View>
            <View style={[styles.eventsBadge, { backgroundColor: colors.primaryLight }]}>
              <Text style={[styles.eventsBadgeText, { color: colors.primary }]}>{userEvents.length}</Text>
            </View>
          </View>
          
          {loadingEvents ? (
            <View style={styles.eventsLoading}>
              <Text style={[styles.eventsLoadingText, { color: colors.textSecondary }]}>Loading events...</Text>
            </View>
          ) : userEvents.length === 0 ? (
            <View style={styles.eventsEmpty}>
              <Ionicons name="calendar-outline" size={48} color={colors.textTertiary} />
              <Text style={[styles.eventsEmptyText, { color: colors.textSecondary }]}>No upcoming events</Text>
              <Text style={[styles.eventsEmptySubtext, { color: colors.textTertiary }]}>Check with your gym for upcoming events</Text>
            </View>
          ) : (
            userEvents.slice(0, 3).map((event) => {
              const eventDate = new Date(event.date);
              const isUpcoming = eventDate >= new Date();
              
              return (
                <View key={event.id} style={[styles.eventItem, { borderBottomColor: colors.divider }]}>
                  <View style={styles.eventDateBadge}>
                    <Text style={[styles.eventMonth, { color: colors.textSecondary }]}>
                      {eventDate.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()}
                    </Text>
                    <Text style={[styles.eventDay, { color: colors.text }]}>
                      {eventDate.getDate()}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.eventTitle, { color: colors.text }]} numberOfLines={1}>
                      {event.title}
                    </Text>
                    <Text style={[styles.eventTime, { color: colors.textSecondary }]}>
                      {event.time}
                    </Text>
                    {isUpcoming && (
                      <View style={[styles.upcomingBadge, { backgroundColor: colors.successLight }]}>
                        <Text style={[styles.upcomingText, { color: colors.success }]}>Upcoming</Text>
                      </View>
                    )}
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
                </View>
              );
            })
          )}
        </View>

        <PremiumCard onPress={handlePremiumPress} />
      </ScrollView>

      <EditProfileModal visible={showEditModal} onClose={() => setShowEditModal(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 12 },
  title: { fontSize: 28, fontWeight: '800' },
  editBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  modalContainer: { flex: 1, backgroundColor: '#F8FAFC' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 12 },
  modalTitle: { fontSize: 20, fontWeight: '800' },
  closeBtn: { padding: 8 },
  cancelText: { fontSize: 16, fontWeight: '700', color: '#6B7280' },
  saveBtn: { padding: 8 },
  saveText: { fontSize: 16, fontWeight: '800', color: '#2563EB' },
  modalContent: { flex: 1, paddingHorizontal: 16 },
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 15, fontWeight: '700', color: '#374151', marginBottom: 8 },
  input: { backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, fontSize: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8 },
  tipCard: { backgroundColor: '#EFF6FF', borderRadius: 12, padding: 16, flexDirection: 'row', gap: 12, marginTop: 12 },
  tipText: { flex: 1, fontSize: 14, color: '#1E40AF', lineHeight: 20 },
  socialStats: {
    flexDirection: 'row',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8
  },
  statItem: {
    flex: 1,
    alignItems: 'center'
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '900',
    marginBottom: 4
  },
  statLabel: {
    fontSize: 13,
    fontWeight: '600'
  },
  statDivider: {
    width: 1,
    height: '100%'
  },
  badgesButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8
  },
  badgesIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center'
  },
  badgesTitle: {
    fontSize: 17,
    fontWeight: '800'
  },
  badgesSubtitle: {
    fontSize: 14,
    marginTop: 2
  },
  profilePicContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center'
  },
  profilePic: {
    width: 120,
    height: 120,
    borderRadius: 60
  },
  profilePicPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8
  },
  profilePicText: {
    fontSize: 14,
    fontWeight: '700'
  },
  changePhotoText: {
    fontSize: 15,
    fontWeight: '700'
  },
  eventsSection: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8
  },
  eventsSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16
  },
  eventsSectionTitle: {
    fontSize: 18,
    fontWeight: '800'
  },
  eventsBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12
  },
  eventsBadgeText: {
    fontSize: 14,
    fontWeight: '800'
  },
  eventsLoading: {
    padding: 20,
    alignItems: 'center'
  },
  eventsLoadingText: {
    fontSize: 14,
    fontWeight: '600'
  },
  eventsEmpty: {
    padding: 32,
    alignItems: 'center',
    gap: 8
  },
  eventsEmptyText: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 12
  },
  eventsEmptySubtext: {
    fontSize: 14,
    textAlign: 'center'
  },
  eventItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
    borderBottomWidth: 1
  },
  eventDateBadge: {
    width: 56,
    alignItems: 'center',
    paddingVertical: 8
  },
  eventMonth: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5
  },
  eventDay: {
    fontSize: 24,
    fontWeight: '900'
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 4
  },
  eventTime: {
    fontSize: 13,
    fontWeight: '600'
  },
  upcomingBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginTop: 4
  },
  upcomingText: {
    fontSize: 11,
    fontWeight: '800'
  },
  pickerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end'
  },
  pickerContainer: {
    height: '80%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 20
  },
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16
  },
  pickerTitle: {
    fontSize: 22,
    fontWeight: '900'
  },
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
  searchInput: {
    flex: 1,
    fontSize: 16
  },
  gymList: {
    flex: 1,
    paddingHorizontal: 20
  },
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
  gymIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center'
  },
  gymName: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 4
  },
  gymAddress: {
    fontSize: 13,
    marginBottom: 6
  },
  gymMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  gymCity: {
    fontSize: 12,
    fontWeight: '600'
  },
  gymTypeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6
  },
  gymType: {
    fontSize: 11,
    fontWeight: '800'
  },
  gymTypeBadgeLarge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8
  },
  gymTypeLarge: {
    fontSize: 12,
    fontWeight: '800'
  }
});
