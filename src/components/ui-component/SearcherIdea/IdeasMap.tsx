import { GoogleMap, MarkerF, useLoadScript, InfoWindow, MarkerClustererF } from '@react-google-maps/api';
import { useState } from 'react';
import Link from 'next/link';
import { env } from '@/env.mjs';
import type { Cities, Idea, User, UserDetails } from '@prisma/client';

type MarkerType = {
  key?: string;
  position: {
    lat?: number;
    lng?: number;
  };
  title?: string;
  id?: string;
};

type ideaMap = Idea & {
  createdBy: User & {
    details?: (UserDetails & { cities?: Cities | null }) | null;
  };
};

type Marker = {
  key: string;
  position: {
    lat: number;
    lng: number;
  };
  title: string;
  id: string;
};

const Mapa = ({ ideas }: { ideas: ideaMap[] }) => {
  const [selectedMarker, setSelectedMarker] = useState<MarkerType | null>(null);

  const center = { lat: 27.6740842, lng: -26.0175779 };

  const [mapCenter, setMapCenter] = useState(center);

  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
  });

  if (loadError) return <div>Error al cargar el mapa</div>;
  if (!isLoaded) return <div>Cargando el mapa</div>;

  const handleMarkerClick = (marker: MarkerType) => {
    setSelectedMarker(marker);
    setMapCenter({ lat: marker.position.lat ?? 0, lng: marker.position.lng ?? 0 });
  };

  const zoom = 3;
  const mapContainerStyle = {
    width: '100%',
    height: '400px'
  };

  const markers: Marker[] = ideas?.reduce((acc: Marker[], marker, index) => {
    const latitude = parseFloat(marker.createdBy.details?.cities?.latitude ?? '0');
    const longitude = parseFloat(marker.createdBy.details?.cities?.longitude ?? '0');
  
    if (!isNaN(latitude) && !isNaN(longitude) && latitude !== 0 && longitude !== 0) {
      const offset = index * 0.0001;
  
      acc.push({
        key: marker.id,
        position: {
          lat: latitude + offset,
          lng: longitude + offset
        },
        title: marker.title ?? '',
        id: marker.id
      });
    }
  
    return acc;
  }, []);

  return (
    <GoogleMap mapContainerStyle={mapContainerStyle} center={mapCenter} zoom={zoom}>
      {markers && markers?.length > 0 && (
        <MarkerClustererF gridSize={60} minimumClusterSize={6}>
          {(clusterer) => (
            <div>
              {markers?.map((marker) => (
                <MarkerF
                  key={marker.id}
                  position={marker.position}
                  title={marker.title}
                  onClick={() => handleMarkerClick(marker)}
                  clusterer={clusterer}
                  icon={{
                    url: '/assets/images/MarkerIcon.png',
                    scaledSize: new window.google.maps.Size(30, 30)
                  }}
                />
              ))}
            </div>
          )}
        </MarkerClustererF>
      )}
      {selectedMarker && (
        <InfoWindow
          position={{ lat: selectedMarker.position.lat ?? 0, lng: selectedMarker.position.lng ?? 0 }}
          onCloseClick={() => setSelectedMarker(null)}
        >
          <div className="text-secondary">
            <Link target="_blank" href={`ideas/${selectedMarker?.id ?? ''}/view`}>
              <h2>{selectedMarker.title}</h2>
            </Link>
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  );
};

export default Mapa;
