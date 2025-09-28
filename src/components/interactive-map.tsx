'use client';
import 'ol/ol.css';
import { Map, View } from 'ol';
import TileLayer from 'ol/layer/Tile';
import { OSM, XYZ } from 'ol/source';
import { fromLonLat, toLonLat } from 'ol/proj';
import { Feature } from 'ol';
import Point from 'ol/geom/Point';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import { Style, Icon } from 'ol/style';
import Overlay from 'ol/Overlay';
import React, Svg, { SVGProps } from 'react';
import { useEffect, useRef, useState } from 'react';
import type { HauntedLocation, Coordinate } from '@/lib/types';
import { createRoot, Root } from 'react-dom/client';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import NextImage from 'next/image';
import { Button } from './ui/button';
import { ThumbsDown, ThumbsUp, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { voteOnLocation } from '@/lib/firebase-actions';
import { useAuth } from '@/hooks/use-auth';

interface MapProps {
  initialLocations?: HauntedLocation[];
  isPickerMode?: boolean;
  onCoordChange?: (coords: Coordinate) => void;
  center?: Coordinate;
  zoom?: number;
}

const INDONESIA_CENTER = fromLonLat([118.015776, -2.548926]); // Center of Indonesia

function GhostIconSvg() {
  return `data:image/svg+xml;utf8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="hsl(274 32% 50%)" stroke="hsl(0 0% 98%)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M9 10h.01"></path>
      <path d="M15 10h.01"></path>
      <path d="M12 2a8 8 0 0 0-8 8v12l3-3 2.5 2.5L12 19l2.5 2.5L17 19l3 3V10a8 8 0 0 0-8-8z"></path>
    </svg>
  `)}`;
}

export function InteractiveMap({
  initialLocations = [],
  isPickerMode = false,
  onCoordChange,
  center = { lat: -2.548926, lng: 118.015776 },
  zoom = 5,
}: MapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<Map | null>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const popupRoot = useRef<Root | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<HauntedLocation | null>(null);

  useEffect(() => {
    if (!mapRef.current) return;

    const vectorSource = new VectorSource();
    if (!isPickerMode) {
      const features = initialLocations.map(location => {
        const feature = new Feature({
          geometry: new Point(fromLonLat([location.coordinates.lng, location.coordinates.lat])),
        });
        feature.set('locationData', location);
        return feature;
      });
      vectorSource.addFeatures(features);
    }

    const vectorLayer = new VectorLayer({
      source: vectorSource,
      style: new Style({
        image: new Icon({
          anchor: [0.5, 1],
          src: GhostIconSvg(),
          scale: 1,
        }),
      }),
    });

    const overlay = new Overlay({
      element: popupRef.current!,
      autoPan: {
        animation: {
          duration: 250,
        },
      },
    });

    mapInstance.current = new Map({
      target: mapRef.current,
      layers: [
        new TileLayer({
          source: new XYZ({
            url: 'https://{a-d}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{@2x}.png',
            attributions: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
          }),
        }),
        vectorLayer,
      ],
      view: new View({
        center: fromLonLat([center.lng, center.lat]),
        zoom: zoom,
      }),
      overlays: [overlay],
    });

    if (isPickerMode) {
      mapInstance.current.on('click', (evt) => {
        const coords = toLonLat(evt.coordinate);
        onCoordChange?.({ lng: coords[0], lat: coords[1] });
        vectorSource.clear();
        vectorSource.addFeature(new Feature({
          geometry: new Point(evt.coordinate),
        }));
      });
    } else {
      mapInstance.current.on('click', (evt) => {
        const feature = mapInstance.current?.forEachFeatureAtPixel(evt.pixel, (feature) => feature);
        if (feature) {
          const location = feature.get('locationData') as HauntedLocation;
          setSelectedLocation(location);
          overlay.setPosition(feature.getGeometry()!.getCoordinates());
        } else {
          setSelectedLocation(null);
          overlay.setPosition(undefined);
        }
      });
    }

    return () => {
      mapInstance.current?.setTarget(undefined);
    };
  }, [initialLocations, isPickerMode, onCoordChange, center, zoom]);

  useEffect(() => {
    if (!popupRef.current) return;
    if (!popupRoot.current) {
      popupRoot.current = createRoot(popupRef.current);
    }
    if (selectedLocation) {
      popupRoot.current.render(
        <LocationPopup
          location={selectedLocation}
          onClose={() => {
            setSelectedLocation(null);
            mapInstance.current?.getOverlays().getArray()[0]?.setPosition(undefined);
          }}
        />
      );
    }
  }, [selectedLocation]);

  return <div ref={mapRef} className="w-full h-full" />;
}

function LocationPopup({ location, onClose }: { location: HauntedLocation; onClose: () => void }) {
  const { toast } = useToast();
  const { user } = useAuth();
  const [isVoting, setIsVoting] = useState(false);

  const handleVote = async (voteType: 'serem' | 'biasa') => {
    if (!user) {
      toast({
        title: 'Login Required',
        description: 'You must be logged in to vote.',
        variant: 'destructive',
      });
      return;
    }
    setIsVoting(true);
    const result = await voteOnLocation(location.id, voteType, user.uid);
    if (result.success) {
      toast({
        title: 'Vote Cast!',
        description: 'Thank you for your feedback.',
      });
    } else {
      toast({
        title: 'Vote Failed',
        description: result.message,
        variant: 'destructive',
      });
    }
    setIsVoting(false);
  };

  return (
    <Card className="w-80 max-h-[50vh] flex flex-col border-primary border-2 shadow-lg shadow-primary/30">
      <CardHeader className="flex-shrink-0">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="font-headline text-lg text-primary">{location.name}</CardTitle>
            <Badge variant="secondary" className="mt-1 capitalize">{location.category.replace('-', ' ')}</Badge>
          </div>
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onClose}><X className="h-4 w-4" /></Button>
        </div>
      </CardHeader>
      <CardContent className="flex-grow overflow-y-auto pr-3">
        {location.photoUrl && (
          <div className="mb-4">
            <NextImage
              src={location.photoUrl}
              alt={location.name}
              width={300}
              height={200}
              className="rounded-md object-cover"
            />
          </div>
        )}
        <p className="text-sm text-muted-foreground">{location.story}</p>
      </CardContent>
      <CardFooter className="flex-shrink-0 justify-between">
        <div className="text-xs text-muted-foreground">
          By {location.submittedByName}
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => handleVote('serem')} disabled={isVoting}>
            <ThumbsUp className="mr-2 h-4 w-4" /> Serem
          </Button>
          <Button size="sm" variant="outline" onClick={() => handleVote('biasa')} disabled={isVoting}>
            <ThumbsDown className="mr-2 h-4 w-4" /> Biasa
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
