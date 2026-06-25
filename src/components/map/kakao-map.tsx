import { useRef, useCallback, useEffect, useImperativeHandle, forwardRef } from 'react';
import { StyleSheet, View, useColorScheme } from 'react-native';
import WebView, { WebViewMessageEvent } from 'react-native-webview';
import { Memento, LatLng } from '@/types';
import { generateKakaoMapHtml } from '@/lib/kakao-map-html';

const KAKAO_JS_KEY = process.env.EXPO_PUBLIC_KAKAO_JS_KEY ?? '';

export type KakaoMapRef = {
  updateMementos: (mementos: Memento[]) => void;
  updateUserLocation: (coords: LatLng, accuracy?: number) => void;
  moveTo: (coords: LatLng, level?: number) => void;
};

type Props = {
  onMarkerPress?: (id: string) => void;
  onMapReady?: () => void;
  onMapIdle?: (coords: LatLng, level: number) => void;
};

type WebViewMessage =
  | { type: 'MAP_READY' }
  | { type: 'MARKER_PRESS'; id: string }
  | { type: 'MAP_IDLE'; coords: LatLng; level: number }
  | { type: 'MAP_ERROR'; msg: string };

export const KakaoMap = forwardRef<KakaoMapRef, Props>(
  function KakaoMap({ onMarkerPress, onMapReady, onMapIdle }, ref) {
    const webviewRef = useRef<WebView>(null);
    const isDark = useColorScheme() === 'dark';

    const html = generateKakaoMapHtml(KAKAO_JS_KEY, isDark);

    function inject(code: string) {
      webviewRef.current?.injectJavaScript(code + '; true;');
    }

    useImperativeHandle(ref, () => ({
      updateMementos(mementos) {
        inject(`proc({type:'UPDATE_MEMENTOS',mementos:${JSON.stringify(mementos)}})`);
      },
      updateUserLocation(coords, accuracy) {
        inject(`proc({type:'UPDATE_LOCATION',coords:${JSON.stringify(coords)},accuracy:${accuracy ?? 100}})`);
      },
      moveTo(coords, level) {
        inject(`proc({type:'MOVE_TO',coords:${JSON.stringify(coords)},level:${level ?? 4}})`);
      },
    }));

    const handleMessage = useCallback(
      (e: WebViewMessageEvent) => {
        let msg: WebViewMessage;
        try { msg = JSON.parse(e.nativeEvent.data); } catch { return; }

        if (msg.type === 'MAP_READY') onMapReady?.();
        else if (msg.type === 'MARKER_PRESS') onMarkerPress?.(msg.id);
        else if (msg.type === 'MAP_IDLE') onMapIdle?.(msg.coords, msg.level);
        else if (msg.type === 'MAP_ERROR') console.warn('[KakaoMap]', msg.msg);
      },
      [onMarkerPress, onMapReady, onMapIdle]
    );

    return (
      <View style={styles.container}>
        <WebView
          ref={webviewRef}
          style={styles.webview}
          source={{ html, baseUrl: 'https://localhost' }}
          javaScriptEnabled
          domStorageEnabled
          originWhitelist={['*']}
          mixedContentMode="always"
          allowsInlineMediaPlayback
          allowFileAccessFromFileURLs
          allowUniversalAccessFromFileURLs
          scrollEnabled={false}
          onMessage={handleMessage}
          onError={(e) => console.warn('KakaoMap WebView error:', e.nativeEvent)}
        />
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: { flex: 1 },
  webview: { flex: 1, backgroundColor: 'transparent' },
});
