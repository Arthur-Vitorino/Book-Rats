import '@testing-library/jest-native/extend-expect';
import { render, fireEvent } from '@testing-library/react-native';
import { Button } from './Button';

describe('Button', () => {
  it('renderiza o titulo informado', async () => {
    const { getByText } = await render(
      <Button title="Salvar" onPress={() => {}} />
    );
    expect(getByText('Salvar')).toBeTruthy();
  });

  it('chama onPress ao ser pressionado', async () => {
    const onPress = jest.fn();
    const { getByText } = await render(
      <Button title="Salvar" onPress={onPress} />
    );
    fireEvent.press(getByText('Salvar'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('nao chama onPress quando desabilitado', async () => {
    const onPress = jest.fn();
    const { getByText } = await render(
      <Button title="Salvar" onPress={onPress} disabled />
    );
    fireEvent.press(getByText('Salvar'));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('aplica a variacao outline com cor primaria', async () => {
    const { getByText } = await render(
      <Button title="Sair" onPress={() => {}} variant="outline" />
    );
    const touchable = getByText('Sair').parent as any;
    expect(touchable.props.style).toContainEqual(
      expect.objectContaining({ borderColor: '#3B82F6' })
    );
  });
});
