'use client';

import 'maplibre-gl/dist/maplibre-gl.css';
import MapGL, { type MapRef, Marker, NavigationControl } from '@vis.gl/react-maplibre';
import { MapPin } from 'lucide-react';
import * as maplibregl from 'maplibre-gl';
import { useEffect, useRef } from 'react';
import { osmStyle } from '@/lib/utils/map-styles';

interface ReadOnlyMapProps {
  latitude: number;
  longitude: number;
}

export function ReadOnlyMap({ latitude, longitude }: ReadOnlyMapProps) {
  const mapRef = useRef<MapRef>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      mapRef.current?.resize();
    }, 200);
    return () => clearTimeout(timer);
  }, []);

  const mapStyle = osmStyle;

  return (
    <div className="relative w-full h-96 rounded-md border overflow-hidden bg-muted/20">
      <MapGL
        ref={mapRef}
        mapLib={maplibregl}
        initialViewState={{
          latitude,
          longitude,
          zoom: 14,
        }}
        mapStyle={mapStyle}
        style={{ width: '100%', height: '100%' }}
        onLoad={() => {
          mapRef.current?.resize();
        }}
        onError={(e) => {
          console.error('MapLibre ReadOnlyMap error:', e);
        }}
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
