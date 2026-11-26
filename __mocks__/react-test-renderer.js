// Mock de react-test-renderer que adiciona createRoot (usado pelo
// @testing-library/react-native v14) a partir da API create() do
// react-test-renderer v19, que nao expõe createRoot nativamente.
// Adiciona tambem o metodo queryAll na raiz da arvore, necessario
// pelo RNTL v14 (o TestInstance do react-test-renderer v19 nao expoe queryAll).
const actual = require('react-test-renderer');

function queryAllImpl(root, predicate, options = {}) {
  const { matchDeepestOnly } = options;
  const results = [];

  function traverse(node) {
    if (typeof node === 'string' || node == null) return;
    if (typeof node !== 'object') return;

    if (predicate(node) && !results.includes(node)) {
      results.push(node);
    }

    // Host components: percorre o array de filhos
    if (Array.isArray(node.children)) {
      for (const child of node.children) {
        traverse(child);
      }
    }

    // Componentes compostos: percorre a saida renderizada
    if (node.rendered) {
      traverse(node.rendered);
    }
  }

  traverse(root);

  if (matchDeepestOnly) {
    // Mantem apenas nos que nao sao ancestrais de outro no correspondente
    return results.filter(node => {
      return !results.some(other => other !== node && isAncestor(node, other));
    });
  }

  return results;
}

function isAncestor(ancestor, descendant) {
  let current = descendant.parent;
  while (current) {
    if (current === ancestor) return true;
    current = current.parent;
  }
  return false;
}

function createRoot(options) {
  let renderer = null;
  return {
    render(element) { renderer = actual.create(element); },
    get container() {
      if (!renderer) return null;
      const root = renderer.root;
      if (typeof root.queryAll !== 'function') {
        root.queryAll = (predicate, opts) => queryAllImpl(root, predicate, opts);
      }
      // Garante que toJSON() funciona no container (necessario pelo RNTL
      // para formatar mensagens de erro quando uma query nao encontra nada).
      if (typeof root.toJSON !== 'function') {
        root.toJSON = () => renderer.toJSON();
      }
      return root;
    },
    unmount() { if (renderer) { renderer.unmount(); renderer = null; } },
  };
}

module.exports = {
  ...actual,
  createRoot,
};
