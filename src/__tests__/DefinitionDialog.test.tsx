import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { App } from '../App';
import { loadDefinitions } from '../definitions';
import { DICTIONARIES } from '../game/dictionaries';

vi.mock('../definitions', () => ({ loadDefinitions: vi.fn() }));

function type(keys: string[]) {
  for (const key of keys) {
    fireEvent.keyDown(document, { key });
  }
}

describe('found word definitions', () => {
  beforeEach(() => {
    vi.mocked(loadDefinitions).mockReset();
    window.localStorage.clear();
    window.history.replaceState(null, '', '?letters=WORDTES&required=T');
  });

  it('opens a dialog without navigating and protects staged letters', async () => {
    vi.mocked(loadDefinitions).mockResolvedValue({
      TEST: [
        ['noun', 'A challenge.'],
        ['verb', 'To examine.'],
      ],
    });
    render(<App dictionary={['TEST', 'ROTTED', 'WORSTED']} />);
    type(['t', 'e', 's', 't', 'Enter', 'w']);
    const word = screen.getByRole('link', { name: 'TEST' });
    expect(fireEvent.click(word)).toBe(false);
    const dialog = screen.getByRole('dialog', { name: 'TEST' });
    expect(await within(dialog).findByText('A challenge.')).toBeVisible();
    expect(within(dialog).getByText('To examine.')).toBeVisible();
    expect(
      within(dialog).getByRole('link', { name: 'View on Wiktionary' }),
    ).toHaveAttribute('href', word.getAttribute('href'));
    type(['e', '2', 'Enter']);
    fireEvent.keyDown(document, { key: 'Backspace', metaKey: true });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Current word')).toHaveTextContent('W');
    expect(loadDefinitions).toHaveBeenCalledWith('en');
  });

  it('looks up the exact accented spelling of a revealed word', async () => {
    vi.mocked(loadDefinitions).mockResolvedValue({
      CÔTÉ: [['noun', 'side']],
      COTE: [['noun', 'rating']],
    });
    window.history.replaceState(
      null,
      '',
      '?letters=ACEIOTR&required=C&dict=fr',
    );
    render(
      <App
        dictionary={['COTE', 'CÔTÉ', 'COTER', 'CAROTTE', 'CROIRE']}
        spec={DICTIONARIES.fr}
      />,
    );
    type(['c', 'o', 't', 'e', 'Enter']);
    fireEvent.click(screen.getByRole('link', { name: 'CÔTÉ' }));
    expect(await screen.findByText('side')).toBeVisible();
    expect(screen.queryByText('rating')).not.toBeInTheDocument();
    expect(loadDefinitions).toHaveBeenCalledWith('fr');
  });

  it('keeps the full entry available after a failed or missing lookup', async () => {
    vi.mocked(loadDefinitions)
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce({});
    render(<App dictionary={['TEST', 'ROTTED', 'WORSTED']} />);
    type(['t', 'e', 's', 't', 'Enter']);
    for (const message of [
      /couldn’t load definitions/i,
      /no saved definition/i,
    ]) {
      fireEvent.click(screen.getByRole('link', { name: 'TEST' }));
      expect(await screen.findByText(message)).toBeVisible();
      expect(
        screen.getByRole('link', { name: 'View on Wiktionary' }),
      ).toHaveAttribute('href', 'https://en.wiktionary.org/wiki/test');
      fireEvent.click(screen.getByRole('dialog'));
    }
  });
});
