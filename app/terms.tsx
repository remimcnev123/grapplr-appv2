import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/components/ThemeContext';

export default function TermsScreen() {
  const { colors } = useTheme();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <SafeAreaView style={styles.container} edges={['top']}>
        <ScrollView contentContainerStyle={{ padding: 20 }}>
          <Text style={[styles.title, { color: colors.text }]}>Terms & Conditions</Text>
          <Text style={[styles.date, { color: colors.textSecondary }]}>Last Updated: January 2025</Text>

          <Text style={[styles.sectionTitle, { color: colors.text }]}>1. Acceptance of Terms</Text>
          <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
            By accessing and using Grapplr, you accept and agree to be bound by these Terms and Conditions. If you do not agree to these terms, please do not use our application.
          </Text>

          <Text style={[styles.sectionTitle, { color: colors.text }]}>2. User Accounts</Text>
          <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
            You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You must notify us immediately of any unauthorized use of your account.
          </Text>

          <Text style={[styles.sectionTitle, { color: colors.text }]}>3. Use of Service</Text>
          <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
            Grapplr is a Brazilian Jiu-Jitsu training tracking application. You agree to use the service only for lawful purposes and in accordance with these terms. You may not:{'\n\n'}
            • Upload malicious content or spam{'\n'}
            • Harass or harm other users{'\n'}
            • Violate any applicable laws or regulations{'\n'}
            • Attempt to gain unauthorized access to our systems{'\n'}
            • Use the app to promote violence or hate speech
          </Text>

          <Text style={[styles.sectionTitle, { color: colors.text }]}>4. Content Ownership</Text>
          <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
            You retain all rights to the content you create and upload to Grapplr, including training logs, photos, and videos. By uploading content, you grant us a license to store, process, and display your content within the application.
          </Text>

          <Text style={[styles.sectionTitle, { color: colors.text }]}>5. AI Analysis</Text>
          <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
            Our AI analysis feature provides technique feedback based on uploaded videos. This analysis is for educational purposes only and should not replace professional instruction. We do not guarantee the accuracy of AI-generated feedback.
          </Text>

          <Text style={[styles.sectionTitle, { color: colors.text }]}>6. Privacy</Text>
          <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
            Your use of Grapplr is also governed by our Privacy Policy. Please review our Privacy Policy to understand how we collect, use, and protect your personal information.
          </Text>

          <Text style={[styles.sectionTitle, { color: colors.text }]}>7. Subscription & Payments</Text>
          <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
            Some features require a premium subscription. Subscription fees are charged through your app store account. You may cancel your subscription at any time through your account settings. Refunds are subject to app store policies.
          </Text>

          <Text style={[styles.sectionTitle, { color: colors.text }]}>8. Disclaimer of Warranties</Text>
          <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
            Grapplr is provided "as is" without warranties of any kind. We do not guarantee that the service will be uninterrupted or error-free. You use the service at your own risk.
          </Text>

          <Text style={[styles.sectionTitle, { color: colors.text }]}>9. Limitation of Liability</Text>
          <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
            We shall not be liable for any indirect, incidental, special, or consequential damages arising from your use of Grapplr. Our total liability shall not exceed the amount you paid for the service in the past 12 months.
          </Text>

          <Text style={[styles.sectionTitle, { color: colors.text }]}>10. Changes to Terms</Text>
          <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
            We reserve the right to modify these terms at any time. We will notify users of significant changes via email or in-app notification. Continued use of the service after changes constitutes acceptance of the new terms.
          </Text>

          <Text style={[styles.sectionTitle, { color: colors.text }]}>11. Termination</Text>
          <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
            We reserve the right to suspend or terminate your account if you violate these terms or engage in behavior that harms other users or our service.
          </Text>

          <Text style={[styles.sectionTitle, { color: colors.text }]}>12. Contact Us</Text>
          <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
            If you have questions about these Terms & Conditions, please contact us at:{'\n\n'}
            Email: support@grapplr.app{'\n'}
            Website: www.grapplr.app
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
