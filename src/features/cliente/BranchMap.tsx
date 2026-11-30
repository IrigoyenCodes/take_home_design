import { LngLatBounds, Map as MapLibreMap, Marker, setWorkerUrl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
// MapLibre finds its worker next to its own file, which pre-bundling moves. Let Vite bundle the
// worker (with its shared chunk) and hand MapLibre the URL: same path in dev and in the build.
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { useEffect, useRef, useState } from 'react';
import type { Location, LocationId } from '../../domain/types';
import { motionTokens } from '../../lib/motion';
import { paletteFromTokens, spacePx, themeLayers } from '../../lib/mapTheme';
import styles from './BranchMap.module.css';

// Loaded with import() only on "¿Dónde recoges?": MapLibre never weighs on the menu.

const STYLE_URL = 'https://tiles.openfreemap.org/styles/positron';

setWorkerUrl(workerUrl);

interface BranchMapProps {
  locations: readonly Location[];
  selectedId: LocationId | null;
  onSelect: (id: LocationId) => void;
  here: { lat: number; lng: number } | null;
}

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * A visual complement: the radio list below is the real control. Pins are buttons for pointer
 * users (out of the tab order, the list already covers keyboards). If the style can't load
 * (no internet), the map steps aside and nothing else breaks.
 */
export default function BranchMap({ locations, selectedId, onSelect, here }: BranchMapProps) {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const pins = useRef(new Map<LocationId, HTMLButtonElement>());
  const hereMarker = useRef<Marker | null>(null);
  const select = useRef(onSelect);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    select.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    const element = container.current;
    if (!element || locations.length === 0) return;

    const edge = spacePx('--space-7');
    const bounds = new LngLatBounds();
    for (const l of locations) bounds.extend([l.lng, l.lat]);

    const map = new MapLibreMap({
      container: element,
      style: STYLE_URL,
      bounds,
      fitBoundsOptions: { padding: { top: edge * 1.25, bottom: edge, left: edge, right: edge } },
      attributionControl: { compact: true },
      cooperativeGestures: true,
      dragRotate: false,
      pitchWithRotate: false,
      touchPitch: false,
      locale: {
        'Map.Title': 'Mapa de sucursales. La lista de abajo hace lo mismo.',
        'CooperativeGesturesHandler.WindowsHelpText': 'Usa Ctrl + scroll para acercar el mapa',
        'CooperativeGesturesHandler.MacHelpText': 'Usa ⌘ + scroll para acercar el mapa',
        'CooperativeGesturesHandler.MobileHelpText': 'Usa dos dedos para mover el mapa',
      },
    });
    mapRef.current = map;

    map.on('style.load', () => {
      const layers = map.getStyle().layers;
      // Place names in Spanish when OpenStreetMap has them ("Ciudad de México").
      for (const layer of layers) {
        if (
          layer.type === 'symbol' &&
          (layer.id.startsWith('label_') || layer.id.includes('name'))
        ) {
          map.setLayoutProperty(layer.id, 'text-field', [
            'coalesce',
            ['get', 'name:es'],
            ['get', 'name'],
          ]);
        }
      }
      for (const change of themeLayers(layers, paletteFromTokens())) {
        try {
          map.setPaintProperty(
            change.layer,
            change.property as Parameters<MapLibreMap['setPaintProperty']>[1],
            change.value,
          );
        } catch {
          // A layer without that paint property: leave it as the style draws it.
        }
      }
    });
    // Only a style that never loaded hides the map; a missing tile now and then does not.
    map.on('error', () => {
      if (!map.isStyleLoaded()) setFailed(true);
    });

    const markers = locations.map((location) => {
      const pin = document.createElement('button');
      pin.type = 'button';
      pin.className = styles.pin ?? '';
      pin.tabIndex = -1;
      pin.setAttribute('aria-label', location.name);
      const label = document.createElement('span');
      label.className = styles.label ?? '';
      label.textContent = location.name;
      pin.append(label);
      pin.addEventListener('click', () => select.current(location.id));
      pins.current.set(location.id, pin);
      return new Marker({ element: pin, anchor: 'bottom' })
        .setLngLat([location.lng, location.lat])
        .addTo(map);
    });

    const pinsMap = pins.current;
    return () => {
      for (const marker of markers) marker.remove();
      pinsMap.clear();
      hereMarker.current = null;
      map.remove();
      mapRef.current = null;
    };
  }, [locations]);

  // Selected pin grows and shows its name; the map glides to it.
  useEffect(() => {
    for (const [id, pin] of pins.current) {
      pin.setAttribute('data-selected', String(id === selectedId));
    }
    const target = locations.find((l) => l.id === selectedId);
    if (target && mapRef.current) {
      mapRef.current.easeTo({
        center: [target.lng, target.lat],
        duration: prefersReducedMotion() ? 0 : motionTokens().slow * 1000,
      });
    }
  }, [selectedId, locations]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    hereMarker.current?.remove();
    if (!here) return;
    const dot = document.createElement('span');
    dot.className = styles.here ?? '';
    dot.setAttribute('aria-hidden', 'true');
    hereMarker.current = new Marker({ element: dot }).setLngLat([here.lng, here.lat]).addTo(map);
  }, [here]);

  if (failed) return null;
  return <div ref={container} className={styles.map} />;
}
