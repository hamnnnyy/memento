import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  KeyboardAvoidingView,
  Platform,
  useColorScheme,
  ScrollView,
  ActivityIndicator,
  Image,
} from 'react-native';
import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { LatLng } from '@/types';
import { Brand, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { mementoService } from '@/services/memento-service';
import { useMementoStore } from '@/store/memento-store';
import { useAuthStore } from '@/store/auth-store';
import { DEFAULT_UNLOCK_RADIUS_METERS } from '@/constants/config';

const RADIUS_OPTIONS = [50, 100, 200, 500];

type Props = {
  visible: boolean;
  userLocation: LatLng | null;
  onClose: () => void;
};

export function ComposeSheet({ visible, userLocation, onClose }: Props) {
  const colors = useTheme();
  const isDark = useColorScheme() === 'dark';

  const [content, setContent] = useState('');
  const [radius, setRadius] = useState(DEFAULT_UNLOCK_RADIUS_METERS);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const nickname = useAuthStore((s) => s.user.nickname);
  const addMemento = useMementoStore((s) => s.addMemento);

  async function handlePickPhoto() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      setError('사진 접근 권한이 필요해요.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
    }
  }

  async function handleSubmit() {
    if (!content.trim() || !userLocation) return;
    setSubmitting(true);
    setError('');
    try {
      const result = await mementoService.create(
        content.trim(),
        userLocation,
        userLocation,
        nickname,
        radius,
        photoUri ?? undefined
      );
      if (!result.success || !result.memento) {
        setError(result.error ?? '기억을 남기지 못했어요.');
        return;
      }
      addMemento(result.memento);
      setContent('');
      setRadius(DEFAULT_UNLOCK_RADIUS_METERS);
      setPhotoUri(null);
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

  const surface = isDark ? Brand.surfaceDark : Brand.surface;
  const border = isDark ? colors.backgroundElement : '#E8E8EC';
  const canSubmit = content.trim().length > 0 && !!userLocation;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={[styles.container, { backgroundColor: colors.background }]}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={[styles.header, { borderBottomColor: border }]}>
          <TouchableOpacity onPress={onClose} style={styles.cancelBtn}>
            <Text style={[styles.cancelText, { color: colors.textSecondary }]}>취소</Text>
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={[styles.title, { color: colors.text }]}>기억 남기기</Text>
            <Text style={[styles.titleSub, { color: colors.textSecondary }]}>나는 여기 있었다</Text>
          </View>
          <TouchableOpacity
            onPress={handleSubmit}
            disabled={!canSubmit || submitting}
            style={[
              styles.submitBtn,
              { backgroundColor: canSubmit ? Brand.primary : colors.backgroundElement },
            ]}>
            {submitting ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={[styles.submitText, { color: canSubmit ? '#fff' : colors.textSecondary }]}>
                남기기
              </Text>
            )}
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.body}
          contentContainerStyle={styles.bodyContent}
          keyboardShouldPersistTaps="handled">

          {userLocation ? (
            <View style={[styles.locationConfirm, { backgroundColor: Brand.pinUnlocked + '18' }]}>
              <Text style={styles.locationConfirmIcon}>📍</Text>
              <Text style={[styles.locationConfirmText, { color: Brand.pinUnlocked }]}>
                현재 위치에서 기억을 남깁니다
              </Text>
            </View>
          ) : (
            <View style={[styles.locationConfirm, { backgroundColor: Brand.danger + '18' }]}>
              <Text style={styles.locationConfirmIcon}>⚠️</Text>
              <Text style={[styles.locationConfirmText, { color: Brand.danger }]}>
                위치 정보가 없어요. 잠시 후 다시 시도해주세요.
              </Text>
            </View>
          )}

          <View style={[styles.nicknameRow, { backgroundColor: colors.backgroundElement }]}>
            <Text style={[styles.nicknameLabel, { color: colors.textSecondary }]}>작성자</Text>
            <Text style={[styles.nicknameValue, { color: colors.text }]}>{nickname}</Text>
          </View>

          <TextInput
            style={[styles.textInput, { color: colors.text, backgroundColor: surface }]}
            placeholder={`이 장소에서의 기억을 남겨보세요.\n\n누군가 이 자리에 왔을 때 당신의 흔적을 발견하게 됩니다.`}
            placeholderTextColor={colors.textSecondary}
            multiline
            autoFocus
            value={content}
            onChangeText={setContent}
            maxLength={500}
            textAlignVertical="top"
          />

          <Text style={[styles.charCount, { color: colors.textSecondary }]}>{content.length} / 500</Text>

          {/* Photo section */}
          <Text style={[styles.sectionTitle, { color: colors.text }]}>사진 (선택)</Text>
          {photoUri ? (
            <View style={styles.photoPreviewWrapper}>
              <Image source={{ uri: photoUri }} style={styles.photoPreview} resizeMode="cover" />
              <TouchableOpacity
                style={[styles.photoRemoveBtn, { backgroundColor: Brand.danger }]}
                onPress={() => setPhotoUri(null)}>
                <Text style={styles.photoRemoveText}>✕</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={[styles.photoPickerBtn, { backgroundColor: colors.backgroundElement, borderColor: border }]}
              onPress={handlePickPhoto}>
              <Text style={[styles.photoPickerIcon, { color: colors.textSecondary }]}>📷</Text>
              <Text style={[styles.photoPickerText, { color: colors.textSecondary }]}>사진 추가</Text>
            </TouchableOpacity>
          )}

          <Text style={[styles.sectionTitle, { color: colors.text }]}>발견 반경</Text>
          <Text style={[styles.sectionDesc, { color: colors.textSecondary }]}>
            이 반경 안에 들어와야 기억을 발견할 수 있어요
          </Text>
          <View style={styles.radiusRow}>
            {RADIUS_OPTIONS.map((r) => (
              <TouchableOpacity
                key={r}
                style={[
                  styles.radiusChip,
                  {
                    backgroundColor: radius === r ? Brand.primary : colors.backgroundElement,
                    borderColor: radius === r ? Brand.primary : 'transparent',
                  },
                ]}
                onPress={() => setRadius(r)}>
                <Text style={[styles.radiusChipText, { color: radius === r ? '#fff' : colors.textSecondary }]}>
                  {r}m
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {error ? (
            <Text style={[styles.errorText, { color: Brand.danger }]}>{error}</Text>
          ) : null}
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
    paddingVertical: Spacing.two,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  cancelBtn: { padding: Spacing.one },
  cancelText: { fontSize: 16 },
  headerCenter: { alignItems: 'center', gap: 1 },
  title: { fontSize: 16, fontWeight: '600' },
  titleSub: { fontSize: 11, fontWeight: '500' },
  submitBtn: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one + 2,
    borderRadius: 20,
    minWidth: 64,
    alignItems: 'center',
  },
  submitText: { fontSize: 14, fontWeight: '600' },
  body: { flex: 1 },
  bodyContent: { padding: Spacing.three, gap: Spacing.two },
  locationConfirm: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    padding: Spacing.two,
    borderRadius: Spacing.two,
  },
  locationConfirmIcon: { fontSize: 16 },
  locationConfirmText: { fontSize: 13, fontWeight: '600', flex: 1 },
  nicknameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.two,
  },
  nicknameLabel: { fontSize: 13 },
  nicknameValue: { fontSize: 14, fontWeight: '600' },
  textInput: {
    minHeight: 160,
    borderRadius: Spacing.two,
    padding: Spacing.three,
    fontSize: 16,
    lineHeight: 24,
    marginTop: Spacing.two,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 1,
  },
  charCount: { fontSize: 12, textAlign: 'right' },
  sectionTitle: { fontSize: 15, fontWeight: '600', marginTop: Spacing.two },
  sectionDesc: { fontSize: 13, marginBottom: Spacing.two },
  photoPickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    height: 80,
    borderRadius: Spacing.two,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  photoPickerIcon: { fontSize: 20 },
  photoPickerText: { fontSize: 14 },
  photoPreviewWrapper: { position: 'relative' },
  photoPreview: { width: '100%', height: 200, borderRadius: Spacing.two },
  photoRemoveBtn: {
    position: 'absolute',
    top: Spacing.one,
    right: Spacing.one,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoRemoveText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  radiusRow: { flexDirection: 'row', gap: Spacing.two },
  radiusChip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one + 2,
    borderRadius: 20,
    borderWidth: 1,
  },
  radiusChipText: { fontSize: 14, fontWeight: '500' },
  errorText: { fontSize: 13, marginTop: Spacing.two },
});
