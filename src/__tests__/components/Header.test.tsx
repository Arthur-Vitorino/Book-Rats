import '@testing-library/jest-native/extend-expect';
import { render } from '@testing-library/react-native';
import { Header } from '@/components/Header';

describe('Header', () => {
  it('deve renderizar o titulo', async () => {
    const { getByText } = await render(<Header title="Minha Pagina" />);

    expect(getByText('Minha Pagina')).toBeTruthy();
  });

  it('deve renderizar sem falha com onBackPress', async () => {
    const result = await render(<Header title="Pagina" onBackPress={jest.fn()} />);

    expect(result).toBeDefined();
  });

  it('deve renderizar sem falha com showMenu e onMenuPress', async () => {
    const result = await render(<Header title="Pagina" showMenu onMenuPress={jest.fn()} />);

    expect(result).toBeDefined();
  });

  it('deve renderizar sem falha sem props opcionais', async () => {
    const result = await render(<Header title="Pagina" />);

    expect(result).toBeDefined();
  });
});
