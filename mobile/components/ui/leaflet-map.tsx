import { LatLng } from "@/types/latLng"
import { MaterialIcons } from "@expo/vector-icons"
import { memo, useEffect, useMemo, useRef, useState } from "react"
import { AppState, TouchableOpacity, View } from "react-native"
import { WebView } from "react-native-webview"

type Marker = {
  id?: string
  latitude: number
  longitude: number
  title?: string
  icon?: string
  type: "stop" | "bus" | "user"
  size?: { width: number; height: number }
}

type Polyline = {
  coordinates: { latitude: number; longitude: number }[]
  color?: string
  weight?: number
}

type Polygon = {
  coordinates: { latitude: number; longitude: number }[]
  color?: string
}

type LeafletMapProps = {
  userLocation: Marker
  stops?: Marker[]
  buses?: Marker[]
  polygons?: Polygon[]
  polylines?: Polyline[]
  tileLayerUrl?: string
  onLongPress?: (location: LatLng) => void
  onMarkerClick?: (marker: Marker) => void
  zoomControlPosition?: "topleft" | "topright" | "bottomleft" | "bottomright"
  zoomControlTopAlignment?: number
}

export const LeafletMap: React.FC<LeafletMapProps> = memo(
  ({
    userLocation,
    stops = [],
    buses = [],
    polygons = [],
    polylines = [],
    tileLayerUrl = "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    zoomControlPosition = "bottomright",
    onLongPress,
    onMarkerClick,
    zoomControlTopAlignment = 90,
  }) => {
    const webViewRef = useRef<WebView>(null)
    const [mapReady, setMapReady] = useState(false)

    useEffect(() => {
      const sub = AppState.addEventListener("change", (state) => {
        if (state === "active" && mapReady) {
          webViewRef.current?.postMessage(JSON.stringify({ type: "INVALIDATE_SIZE" }))
        }
      })
      return () => sub.remove()
    }, [mapReady])

    const markers = useMemo(() => [userLocation, ...stops, ...buses], [userLocation, stops, buses])

    useEffect(() => {
      if (!mapReady) return
      if (userLocation.latitude === 0 && userLocation.longitude === 0) return

      webViewRef.current?.postMessage(
        JSON.stringify({
          type: "UPDATE_DATA",
          payload: { markers, polygons, polylines },
        }),
      )
    }, [mapReady, markers, polygons, polylines, userLocation.latitude, userLocation.longitude])

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.3/dist/leaflet.css"/>
        <style>
          html, body, #map {
            margin: 0;
            padding: 0;
            width: 100%;
            height: 100%;
          }
        </style>
      </head>
      <body>
        <div id="map"></div>

        <script src="https://unpkg.com/leaflet@1.9.3/dist/leaflet.js"></script>
        <script>
          let map;
          let markersLayer = L.layerGroup();
          let polygonsLayer = L.layerGroup();
          let polylinesLayer = L.layerGroup();

          function initMap(lat, lng) {
            if (map) return;

            map = L.map('map', { zoomControl: false })
              .setView([lat, lng], 14);

            L.tileLayer('${tileLayerUrl}', {
              attribution: '© OpenStreetMap contributors'
            }).addTo(map);

            markersLayer.addTo(map);
            polygonsLayer.addTo(map);
            polylinesLayer.addTo(map);

            L.control.zoom({ position: '${zoomControlPosition}' }).addTo(map);

            map.on('contextmenu', (e) => {
              window.ReactNativeWebView.postMessage(
                JSON.stringify(e.latlng)
              );
            });
          }

          function updateMarkers(markers) {
            markersLayer.clearLayers();
            markers.forEach(marker => {
              const icon = L.icon({
                iconUrl: marker.icon,
                iconSize: marker.size
                  ? [marker.size.width, marker.size.height]
                  : [32, 32],
                iconAnchor: [16, 32],
              });

              const m = L.marker([marker.latitude, marker.longitude], { icon })
                .addTo(markersLayer);

              if (marker.title) m.bindPopup(marker.title);

              m.on('click', () => {
                window.ReactNativeWebView.postMessage(
                  JSON.stringify({ clickedMarker: marker })
                );
              });
            });
          }

          function updatePolygons(polygons) {
            polygonsLayer.clearLayers();
            polygons.forEach(p => {
              L.polygon(
                p.coordinates.map(c => [c.latitude, c.longitude]),
                { color: p.color || 'red' }
              ).addTo(polygonsLayer);
            });
          }

          function updatePolylines(polylines) {
            polylinesLayer.clearLayers();
            polylines.forEach(l => {
              L.polyline(
                l.coordinates.map(c => [c.latitude, c.longitude]),
                { color: l.color || 'blue', weight: l.weight || 3 }
              ).addTo(polylinesLayer);
            });
          }

          function zoomTo(lat, lng) {
            if (!map) return;
            map.flyTo([lat, lng], 18, { animate: true });
          }

          function handleMessage(event) {
            const data = JSON.parse(event.data);

            if (data.type === "UPDATE_DATA") {
              initMap(
                data.payload.markers[0].latitude,
                data.payload.markers[0].longitude
              );
              updateMarkers(data.payload.markers);
              updatePolygons(data.payload.polygons || []);
              updatePolylines(data.payload.polylines || []);
            }

            if (data.type === "ZOOM_TO") {
              zoomTo(data.latitude, data.longitude);
            }

            if (data.type === "INVALIDATE_SIZE") {
              if (map) map.invalidateSize();
            }
          }

          document.addEventListener("message", handleMessage);
          window.addEventListener("message", handleMessage);
        </script>
      </body>
      </html>
    `

    return (
      <View style={{ flex: 1, position: "relative" }}>
        <WebView
          ref={webViewRef}
          source={{ html }}
          originWhitelist={["*"]}
          style={{ flex: 1 }}
          androidLayerType="hardware"
          onLoadEnd={() => setMapReady(true)}
          pointerEvents="auto"
          userAgent="GoTransitApp/1.0 (contact: zdias1413@gmail.com)"
          allowsFullscreenVideo={false}
          keyboardDisplayRequiresUserAction={false}
          onShouldStartLoadWithRequest={(request) => {
            if (request.url.startsWith("about:blank")) return true
            return false
          }}
          onMessage={(event) => {
            const data = JSON.parse(event.nativeEvent.data)

            if (data.clickedMarker && onMarkerClick) {
              onMarkerClick(data.clickedMarker)
            }

            if (data?.lat && data?.lng && onLongPress) {
              onLongPress({ latitude: data.lat, longitude: data.lng })
            }
          }}
        />

        <TouchableOpacity
          onPress={() =>
            webViewRef.current?.postMessage(
              JSON.stringify({
                type: "ZOOM_TO",
                latitude: userLocation.latitude,
                longitude: userLocation.longitude,
              }),
            )
          }
          style={{
            position: "absolute",
            top: zoomControlTopAlignment,
            right: 10,
            backgroundColor: "#fff",
            padding: 10,
            borderRadius: 4,
            elevation: 4,
            zIndex: 10,
          }}
        >
          <MaterialIcons name="my-location" size={24} color="#333" />
        </TouchableOpacity>
      </View>
    )
  },
)

LeafletMap.displayName = "LeafletMap"
