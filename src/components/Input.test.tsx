import '@testing-library/jest-native/extend-expect';
import { render, fireEvent } from '@testing-library/react-native';
import { Input } from './Input';

describe('Input', () => {
  it('renderiza o label informado', async () => {
    const { getByText } = await render(
      <Input label="E-mail" value="" onChangeText={() => {}} />
    );
    expect(getByText('E-mail')).toBeTruthy();
  });

  it('renderiza o placeholder informado', async () => {
    const { getByPlaceholderText } = await render(
      <Input
        label="E-mail"
        placeholder="Digite seu e-mail"
        value=""
        onChangeText={() => {}}
      />
    );
    expect(getByPlaceholderText('Digite seu e-mail')).toBeTruthy();
  });

  it('chama onChangeText quando o texto muda', async () => {
    const onChangeText = jest.fn();
    const { getByPlaceholderText } = await render(
      <Input
        label="E-mail"
        placeholder="Digite seu e-mail"
        value=""
        onChangeText={onChangeText}
      />
    );
    const input = getByPlaceholderText('Digite seu e-mail');
    fireEvent.changeText(input, 'teste@exemplo.com');
    expect(onChangeText).toHaveBeenCalledWith('teste@exemplo.com');
  });

  it('exibe a mensagem de erro quando o prop error e fornecido', async () => {
    const { getByText } = await render(
      <Input
        label="E-mail"
        value=""
        onChangeText={() => {}}
        error="Campo obrigatorio"
      />
    );
    expect(getByText('Campo obrigatorio')).toBeTruthy();
  });

  it('nao exibe mensagem de erro quando nao ha error', async () => {
    const { queryByText } = await render(
      <Input label="E-mail" value="" onChangeText={() => {}} />
    );
    expect(queryByText(/erro/i)).toBeNull();
  });
});
