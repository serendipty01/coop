// Responses captured from a local Coop for a Live rule with one "Contains text"
// condition, trimmed to the signal the rule uses.
import type {
  GQLContentRuleFormConfigQuery,
  GQLMatchingBankIdsQuery,
  GQLRuleQuery,
} from '../../../../graphql/generated';

export const liveRule = {
  rule: {
    __typename: 'ContentRule',
    id: '25e0bd5f621',
    name: 'Bench spam rule',
    description: null,
    status: 'LIVE',
    statusIfUnexpired: 'LIVE',
    policies: [
      {
        id: '2a125e0bd5f',
        __typename: 'Policy',
      },
    ],
    tags: ['bench'],
    maxDailyActions: null,
    expirationTime: null,
    conditionSet: {
      conjunction: 'OR',
      conditions: [
        {
          input: {
            type: 'CONTENT_COOP_INPUT',
            name: 'All text',
            contentTypeId: null,
            contentTypeIds: null,
            spec: null,
            __typename: 'ConditionInputField',
          },
          signal: {
            id: '{"type":"TEXT_MATCHING_CONTAINS_TEXT"}',
            type: 'TEXT_MATCHING_CONTAINS_TEXT',
            name: 'Contains text',
            subcategory: null,
            args: null,
            __typename: 'Signal',
          },
          matchingValues: {
            strings: ['bench-spam'],
            textBankIds: null,
            locationBankIds: null,
            imageBankIds: null,
            locations: null,
            __typename: 'MatchingValues',
          },
          comparator: null,
          threshold: null,
          __typename: 'LeafCondition',
        },
      ],
      __typename: 'ConditionSet',
    },
    actions: [
      {
        id: '125e0bd5f62',
        name: 'Remove post',
        description: null,
        parameters: [],
        configuredParameters: null,
        itemTypes: [
          {
            id: '52a125e0bd5',
            name: 'Post',
            __typename: 'ContentItemType',
          },
        ],
        __typename: 'CustomAction',
      },
    ],
    itemTypes: [
      {
        id: '52a125e0bd5',
        name: 'Post',
        description: null,
        version: '2026-12-17T15:44:32.983915Z',
        schemaVariant: 'ORIGINAL',
        hiddenFields: [],
        baseFields: [
          {
            name: 'text',
            required: true,
            type: 'STRING',
            container: null,
            __typename: 'BaseField',
          },
          {
            name: 'author',
            required: true,
            type: 'RELATED_ITEM',
            container: null,
            __typename: 'BaseField',
          },
          {
            name: 'created_at',
            required: false,
            type: 'DATETIME',
            container: null,
            __typename: 'BaseField',
          },
        ],
        derivedFields: [],
        schemaFieldRoles: {
          displayName: null,
          parentId: null,
          threadId: null,
          createdAt: 'created_at',
          creatorId: 'author',
          isDeleted: null,
          ipAddress: null,
          __typename: 'ContentSchemaFieldRoles',
        },
        __typename: 'ContentItemType',
      },
    ],
  },
} as unknown as GQLRuleQuery;

export const formConfig = {
  myOrg: {
    policies: [
      {
        id: 'a125e0bd5f6',
        name: 'Harassment',
        parentId: null,
        __typename: 'Policy',
      },
      {
        id: '2a125e0bd5f',
        name: 'Spam',
        parentId: null,
        __typename: 'Policy',
      },
    ],
    itemTypes: [
      {
        id: '413e89d09d4',
        name: 'User',
        description: 'This is the default user for the org.',
        version: '2026-12-17T15:44:32.805871Z',
        schemaVariant: 'ORIGINAL',
        hiddenFields: [],
        baseFields: [
          {
            name: 'name',
            required: false,
            type: 'STRING',
            container: null,
            __typename: 'BaseField',
          },
        ],
        derivedFields: [],
        schemaFieldRoles: {
          displayName: null,
          createdAt: null,
          profileIcon: null,
          backgroundImage: null,
          isDeleted: null,
          ipAddress: null,
          __typename: 'UserSchemaFieldRoles',
        },
        __typename: 'UserItemType',
      },
      {
        id: '52a125e0bd5',
        name: 'Post',
        description: null,
        version: '2026-12-17T15:44:32.983915Z',
        schemaVariant: 'ORIGINAL',
        hiddenFields: [],
        baseFields: [
          {
            name: 'text',
            required: true,
            type: 'STRING',
            container: null,
            __typename: 'BaseField',
          },
          {
            name: 'author',
            required: true,
            type: 'RELATED_ITEM',
            container: null,
            __typename: 'BaseField',
          },
          {
            name: 'created_at',
            required: false,
            type: 'DATETIME',
            container: null,
            __typename: 'BaseField',
          },
        ],
        derivedFields: [],
        schemaFieldRoles: {
          displayName: null,
          parentId: null,
          threadId: null,
          createdAt: 'created_at',
          creatorId: 'author',
          isDeleted: null,
          ipAddress: null,
          __typename: 'ContentSchemaFieldRoles',
        },
        __typename: 'ContentItemType',
      },
    ],
    actions: [
      {
        id: '3e89d09d4aa',
        name: 'Enqueue Author for Manual Review',
        description:
          'Sends the author of the matched content to a manual review queue, with the matched item attached as context.',
        itemTypes: [
          {
            id: '52a125e0bd5',
            name: 'Post',
            __typename: 'ContentItemType',
          },
        ],
        __typename: 'EnqueueAuthorToMrtAction',
      },
      {
        id: '13e89d09d4a',
        name: 'Enqueue Item to Manual Review',
        description:
          'Sends the matched item directly to a manual review queue, routed by the org’s MRT routing rules.',
        itemTypes: [
          {
            id: '413e89d09d4',
            name: 'User',
            __typename: 'UserItemType',
          },
          {
            id: '52a125e0bd5',
            name: 'Post',
            __typename: 'ContentItemType',
          },
        ],
        __typename: 'EnqueueToMrtAction',
      },
      {
        id: '125e0bd5f62',
        name: 'Remove post',
        description: null,
        parameters: [],
        itemTypes: [
          {
            id: '52a125e0bd5',
            name: 'Post',
            __typename: 'ContentItemType',
          },
        ],
        __typename: 'CustomAction',
      },
    ],
    signals: [
      {
        id: '{"type":"TEXT_MATCHING_CONTAINS_TEXT"}',
        type: 'TEXT_MATCHING_CONTAINS_TEXT',
        name: 'Contains text',
        integration: null,
        integrationTitle: null,
        integrationLogoUrl: null,
        integrationLogoWithBackgroundUrl: null,
        docsUrl: null,
        recommendedThresholds: null,
        supportedLanguages: {
          _: true,
          __typename: 'AllLanguages',
        },
        pricingStructure: {
          type: 'FREE',
          __typename: 'SignalPricingStructure',
        },
        disabledInfo: {
          disabled: false,
          disabledMessage: null,
          __typename: 'DisabledInfo',
        },
        description:
          "Detects whether any keyword is present in the content's text. You may input multiple keywords, and this condition will be true if any single keyword is found.",
        eligibleInputs: ['STRING', 'ID'],
        outputType: {
          scalarType: 'BOOLEAN',
          __typename: 'ScalarSignalOutputType',
        },
        shouldPromptForMatchingValues: true,
        allowedInAutomatedRules: true,
        eligibleSubcategories: [],
        __typename: 'Signal',
      },
    ],
    __typename: 'Org',
  },
  me: {
    permissions: [
      'EDIT_MRT_QUEUES',
      'MANAGE_ORG',
      'MANAGE_POLICIES',
      'MANAGE_ROLES',
      'MANAGE_ROUTING_RULES',
      'MANAGE_USERS',
      'MANUALLY_ACTION_CONTENT',
      'MUTATE_LIVE_RULES',
      'MUTATE_NON_LIVE_RULES',
      'RUN_BACKTEST',
      'RUN_RETROACTION',
      'VIEW_CHILD_SAFETY_DATA',
      'VIEW_INSIGHTS',
      'VIEW_INVESTIGATION',
      'VIEW_MRT',
      'VIEW_MRT_DATA',
      'VIEW_RULES_DASHBOARD',
    ],
    __typename: 'User',
  },
} as unknown as GQLContentRuleFormConfigQuery;

export const matchingBanks = {
  myOrg: {
    banks: {
      textBanks: [],
      locationBanks: [],
      hashBanks: [],
      __typename: 'MatchingBanks',
    },
    __typename: 'Org',
  },
} as unknown as GQLMatchingBankIdsQuery;
