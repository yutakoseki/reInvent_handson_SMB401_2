import { defineAuth } from "@aws-amplify/backend";

export const auth = defineAuth({
  loginWith: {
    email: true
  },
  userAttributes: {
    // Standard attributes
    email: {
      required: true,
      mutable: true,
    },
    nickname: {
      required: true,
      mutable: true,
    },
    fullname: {
      required: true,
      mutable: true,
    },
    // Custom attributes for social media integration
    "custom:socialUsername": {
      dataType: "String",
      mutable: true,
    },
  },
  // Multi-factor Authentication Configuration
  multifactor: {
    mode: "OPTIONAL",
    sms: true,
    totp: false,
  },
  // Account Recovery Configuration
  accountRecovery: "EMAIL_ONLY",
});
