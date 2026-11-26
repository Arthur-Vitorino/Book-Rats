// Manual mock de @react-native-async-storage/async-storage para testes.
// Armazena os valores em memória (key => string) para nao depender do nativo.
const store = {};

const mock = {
  getItem: jest.fn(async (key) => (key in store ? store[key] : null)),
  setItem: jest.fn(async (key, value) => {
    store[key] = String(value);
  }),
  removeItem: jest.fn(async (key) => {
    delete store[key];
  }),
  clear: jest.fn(async () => {
    Object.keys(store).forEach((key) => {
      delete store[key];
    });
  }),
  getAllKeys: jest.fn(async () => Object.keys(store)),
  multiGet: jest.fn(async (keys) =>
    keys.map((key) => [key, store[key] ?? null])
  ),
  multiSet: jest.fn(async (pairs) => {
    pairs.forEach(([key, value]) => {
      store[key] = String(value);
    });
  }),
  multiRemove: jest.fn(async (keys) => {
    keys.forEach((key) => {
      delete store[key];
    });
  }),
};

mock.__esModule = true;
mock.default = mock;

module.exports = mock;
