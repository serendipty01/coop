import { MockedProvider } from '@apollo/client/testing';
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router';

import {
  GQLHashBanksDocument,
  GQLPermissionsDocument,
  GQLUserPermission,
} from '../../../../graphql/generated';
import HashBanksDashboard from './HashBanksDashboard';

const bank = {
  __typename: 'HashBank',
  id: 'bank-1',
  name: 'Known images',
  description: '',
  hma_name: 'COOP_1_KNOWN_IMAGES',
  enabled_ratio: 1,
  org_id: 'org',
} as const;

function renderDashboard(
  permissions: GQLUserPermission[],
  hashBanks: (typeof bank)[] = [],
) {
  render(
    <MockedProvider
      mocks={[
        {
          request: { query: GQLHashBanksDocument },
          result: { data: { hashBanks } },
        },
        {
          request: { query: GQLPermissionsDocument },
          result: { data: { me: { __typename: 'User', permissions } } },
        },
      ]}
    >
      <HelmetProvider>
        <MemoryRouter>
          <HashBanksDashboard />
        </MemoryRouter>
      </HelmetProvider>
    </MockedProvider>,
  );
}

describe('HashBanksDashboard empty state', () => {
  it('disables Create Hash Banks without permission to create live rules', async () => {
    renderDashboard([GQLUserPermission.MutateNonLiveRules]);

    const button = await screen.findByRole('button', {
      name: 'Create Hash Banks',
    });
    expect(button).toBeDisabled();
    expect(button.closest('a')).toBeNull();

    fireEvent.mouseEnter(button.parentElement!);
    expect(
      await screen.findByText(/^To create Hash Banks, ask/),
    ).toBeInTheDocument();
  });

  it('links Create Hash Banks to the form with permission to create live rules', async () => {
    renderDashboard([GQLUserPermission.MutateLiveRules]);

    await screen.findByRole('link');
    const button = screen.getByRole('button', { name: 'Create Hash Banks' });
    expect(button).toBeEnabled();
    expect(button.closest('a')).toHaveAttribute('href', '/form/hash');
  });
});

describe('HashBanksDashboard rows', () => {
  async function rowButtons() {
    await screen.findByText('Known images');
    const [edit, remove] = within(
      screen.getByText('Known images').closest('tr')!,
    ).getAllByRole('button');
    return { edit, remove };
  }

  it('disables Edit and Delete without permission to change banks', async () => {
    renderDashboard([GQLUserPermission.MutateNonLiveRules], [bank]);

    const { edit, remove } = await rowButtons();
    expect(edit).toBeDisabled();
    expect(remove).toBeDisabled();
  });

  it('enables Edit and Delete with permission to change banks', async () => {
    renderDashboard([GQLUserPermission.MutateLiveRules], [bank]);

    await waitFor(async () => {
      const { edit, remove } = await rowButtons();
      expect(edit).toBeEnabled();
      expect(remove).toBeEnabled();
    });
  });
});
