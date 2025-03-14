import { LatLng } from "@/types/latLng";
import React from "react";
import { View } from "react-native";
import { WebView } from "react-native-webview";

type Marker = {
  id?: string;
  latitude: number;
  longitude: number;
  title?: string;
  icon?: string;
};

type Polygon = {
  coordinates: { latitude: number; longitude: number }[];
  color?: string;
};

type LeafletMapProps = {
  userLocation: Marker;
  markers?: Marker[];
  polygons?: Polygon[];
  tileLayerUrl?: string;
  onLongPress?: (location: LatLng) => void;
  onMarkerClick?: (marker: Marker) => void;
  zoomControlPosition?: "topleft" | "topright" | "bottomleft" | "bottomright";
};

export const LeafletMap: React.FC<LeafletMapProps> = ({
  userLocation,
  markers = [],
  polygons = [],
  tileLayerUrl = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
  onLongPress,
  onMarkerClick,
  zoomControlPosition = "bottomright",
}) => {
  const injectedJavaScript = `
    var map = L.map('map', { zoomControl: false }).setView([${userLocation.latitude}, ${userLocation.longitude}], 12); 
    
    L.tileLayer('${tileLayerUrl}', {
      attribution: '© OpenStreetMap Contributors'
    }).addTo(map);

    map.on('contextmenu', function(event) {
      var lat = event.latlng.lat;
      var lng = event.latlng.lng;
      window.ReactNativeWebView.postMessage(JSON.stringify({ latitude: lat, longitude: lng }));
    });

    L.control.zoom({ position: '${zoomControlPosition}' }).addTo(map);

    L.marker([${userLocation.latitude}, ${userLocation.longitude}])
      .addTo(map)
      .bindPopup('${userLocation.title || "Minha Localização"}');

    ${markers
      .map(
        (marker, index) => `
      var marker${index} = L.marker([${marker.latitude}, ${marker.longitude}])
        .addTo(map)
        .bindPopup('${marker.title || "Marcador"}');

      marker${index}.on('click', function() {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          clickedMarker: { id: '${marker.id}', latitude: ${marker.latitude}, longitude: ${marker.longitude}, title: '${marker.title || "Marcador"}' }
        }));
      });
    `,
      )
      .join("")}

    ${polygons
      .map(
        (polygon) => `
      L.polygon(${JSON.stringify(
        polygon.coordinates.map((c) => [c.latitude, c.longitude]),
      )}, { color: '${polygon.color || "red"}' })
        .addTo(map)
        .bindPopup('Área Destacada');
    `,
      )
      .join("")}
  `;

  return (
    <View style={{ flex: 1 }}>
      <WebView
        source={{
          html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.3/dist/leaflet.css"/>
          </head>
          <body>
            <div id="map" style="width:100%; height:100vh;"></div>
            <script src="https://unpkg.com/leaflet@1.9.3/dist/leaflet.js"></script>
            <script>${injectedJavaScript}</script>
          </body>
          </html>
        `,
        }}
        onMessage={(event) => {
          const data = JSON.parse(event.nativeEvent.data);

          if (data.clickedMarker && onMarkerClick) {
            onMarkerClick(data.clickedMarker);
          }

          if (data.latitude && data.longitude && onLongPress) {
            onLongPress({ latitude: data.latitude, longitude: data.longitude });
          }
        }}
      />
    </View>
  );
};
