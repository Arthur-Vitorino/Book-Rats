// Mock de @react-native para ambiente de Jest (node).
// View, Text e TextInput sao strings para que react-test-renderer crie
// elementos hospedeiros (host elements) diretamente, igual ao React Native
// real. Isso faz com que a arvore de instancias corresponda ao esperado
// pelo RNTL v14 (getByText(...).parent retorna o TouchableOpacity, etc.).
// TouchableOpacity e um componente de funcao que envolve onPress para
// respeitar o prop disabled quando o RNTL chama o handler via fireEvent.press.
const React = require('react');

const TouchableOpacity = ({ onPress, disabled, children, ...rest }) => {
  const handlePress = (event) => {
    if (!disabled && typeof onPress === 'function') onPress(event);
  };
  // React.cloneElement nao funciona com filhos em array (ex: FlatList renderItem
  // com varios elementos filhos). Wraps em host element quando houver varios filhos.
  if (Array.isArray(children)) {
    return React.createElement('host', { onPress: handlePress, ...rest }, children);
  }
  return React.cloneElement(children, { onPress: handlePress });
};
TouchableOpacity.displayName = 'TouchableOpacity';

const Pressable = ({ onPress, disabled, children, ...rest }) => {
  const handlePress = (event) => {
    if (!disabled && typeof onPress === 'function') onPress(event);
  };
  if (Array.isArray(children)) {
    return React.createElement('host', { onPress: handlePress, ...rest }, children);
  }
  return React.cloneElement(children, { onPress: handlePress });
};
Pressable.displayName = 'Pressable';

const PassThrough = ({ children, ...props }) => React.createElement('host', props, children);

const FlatList = ({ data, renderItem, ListEmptyComponent }) => {
  if (!data || data.length === 0) {
    return ListEmptyComponent || null;
  }
  return React.createElement('host', null, data.map((item, i) => renderItem({ item, index: i })));
};
FlatList.displayName = 'FlatList';

module.exports = {
  View: 'View',
  Text: 'Text',
  TouchableOpacity,
  Pressable,
  FlatList,
  TextInput: 'TextInput',
  ScrollView: PassThrough,
  KeyboardAvoidingView: PassThrough,
  Modal: PassThrough,
  StyleSheet: {
    create: (obj) => obj,
    flatten: (obj) => obj,
  },
  Platform: { OS: 'test' },
  StatusBar: () => null,
  Animated: {
    timing: () => ({ start: () => {} }),
    spring: () => ({ start: () => {} }),
  },
  Dimensions: { get: () => ({ width: 375, height: 812 }) },
  PixelRatio: { get: () => 1 },
  Alert: {
    alert: jest.fn(),
  },
};
