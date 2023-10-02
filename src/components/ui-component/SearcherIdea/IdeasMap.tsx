import { GoogleMap, useLoadScript, MarkerF, InfoWindow, MarkerClustererF, MarkerClusterer } from "@react-google-maps/api";

import { useState } from "react";

type MarkerType = {
    id: number;
    lat: number;
    lng: number;
    title: string;
  };

  
const Mapa = () => {
    const [selectedMarker, setSelectedMarker] = useState<null | MarkerType>(null);
    const [markers, setMarker] = useState<MarkerType[]>([
        { id: 2, lat: -13.056374, lng: -78.052793, title: "Marcador 2" },
        { id: 3, lat: -14.056374, lng: -37.052793, title: "Marcador 3" },
        { id: 4, lat: -54.056374, lng: -17.052793, title: "Marcador 1" },
        { id: 5, lat: -53.056374, lng: -17.052793, title: "Marcador 44" }
    
        // Agrega más marcadores según sea necesario
      ]);

      
  // Carga la API de Google Maps
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? '',
  });

  // Maneja los posibles errores de carga
  if (loadError) return <div>Error al cargar el mapa</div>;
  if (!isLoaded) return <div>Cargando el mapa</div>;

  // Define las propiedades del mapa
  const center = { lat: -12.046374, lng: -77.042793 };
  const zoom = 3;
  const mapContainerStyle = {
    width: "100%",
    height: "400px",
  };

  console.log(selectedMarker)
  // Retorna el componente GoogleMap
  return (
    <GoogleMap
      mapContainerStyle={mapContainerStyle}
      center={center}
      zoom={zoom}
    >
        {
            markers.length > 0 && (
                <MarkerClustererF gridSize={60} minimumClusterSize={2}>
                {(clusterer) => (
                  <div>
                    {markers.map((marker) => (
                      <MarkerF
                        key={marker.id}
                        position={{ lat: marker.lat, lng: marker.lng }}
                        title={marker.title}
                        onClick={() => setSelectedMarker(marker)}
                        clusterer={clusterer}
                      />
                    ))}
                  </div>
                )}
              </MarkerClustererF>
            )
        }
      

      {selectedMarker && (
        <InfoWindow
          position={{ lat: selectedMarker.lat, lng: selectedMarker.lng }}
          onCloseClick={() => setSelectedMarker(null)}
        >
          <div>
            <h2>{selectedMarker.title}</h2>
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  );
};

export default Mapa;
