import { TooltipProvider } from '@/coop-ui/Tooltip';
import { InMemoryCache } from '@apollo/client';
import { MockedProvider, MockedResponse } from '@apollo/client/testing';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { GraphQLError } from 'graphql';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter, Route, Routes } from 'react-router';

import {
  GQLContentRuleFormConfigDocument,
  GQLDeleteRuleDocument,
  GQLMatchingBankIdsDocument,
  GQLRuleDocument,
  GQLUserPermission,
} from '../../../../graphql/generated';
import RuleForm from './RuleForm';
import { formConfig, liveRule, matchingBanks } from './RuleForm.test.fixtures';

const ruleId = liveRule.rule!.id;

const allRulePermissions = [
  GQLUserPermission.MutateNonLiveRules,
  GQLUserPermission.MutateLiveRules,
];

function renderForm(
  permissions: GQLUserPermission[],
  deleteResult?: MockedResponse['result'],
) {
  const mocks: MockedResponse[] = [
    {
      request: { query: GQLRuleDocument, variables: { id: ruleId } },
      result: { data: liveRule },
      maxUsageCount: Number.POSITIVE_INFINITY,
    },
    {
      request: { query: GQLContentRuleFormConfigDocument },
      result: {
        data: { ...formConfig, me: { ...formConfig.me!, permissions } },
      },
      maxUsageCount: Number.POSITIVE_INFINITY,
    },
    {
      request: { query: GQLMatchingBankIdsDocument },
      result: { data: matchingBanks },
      maxUsageCount: Number.POSITIVE_INFINITY,
    },
  ];
  if (deleteResult) {
    mocks.push({
      request: { query: GQLDeleteRuleDocument, variables: { id: ruleId } },
      result: deleteResult,
    });
  }
  render(
    <MockedProvider
      cache={
        new InMemoryCache({
          possibleTypes: {
            Rule: ['ContentRule', 'UserRule'],
            ActionBase: [
              'CustomAction',
              'EnqueueToMrtAction',
              'EnqueueToNcmecAction',
              'EnqueueAuthorToMrtAction',
            ],
            ItemTypeBase: ['ContentItemType', 'UserItemType', 'ThreadItemType'],
            Field: ['BaseField', 'DerivedField'],
          },
        })
      }
      mocks={mocks}
    >
      <HelmetProvider>
        <MemoryRouter
          initialEntries={[`/dashboard/rules/proactive/form/${ruleId}`]}
        >
          <TooltipProvider>
            <Routes>
              <Route
                path="/dashboard/rules/proactive/form/:id"
                element={<RuleForm />}
              />
              <Route
                path="/dashboard/rules/proactive"
                element={<div>Proactive Rules list</div>}
              />
            </Routes>
          </TooltipProvider>
        </MemoryRouter>
      </HelmetProvider>
    </MockedProvider>,
  );
}

async function deleteButton() {
  await screen.findByDisplayValue(liveRule.rule!.name);
  return document.querySelector('svg.lucide-trash-2.w-6')!.closest('button')!;
}

async function confirmDelete() {
  await waitFor(async () => expect(await deleteButton()).toBeEnabled());
  fireEvent.click(await deleteButton());
  fireEvent.click(await screen.findByRole('button', { name: 'Delete' }));
}

describe('RuleForm delete', () => {
  // https://jestjs.io/docs/manual-mocks#mocking-methods-which-are-not-implemented-in-jsdom
  beforeEach(() => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
  });

  it('disables Delete on a Live rule without permission to change live rules', async () => {
    renderForm([GQLUserPermission.MutateNonLiveRules]);

    expect(await deleteButton()).toBeDisabled();
  });

  it('reports a refused delete and stays on the form', async () => {
    renderForm(allRulePermissions, {
      errors: [
        new GraphQLError(
          'MUTATE_LIVE_RULES permission required to change live rules.',
        ),
      ],
    });

    await confirmDelete();

    expect(await screen.findByText('Error Deleting Rule')).toBeInTheDocument();
    expect(screen.queryByText('Proactive Rules list')).not.toBeInTheDocument();
    expect(screen.getByDisplayValue(liveRule.rule!.name)).toBeInTheDocument();
  });

  it('reports a delete the server answers false to', async () => {
    renderForm(allRulePermissions, { data: { deleteRule: false } });

    await confirmDelete();

    expect(await screen.findByText('Error Deleting Rule')).toBeInTheDocument();
    expect(screen.queryByText('Proactive Rules list')).not.toBeInTheDocument();
  });

  it('goes to the rules list after a successful delete', async () => {
    renderForm(allRulePermissions, { data: { deleteRule: true } });

    await confirmDelete();

    expect(await screen.findByText('Proactive Rules list')).toBeInTheDocument();
    expect(screen.queryByText('Error Deleting Rule')).not.toBeInTheDocument();
  });
});
