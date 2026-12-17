import { faker } from '@faker-js/faker';
import { uid } from 'uid';

import { UserRole } from '../services/userManagementService/index.js';
import createOrg from '../test/fixtureHelpers/createOrg.js';
import { makeTransactionalTestWithFixture } from '../test/harness/transactionalTest.js';
import { seedSystemRolesForOrg } from './datasources/rolePersistence.js';

const SIGN_UP = `mutation SignUp($input: SignUpInput!) {
  signUp(input: $input) {
    __typename
    ... on SignUpSuccessResponse { data { email } }
    ... on SignUpUserExistsError { title }
  }
}`;

describe('signUp', () => {
  const testWithOrg = makeTransactionalTestWithFixture(async ({ deps }) => {
    const { org } = await createOrg(
      {
        KyselyPg: deps.KyselyPg,
        ModerationConfigService: deps.ModerationConfigService,
        ApiKeyService: deps.ApiKeyService,
      },
      uid(),
    );
    await seedSystemRolesForOrg(deps.KyselyPg, org.id);
    return { org };
  });

  testWithOrg(
    'answers SignUpUserExistsError when the email already has an account',
    async ({ deps, request, org }) => {
      const email = faker.internet.email();
      const signUp = async () => {
        const inviteUserToken =
          await deps.UserManagementService.createInviteUserToken({
            email,
            role: UserRole.ANALYST,
            orgId: org.id,
          });
        const res = await request.post('/api/v1/graphql').send({
          query: SIGN_UP,
          variables: {
            input: {
              email,
              password: 'Sign-up-test-password-123!',
              loginMethod: 'PASSWORD',
              firstName: 'Invited',
              lastName: 'User',
              orgId: org.id,
              role: 'ANALYST',
              inviteUserToken,
            },
          },
        });
        return res.body;
      };

      expect(await signUp()).toEqual({
        data: {
          signUp: { __typename: 'SignUpSuccessResponse', data: { email } },
        },
      });

      const again = await signUp();
      expect(again.data.signUp).toMatchObject({
        __typename: 'SignUpUserExistsError',
        title: expect.any(String),
      });
      const users = await deps.KyselyPg.selectFrom('public.users')
        .select('id')
        .where('email', '=', email)
        .execute();
      expect(users).toHaveLength(1);
    },
  );
});
