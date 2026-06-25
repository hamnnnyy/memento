import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  useColorScheme,
  Alert,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { useAuthStore } from '@/store/auth-store';
import { useMementoStore } from '@/store/memento-store';
import { useTheme } from '@/hooks/use-theme';
import { Brand, Spacing } from '@/constants/theme';
import { APP_NAME, APP_TAGLINE } from '@/constants/config';

const NICKNAME_PRESETS = [
  '파란 우산', '초록 지붕', '새벽 달팽이', '떠도는 구름',
  '여행하는 별', '빈 의자', '잠든 등대', '오래된 서점',
];

function StatCard({ value, label, color }: { value: number; label: string; color: string }) {
  const colors = useTheme();
  return (
    <View style={[styles.statCard, { backgroundColor: colors.backgroundElement }]}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{label}</Text>
    </View>
  );
}

export default function ProfileScreen() {
  const colors = useTheme();
  const isDark = useColorScheme() === 'dark';

  const { user, setNickname } = useAuthStore();
  const mementos = useMementoStore((s) => s.mementos);

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(user.nickname);

  const writtenCount = mementos.filter((m) => m.status === 'mine').length;
  const discoveredCount = mementos.filter((m) => m.status === 'discovered').length;

  function saveNickname() {
    const trimmed = draft.trim();
    if (!trimmed) {
      Alert.alert('닉네임을 입력해주세요');
      return;
    }
    setNickname(trimmed);
    setEditing(false);
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>나</Text>
        </View>

        <View style={[styles.profileCard, { backgroundColor: colors.backgroundElement }]}>
          <View style={[styles.avatar, { backgroundColor: Brand.primary + '22' }]}>
            <Text style={styles.avatarEmoji}>🌟</Text>
          </View>

          {editing ? (
            <View style={styles.editRow}>
              <TextInput
                style={[
                  styles.nicknameInput,
                  {
                    color: colors.text,
                    backgroundColor: isDark ? colors.background : '#fff',
                    borderColor: Brand.primary,
                  },
                ]}
                value={draft}
                onChangeText={setDraft}
                autoFocus
                maxLength={20}
                returnKeyType="done"
                onSubmitEditing={saveNickname}
              />
              <TouchableOpacity style={[styles.saveBtn, { backgroundColor: Brand.primary }]} onPress={saveNickname}>
                <Text style={styles.saveBtnText}>저장</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.cancelEditBtn, { backgroundColor: colors.backgroundSelected }]}
                onPress={() => { setDraft(user.nickname); setEditing(false); }}>
                <Text style={[styles.cancelEditText, { color: colors.textSecondary }]}>취소</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={styles.nicknameRow} onPress={() => setEditing(true)}>
              <Text style={[styles.nickname, { color: colors.text }]}>{user.nickname}</Text>
              <Text style={[styles.editHint, { color: colors.textSecondary }]}>수정</Text>
            </TouchableOpacity>
          )}

          <View style={[styles.badge, { backgroundColor: Brand.primary + '18' }]}>
            <Text style={[styles.badgeText, { color: Brand.primary }]}>익명 탐험가</Text>
          </View>
        </View>

        {editing && (
          <View style={styles.presetSection}>
            <Text style={[styles.presetTitle, { color: colors.textSecondary }]}>추천 닉네임</Text>
            <View style={styles.presetGrid}>
              {NICKNAME_PRESETS.map((name) => (
                <TouchableOpacity
                  key={name}
                  style={[
                    styles.presetChip,
                    { backgroundColor: draft === name ? Brand.primary : colors.backgroundElement },
                  ]}
                  onPress={() => setDraft(name)}>
                  <Text style={[styles.presetChipText, { color: draft === name ? '#fff' : colors.textSecondary }]}>
                    {name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        <View style={styles.statsRow}>
          <StatCard value={writtenCount} label="남긴 기억" color={Brand.pinMine} />
          <StatCard value={discoveredCount} label="발견한 기억" color={Brand.pinUnlocked} />
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>{APP_NAME} 소개</Text>
          <View style={[styles.infoCard, { backgroundColor: colors.backgroundElement }]}>
            <Text style={[styles.infoQuote, { color: Brand.primary }]}>"{APP_TAGLINE}"</Text>
            <Text style={[styles.infoText, { color: colors.text }]}>
              {APP_NAME}은 특정 장소에서만 기억을 남기고, 그 장소에 직접 방문해야만 발견할 수 있는{' '}
              <Text style={{ fontWeight: '700' }}>장소 기반 기억 아카이브</Text>입니다.
            </Text>
            <Text style={[styles.infoText, { color: colors.text }]}>
              편지가 아닌 <Text style={{ fontWeight: '700' }}>흔적</Text>입니다.
              당신이 그 장소에 있었다는 증거입니다.
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>핀 안내</Text>
          <View style={[styles.legendCard, { backgroundColor: colors.backgroundElement }]}>
            {[
              { color: Brand.pinLocked, icon: '🔒', label: '미발견 기억 — 해당 장소에 가야 발견 가능' },
              { color: Brand.pinUnlocked, icon: '📍', label: '발견한 기억 — 내가 현장에서 발견했어요' },
              { color: Brand.pinMine, icon: '🌟', label: '내 기억 — 내가 현장에서 남긴 흔적' },
            ].map(({ color, icon, label }) => (
              <View key={color} style={styles.legendRow}>
                <View style={[styles.legendDot, { backgroundColor: color }]}>
                  <Text style={styles.legendDotIcon}>{icon}</Text>
                </View>
                <Text style={[styles.legendLabel, { color: colors.text }]}>{label}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: Spacing.three, gap: Spacing.three, paddingBottom: Spacing.six },
  header: { paddingTop: Spacing.two, paddingBottom: Spacing.one },
  headerTitle: { fontSize: 28, fontWeight: '700', letterSpacing: -0.5 },
  profileCard: {
    borderRadius: Spacing.three,
    padding: Spacing.four,
    alignItems: 'center',
    gap: Spacing.two,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarEmoji: { fontSize: 36 },
  nicknameRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  nickname: { fontSize: 22, fontWeight: '700', letterSpacing: -0.3 },
  editHint: { fontSize: 13, fontWeight: '500' },
  editRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, width: '100%' },
  nicknameInput: {
    flex: 1,
    borderWidth: 1.5,
    borderRadius: Spacing.two,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one + 2,
    fontSize: 16,
    fontWeight: '600',
  },
  saveBtn: { paddingHorizontal: Spacing.three, paddingVertical: Spacing.one + 2, borderRadius: Spacing.two },
  saveBtnText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  cancelEditBtn: { paddingHorizontal: Spacing.two, paddingVertical: Spacing.one + 2, borderRadius: Spacing.two },
  cancelEditText: { fontSize: 14, fontWeight: '500' },
  badge: { paddingHorizontal: Spacing.three, paddingVertical: 4, borderRadius: 20 },
  badgeText: { fontSize: 13, fontWeight: '600' },
  presetSection: { gap: Spacing.two },
  presetTitle: { fontSize: 13, fontWeight: '500' },
  presetGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.one + 2 },
  presetChip: { paddingHorizontal: Spacing.two + 2, paddingVertical: Spacing.one + 2, borderRadius: 20 },
  presetChipText: { fontSize: 13, fontWeight: '500' },
  statsRow: { flexDirection: 'row', gap: Spacing.two },
  statCard: { flex: 1, borderRadius: Spacing.two, padding: Spacing.three, alignItems: 'center', gap: 2 },
  statValue: { fontSize: 32, fontWeight: '700' },
  statLabel: { fontSize: 13 },
  section: { gap: Spacing.two },
  sectionTitle: { fontSize: 13, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  infoCard: { borderRadius: Spacing.two, padding: Spacing.three, gap: Spacing.two },
  infoQuote: { fontSize: 16, fontWeight: '700', textAlign: 'center', marginBottom: 2 },
  infoText: { fontSize: 14, lineHeight: 22 },
  legendCard: { borderRadius: Spacing.two, padding: Spacing.three, gap: Spacing.three },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  legendDot: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  legendDotIcon: { fontSize: 16 },
  legendLabel: { fontSize: 14, flex: 1, lineHeight: 20 },
});
