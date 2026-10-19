module.exports = {
  preset: '@react-native/jest-preset',
  // React Navigation ships ES modules, so Jest has to transform it too.
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation)/)',
  ],
  // Lucide's React Native build is .mjs; Jest uses its CommonJS build instead.
  moduleNameMapper: {
    '^lucide-react-native/icons/(.*)$':
      '<rootDir>/node_modules/lucide-react-native/dist/cjs/icons/$1.js',
  },
};
