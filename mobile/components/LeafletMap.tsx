import { LatLng } from "@/types/latLng";
import { BUS_LOCATION_ICON, STOP_LOCATION_ICON, USER_LOCATION_ICON } from "@/utils/iconsMap";
import React, { memo, useMemo } from "react";
import { View } from "react-native";
import { WebView } from "react-native-webview";

type Marker = {
  id?: string;
  latitude: number;
  longitude: number;
  title?: string;
  icon?: string;
  type: "stop" | "bus" | "user";
  size?: { width: number; height: number };
};

type Polyline = {
  coordinates: { latitude: number; longitude: number }[];
  color?: string;
  weight?: number;
};

type Polygon = {
  coordinates: { latitude: number; longitude: number }[];
  color?: string;
};

type LeafletMapProps = {
  userLocation: Marker;
  stops?: Marker[];
  buses?: Marker[];
  polygons?: Polygon[];
  polylines?: Polyline[];
  tileLayerUrl?: string;
  onLongPress?: (location: LatLng) => void;
  onMarkerClick?: (marker: Marker) => void;
  zoomControlPosition?: "topleft" | "topright" | "bottomleft" | "bottomright";
};

export const LeafletMap: React.FC<LeafletMapProps> = memo(
  ({
    userLocation,
    stops = [],
    buses = [],
    polygons = [],
    polylines = [],
    tileLayerUrl = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    onLongPress,
    onMarkerClick,
    zoomControlPosition = "bottomright",
  }) => {
    const injectedJavaScript = useMemo(() => {
      return `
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

      var userIcon = L.icon({
        iconUrl: '${userLocation.icon || USER_LOCATION_ICON}',
        iconSize: [${userLocation.size?.width || 22}, ${userLocation.size?.height || 22}], 
        iconAnchor: [16, 32],
        popupAnchor: [0, -32]
      });

      L.marker([${userLocation.latitude}, ${userLocation.longitude}], { icon: userIcon })
        .addTo(map)
        .bindPopup('${userLocation.title || "Minha Localização"}');

      ${stops
        .map(
          (marker, index) => `
        var markerIcon${index} = L.icon({
          iconUrl: '${marker.icon || STOP_LOCATION_ICON}',
          iconSize: [${marker.size?.width || 32}, ${marker.size?.height || 32}],
          iconAnchor: [16, 32],
          popupAnchor: [0, -32]
        });

        var marker${index} = L.marker([${marker.latitude}, ${marker.longitude}], { icon: markerIcon${index} })
          .addTo(map)
          .bindPopup('${marker.title || "Parada"}');

        marker${index}.on('click', function() {
          window.ReactNativeWebView.postMessage(JSON.stringify({
            clickedMarker: { id: '${marker.id}', latitude: ${marker.latitude}, longitude: ${marker.longitude}, title: '${marker.title || "Parada"}', type: '${marker.type}' }
          }));
        });
      `,
        )
        .join("")}

      ${buses
        .map(
          (marker, index) => `
        var markerIcon${index} = L.icon({
          iconUrl: '${marker.icon || BUS_LOCATION_ICON}',
          iconSize: [${marker.size?.width || 32}, ${marker.size?.height || 32}],
          iconAnchor: [16, 32],
          popupAnchor: [0, -32]
        });

        var marker${index} = L.marker([${marker.latitude}, ${marker.longitude}], { icon: markerIcon${index} })
          .addTo(map)
          .bindPopup('${marker.title || "Ônibus"}');

        marker${index}.on('click', function() {
          window.ReactNativeWebView.postMessage(JSON.stringify({
            clickedMarker: { id: '${marker.id}', latitude: ${marker.latitude}, longitude: ${marker.longitude}, title: '${marker.title || "Ônibus"}', type: '${marker.type}' }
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

        ${polylines
          .map(
            (polyline) => `L.polyline(${JSON.stringify(
              polyline.coordinates.map((c) => [c.latitude, c.longitude]),
            )}, { color: '${polyline.color || "blue"}', weight: ${polyline.weight || 3} })
          .addTo(map);
      `,
          )
          .join("")}
    `;
    }, [userLocation, tileLayerUrl, zoomControlPosition, stops, buses, polygons, polylines]);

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
          <style>
            html, body {
              margin: 0;
              padding: 0;
            }
          </style>
          <body>
            <div id="map" style="width:100%; height:100vh;"></div>
            <script src="https://unpkg.com/leaflet@1.9.3/dist/leaflet.js"></script>
            <script>${injectedJavaScript}</script>
            <script>
              document.addEventListener("DOMContentLoaded", () => {
                document.body.addEventListener("click", (event) => {
                  if (event.target.tagName === "A") {
                    event.preventDefault(); 
                  }
                });
              });
            </script>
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
  },
);

LeafletMap.displayName = "LeafletMap";
