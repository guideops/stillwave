// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ["dist/*"],
  },
  {
    rules: {
      // Reanimated's shared-value API (`sv.value = ...` inside handlers/worklets)
      // is the documented way to drive animations; the compiler immutability
      // rule cannot distinguish it from React state mutation.
      "react-hooks/immutability": "off",
    },
  },
]);
