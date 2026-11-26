// Mock de expo-router para ambiente de Jest (node).
// useRouter e useLocalSearchParams sao jest.fn para que cada teste possa
// definir seu valor de retorno. Link usa TouchableOpacity com onPress que
// chama router.push(href), simulando o comportamento real do Expo Router.
const React = require('react');
const { TouchableOpacity } = require('react-native');

const useRouter = jest.fn(() => ({
  push: jest.fn(),
  replace: jest.fn(),
  back: jest.fn(),
  pathname: '/',
}));

const useLocalSearchParams = jest.fn(() => ({}));

module.exports = {
  useRouter,
  useLocalSearchParams,
  Link: ({ children, href, ...props }) => {
    const router = useRouter();
    return React.createElement(TouchableOpacity, {
      ...props,
      onPress: () => router.push(href),
    }, children);
  },
  usePathname: jest.fn(() => '/'),
};
