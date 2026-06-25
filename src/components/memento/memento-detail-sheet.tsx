import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  useColorScheme,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Image,
} from 'react-native';
import { useState } from 'react';
import { Memento, LatLng } from '@/types';
import { Brand, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useMementoStore } from '@/store/memento-store';
import { useAuthStore } from '@/store/auth-store';
import { mementoService } from '@/services/memento-service';

const REACTIONS = ['🤍', '😢', '✨', '🙏'];

type Props = {
  memento: Memento | null;
  userDistance: number | null;
  userLocation: LatLng | null;
  onClose: () => void;
};

function formatRelativeTime(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}분 전`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}시간 전`;
  const days = Math.floor(hours / 24);
  return `${days}일 전`;
}

function formatDaysSince(ts: number): string {
  const days = Math.floor((Date.now() - ts) / 86400000);
  if (days === 0) return '오늘 남겨진 기억';
  return `${days}일 전에 남겨진 기억`;
}

export function MementoDetailSheet({ memento, userDistance, userLocation, onClose }: Props) {
  const colors = useTheme();
  const isDark = useColorScheme() === 'dark';
  const { reactToMemento, addReply, discoverMemento } = useMementoStore();
  const nickname = useAuthStore((s) => s.user.nickname);

  const [showReply, setShowReply] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [submittingReply, setSubmittingReply] = useState(false);
  const [discovering, setDiscovering] = useState(false);

  if (!memento) return null;

  const isLocked = memento.status === 'locked';
  const isInRange = userDistance != null && userDistance <= memento.radiusMeters;
  const surface = isDark ? Brand.surfaceDark : Brand.surface;
  const border = isDark ? colors.backgroundElement : '#E8E8EC';

  const mementoId = memento.id;
  const mementoStatus = memento.status;
  const myReaction = memento.myReaction;

  const distanceText =
    userDistance != null
      ? userDistance < 1000
        ? `${Math.round(userDistance)}m 거리`
        : `${(userDistance / 1000).toFixed(1)}km 거리`
      : '';

  async function handleDiscover() {
    if (!userLocation || discovering) return;
    setDiscovering(true);
    try {
      await discoverMemento(mementoId, userLocation);
    } finally {
      setDiscovering(false);
    }
  }

  async function handleReact(emoji: string) {
    if (myReaction || mementoStatus !== 'discovered') return;
    await reactToMemento(mementoId, emoji);
  }

  async function handleReply() {
    if (!replyContent.trim() || !userLocation) return;
    setSubmittingReply(true);
    try {
      const reply = await mementoService.reply(mementoId, replyContent.trim(), nickname, userLocation);
      if (reply) {
        addReply(mementoId, reply);
        setReplyContent('');
        setShowReply(false);
      }
    } finally {
      setSubmittingReply(false);
    }
  }

  return (
    <Modal visible animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={[styles.container, { backgroundColor: colors.background }]}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={[styles.header, { borderBottomColor: border }]}>
          <View style={styles.headerLeft}>
            <Text style={[styles.nickname, { color: colors.textSecondary }]}>
              {memento.authorNickname}
            </Text>
            <Text style={[styles.time, { color: colors.textSecondary }]}>
              {formatRelativeTime(memento.createdAt)}
              {distanceText ? ` · ${distanceText}` : ''}
            </Text>
          </View>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={[styles.closeText, { color: colors.textSecondary }]}>닫기</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent}>
          {isLocked ? (
            <View style={styles.lockedContainer}>
              <Text style={styles.lockIcon}>🔒</Text>
              <Text style={[styles.lockedTitle, { color: colors.text }]}>아직 발견되지 않은 기억</Text>
              <Text style={[styles.lockedDesc, { color: colors.textSecondary }]}>
                이 기억이 있는 장소로 직접 가야 발견할 수 있어요.
              </Text>
              {userDistance != null && !isInRange && (
                <View style={[styles.distanceBadge, { backgroundColor: colors.backgroundElement }]}>
                  <Text style={[styles.distanceBadgeText, { color: colors.text }]}>
                    {userDistance < 1000
                      ? `${Math.round(userDistance)}m`
                      : `${(userDistance / 1000).toFixed(1)}km`}{' '}
                    더 가야 발견 가능
                  </Text>
                </View>
              )}

              {isInRange && (
                <TouchableOpacity
                  style={[styles.discoverBtn, { backgroundColor: Brand.pinUnlocked }]}
                  onPress={handleDiscover}
                  disabled={discovering}
                  activeOpacity={0.85}>
                  {discovering ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={styles.discoverBtnText}>🔓 발견하기</Text>
                  )}
                </TouchableOpacity>
              )}
            </View>
          ) : (
            <>
              <View style={[styles.mementoCard, { backgroundColor: surface }]}>
                <Text style={[styles.daysSince, { color: colors.textSecondary }]}>
                  {formatDaysSince(memento.createdAt)}
                </Text>
                {memento.photoUri && (
                  <Image
                    source={{ uri: memento.photoUri }}
                    style={styles.mementoPhoto}
                    resizeMode="cover"
                  />
                )}
                <Text style={[styles.mementoContent, { color: colors.text }]}>
                  {memento.content}
                </Text>
                {memento.discoveredCount > 0 && (
                  <Text style={[styles.discoveredInfo, { color: colors.textSecondary }]}>
                    👁 {memento.discoveredCount}명이 이 기억을 발견했어요
                  </Text>
                )}
              </View>

              <View style={styles.reactionSection}>
                <Text style={[styles.reactionTitle, { color: colors.textSecondary }]}>
                  {memento.reactionCount > 0
                    ? `${memento.reactionCount}명이 반응했어요`
                    : '첫 번째로 반응해보세요'}
                </Text>
                <View style={styles.reactionRow}>
                  {REACTIONS.map((emoji) => (
                    <TouchableOpacity
                      key={emoji}
                      onPress={() => handleReact(emoji)}
                      style={[
                        styles.reactionBtn,
                        {
                          backgroundColor:
                            myReaction === emoji ? Brand.primary + '22' : colors.backgroundElement,
                          borderColor: myReaction === emoji ? Brand.primary : 'transparent',
                          borderWidth: myReaction === emoji ? 1.5 : 0,
                          opacity: myReaction && myReaction !== emoji ? 0.4 : 1,
                        },
                      ]}>
                      <Text style={styles.reactionEmoji}>{emoji}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {memento.replies && memento.replies.length > 0 && (
                <View style={styles.repliesSection}>
                  <Text style={[styles.repliesTitle, { color: colors.textSecondary }]}>
                    답장 {memento.replyCount}
                  </Text>
                  {memento.replies.map((reply) => (
                    <View key={reply.id} style={[styles.replyCard, { backgroundColor: colors.backgroundElement }]}>
                      <Text style={[styles.replyNickname, { color: colors.textSecondary }]}>
                        {reply.authorNickname} · {formatRelativeTime(reply.createdAt)}
                      </Text>
                      <Text style={[styles.replyContent, { color: colors.text }]}>{reply.content}</Text>
                    </View>
                  ))}
                </View>
              )}

              {showReply ? (
                <View style={[styles.replyInput, { backgroundColor: colors.backgroundElement }]}>
                  <TextInput
                    style={[styles.replyTextInput, { color: colors.text }]}
                    placeholder="이 기억에 답장을 남겨보세요..."
                    placeholderTextColor={colors.textSecondary}
                    value={replyContent}
                    onChangeText={setReplyContent}
                    multiline
                    autoFocus
                    maxLength={200}
                  />
                  <View style={styles.replyActions}>
                    <TouchableOpacity onPress={() => setShowReply(false)}>
                      <Text style={[styles.replyCancel, { color: colors.textSecondary }]}>취소</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={handleReply}
                      disabled={!replyContent.trim() || submittingReply}
                      style={[
                        styles.replySend,
                        { backgroundColor: replyContent.trim() ? Brand.primary : colors.backgroundSelected },
                      ]}>
                      {submittingReply ? (
                        <ActivityIndicator size="small" color="#fff" />
                      ) : (
                        <Text style={[styles.replySendText, { color: replyContent.trim() ? '#fff' : colors.textSecondary }]}>
                          답장
                        </Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <TouchableOpacity
                  style={[styles.replyBtn, { borderColor: border }]}
                  onPress={() => setShowReply(true)}>
                  <Text style={[styles.replyBtnText, { color: colors.textSecondary }]}>
                    💬 이 기억에 답장 남기기
                  </Text>
                </TouchableOpacity>
              )}
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerLeft: { gap: 2 },
  nickname: { fontSize: 14, fontWeight: '600' },
  time: { fontSize: 12 },
  closeBtn: { padding: Spacing.one },
  closeText: { fontSize: 16 },
  body: { flex: 1 },
  bodyContent: { padding: Spacing.three, gap: Spacing.three, flexGrow: 1 },
  lockedContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.six,
  },
  lockIcon: { fontSize: 48 },
  lockedTitle: { fontSize: 20, fontWeight: '700' },
  lockedDesc: { fontSize: 15, textAlign: 'center', lineHeight: 22 },
  distanceBadge: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one + 2,
    borderRadius: 20,
    marginTop: Spacing.two,
  },
  distanceBadgeText: { fontSize: 14, fontWeight: '600' },
  discoverBtn: {
    marginTop: Spacing.three,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two + 4,
    borderRadius: 30,
    alignItems: 'center',
    minWidth: 160,
    shadowColor: '#34C759',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 6,
  },
  discoverBtnText: { fontSize: 17, fontWeight: '700', color: '#fff' },
  mementoCard: {
    borderRadius: Spacing.three,
    padding: Spacing.four,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
    gap: Spacing.two,
  },
  daysSince: { fontSize: 12, fontWeight: '500' },
  mementoPhoto: { width: '100%', height: 220, borderRadius: Spacing.two, marginVertical: 4 },
  mementoContent: { fontSize: 17, lineHeight: 28, fontWeight: '400' },
  discoveredInfo: { fontSize: 12, marginTop: 4 },
  reactionSection: { gap: Spacing.two },
  reactionTitle: { fontSize: 13, fontWeight: '500' },
  reactionRow: { flexDirection: 'row', gap: Spacing.two },
  reactionBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reactionEmoji: { fontSize: 24 },
  repliesSection: { gap: Spacing.two },
  repliesTitle: { fontSize: 13, fontWeight: '600' },
  replyCard: {
    borderRadius: Spacing.two,
    padding: Spacing.two + 4,
    gap: 4,
  },
  replyNickname: { fontSize: 12, fontWeight: '600' },
  replyContent: { fontSize: 14, lineHeight: 20 },
  replyBtn: {
    borderWidth: 1,
    borderRadius: Spacing.two,
    paddingVertical: Spacing.two + 4,
    alignItems: 'center',
  },
  replyBtnText: { fontSize: 14 },
  replyInput: {
    borderRadius: Spacing.two,
    padding: Spacing.two + 4,
    gap: Spacing.two,
  },
  replyTextInput: { fontSize: 15, lineHeight: 22, minHeight: 60 },
  replyActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: Spacing.two, alignItems: 'center' },
  replyCancel: { fontSize: 14 },
  replySend: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one + 2,
    borderRadius: 20,
    minWidth: 52,
    alignItems: 'center',
  },
  replySendText: { fontSize: 14, fontWeight: '600' },
});
