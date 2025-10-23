import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useTheme } from '@/components/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { analyzeWithOpenAI } from '@/lib/realAIAnalysis';
import { getImprovementTips, TechniqueAnalysis } from '@/lib/techniqueAnalysis';
import { Alert } from 'react-native';

export default function AnalysisLoadingScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams();
  
  const videoUri = params.videoUri as string;
  const techniqueName = params.techniqueName as string;
  const isGeneralRoll = params.isGeneralRoll === 'true';

  useEffect(() => {
    performAnalysis();
  }, []);

  const performAnalysis = async () => {
    try {
      // Use OpenAI Vision for real AI analysis
      const analysis: TechniqueAnalysis = await analyzeWithOpenAI(
        videoUri,
        techniqueName,
        isGeneralRoll
      );
      
      // Add date and improvement tips
      analysis.date = new Date().toISOString();
      analysis.improvementTips = getImprovementTips(analysis.score, analysis.technique);
      
      // Navigate to results screen
      router.replace({
        pathname: '/analysis-results' as any,
        params: {
          analysis: JSON.stringify(analysis),
          videoUri: videoUri
        }
      });
    } catch (analysisError: any) {
      console.error('Analysis error:', analysisError);
      
      // Navigate back to camera with error
      router.back();
      
      // Check if technique wasn't recognized
      if (analysisError.message === 'TECHNIQUE_NOT_RECOGNIZED') {
        setTimeout(() => {
          Alert.alert(
            '🤔 Technique Not Recognized',
            "We couldn't identify the technique in your video. This could be because:\n\n" +
            "• The video quality is too low\n" +
            "• The technique isn't clearly visible\n" +
            "• The movement is too fast or unclear\n\n" +
            "Try recording again with:\n✓ Better lighting\n✓ Clearer camera angle\n✓ Slower, more deliberate movements",
            [{ text: 'OK', style: 'cancel' }]
          );
        }, 500);
      } else {
        // Other errors (API key, quota, etc.)
        setTimeout(() => {
          Alert.alert(
            'Analysis Error',
            analysisError.message || 'Failed to analyze video. Please check your OpenAI API key and credits.',
            [{ text: 'OK', style: 'default' }]
          );
        }, 500);
      }
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      <View style={styles.content}>
        {/* Icon */}
        <View style={[styles.iconContainer, { backgroundColor: colors.primary + '22' }]}>
          <Ionicons name="sparkles" size={64} color={colors.primary} />
        </View>

        {/* Title */}
        <Text style={[styles.title, { color: colors.text }]}>
          Analyzing Your Technique
        </Text>

        {/* Subtitle */}
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Our AI is reviewing your {isGeneralRoll ? 'roll' : techniqueName}...
        </Text>

        {/* Loading Indicator */}
        <ActivityIndicator size="large" color={colors.primary} style={styles.loader} />

        {/* Processing Steps */}
        <View style={styles.stepsList}>
          <View style={styles.stepItem}>
            <View style={[styles.stepDot, { backgroundColor: colors.primary }]} />
            <Text style={[styles.stepText, { color: colors.textSecondary }]}>
              Processing video frames
            </Text>
          </View>
          <View style={styles.stepItem}>
            <View style={[styles.stepDot, { backgroundColor: colors.primary }]} />
            <Text style={[styles.stepText, { color: colors.textSecondary }]}>
              Analyzing movements & positions
            </Text>
          </View>
          <View style={styles.stepItem}>
            <View style={[styles.stepDot, { backgroundColor: colors.primary }]} />
            <Text style={[styles.stepText, { color: colors.textSecondary }]}>
              Generating personalized feedback
            </Text>
          </View>
        </View>

        {/* Bottom Note */}
        <View style={[styles.noteCard, { backgroundColor: colors.card }]}>
          <Ionicons name="information-circle" size={20} color={colors.primary} />
          <Text style={[styles.noteText, { color: colors.textSecondary }]}>
            This may take 10-30 seconds depending on video length
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 12
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 32,
    fontWeight: '600'
  },
  loader: {
    marginBottom: 40
  },
  stepsList: {
    width: '100%',
    maxWidth: 320,
    gap: 16,
    marginBottom: 40
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  stepDot: {
    width: 8,
    height: 8,
    borderRadius: 4
  },
  stepText: {
    fontSize: 15,
    fontWeight: '600'
  },
  noteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 12,
    width: '100%',
    maxWidth: 320
  },
  noteText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600'
  }
});
