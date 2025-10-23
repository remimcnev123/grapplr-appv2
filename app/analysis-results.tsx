import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useTheme } from '@/components/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { TechniqueAnalysis } from '@/lib/techniqueAnalysis';
import { saveAnalysis } from '@/lib/analysisStorage';

export default function AnalysisResultsScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams();
  const [saving, setSaving] = useState(false);

  // Parse the analysis data from params
  const analysis: TechniqueAnalysis = JSON.parse(params.analysis as string);
  const videoUri = params.videoUri as string;

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveAnalysis(videoUri, analysis);
      Alert.alert(
        'Saved!',
        'Your analysis has been saved to history',
        [
          { text: 'View History', onPress: () => router.push('/analysis-history' as any) },
          { text: 'OK', onPress: () => router.back() }
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to save analysis');
    } finally {
      setSaving(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return '#10B981';
    if (score >= 60) return '#F59E0B';
    return '#EF4444';
  };

  const getScoreEmoji = (score: number) => {
    if (score >= 90) return '🔥';
    if (score >= 80) return '💪';
    if (score >= 70) return '👍';
    if (score >= 60) return '👌';
    return '📈';
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={[styles.backButton, { backgroundColor: colors.card }]}>
          <Ionicons name="close" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>Analysis Results</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Technique Name */}
        <View style={[styles.techniqueCard, { backgroundColor: colors.card }]}>
          <Ionicons name="fitness" size={32} color={colors.primary} />
          <Text style={[styles.techniqueName, { color: colors.text }]}>{analysis.technique}</Text>
          <View style={[styles.analyzedBadge, { backgroundColor: colors.primary + '22' }]}>
            <Ionicons name="sparkles" size={14} color={colors.primary} />
            <Text style={[styles.analyzedBy, { color: colors.primary }]}>{analysis.analyzedBy}</Text>
          </View>
        </View>

        {/* Score Card */}
        <View style={[styles.scoreCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.scoreLabel, { color: colors.textSecondary }]}>Overall Score</Text>
          <View style={styles.scoreRow}>
            <Text style={[styles.scoreValue, { color: getScoreColor(analysis.score) }]}>
              {analysis.score}
            </Text>
            <Text style={[styles.scoreMax, { color: colors.textSecondary }]}>/100</Text>
            <Text style={styles.scoreEmoji}>{getScoreEmoji(analysis.score)}</Text>
          </View>
          {analysis.score >= 80 && (
            <View style={styles.excellentBadge}>
              <Text style={styles.excellentText}>Excellent Technique!</Text>
            </View>
          )}
          {analysis.score < 60 && (
            <View style={styles.improvementBadge}>
              <Text style={styles.improvementText}>Keep Practicing!</Text>
            </View>
          )}
        </View>

        {/* Feedback Section */}
        <View style={[styles.section, { backgroundColor: colors.card }]}>
          <View style={styles.sectionHeader}>
            <Ionicons name="chatbox-ellipses" size={24} color={colors.primary} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Detailed Feedback</Text>
          </View>
          
          {analysis.feedback.map((item, index) => (
            <View key={index} style={[styles.feedbackItem, index !== 0 && styles.feedbackItemBorder]}>
              <View style={styles.feedbackHeader}>
                <View style={[
                  styles.feedbackIcon,
                  { backgroundColor: item.type === 'positive' ? '#10B98122' : item.type === 'negative' ? '#EF444422' : '#F59E0B22' }
                ]}>
                  <Ionicons
                    name={item.type === 'positive' ? 'checkmark-circle' : item.type === 'negative' ? 'close-circle' : 'information-circle'}
                    size={20}
                    color={item.type === 'positive' ? '#10B981' : item.type === 'negative' ? '#EF4444' : '#F59E0B'}
                  />
                </View>
                <Text style={[styles.feedbackType, { color: colors.textSecondary }]}>
                  {item.type === 'positive' ? 'Strength' : item.type === 'negative' ? 'Area to Improve' : 'Tip'}
                </Text>
              </View>
              <Text style={[styles.feedbackMessage, { color: colors.text }]}>{item.message}</Text>
            </View>
          ))}
        </View>

        {/* Positives */}
        {analysis.improvementTips && analysis.improvementTips.length > 0 && (
          <>
            <View style={[styles.section, { backgroundColor: colors.card }]}>
              <View style={styles.sectionHeader}>
                <Ionicons name="checkmark-circle" size={24} color="#10B981" />
                <Text style={[styles.sectionTitle, { color: colors.text }]}>What You Did Well</Text>
              </View>
              {analysis.feedback.filter(f => f.type === 'positive').map((item, index) => (
                <View key={index} style={styles.tipItem}>
                  <Ionicons name="chevron-forward" size={20} color="#10B981" />
                  <Text style={[styles.tipText, { color: colors.text }]}>{item.message}</Text>
                </View>
              ))}
              {analysis.feedback.filter(f => f.type === 'positive').length === 0 && (
                <Text style={[styles.noItemsText, { color: colors.textSecondary }]}>
                  Keep working on the fundamentals
                </Text>
              )}
            </View>

            {/* Room for Improvement */}
            <View style={[styles.section, { backgroundColor: colors.card }]}>
              <View style={styles.sectionHeader}>
                <Ionicons name="trending-up" size={24} color="#F59E0B" />
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Room for Improvement</Text>
              </View>
              {analysis.improvementTips.map((tip, index) => (
                <View key={index} style={styles.tipItem}>
                  <View style={styles.tipNumber}>
                    <Text style={styles.tipNumberText}>{index + 1}</Text>
                  </View>
                  <Text style={[styles.tipText, { color: colors.text }]}>{tip}</Text>
                </View>
              ))}
              {analysis.feedback.filter(f => f.type === 'negative').map((item, index) => (
                <View key={`neg-${index}`} style={styles.tipItem}>
                  <Ionicons name="alert-circle" size={20} color="#EF4444" />
                  <Text style={[styles.tipText, { color: colors.text }]}>{item.message}</Text>
                </View>
              ))}
            </View>
          </>
        )}

        {/* Date */}
        <Text style={[styles.dateText, { color: colors.textSecondary }]}>
          Analyzed on {new Date(analysis.date || analysis.timestamp).toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })}
        </Text>
      </ScrollView>

      {/* Action Buttons */}
      <View style={[styles.actions, { backgroundColor: colors.background, borderTopColor: colors.card }]}>
        <TouchableOpacity
          style={[styles.saveButton, { backgroundColor: colors.primary }]}
          onPress={handleSave}
          disabled={saving}
        >
          <Ionicons name="save" size={20} color="#fff" />
          <Text style={styles.saveButtonText}>{saving ? 'Saving...' : 'Save to History'}</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.secondaryButton, { borderColor: colors.primary }]}
          onPress={() => router.back()}
        >
          <Text style={[styles.secondaryButtonText, { color: colors.primary }]}>Analyze Another</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  techniqueCard: {
    alignItems: 'center',
    padding: 24,
    borderRadius: 20,
    marginBottom: 16,
  },
  techniqueName: {
    fontSize: 24,
    fontWeight: '900',
    marginTop: 12,
    marginBottom: 8,
    textAlign: 'center',
  },
  analyzedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  analyzedBy: {
    fontSize: 12,
    fontWeight: '700',
  },
  scoreCard: {
    padding: 24,
    borderRadius: 20,
    marginBottom: 16,
    alignItems: 'center',
  },
  scoreLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  scoreValue: {
    fontSize: 64,
    fontWeight: '900',
  },
  scoreMax: {
    fontSize: 32,
    fontWeight: '700',
  },
  scoreEmoji: {
    fontSize: 40,
    marginLeft: 8,
  },
  excellentBadge: {
    backgroundColor: '#10B98122',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    marginTop: 12,
  },
  excellentText: {
    color: '#10B981',
    fontSize: 14,
    fontWeight: '800',
  },
  improvementBadge: {
    backgroundColor: '#F59E0B22',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    marginTop: 12,
  },
  improvementText: {
    color: '#F59E0B',
    fontSize: 14,
    fontWeight: '800',
  },
  section: {
    padding: 20,
    borderRadius: 20,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  feedbackItem: {
    marginBottom: 16,
  },
  feedbackItemBorder: {
    paddingTop: 16,
  },
  feedbackHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  feedbackIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  feedbackType: {
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  feedbackMessage: {
    fontSize: 15,
    lineHeight: 22,
    marginLeft: 40,
  },
  tipItem: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  tipNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#F59E0B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipNumberText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '800',
  },
  tipText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
  },
  noItemsText: {
    fontSize: 14,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  dateText: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 24,
  },
  actions: {
    padding: 16,
    gap: 12,
    borderTopWidth: 1,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 12,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
  },
  secondaryButton: {
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '800',
  },
});
