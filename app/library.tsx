import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
// @ts-ignore
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/components/ThemeContext';
import { TECHNIQUES, CATEGORIES, Technique } from '@/data/techniques';

function TechniqueDetailModal({ technique, visible, onClose }: { technique: Technique | null; visible: boolean; onClose: () => void }) {
  const { colors } = useTheme();
  if (!technique) return null;

  const category = CATEGORIES.find(c => c.name === technique.category);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={[styles.modalContainer, { backgroundColor: colors.background }]} edges={['top']}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Ionicons name="close" size={28} color="#374151" />
          </TouchableOpacity>
          <View style={[styles.categoryBadge, { backgroundColor: category?.color + '22' }]}>
            <Ionicons name={category?.icon as any} size={16} color={category?.color} />
            <Text style={[styles.categoryText, { color: category?.color }]}>{technique.category}</Text>
          </View>
        </View>

        <ScrollView style={styles.modalContent}>
          <Text style={styles.techniqueName}>{technique.name}</Text>
          <View style={styles.difficultyBadge}>
            <Text style={styles.difficultyText}>{technique.difficulty}</Text>
          </View>

          <TouchableOpacity 
            style={styles.videoCard} 
            onPress={() => Linking.openURL(technique.videoUrl)}
          >
            <View style={styles.videoPlaceholder}>
              <Ionicons name="play-circle" size={64} color="#2563EB" />
            </View>
            <Text style={styles.videoLabel}>Tap to watch video tutorial</Text>
          </TouchableOpacity>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.sectionText}>{technique.description}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>When to Use</Text>
            <Text style={styles.sectionText}>{technique.whenToUse}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Key Points</Text>
            {technique.keyPoints.map((point, idx) => (
              <View key={idx} style={styles.keyPoint}>
                <View style={styles.bullet} />
                <Text style={styles.keyPointText}>{point}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

export default function LibraryScreen() {
  const { colors } = useTheme();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedTechnique, setSelectedTechnique] = useState<Technique | null>(null);

  const difficultyOrder = { 'Beginner': 1, 'Intermediate': 2, 'Advanced': 3 };
  
  const filteredTechniques = selectedCategory
    ? TECHNIQUES.filter(t => t.category === selectedCategory)
        .sort((a, b) => difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty])
    : [];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          {selectedCategory ? (
            <>
              <TouchableOpacity onPress={() => setSelectedCategory(null)} style={[styles.backButton, { backgroundColor: colors.card }]}>
                <Ionicons name="arrow-back" size={24} color={colors.text} />
              </TouchableOpacity>
              <Text style={[styles.title, { color: colors.text }]}>{selectedCategory}</Text>
              <View style={{ width: 40 }} />
            </>
          ) : (
            <>
              <View>
                <Text style={[styles.title, { color: colors.text }]}>Technique Library</Text>
                <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{TECHNIQUES.length} techniques to master</Text>
              </View>
              <TouchableOpacity style={[styles.searchButton, { backgroundColor: colors.primary + '22', borderColor: colors.primary + '44' }]}>
                <Ionicons name="search" size={20} color={colors.primary} />
              </TouchableOpacity>
            </>
          )}
        </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 20 }}>
        {!selectedCategory && (
          <View style={{ gap: 12 }}>
            {CATEGORIES.map(category => {
              const count = TECHNIQUES.filter(t => t.category === category.name).length;
              return (
                <TouchableOpacity
                  key={category.name}
                  style={[styles.categoryCard, { backgroundColor: colors.card }]}
                  onPress={() => setSelectedCategory(category.name)}
                >
                  <View style={[styles.iconCircle, { backgroundColor: category.color + '22' }]}>
                    <Ionicons name={category.icon as any} size={28} color={category.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.categoryName, { color: colors.text }]}>{category.name}</Text>
                    <Text style={[styles.categoryCount, { color: colors.textSecondary }]}>{count} techniques</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={24} color={colors.textTertiary} />
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {selectedCategory && (
          <View style={{ gap: 12 }}>
            {filteredTechniques.map(technique => {
              const getDifficultyColor = () => {
                if (technique.difficulty === 'Beginner') return '#10B981';
                if (technique.difficulty === 'Intermediate') return '#F59E0B';
                return '#EF4444';
              };
              const borderColor = getDifficultyColor();
              
              return (
                <TouchableOpacity
                  key={technique.id}
                  style={[styles.techniqueCard, { backgroundColor: colors.card, borderLeftWidth: 5, borderLeftColor: borderColor }]}
                  onPress={() => setSelectedTechnique(technique)}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.techniqueName2, { color: colors.text }]}>{technique.name}</Text>
                    <View style={[styles.difficultyBadge2, { backgroundColor: borderColor + '22' }]}>
                      <View style={[styles.difficultyDot, { backgroundColor: borderColor }]} />
                      <Text style={[styles.difficultyText2, { color: borderColor }]}>{technique.difficulty}</Text>
                    </View>
                  </View>
                  <Ionicons name="chevron-forward" size={24} color={colors.textTertiary} />
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>

        <TechniqueDetailModal
          technique={selectedTechnique}
          visible={!!selectedTechnique}
          onClose={() => setSelectedTechnique(null)}
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingHorizontal: 16, 
    paddingBottom: 16 
  },
  title: { fontSize: 28, fontWeight: '900', color: '#78350F' },
  subtitle: { 
    fontSize: 14, 
    fontWeight: '600', 
    color: '#92400E',
    marginTop: 2
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 }
  },
  searchButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(245, 158, 11, 0.3)'
  },
  categoryCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
    borderWidth: 2,
    borderColor: 'rgba(0,0,0,0.02)'
  },
  iconCircle: { 
    width: 60, 
    height: 60, 
    borderRadius: 30, 
    alignItems: 'center', 
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)'
  },
  categoryName: { fontSize: 19, fontWeight: '900', color: '#1F2937' },
  categoryCount: { fontSize: 14, color: '#6B7280', marginTop: 4, fontWeight: '600' },
  techniqueCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 2 }
  },
  techniqueName2: { fontSize: 19, fontWeight: '800', marginBottom: 10, color: '#1F2937' },
  techniqueDesc: { fontSize: 14, color: '#6B7280', lineHeight: 20 },
  difficultyBadge2: { 
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start', 
    paddingHorizontal: 10, 
    paddingVertical: 5, 
    borderRadius: 8
  },
  difficultyDot: {
    width: 8,
    height: 8,
    borderRadius: 4
  },
  difficultyText2: { fontSize: 12, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
  modalContainer: { flex: 1, backgroundColor: '#F8FAFC' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 12 },
  closeBtn: { padding: 4 },
  categoryBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  categoryText: { fontSize: 14, fontWeight: '700' },
  modalContent: { flex: 1, paddingHorizontal: 16 },
  techniqueName: { fontSize: 32, fontWeight: '800', marginBottom: 8 },
  difficultyBadge: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: '#EFF6FF', marginBottom: 16 },
  difficultyText: { fontSize: 13, fontWeight: '800', color: '#2563EB', textTransform: 'uppercase' },
  videoCard: { backgroundColor: '#fff', borderRadius: 14, padding: 20, alignItems: 'center', marginBottom: 20, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8 },
  videoPlaceholder: { width: '100%', aspectRatio: 16 / 9, backgroundColor: '#EFF6FF', borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  videoLabel: { fontSize: 15, fontWeight: '700', color: '#2563EB' },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 20, fontWeight: '800', marginBottom: 8 },
  sectionText: { fontSize: 16, lineHeight: 24, color: '#374151' },
  keyPoint: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10, gap: 12 },
  bullet: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#2563EB', marginTop: 8 },
  keyPointText: { flex: 1, fontSize: 16, lineHeight: 24, color: '#374151' }
});
