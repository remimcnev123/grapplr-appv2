import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useRef, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '@/components/ThemeContext';
import { Camera, CameraView, useCameraPermissions } from 'expo-camera';
import * as MediaLibrary from 'expo-media-library';
import * as ImagePicker from 'expo-image-picker';
import { TECHNIQUES, CATEGORIES } from '@/data/techniques';
import { getImprovementTips, TechniqueAnalysis } from '@/lib/techniqueAnalysis';
import { saveAnalysis } from '@/lib/analysisStorage';
import { analyzeWithOpenAI } from '@/lib/realAIAnalysis';

export default function AIAnalysisScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const cameraRef = useRef<any>(null);
  
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [mediaPermission, requestMediaPermission] = MediaLibrary.usePermissions();
  const [isRecording, setIsRecording] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [facing, setFacing] = useState<'front' | 'back'>('back');
  const [showLibrary, setShowLibrary] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedTechnique, setSelectedTechnique] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisMode, setAnalysisMode] = useState<'technique' | 'roll' | null>(null);

  useEffect(() => {
    // Request permissions on mount
    if (!cameraPermission?.granted) {
      requestCameraPermission();
    }
    if (!mediaPermission?.granted) {
      requestMediaPermission();
    }
  }, []);

  const handleStartRecording = async () => {
    if (!cameraRef.current || !cameraReady) {
      Alert.alert('Camera Not Ready', 'Please wait for the camera to initialize');
      return;
    }

    if (!selectedTechnique) {
      Alert.alert('Select a Technique', 'Please select which technique you want to analyze');
      return;
    }

    try {
      setIsRecording(true);
      
      // Start recording with proper options for CameraView
      const video = await cameraRef.current.recordAsync({
        maxDuration: 60,
        mute: false,
      });
      
      // Save to media library
      if (mediaPermission?.granted) {
        await MediaLibrary.saveToLibraryAsync(video.uri);
      }

      // Run AI Analysis
      analyzeVideo(video.uri);
    } catch (error: any) {
      console.error('Recording error:', error);
      Alert.alert(
        'Recording Error',
        error?.message || 'Failed to record video. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsRecording(false);
      setAnalyzing(false);
    }
  };

  const handleStopRecording = async () => {
    if (cameraRef.current && isRecording) {
      try {
        await cameraRef.current.stopRecording();
      } catch (error) {
        console.error('Stop recording error:', error);
      }
      setIsRecording(false);
    }
  };

  const handlePickVideo = async () => {
    if (!selectedTechnique) {
      Alert.alert('Select a Technique', 'Please select which technique you want to analyze');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled && result.assets[0]) {
      analyzeVideo(result.assets[0].uri);
    }
  };

  const analyzeVideo = async (videoUri: string) => {
    setAnalyzing(true);
    try {
      const isGeneralRoll = analysisMode === 'roll';
      const techniqueName = isGeneralRoll ? 'General Roll' : selectedTechnique!;
      
      // Use OpenAI Vision for real AI analysis
      const analysis: TechniqueAnalysis = await analyzeWithOpenAI(
        videoUri,
        techniqueName,
        isGeneralRoll
      );
      
      // Add date and improvement tips
      analysis.date = new Date().toISOString();
      analysis.improvementTips = getImprovementTips(analysis.score, analysis.technique);
      
      setAnalyzing(false);
      
      // Navigate to results screen
      router.push({
        pathname: '/analysis-results' as any,
        params: {
          analysis: JSON.stringify(analysis),
          videoUri: videoUri
        }
      });
    } catch (analysisError: any) {
      setAnalyzing(false);
      console.error('Analysis error:', analysisError);
      
      // Check if technique wasn't recognized
      if (analysisError.message === 'TECHNIQUE_NOT_RECOGNIZED') {
        Alert.alert(
          '🤔 Technique Not Recognized',
          "We couldn't identify the technique in your video. This could be because:\n\n" +
          "• The video quality is too low\n" +
          "• The technique isn't clearly visible\n" +
          "• The movement is too fast or unclear\n\n" +
          "Try recording again with:\n✓ Better lighting\n✓ Clearer camera angle\n✓ Slower, more deliberate movements",
          [
            { text: 'Record Again', onPress: () => { setSelectedTechnique(null); setAnalysisMode(null); } },
            { text: 'OK', style: 'cancel' }
          ]
        );
      } else {
        // Other errors (API key, quota, etc.)
        Alert.alert(
          'Analysis Error',
          analysisError.message || 'Failed to analyze video. Please check your OpenAI API key and credits.',
          [
            { text: 'OK', style: 'default' },
            { text: 'Try Again', onPress: () => { setSelectedTechnique(null); setAnalysisMode(null); } }
          ]
        );
      }
    }
  };

  const toggleCameraFacing = () => {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
  };

  if (!cameraPermission || !mediaPermission) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
        <View style={styles.loadingContainer}>
          <Text style={[styles.loadingText, { color: colors.text }]}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!cameraPermission.granted || !mediaPermission.granted) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={[styles.backButton, { backgroundColor: colors.card }]}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.text }]}>AI Analysis</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.permissionContainer}>
          <View style={[styles.permissionCard, { backgroundColor: colors.card }]}>
            <Ionicons name="camera" size={64} color={colors.primary} />
            <Text style={[styles.permissionTitle, { color: colors.text }]}>Camera Access Required</Text>
            <Text style={[styles.permissionText, { color: colors.textSecondary }]}>
              To analyze your BJJ technique, we need access to your camera and photo library.
            </Text>
            
            <TouchableOpacity
              style={[styles.permissionButton, { backgroundColor: colors.primary }]}
              onPress={() => {
                requestCameraPermission();
                requestMediaPermission();
              }}
            >
              <Text style={styles.permissionButtonText}>Grant Permissions</Text>
            </TouchableOpacity>

            <View style={styles.featureList}>
              <View style={styles.featureItem}>
                <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                <Text style={[styles.featureText, { color: colors.textSecondary }]}>Record your technique</Text>
              </View>
              <View style={styles.featureItem}>
                <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                <Text style={[styles.featureText, { color: colors.textSecondary }]}>AI-powered analysis</Text>
              </View>
              <View style={styles.featureItem}>
                <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                <Text style={[styles.featureText, { color: colors.textSecondary }]}>Compare with library</Text>
              </View>
              <View style={styles.featureItem}>
                <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                <Text style={[styles.featureText, { color: colors.textSecondary }]}>Get personalized feedback</Text>
              </View>
            </View>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // Mode selection screen
  if (!analysisMode) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={[styles.backButton, { backgroundColor: colors.card }]}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.text }]}>AI Analysis</Text>
          <TouchableOpacity onPress={() => router.push('/analysis-history' as any)} style={[styles.backButton, { backgroundColor: colors.card }]}>
            <Ionicons name="time-outline" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content}>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Choose what you'd like to analyze
          </Text>

          {/* General Roll Option */}
          <TouchableOpacity
            style={[styles.modeCard, { backgroundColor: colors.card }]}
            onPress={() => {
              setAnalysisMode('roll');
              setSelectedTechnique('General Roll');
            }}
          >
            <View style={[styles.modeIconContainer, { backgroundColor: colors.primary + '22' }]}>
              <Ionicons name="people" size={48} color={colors.primary} />
            </View>
            <Text style={[styles.modeTitle, { color: colors.text }]}>General Roll</Text>
            <Text style={[styles.modeDescription, { color: colors.textSecondary }]}>
              Analyze your overall rolling/sparring performance, movement, positioning, and transitions
            </Text>
            <View style={styles.modeBadge}>
              <Ionicons name="sparkles" size={16} color="#F59E0B" />
              <Text style={styles.modeBadgeText}>AI-Powered</Text>
            </View>
          </TouchableOpacity>

          {/* Specific Technique Option */}
          <TouchableOpacity
            style={[styles.modeCard, { backgroundColor: colors.card }]}
            onPress={() => {
              setAnalysisMode('technique');
              setShowLibrary(true);
            }}
          >
            <View style={[styles.modeIconContainer, { backgroundColor: colors.primary + '22' }]}>
              <Ionicons name="fitness" size={48} color={colors.primary} />
            </View>
            <Text style={[styles.modeTitle, { color: colors.text }]}>Specific Technique</Text>
            <Text style={[styles.modeDescription, { color: colors.textSecondary }]}>
              Get detailed feedback on a specific technique like armbars, triangles, guard passes, etc.
            </Text>
            <View style={styles.modeBadge}>
              <Ionicons name="sparkles" size={16} color="#F59E0B" />
              <Text style={styles.modeBadgeText}>AI-Powered</Text>
            </View>
          </TouchableOpacity>

          <View style={[styles.infoBox, { backgroundColor: colors.card }]}>
            <Ionicons name="information-circle" size={24} color={colors.primary} />
            <Text style={[styles.infoText, { color: colors.textSecondary }]}>
              Powered by OpenAI GPT-4o Vision for detailed, expert-level feedback
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#000' }]} edges={['top']}>
      {/* Header */}
      <View style={[styles.cameraHeader, { backgroundColor: 'rgba(0,0,0,0.6)' }]}>
        <TouchableOpacity onPress={() => { setAnalysisMode(null); setSelectedTechnique(null); }} style={styles.headerButton}>
          <Ionicons name="arrow-back" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.cameraTitle}>
          {analysisMode === 'roll' ? 'Record Roll' : 'Record Technique'}
        </Text>
        <TouchableOpacity onPress={() => router.push('/analysis-history' as any)} style={styles.headerButton}>
          <Ionicons name="time-outline" size={28} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Camera View */}
      <View style={styles.cameraContainer}>
        <CameraView
          ref={cameraRef}
          style={styles.camera}
          facing={facing}
          mode="video"
          onCameraReady={() => setCameraReady(true)}
        >
          {/* Recording indicator */}
          {isRecording && (
            <View style={styles.recordingIndicator}>
              <View style={styles.recordingDot} />
              <Text style={styles.recordingText}>Recording...</Text>
            </View>
          )}

          {/* Analyzing indicator */}
          {analyzing && (
            <View style={styles.analyzingIndicator}>
              <Ionicons name="sparkles" size={20} color="#fff" />
              <Text style={styles.analyzingText}>Analyzing technique...</Text>
            </View>
          )}

          {/* Selected Technique Badge */}
          {selectedTechnique && !analyzing && (
            <View style={styles.techniqueBadge}>
              <Ionicons name="fitness" size={16} color="#fff" />
              <Text style={styles.techniqueBadgeText}>{selectedTechnique}</Text>
            </View>
          )}
        </CameraView>
      </View>

      {/* Controls */}
      <View style={[styles.controls, { backgroundColor: 'rgba(0,0,0,0.8)' }]}>
        {!selectedTechnique ? (
          <View style={styles.selectTechniqueContainer}>
            <Ionicons name="information-circle" size={24} color="#F59E0B" />
            <Text style={styles.selectTechniqueText}>
              Select a technique from the library to start recording
            </Text>
            <TouchableOpacity
              style={styles.libraryButton}
              onPress={() => setShowLibrary(true)}
            >
              <Ionicons name="book" size={20} color="#fff" />
              <Text style={styles.libraryButtonText}>Browse Library</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.recordingControls}>
            <TouchableOpacity
              style={styles.changeButton}
              onPress={() => setShowLibrary(true)}
            >
              <Ionicons name="book-outline" size={24} color="#fff" />
              <Text style={styles.changeButtonText}>Change</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.recordButton, isRecording && styles.recordButtonActive]}
              onPress={isRecording ? handleStopRecording : handleStartRecording}
              disabled={!cameraReady}
            >
              {isRecording ? (
                <View style={styles.stopIcon} />
              ) : (
                <View style={styles.recordIcon} />
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.uploadButton}
              onPress={handlePickVideo}
              disabled={isRecording}
            >
              <Ionicons name="cloud-upload" size={28} color="#fff" />
              <Text style={styles.uploadButtonText}>Upload</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Instructions */}
        <View style={styles.instructions}>
          <Text style={styles.instructionText}>
            {isRecording
              ? '📹 Tap to stop recording'
              : selectedTechnique
              ? '🎬 Tap the button to start recording'
              : '📚 Choose a technique to analyze'}
          </Text>
        </View>
      </View>

      {/* Technique Library Modal */}
      {showLibrary && (
        <View style={styles.libraryModal}>
          <View style={styles.libraryModalContent}>
            <View style={styles.libraryModalHeader}>
              <Text style={styles.libraryModalTitle}>Select Technique</Text>
              <TouchableOpacity onPress={() => setShowLibrary(false)}>
                <Ionicons name="close" size={28} color="#374151" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.libraryScroll}>
              {!selectedCategory ? (
                // Show categories
                CATEGORIES.map((category) => {
                  const count = TECHNIQUES.filter(t => t.category === category.name).length;
                  return (
                    <TouchableOpacity
                      key={category.name}
                      style={styles.categoryItem}
                      onPress={() => setSelectedCategory(category.name)}
                    >
                      <View style={[styles.categoryIcon, { backgroundColor: category.color + '22' }]}>
                        <Ionicons name={category.icon as any} size={24} color={category.color} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.categoryItemName}>{category.name}</Text>
                        <Text style={styles.categoryItemCount}>{count} techniques</Text>
                      </View>
                      <Ionicons name="chevron-forward" size={24} color="#9CA3AF" />
                    </TouchableOpacity>
                  );
                })
              ) : (
                // Show techniques in selected category
                <>
                  <TouchableOpacity
                    style={styles.backToCategories}
                    onPress={() => setSelectedCategory(null)}
                  >
                    <Ionicons name="arrow-back" size={20} color="#6B7280" />
                    <Text style={styles.backToCategoriesText}>Back to Categories</Text>
                  </TouchableOpacity>
                  {TECHNIQUES.filter(t => t.category === selectedCategory).map((technique) => (
                    <TouchableOpacity
                      key={technique.id}
                      style={[
                        styles.techniqueItem,
                        selectedTechnique === technique.name && styles.techniqueItemSelected
                      ]}
                      onPress={() => {
                        setSelectedTechnique(technique.name);
                        setShowLibrary(false);
                        setSelectedCategory(null);
                      }}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={styles.techniqueItemName}>{technique.name}</Text>
                        <Text style={styles.techniqueItemDifficulty}>{technique.difficulty}</Text>
                      </View>
                      {selectedTechnique === technique.name && (
                        <Ionicons name="checkmark-circle" size={24} color="#10B981" />
                      )}
                    </TouchableOpacity>
                  ))}
                </>
              )}
            </ScrollView>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { fontSize: 16, fontWeight: '600' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 16
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 20, fontWeight: '800' },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24
  },
  permissionCard: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
  },
  permissionTitle: {
    fontSize: 24,
    fontWeight: '800',
    marginTop: 20,
    marginBottom: 12,
    textAlign: 'center'
  },
  permissionText: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32
  },
  permissionButton: {
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 32
  },
  permissionButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '800'
  },
  featureList: { width: '100%', gap: 12 },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  featureText: { fontSize: 15, fontWeight: '600' },
  cameraHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12
  },
  headerButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center'
  },
  cameraTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '800'
  },
  cameraContainer: { flex: 1 },
  camera: { flex: 1 },
  recordingIndicator: {
    position: 'absolute',
    top: 20,
    left: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.9)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20
  },
  recordingDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#fff'
  },
  recordingText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '800'
  },
  analyzingIndicator: {
    position: 'absolute',
    top: '45%',
    left: '50%',
    transform: [{ translateX: -100 }, { translateY: -30 }],
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(147, 51, 234, 0.95)',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    minWidth: 200,
    justifyContent: 'center'
  },
  analyzingText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800'
  },
  techniqueBadge: {
    position: 'absolute',
    top: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(59, 130, 246, 0.9)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20
  },
  techniqueBadgeText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '800'
  },
  controls: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    gap: 16
  },
  selectTechniqueContainer: {
    alignItems: 'center',
    gap: 12
  },
  selectTechniqueText: {
    color: '#F59E0B',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center'
  },
  libraryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#3B82F6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 8
  },
  libraryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800'
  },
  recordingControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  changeButton: {
    alignItems: 'center',
    gap: 4,
    width: 60
  },
  changeButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600'
  },
  recordButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#EF4444'
  },
  recordButtonActive: {
    backgroundColor: '#EF4444',
    borderColor: '#fff'
  },
  recordIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#EF4444'
  },
  stopIcon: {
    width: 32,
    height: 32,
    borderRadius: 6,
    backgroundColor: '#fff'
  },
  uploadButton: {
    width: 60,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4
  },
  uploadButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700'
  },
  instructions: {
    alignItems: 'center'
  },
  instructionText: {
    color: '#9CA3AF',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center'
  },
  libraryModal: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end'
  },
  libraryModalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%'
  },
  libraryModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB'
  },
  libraryModalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1F2937'
  },
  libraryScroll: {
    maxHeight: 500
  },
  techniqueItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6'
  },
  techniqueItemSelected: {
    backgroundColor: '#EFF6FF'
  },
  techniqueItemName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1F2937',
    marginBottom: 4
  },
  techniqueItemCategory: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '600'
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6'
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12
  },
  categoryItemName: {
    fontSize: 17,
    fontWeight: '800',
    color: '#1F2937',
    marginBottom: 4
  },
  categoryItemCount: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '600'
  },
  backToCategories: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB'
  },
  backToCategoriesText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#6B7280'
  },
  techniqueItemDifficulty: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
    marginTop: 2
  },
  content: {
    flex: 1,
    paddingHorizontal: 16
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 24,
    marginTop: 8
  },
  modeCard: {
    padding: 24,
    borderRadius: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 }
  },
  modeIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16
  },
  modeTitle: {
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 8
  },
  modeDescription: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 12
  },
  modeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8
  },
  modeBadgeText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#F59E0B'
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 12,
    marginTop: 8,
    marginBottom: 24
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600'
  }
});
