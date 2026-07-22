const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? ""
const iosUrlScheme = iosClientId ? iosClientId.split(".").reverse().join(".") : ""

/** @param {{ config: import('@expo/config-types').ExpoConfig }} ctx */
module.exports = ({ config }) => ({
  ...config,
  plugins: [...config.plugins, ...(iosUrlScheme ? [["react-native-nitro-google-signin", { iosUrlScheme }]] : [])],
})
