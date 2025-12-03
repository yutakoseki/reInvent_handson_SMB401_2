import { defineStorage } from '@aws-amplify/backend';

export const storage = defineStorage({
  name: 'travel',
  access: (allow) => ({
    'trailer/*': [
        // TODO: this should be restricted
        allow.authenticated.to(['read','write']),
        allow.guest.to(['read', 'write'])
    ],
  })
});