module.exports = {
  testEnvironment: 'node',
  transform: {
    '^.+\\.(ts|tsx)$': ['ts-jest', { tsconfig: './tsconfig.json', compilerOptions: { rootDir: './src' } }],
  },
  transformIgnorePatterns: ['node_modules'],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  roots: ['<rootDir>/src'],
  testMatch: ['**/__tests__/**/*.ts?(x)', '**/?(*.)+(spec|test).ts?(x)'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^react-native$': '<rootDir>/__mocks__/react-native.js',
    '^test-renderer$': '<rootDir>/__mocks__/react-test-renderer.js',
    '^@react-native-async-storage/async-storage$': '<rootDir>/__mocks__/@react-native-async-storage/async-storage.js',
    '^expo-router$': '<rootDir>/__mocks__/expo-router.js',
    '^expo-status-bar$': '<rootDir>/__mocks__/expo-status-bar.js',
    '^lucide-react-native$': '<rootDir>/__mocks__/lucide-react-native.js',
  },
};
