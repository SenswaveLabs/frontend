'use client';

import 'maplibre-gl/dist/maplibre-gl.css';
import MapGL, { Marker, NavigationControl } from '@vis.gl/react-maplibre';
import { useThemeStore } from '@workspace/stores/theme';
import { Theme } from '@workspace/types/theme';
import { MapPin } from 'lucide-react';
import * as maplibregl from 'maplibre-gl';

interface ReadOnlyMapProps {
  latitude: number;
  longitude: number;
}

export function ReadOnlyMap({ latitude, longitude }: ReadOnlyMapProps) {
  const theme = useThemeStore((state) => state.theme);

  const mapStyle =
    theme === Theme.Dark
      ? 'https://tiles.openfreemap.org/styles/dark'
      : 'https://tiles.openfreemap.org/styles/positron';

  return (
    <div className="relative w-full h-96 rounded-md border overflow-hidden bg-muted/20">
      <MapGL
        mapLib={maplibregl}
        initialViewState={{
          latitude,
          longitude,
          zoom: 14,
        }}
        mapStyle={mapStyle}
        style={{ width: '100%', height: '100%' }}
      >
        <NavigationControl
          position="top-right"
          showCompass={false}
        />
        <Marker
          latitude={latitude}
          longitude={longitude}
          anchor="bottom"
        >
          <MapPin className="size-6 text-primary fill-primary-foreground" />
        </Marker>
      </MapGL>
    </div>
  );
}
