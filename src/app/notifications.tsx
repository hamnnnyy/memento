import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  useColorScheme,
} from 'react-native';
import { useState, useEffect, useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import { DiscoveryNotification } from '@/types';
import { notificationService } from '@/services/notification-service';
import { useAuthStore } from '@/store/auth-store';
import { Brand, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

function formatDays(days: number): string {
  if (days === 0) return '오늘';
  if (days === 1) return '하루';
  return `${days}일`;
}

export default function NotificationsScreen() {
  const colors = useTheme();
  const uid = useAuthStore((s) => s.user.id);

  const [notifications, setNotifications] = useState<DiscoveryNotification[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    if (!uid) return;
    setLoading(true);
    try {
      const data = await notificationService.fetchNotifications(uid);
      setNotifications(data);
      // Mark all as read
      const unread = data.filter((n) => !n.read).map((n) => n.id);
      if (unread.length > 0) {
        await notificationService.markAllAsRead(uid, unread);
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      }
    } finally {
      setLoading(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      load();
    }, [uid])
  );

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={Brand.primary} />
      </View>
    );
  }

  if (notifications.length === 0) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={styles.emptyIcon}>🔔</Text>
        <Text style={[styles.emptyTitle, { color: colors.text }]}>아직 알림이 없어요</Text>
        <Text style={[styles.emptyDesc, { color: colors.textSecondary }]}>
          누군가 당신의 기억을 발견하면{'\n'}여기서 알려드릴게요
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.pageHeader}>
        <Text style={[styles.pageTitle, { color: colors.text }]}>알림</Text>
      </View>
      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <NotifCard item={item} colors={colors} />
        )}
      />
    </View>
  );
}

function NotifCard({ item, colors }: { item: DiscoveryNotification; colors: ReturnType<typeof useTheme> }) {
  const isDark = useColorScheme() === 'dark';
  const surface = isDark ? Brand.surfaceDark : Brand.surface;

  return (
    <View style={[styles.card, { backgroundColor: surface }, !item.read && styles.unreadCard]}>
      {!item.read && <View style={[styles.unreadDot, { backgroundColor: Brand.primary }]} />}
      <View style={styles.cardIcon}>
        <Text style={styles.cardIconEmoji}>👁</Text>
      </View>
      <View style={styles.cardBody}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>
          {formatDays(item.daysAfterWrite)} 만에 발견되었습니다
        </Text>
        <Text style={[styles.cardSub, { color: colors.textSecondary }]}>
          {item.discovererNickname}님이 당신의 기억을 발견했어요
        </Text>
        {item.mementoPreview ? (
          <Text style={[styles.cardPreview, { color: colors.textSecondary }]} numberOfLines={2}>
            "{item.mementoPreview}"
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.two },
  emptyIcon: { fontSize: 48, marginBottom: Spacing.two },
  emptyTitle: { fontSize: 18, fontWeight: '600' },
  emptyDesc: { fontSize: 14, textAlign: 'center', lineHeight: 22 },
  pageHeader: {
    paddingHorizontal: Spacing.four,
    paddingTop: 60,
    paddingBottom: Spacing.three,
  },
  pageTitle: { fontSize: 28, fontWeight: '700' },
  list: { paddingHorizontal: Spacing.three, paddingBottom: Spacing.six, gap: Spacing.two },
  card: {
    borderRadius: Spacing.three,
    padding: Spacing.three,
    flexDirection: 'row',
    gap: Spacing.two,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
    position: 'relative',
  },
  unreadCard: {
    borderLeftWidth: 3,
    borderLeftColor: Brand.primary,
  },
  unreadDot: {
    position: 'absolute',
    top: Spacing.two,
    right: Spacing.two,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  cardIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Brand.primary + '18',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  cardIconEmoji: { fontSize: 20 },
  cardBody: { flex: 1, gap: 3 },
  cardTitle: { fontSize: 15, fontWeight: '700' },
  cardSub: { fontSize: 13 },
  cardPreview: { fontSize: 12, fontStyle: 'italic', marginTop: 4 },
});
