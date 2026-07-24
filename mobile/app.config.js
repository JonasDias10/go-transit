const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? ""
const iosUrlScheme = iosClientId ? iosClientId.split(".").reverse().join(".") : ""

/** @param {{ config: import('@expo/config-types').ExpoConfig }} ctx */
module.exports = ({ config }) => ({
  ...config,
  android: {
    ...config.android,
    googleServicesFile: process.env.GOOGLE_SERVICES_JSON ?? config.android?.googleServicesFile,
  },
  plugins: [...config.plugins, ...(iosUrlScheme ? [["react-native-nitro-google-signin", { iosUrlScheme }]] : [])],
})
