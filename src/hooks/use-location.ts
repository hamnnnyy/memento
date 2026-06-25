import { useState, useEffect, useCallback, useRef } from 'react';
import * as Location from 'expo-location';
import { LatLng, LocationState } from '@/types';

export function useLocation() {
  const [state, setState] = useState<LocationState>({ status: 'idle' });
  const subRef = useRef<Location.LocationSubscription | null>(null);

  const request = useCallback(async () => {
    setState({ status: 'requesting' });
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      setState({ status: 'denied' });
      return;
    }

    const pos = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    setState({
      status: 'granted',
      coords: { latitude: pos.coords.latitude, longitude: pos.coords.longitude },
    });

    subRef.current?.remove();
    subRef.current = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.Balanced,
        timeInterval: 5000,
        distanceInterval: 10,
      },
      (loc) => {
        setState({
          status: 'granted',
          coords: { latitude: loc.coords.latitude, longitude: loc.coords.longitude },
        });
      }
    );
  }, []);

  useEffect(() => {
    request();
    return () => {
      subRef.current?.remove();
    };
  }, [request]);

  const coords: LatLng | null = state.status === 'granted' ? state.coords : null;
  return { state, coords, request };
}
