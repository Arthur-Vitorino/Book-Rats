// Configuracao do Babel exclusiva para o ambiente de Jest.
// Nao depende de babel-preset-expo (nao instalado).
// O react-native e mockado nos testes, entao nao eh preciso transformar
// seu fonte (que usa Flow e mistura sintaxe TS).
module.exports = {
  presets: ['babel-preset-jest'],
  plugins: [
    // Remove anotacoes de TypeScript (ex: casts "as", interfaces, generics)
    '@babel/plugin-transform-typescript',
    // Transforma JSX usando o runtime automatico do React (nao precisa importar React)
    ['@babel/plugin-transform-react-jsx', { runtime: 'automatic' }],
    // Converte modulos ES (import/export) para CommonJS (require)
    '@babel/plugin-transform-modules-commonjs',
    // Sintaxe moderna do JS usada pelos pacotes do Expo
    '@babel/plugin-transform-optional-chaining',
    '@babel/plugin-transform-nullish-coalescing-operator',
    '@babel/plugin-transform-logical-assignment-operators',
  ],
};
