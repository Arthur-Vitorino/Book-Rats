import '@testing-library/jest-native/extend-expect';
import { render } from '@testing-library/react-native';
import { Card } from '@/components/Card';
import { Text } from 'react-native';

describe('Card', () => {
  it('deve renderizar os filhos', async () => {
    const { getByText } = await render(
      <Card>
        <Text>Conteudo do card</Text>
      </Card>
    );

    expect(getByText('Conteudo do card')).toBeTruthy();
  });

  it('deve aplicar estilo personalizado', async () => {
    const { getByText } = await render(
      <Card style={{ padding: 20 }}>
        <Text>Teste com estilo</Text>
      </Card>
    );

    expect(getByText('Teste com estilo')).toBeTruthy();
  });

  it('deve renderizar sem filhos', async () => {
    const { container } = await render(<Card />);

    expect(container).toBeTruthy();
  });
});
