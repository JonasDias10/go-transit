const { withAndroidManifest } = require("expo/config-plugins")

// Declares RNBackgroundActionsTask in the app manifest with foregroundServiceType="location"
// and tools:replace so Gradle Manifest Merger overwrites the library's declaration (which
// has no type). Without this, Android 14+ crashes with IllegalArgumentException on start.
const withBackgroundActions = (config) => {
  return withAndroidManifest(config, (config) => {
    const manifest = config.modResults.manifest

    // Add tools namespace so tools:replace is valid
    if (!manifest.$["xmlns:tools"]) {
      manifest.$["xmlns:tools"] = "http://schemas.android.com/tools"
    }

    const application = manifest.application?.[0]
    if (!application) return config

    if (!application.service) {
      application.service = []
    }

    const serviceName = "com.asterinet.react.bgactions.RNBackgroundActionsTask"
    const existing = application.service.find((s) => s.$?.["android:name"] === serviceName)

    if (existing) {
      existing.$["android:foregroundServiceType"] = "location"
      existing.$["tools:replace"] = "android:foregroundServiceType"
    } else {
      application.service.push({
        $: {
          "android:name": serviceName,
          "android:foregroundServiceType": "location",
          "tools:replace": "android:foregroundServiceType",
        },
      })
    }

    return config
  })
}

module.exports = withBackgroundActions
