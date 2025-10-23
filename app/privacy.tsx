import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/components/ThemeContext';

export default function PrivacyScreen() {
  const { colors } = useTheme();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <SafeAreaView style={styles.container} edges={['top']}>
        <ScrollView contentContainerStyle={{ padding: 20 }}>
          <Text style={[styles.title, { color: colors.text }]}>Privacy Policy</Text>
          <Text style={[styles.date, { color: colors.textSecondary }]}>Last Updated: January 2025</Text>

          <Text style={[styles.sectionTitle, { color: colors.text }]}>1. Information We Collect</Text>
          <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
            We collect several types of information to provide and improve our service:
            {'\n\n'}
            <Text style={{ fontWeight: '700' }}>Account Information:</Text> Name, email address, profile photo, belt rank, gym affiliation
            {'\n\n'}
            <Text style={{ fontWeight: '700' }}>Training Data:</Text> Session logs, techniques practiced, training duration, notes, and progress metrics
            {'\n\n'}
            <Text style={{ fontWeight: '700' }}>Content:</Text> Videos and photos you upload for AI analysis
            {'\n\n'}
            <Text style={{ fontWeight: '700' }}>Usage Data:</Text> App interactions, features used, and performance metrics
            {'\n\n'}
            <Text style={{ fontWeight: '700' }}>Device Information:</Text> Device type, operating system, app version, and unique device identifiers
          </Text>

          <Text style={[styles.sectionTitle, { color: colors.text }]}>2. How We Use Your Information</Text>
          <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
            We use your information to:
            {'\n\n'}
            • Provide and maintain Grapplr services{'\n'}
            • Track your training progress and generate analytics{'\n'}
            • Process AI analysis of your technique videos{'\n'}
            • Enable community features and leaderboards{'\n'}
            • Send you notifications and updates{'\n'}
            • Improve our app and develop new features{'\n'}
            • Provide customer support{'\n'}
            • Prevent fraud and abuse
          </Text>

          <Text style={[styles.sectionTitle, { color: colors.text }]}>3. Data Sharing</Text>
          <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
            We do not sell your personal information. We may share your data in limited circumstances:
            {'\n\n'}
            <Text style={{ fontWeight: '700' }}>Public Profile:</Text> If you set your profile to public, your name, photo, belt rank, and stats may be visible on leaderboards and in the community
            {'\n\n'}
            <Text style={{ fontWeight: '700' }}>Service Providers:</Text> We use third-party services (cloud storage, analytics, AI processing) that may access your data to perform their functions
            {'\n\n'}
            <Text style={{ fontWeight: '700' }}>Legal Requirements:</Text> We may disclose information if required by law or to protect our rights
          </Text>

          <Text style={[styles.sectionTitle, { color: colors.text }]}>4. AI Analysis & Video Processing</Text>
          <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
            When you upload videos for AI analysis:
            {'\n\n'}
            • Videos are processed using third-party AI services{'\n'}
            • Videos are stored securely and encrypted{'\n'}
            • We retain videos only as long as needed for analysis{'\n'}
            • You can delete your videos at any time{'\n'}
            • AI analysis data is used to improve our algorithms
          </Text>

          <Text style={[styles.sectionTitle, { color: colors.text }]}>5. Privacy Settings</Text>
          <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
            You control your privacy through profile settings:
            {'\n\n'}
            <Text style={{ fontWeight: '700' }}>Public Profile:</Text> Your stats and activity are visible on leaderboards and to other users
            {'\n\n'}
            <Text style={{ fontWeight: '700' }}>Private Profile:</Text> Your profile is hidden from leaderboards, challenges, and public searches. Only you can see your data.
          </Text>

          <Text style={[styles.sectionTitle, { color: colors.text }]}>6. Data Security</Text>
          <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
            We implement industry-standard security measures to protect your data:
            {'\n\n'}
            • Encryption of data in transit and at rest{'\n'}
            • Secure authentication and access controls{'\n'}
            • Regular security audits{'\n'}
            • Secure cloud infrastructure
            {'\n\n'}
            However, no method of transmission over the internet is 100% secure. We cannot guarantee absolute security.
          </Text>

          <Text style={[styles.sectionTitle, { color: colors.text }]}>7. Data Retention</Text>
          <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
            We retain your data as long as your account is active. If you delete your account, we will delete your personal information within 30 days, except where we are required to retain it for legal purposes.
          </Text>

          <Text style={[styles.sectionTitle, { color: colors.text }]}>8. Your Rights</Text>
          <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
            You have the right to:
            {'\n\n'}
            • Access your personal data{'\n'}
            • Correct inaccurate data{'\n'}
            • Delete your account and data{'\n'}
            • Export your training data{'\n'}
            • Opt out of marketing communications{'\n'}
            • Object to data processing in certain circumstances
          </Text>

          <Text style={[styles.sectionTitle, { color: colors.text }]}>9. Children's Privacy</Text>
          <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
            Grapplr is not intended for users under 13 years of age. We do not knowingly collect personal information from children under 13. If we become aware of such collection, we will delete the information immediately.
          </Text>

          <Text style={[styles.sectionTitle, { color: colors.text }]}>10. International Users</Text>
          <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
            Grapplr is operated from the United Kingdom. If you are located outside the UK, your data may be transferred to and processed in the UK or other countries where our service providers operate.
          </Text>

          <Text style={[styles.sectionTitle, { color: colors.text }]}>11. Cookies & Tracking</Text>
          <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
            We use analytics tools to understand how users interact with our app. This helps us improve performance and user experience. You can opt out of analytics in your device settings.
          </Text>

          <Text style={[styles.sectionTitle, { color: colors.text }]}>12. Changes to Privacy Policy</Text>
          <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
            We may update this Privacy Policy from time to time. We will notify you of significant changes via email or in-app notification. Your continued use of Grapplr after changes constitutes acceptance.
          </Text>

          <Text style={[styles.sectionTitle, { color: colors.text }]}>13. Contact Us</Text>
          <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
            If you have questions about this Privacy Policy or want to exercise your rights, contact us at:
            {'\n\n'}
            Email: privacy@grapplr.app{'\n'}
            Website: www.grapplr.app{'\n'}
            Data Protection Officer: dpo@grapplr.app
          </Text>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: { fontSize: 28, fontWeight: '900', marginBottom: 8 },
  date: { fontSize: 13, fontWeight: '600', marginBottom: 24 },
  sectionTitle: { fontSize: 18, fontWeight: '800', marginTop: 16, marginBottom: 8 },
  paragraph: { fontSize: 14, lineHeight: 22, marginBottom: 12 }
});
