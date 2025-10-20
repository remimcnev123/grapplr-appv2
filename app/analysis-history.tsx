import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '@/components/ThemeContext';
import { getAllAnalyses, deleteAnalysis, getAnalysisStats, StoredAnalysis } from '@/lib/analysisStorage';

export default function AnalysisHistoryScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const [analyses, setAnalyses] = useState<StoredAnalysis[]>([]);
  const [stats, setStats] = useState({ total: 0, averageScore: 0, topTechnique: '' });
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadAnalyses();
  }, []);

  const loadAnalyses = async () => {
    try {
      const data = await getAllAnalyses();
      setAnalyses(data);
      
      const statsData = await getAnalysisStats();
      setStats(statsData);
    } catch (error) {
      console.error('Error loading analyses:', error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadAnalyses();
    setRefreshing(false);
  };

  const handleDelete = (id: number) => {
    Alert.alert(
      'Delete Analysis',
      'Are you sure you want to delete this analysis?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteAnalysis(id);
            loadAnalyses();
          },
        },
      ]
    );
  };

  const handleViewDetails = (analysis: StoredAnalysis) => {
    const feedback = JSON.parse(analysis.feedback);
    const feedbackText = feedback.map((f: any) => f.message).join('\n\n');
    
    Alert.alert(
      `${analysis.technique}`,
      `Score: ${analysis.score}/100\n\nAnalyzed: ${new Date(analysis.analyzedAt).toLocaleDateString()}\n\n${feedbackText}`,
      [{ text: 'Close' }]
    );
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return '#10B981';
    if (score >= 70) return '#F59E0B';
    return '#EF4444';
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={[styles.backButton, { backgroundColor: colors.card }]}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>Analysis History</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />
        }
      >
        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, { backgroundColor: colors.card }]}>
            <Ionicons name="videocam" size={32} color={colors.primary} />
            <Text style={[styles.statValue, { color: colors.text }]}>{stats.total}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Total Analyses</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: colors.card }]}>
            <Ionicons name="trophy" size={32} color={colors.primary} />
            <Text style={[styles.statValue, { color: colors.text }]}>{stats.averageScore}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Avg Score</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: colors.card }]}>
            <Ionicons name="fitness" size={32} color={colors.primary} />
            <Text style={[styles.statValue, { color: colors.text, fontSize: 14 }]}>{stats.topTechnique}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Most Practiced</Text>
          </View>
        </View>

        {/* Analysis List */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Your Analyses ({analyses.length})
          </Text>

          {analyses.length === 0 ? (
            <View style={[styles.emptyState, { backgroundColor: colors.card }]}>
              <Ionicons name="film-outline" size={64} color={colors.textTertiary} />
              <Text style={[styles.emptyStateTitle, { color: colors.text }]}>No Analyses Yet</Text>
              <Text style={[styles.emptyStateText, { color: colors.textSecondary }]}>
                Record or upload a technique video to get started
              </Text>
              <TouchableOpacity
                style={[styles.emptyStateButton, { backgroundColor: colors.primary }]}
                onPress={() => router.back()}
              >
                <Text style={styles.emptyStateButtonText}>Analyze a Technique</Text>
              </TouchableOpacity>
            </View>
          ) : (
            analyses.map((analysis) => (
              <TouchableOpacity
                key={analysis.id}
                style={[styles.analysisCard, { backgroundColor: colors.card }]}
                onPress={() => handleViewDetails(analysis)}
              >
                <View style={styles.analysisHeader}>
                  <View style={styles.analysisInfo}>
                    <Text style={[styles.analysisTechnique, { color: colors.text }]}>
                      {analysis.technique}
                    </Text>
                    <Text style={[styles.analysisDate, { color: colors.textSecondary }]}>
                      {new Date(analysis.analyzedAt).toLocaleDateString()}
                    </Text>
                  </View>

                  <View style={styles.analysisActions}>
                    <View
                      style={[
                        styles.scoreBadge,
                        { backgroundColor: getScoreColor(analysis.score) + '22' },
                      ]}
                    >
                      <Text
                        style={[
                          styles.scoreBadgeText,
                          { color: getScoreColor(analysis.score) },
                        ]}
                      >
                        {analysis.score}
                      </Text>
                    </View>

                    <TouchableOpacity
                      onPress={() => handleDelete(analysis.id)}
                      style={styles.deleteButton}
                    >
                      <Ionicons name="trash-outline" size={20} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.analysisFooter}>
                  <Ionicons name="play-circle-outline" size={16} color={colors.textSecondary} />
                  <Text style={[styles.analysisFooterText, { color: colors.textSecondary }]}>
                    Tap to view details
                  </Text>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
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
  title: { fontSize: 24, fontWeight: '900' },
  content: { flex: 1, paddingHorizontal: 16 },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    gap: 8,
  },
  statValue: { fontSize: 24, fontWeight: '900' },
  statLabel: { fontSize: 12, fontWeight: '600', textAlign: 'center' },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 18, fontWeight: '900', marginBottom: 16 },
  analysisCard: {
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
  },
  analysisHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  analysisInfo: { flex: 1 },
  analysisTechnique: { fontSize: 16, fontWeight: '800', marginBottom: 4 },
  analysisDate: { fontSize: 14, fontWeight: '600' },
  analysisActions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  scoreBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  scoreBadgeText: { fontSize: 16, fontWeight: '900' },
  deleteButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  analysisFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  analysisFooterText: { fontSize: 13, fontWeight: '600' },
  emptyState: {
    padding: 40,
    borderRadius: 16,
    alignItems: 'center',
    gap: 16,
  },
  emptyStateTitle: { fontSize: 20, fontWeight: '900' },
  emptyStateText: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
  emptyStateButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 8,
  },
  emptyStateButtonText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
