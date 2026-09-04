'use client';

import 'maplibre-gl/dist/maplibre-gl.css';
import MapGL, { type MapRef, Marker, NavigationControl } from '@vis.gl/react-maplibre';
import { Button } from '@workspace/ui/button';
import { Field, FieldError, FieldLabel } from '@workspace/ui/field';
import { Input } from '@workspace/ui/input';
import { Spinner } from '@workspace/ui/spinner';
import { Tooltip, TooltipContent, TooltipTrigger } from '@workspace/ui/tooltip';
import { LocateFixed, MapPin } from 'lucide-react';
import * as maplibregl from 'maplibre-gl';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { FieldError as RHFFieldError } from 'react-hook-form';
import { toast } from 'sonner';
import { osmStyle } from '@/lib/utils/map-styles';

const defaultLat = 52.2297;
const defaultLng = 21.0122;
const defaultZoom = 5;

interface LocationPickerProps {
  latitude?: number;
  longitude?: number;
  onLatitudeChange: (val: number | undefined) => void;
  onLongitudeChange: (val: number | undefined) => void;
  disabled?: boolean;
  autoDetect?: boolean;
  latId?: string;
  lngId?: string;
  latError?: RHFFieldError;
  lngError?: RHFFieldError;
  latInvalid?: boolean;
  lngInvalid?: boolean;
}

export function LocationPicker({
  latitude,
  longitude,
  onLatitudeChange,
  onLongitudeChange,
  disabled = false,
  autoDetect = false,
  latId = 'home-latitude',
  lngId = 'home-longitude',
  latError,
  lngError,
  latInvalid = false,
  lngInvalid = false,
}: LocationPickerProps) {
  const [isLocating, setIsLocating] = useState(false);
  const mapRef = useRef<MapRef>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      mapRef.current?.resize();
    }, 200);
    return () => clearTimeout(timer);
  }, []);

  const mapStyle = osmStyle;

  const [viewState, setViewState] = useState({
    latitude: latitude ?? defaultLat,
    longitude: longitude ?? defaultLng,
    zoom: latitude !== undefined && longitude !== undefined ? 12 : defaultZoom,
  });

  useEffect(() => {
    if (latitude !== undefined && longitude !== undefined) {
      setViewState((prev) => ({
        ...prev,
        latitude,
        longitude,
      }));
    }
  }, [latitude, longitude]);

  const handleDetectLocation = useCallback(() => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser.');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = Number(position.coords.latitude.toFixed(6));
        const lng = Number(position.coords.longitude.toFixed(6));

        onLatitudeChange(lat);
        onLongitudeChange(lng);

        setViewState({
          latitude: lat,
          longitude: lng,
          zoom: 13,
        });

        toast.success('Location detected!');
        setIsLocating(false);
      },
      (error) => {
        toast.error(error.message || 'Failed to detect location.');
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }, [onLatitudeChange, onLongitudeChange]);

  useEffect(() => {
    if (autoDetect && latitude === undefined && longitude === undefined) {
      handleDetectLocation();
    }
  }, [autoDetect, latitude, longitude, handleDetectLocation]);

  const hasMarker = latitude !== undefined && longitude !== undefined;

  return (
    <div className="flex flex-col gap-3 sm:col-span-6">
      <div className="grid grid-cols-1 sm:grid-cols-6 gap-3">
        <Field
          className="sm:col-span-3"
          data-invalid={latInvalid}
        >
          <FieldLabel htmlFor={latId}>Latitude</FieldLabel>
          <Input
            id={latId}
            type="number"
            step="any"
            value={latitude ?? ''}
            placeholder="e.g. 52.2297"
            disabled={disabled}
            aria-invalid={latInvalid}
            onChange={(e) => {
              const val = e.target.value;
              const num = val === '' ? undefined : e.target.valueAsNumber;
              onLatitudeChange(Number.isNaN(num) ? undefined : num);
            }}
          />
          {latError && <FieldError errors={[latError]} />}
        </Field>

        <Field
          className="sm:col-span-3"
          data-invalid={lngInvalid}
        >
          <FieldLabel htmlFor={lngId}>Longitude</FieldLabel>
          <div className="flex items-center gap-2">
            <Input
              id={lngId}
              type="number"
              step="any"
              value={longitude ?? ''}
              placeholder="e.g. 21.0122"
              disabled={disabled}
              aria-invalid={lngInvalid}
              onChange={(e) => {
                const val = e.target.value;
                const num = val === '' ? undefined : e.target.valueAsNumber;
                onLongitudeChange(Number.isNaN(num) ? undefined : num);
              }}
            />
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="shrink-0"
                    onClick={handleDetectLocation}
                    disabled={disabled || isLocating}
                  >
                    {isLocating ? <Spinner /> : <LocateFixed />}
                    <span className="sr-only">Detect My Location</span>
                  </Button>
                }
              />
              <TooltipContent>Detect My Location</TooltipContent>
            </Tooltip>
          </div>
          {lngError && <FieldError errors={[lngError]} />}
        </Field>
      </div>

      <div className="relative w-full h-72 sm:h-80 rounded-md border overflow-hidden bg-muted/20">
        <MapGL
          ref={mapRef}
          mapLib={maplibregl}
          {...viewState}
          onMove={(evt) => setViewState(evt.viewState)}
          mapStyle={mapStyle}
          style={{ width: '100%', height: '100%' }}
          onLoad={() => {
            mapRef.current?.resize();
          }}
          onError={(e) => {
            console.error('MapLibre error event:', e);
          }}
          onClick={(evt) => {
            if (disabled) return;
            const lat = Number(evt.lngLat.lat.toFixed(6));
            const lng = Number(evt.lngLat.lng.toFixed(6));
            onLatitudeChange(lat);
            onLongitudeChange(lng);
          }}
        >
          <NavigationControl position="top-right" />
          {hasMarker && (
            <Marker
              latitude={latitude}
              longitude={longitude}
              anchor="bottom"
              draggable={!disabled}
              onDragEnd={(evt) => {
                const lat = Number(evt.lngLat.lat.toFixed(6));
                const lng = Number(evt.lngLat.lng.toFixed(6));
                onLatitudeChange(lat);
                onLongitudeChange(lng);
              }}
            >
              <MapPin className="size-6 text-primary cursor-grab active:cursor-grabbing fill-primary-foreground" />
            </Marker>
          )}
        </MapGL>
      </div>
    </div>
  );
}
