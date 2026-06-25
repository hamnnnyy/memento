import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { useMementoStore } from '@/store/memento-store';
import { useTheme } from '@/hooks/use-theme';
import { MementoDetailSheet } from '@/components/memento/memento-detail-sheet';
import { Memento } from '@/types';
import { Brand, Spacing } from '@/constants/theme';

type Tab = 'mine' | 'discovered';

function MementoRow({ memento, onPress }: { memento: Memento; onPress: () => void }) {
  const colors = useTheme();

  const statusColor = {
    locked: Brand.pinLocked,
    discovered: Brand.pinUnlocked,
    mine: Brand.pinMine,
  }[memento.status];

  function formatDate(ts: number) {
    const d = new Date(ts);
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
  }

  return (
    <TouchableOpacity
      style={[styles.row, { backgroundColor: colors.backgroundElement }]}
      onPress={onPress}
      activeOpacity={0.7}>
      <View style={[styles.rowDot, { backgroundColor: statusColor }]} />
      <View style={styles.rowContent}>
        <View style={styles.rowTop}>
          <Text style={[styles.rowNickname, { color: colors.textSecondary }]}>
            {memento.authorNickname}
          </Text>
          <Text style={[styles.rowDate, { color: colors.textSecondary }]}>
            {formatDate(memento.createdAt)}
          </Text>
        </View>
        <Text style={[styles.rowPreview, { color: colors.text }]} numberOfLines={2}>
          {memento.content}
        </Text>
        <View style={styles.rowMeta}>
          {memento.discoveredCount > 0 && (
            <Text style={[styles.rowMetaText, { color: colors.textSecondary }]}>
              👁 {memento.discoveredCount}명 발견
            </Text>
          )}
          {memento.replyCount > 0 && (
            <Text style={[styles.rowMetaText, { color: colors.textSecondary }]}>
              💬 {memento.replyCount}
            </Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function ArchiveScreen() {
  const colors = useTheme();
  const [activeTab, setActiveTab] = useState<Tab>('mine');
  const [selected, setSelected] = useState<Memento | null>(null);

  const mementos = useMementoStore((s) => s.mementos);
  const mineMementos = mementos.filter((m) => m.status === 'mine');
  const discoveredMementos = mementos.filter((m) => m.status === 'discovered');
  const displayMementos = activeTab === 'mine' ? mineMementos : discoveredMementos;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>아카이브</Text>
        <Text style={[styles.headerSub, { color: colors.textSecondary }]}>내가 남기고 발견한 기억들</Text>
      </View>

      <View style={[styles.tabBar, { backgroundColor: colors.backgroundElement }]}>
        {(['mine', 'discovered'] as Tab[]).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[
              styles.tab,
              activeTab === tab && { backgroundColor: colors.background },
            ]}
            onPress={() => setActiveTab(tab)}>
            <Text
              style={[
                styles.tabText,
                { color: activeTab === tab ? colors.text : colors.textSecondary },
              ]}>
              {tab === 'mine' ? `내 기억 ${mineMementos.length}` : `발견한 기억 ${discoveredMementos.length}`}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {displayMementos.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>{activeTab === 'mine' ? '✍️' : '🗺️'}</Text>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            {activeTab === 'mine' ? '아직 기억을 남기지 않았어요' : '아직 발견한 기억이 없어요'}
          </Text>
          <Text style={[styles.emptyDesc, { color: colors.textSecondary }]}>
            {activeTab === 'mine'
              ? '지도에서 현장에 있을 때 기억을 남겨보세요'
              : '지도에서 기억 핀이 있는 장소로 직접 가보세요'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={displayMementos}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <MementoRow memento={item} onPress={() => setSelected(item)} />
          )}
          ItemSeparatorComponent={() => <View style={{ height: Spacing.two }} />}
        />
      )}

      {selected && (
        <MementoDetailSheet
          memento={selected}
          userDistance={null}
          userLocation={null}
          onClose={() => setSelected(null)}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.two,
    gap: 2,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  headerSub: { fontSize: 13 },
  tabBar: {
    flexDirection: 'row',
    marginHorizontal: Spacing.three,
    marginBottom: Spacing.three,
    borderRadius: Spacing.two,
    padding: 3,
    gap: 3,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.one + 2,
    borderRadius: Spacing.one + 2,
    alignItems: 'center',
  },
  tabText: { fontSize: 14, fontWeight: '600' },
  list: {
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.six,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
    padding: Spacing.three,
    borderRadius: Spacing.two,
  },
  rowDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 5,
    flexShrink: 0,
  },
  rowContent: { flex: 1, gap: 4 },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between' },
  rowNickname: { fontSize: 12, fontWeight: '600' },
  rowDate: { fontSize: 12 },
  rowPreview: { fontSize: 14, lineHeight: 20 },
  rowMeta: { flexDirection: 'row', gap: Spacing.two },
  rowMetaText: { fontSize: 12 },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.four,
  },
  emptyIcon: { fontSize: 48, marginBottom: Spacing.two },
  emptyTitle: { fontSize: 18, fontWeight: '600', textAlign: 'center' },
  emptyDesc: { fontSize: 14, textAlign: 'center', lineHeight: 21 },
});
