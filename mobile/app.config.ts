import { ExpoConfig, ConfigContext } from "@expo/config";

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  slug: "go-transit",
  name: "GoTransit",
  ios: {
    supportsTablet: true,
    bundleIdentifier: "com.gotransit",
    config: {
      googleMapsApiKey: process.env.GOOGLE_MAPS_KEY,
    },
  },
  android: {
    adaptiveIcon: {
      foregroundImage: "./assets/images/go-transit.png",
      backgroundColor: "#FFFFFF",
    },
    package: "com.gotransit",
    config: {
      googleMaps: {
        apiKey: process.env.GOOGLE_MAPS_KEY,
      },
    },
  },
});
