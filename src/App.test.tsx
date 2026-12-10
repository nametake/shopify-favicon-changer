import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '@/App';
import { stubChrome } from '@/testing/chrome';

const settings = {
  partnerIcon: 'RED',
  devIcon: 'BLUE',
  adminDefaultIcon: 'ORANGE',
  storeIcons: [{ name: 'shop', type: 'PINK' }],
};

// react-select also renders text inputs, but they carry the combobox role.
const findStoreNameInput = async () => {
  const input = await screen.findByRole<HTMLInputElement>('textbox');
  await waitFor(() => expect(input.value).toBe('shop'));
  return input;
};

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('App', () => {
  it('shows every character and saves the name when a store name is typed quickly', async () => {
    const { current } = stubChrome(settings);
    render(<App />);
    const input = await findStoreNameInput();

    // delay: null types without waiting for the storage between the keys.
    await userEvent.setup({ delay: null }).type(input, '-name');

    expect(input.value).toBe('shop-name');
    await waitFor(() =>
      expect(current()).toMatchObject({
        storeIcons: [{ name: 'shop-name', type: 'PINK' }],
      }),
    );
  });

  it('keeps the caret in place when a character is inserted in the middle', async () => {
    stubChrome(settings);
    render(<App />);
    const input = await findStoreNameInput();

    await userEvent.setup().type(input, 'x', {
      initialSelectionStart: 1,
      initialSelectionEnd: 1,
    });

    await waitFor(() => expect(input.value).toBe('sxhop'));
    expect(input.selectionStart).toBe(2);
  });

  it('keeps the saved stores when a store is added', async () => {
    const { current } = stubChrome(settings);
    render(<App />);
    await findStoreNameInput();

    await userEvent.click(screen.getByRole('button', { name: 'Add' }));

    await waitFor(() =>
      expect(current()).toMatchObject({
        storeIcons: [
          { name: 'shop', type: 'PINK' },
          { name: '', type: 'ORANGE' },
        ],
      }),
    );
  });

  it('removes only the chosen store when a store is deleted', async () => {
    const { current } = stubChrome(settings);
    render(<App />);
    await findStoreNameInput();

    await userEvent.click(screen.getByRole('button', { name: 'x' }));

    await waitFor(() =>
      expect(current()).toMatchObject({ storeIcons: [], devIcon: 'BLUE' }),
    );
  });
});
