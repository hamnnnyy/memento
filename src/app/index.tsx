import { useEffect, useState, useCallback, useRef } from 'react';
import { View, TouchableOpacity, Text, StyleSheet, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useLocation } from '@/hooks/use-location';
import { useTheme } from '@/hooks/use-theme';
import { useMementoStore, useSelectedMemento } from '@/store/memento-store';
import { useAuthStore } from '@/store/auth-store';
import { KakaoMap, KakaoMapRef } from '@/components/map/kakao-map';
import { ComposeSheet } from '@/components/memento/compose-sheet';
import { MementoDetailSheet } from '@/components/memento/memento-detail-sheet';
import { DiscoveryToast } from '@/components/discovery-toast';
import { Brand, Spacing } from '@/constants/theme';
import { DEFAULT_REGION, APP_NAME, APP_TAGLINE, MOCK_USER_ID } from '@/constants/config';
import { mementoService } from '@/services/memento-service';
import { LatLng, Memento } from '@/types';

export default function MapScreen() {
  const colors = useTheme();
  const isDark = useColorScheme() === 'dark';

  const { coords, state: locationState } = useLocation();
  const mapRef = useRef<KakaoMapRef>(null);

  const { mementos, fetchNearby, selectMemento, discoverMemento } = useMementoStore();
  const selectedMemento = useSelectedMemento();
  const { user, loading: authLoading } = useAuthStore();

  const [composeVisible, setComposeVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [userDistance, setUserDistance] = useState<number | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [discoveryNotif, setDiscoveryNotif] = useState<Memento | null>(null);

  const discoveredInSession = useRef<Set<string>>(new Set());

  // auth 완료 or coords 변경 시 재fetch — 둘 중 하나가 늦게 도착해도 커버
  useEffect(() => {
    if (authLoading || !user.id) return;
    const center: LatLng = coords ?? {
      latitude: DEFAULT_REGION.latitude,
      longitude: DEFAULT_REGION.longitude,
    };
    fetchNearby(center);
  }, [coords, authLoading, user.id, fetchNearby]);

  useEffect(() => {
    if (!mapReady) return;
    mapRef.current?.updateMementos(mementos);
  }, [mementos, mapReady]);

  useEffect(() => {
    if (!mapReady || !coords) return;
    mapRef.current?.updateUserLocation(coords, 100);
  }, [coords, mapReady]);

  // Auto-discover mementos when user enters their radius
  useEffect(() => {
    if (!coords) return;
    const { mementos: current, discoverMemento: discover } = useMementoStore.getState();
    const locked = current.filter(
      (m) =>
        m.status === 'locked' &&
        m.authorId !== MOCK_USER_ID &&
        !discoveredInSession.current.has(m.id)
    );
    for (const m of locked) {
      const dist = mementoService.getDistance(coords, m.location);
      if (dist <= m.radiusMeters) {
        discoveredInSession.current.add(m.id);
        discover(m.id, coords).then((success) => {
          if (success) {
            setDiscoveryNotif(m);
          } else {
            discoveredInSession.current.delete(m.id);
          }
        });
      }
    }
  }, [coords]);

  const handleMapReady = useCallback(() => {
    setMapReady(true);
    if (coords) {
      mapRef.current?.moveTo(coords, 5);
    }
  }, [coords]);

  const handleMarkerPress = useCallback(
    (id: string) => {
      selectMemento(id);
      const memento = mementos.find((m) => m.id === id);
      if (memento && coords) {
        setUserDistance(mementoService.getDistance(coords, memento.location));
      } else {
        setUserDistance(null);
      }
      setDetailVisible(true);
    },
    [mementos, coords, selectMemento]
  );

  const handleDetailClose = useCallback(() => {
    setDetailVisible(false);
    selectMemento(null);
  }, [selectMemento]);

  const handleDiscoveryTap = useCallback(
    (memento: Memento) => {
      setDiscoveryNotif(null);
      selectMemento(memento.id);
      if (coords) {
        setUserDistance(mementoService.getDistance(coords, memento.location));
      }
      setDetailVisible(true);
    },
    [coords, selectMemento]
  );

  function handleLocate() {
    if (!coords) return;
    mapRef.current?.moveTo(coords, 4);
  }

  const hasLocation = locationState.status === 'granted';

  return (
    <View style={styles.container}>
      <KakaoMap
        ref={mapRef}
        onMapReady={handleMapReady}
        onMarkerPress={handleMarkerPress}
      />

      <SafeAreaView style={styles.overlay} pointerEvents="box-none">
        <View style={styles.topBar} pointerEvents="box-none">
          <View
            style={[
              styles.titleCard,
              { backgroundColor: isDark ? Brand.surfaceDark : Brand.surface },
            ]}>
            <Text style={[styles.titleText, { color: colors.text }]}>{APP_NAME}</Text>
            <Text style={[styles.subtitleText, { color: colors.textSecondary }]}>
              {APP_TAGLINE} · {mementos.length}개의 기억
            </Text>
          </View>
        </View>

        <View style={styles.rightControls} pointerEvents="box-none">
          <TouchableOpacity
            style={[
              styles.iconBtn,
              {
                backgroundColor: isDark ? Brand.surfaceDark : Brand.surface,
                opacity: hasLocation ? 1 : 0.5,
              },
            ]}
            onPress={handleLocate}
            disabled={!hasLocation}>
            <Text style={styles.iconBtnText}>📍</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.fab} pointerEvents="box-none">
          <TouchableOpacity
            style={[
              styles.fabBtn,
              { backgroundColor: hasLocation ? Brand.primary : colors.backgroundElement },
            ]}
            onPress={() => setComposeVisible(true)}
            disabled={!hasLocation}
            activeOpacity={0.85}>
            <Text style={styles.fabIcon}>✍️</Text>
            <Text style={[styles.fabText, { color: hasLocation ? '#fff' : colors.textSecondary }]}>
              {hasLocation ? '기억 남기기' : '위치 확인 중...'}
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      <DiscoveryToast
        memento={discoveryNotif}
        onPress={() => discoveryNotif && handleDiscoveryTap(discoveryNotif)}
        onDismiss={() => setDiscoveryNotif(null)}
      />

      <ComposeSheet
        visible={composeVisible}
        userLocation={coords}
        onClose={() => setComposeVisible(false)}
      />

      {detailVisible && (
        <MementoDetailSheet
          memento={selectedMemento}
          userDistance={userDistance}
          userLocation={coords}
          onClose={handleDetailClose}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'space-between',
  },
  topBar: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
  },
  titleCard: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.three,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 3,
    gap: 2,
  },
  titleText: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  subtitleText: { fontSize: 12, fontWeight: '500' },
  rightControls: {
    position: 'absolute',
    right: Spacing.three,
    bottom: 120,
  },
  iconBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },
  iconBtnText: { fontSize: 20 },
  fab: {
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.three,
  },
  fabBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.three,
    borderRadius: Spacing.four,
    shadowColor: Brand.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
  fabIcon: { fontSize: 18 },
  fabText: { fontSize: 16, fontWeight: '700' },
});
