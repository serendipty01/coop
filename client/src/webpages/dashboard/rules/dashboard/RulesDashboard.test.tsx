import { TooltipProvider } from '@/coop-ui/Tooltip';
import { InMemoryCache } from '@apollo/client';
import { MockedProvider } from '@apollo/client/testing';
import { render, screen, within } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router';

import {
  GQLConditionConjunction,
  GQLRulesDocument,
  GQLRulesQuery,
  GQLRuleStatus,
  GQLUserPermission,
} from '../../../../graphql/generated';
import RulesDashboard from './RulesDashboard';

const rule = (id: string, name: string, status: GQLRuleStatus) =>
  ({
    __typename: 'ContentRule',
    id,
    name,
    creator: { __typename: 'User', firstName: 'Ada', lastName: 'Admin' },
    createdAt: '1796083200000',
    updatedAt: '1796083200000',
    status,
    statusIfUnexpired: status,
    policies: [],
    actions: [],
    itemTypes: [],
    conditionSet: {
      __typename: 'ConditionSet',
      conjunction: GQLConditionConjunction.Or,
      conditions: [],
    },
  }) as const;

const rulesData = (permissions: GQLUserPermission[]): GQLRulesQuery => ({
  __typename: 'Query',
  myOrg: {
    __typename: 'Org',
    id: 'org',
    name: 'Org',
    rules: [
      rule('live-rule', 'Live spam rule', GQLRuleStatus.Live),
      rule('draft-rule', 'Draft spam rule', GQLRuleStatus.Draft),
    ],
  },
  me: { __typename: 'User', permissions, favoriteRules: [] },
});

async function renderDashboard(permissions: GQLUserPermission[]) {
  render(
    <MockedProvider
      cache={
        new InMemoryCache({
          possibleTypes: { Rule: ['ContentRule', 'UserRule'] },
        })
      }
      mocks={[
        {
          request: { query: GQLRulesDocument },
          result: { data: rulesData(permissions) },
        },
      ]}
    >
      <HelmetProvider>
        <MemoryRouter>
          <TooltipProvider>
            <RulesDashboard />
          </TooltipProvider>
        </MemoryRouter>
      </HelmetProvider>
    </MockedProvider>,
  );
  await screen.findByText('Live spam rule');
}

function rowButtons(ruleName: string) {
  const [edit, remove] = within(
    screen.getByText(ruleName).closest('tr')!,
  ).getAllByRole('button');
  return { edit, remove };
}

describe('RulesDashboard row actions', () => {
  it('disables Edit and Delete on Live rules without permission to change live rules', async () => {
    await renderDashboard([GQLUserPermission.MutateNonLiveRules]);

    const live = rowButtons('Live spam rule');
    expect(live.edit).toBeDisabled();
    expect(live.remove).toBeDisabled();

    const draft = rowButtons('Draft spam rule');
    expect(draft.edit).toBeEnabled();
    expect(draft.remove).toBeEnabled();
  });

  it('enables Edit and Delete on every rule with permission to change live rules', async () => {
    await renderDashboard([
      GQLUserPermission.MutateNonLiveRules,
      GQLUserPermission.MutateLiveRules,
    ]);

    for (const name of ['Live spam rule', 'Draft spam rule']) {
      const { edit, remove } = rowButtons(name);
      expect(edit).toBeEnabled();
      expect(remove).toBeEnabled();
    }
  });
});
