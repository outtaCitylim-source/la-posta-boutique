const { withProjectBuildGradle } = require('expo/config-plugins');

// Expo SDK 52's Compose compiler requires Kotlin 1.9.25. Preserve the pin
// from the last working native project when EAS regenerates Android.
module.exports = function withKotlinPin(config) {
  return withProjectBuildGradle(config, (config) => {
    const original = "classpath('org.jetbrains.kotlin:kotlin-gradle-plugin')";
    const pinned = "classpath('org.jetbrains.kotlin:kotlin-gradle-plugin:1.9.25')";
    const gradle = config.modResults;
    if (gradle.language === 'groovy' && gradle.contents.includes(pinned)) return config;
    if (gradle.language !== 'groovy' || !gradle.contents.includes(original)) {
      throw new Error('Review the Expo Android template before changing the Kotlin pin.');
    }
    gradle.contents = gradle.contents.replace(original, pinned);
    return config;
  });
};
