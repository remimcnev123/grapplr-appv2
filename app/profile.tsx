import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/components/ThemeContext';
import { ProfileHeader } from '@/components/ProfileHeader';
import { StatGrid } from '@/components/StatGrid';
import { FocusCard } from '@/components/FocusCard';
import { PremiumCard } from '@/components/PremiumCard';
import { useUser } from '@/components/UserContext';

function EditProfileModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { colors } = useTheme();
  const { profile, updateProfile } = useUser();
  const [name, setName] = useState(profile.name);
  const [belt, setBelt] = useState(profile.belt);
  const [gym, setGym] = useState(profile.gym);
  const [location, setLocation] = useState(profile.location);

  const handleSave = () => {
    updateProfile({ name, belt, gym, location });
    onClose();
  };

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
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: colors.text }]}
              value={gym}
              onChangeText={setGym}
              placeholder="Your gym name"
              placeholderTextColor={colors.textTertiary}
            />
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
      </SafeAreaView>
    </Modal>
  );
}

export default function ProfileScreen() {
  const { colors } = useTheme();
  const [showEditModal, setShowEditModal] = useState(false);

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
        <PremiumCard onPress={handlePremiumPress} />
        <StatGrid />
        <FocusCard />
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
  tipText: { flex: 1, fontSize: 14, color: '#1E40AF', lineHeight: 20 }
});
