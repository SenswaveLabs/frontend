export interface GeolocationCoordinates {
  latitude: number;
  longitude: number;
}

export function getCurrentCoordinates(): Promise<GeolocationCoordinates | null> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('geolocation' in navigator)) {
      resolve(null);
      return;
    }

    const options: PositionOptions = {
      enableHighAccuracy: true,
      timeout: 10000,
    };

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      () => {
        // Geolocation denied, failed, or timed out -> initialize without coordinates
        resolve(null);
      },
      options,
    );
  });
}
