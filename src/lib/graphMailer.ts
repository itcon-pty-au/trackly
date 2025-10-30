import { Client } from '@microsoft/microsoft-graph-client';
import { ClientSecretCredential } from '@azure/identity';
import { TokenCredentialAuthenticationProvider } from '@microsoft/microsoft-graph-client/authProviders/azureTokenCredentials';

const requiredEnv = ['MS_TENANT_ID', 'MS_CLIENT_ID', 'MS_CLIENT_SECRET', 'MS_SENDER_UPN'] as const;

const missingEnv = requiredEnv.filter((key) => !import.meta.env[key]);

const credential =
  missingEnv.length === 0
    ? new ClientSecretCredential(
        import.meta.env.MS_TENANT_ID!,
        import.meta.env.MS_CLIENT_ID!,
        import.meta.env.MS_CLIENT_SECRET!,
      )
    : undefined;

const authProvider =
  credential &&
  new TokenCredentialAuthenticationProvider(credential, {
    scopes: ['https://graph.microsoft.com/.default'],
  });

const graphClient = authProvider
  ? Client.initWithMiddleware({
      authProvider,
    })
  : undefined;

export interface MailRecipient {
  address: string;
  name?: string;
}

interface SendContactMailOptions {
  subject: string;
  text: string;
  html: string;
  to: MailRecipient;
  cc?: MailRecipient[];
  replyTo?: MailRecipient;
  saveToSentItems?: boolean;
}

export const sendContactMail = async ({
  subject,
  text,
  html,
  to,
  cc,
  replyTo,
  saveToSentItems = true,
}: SendContactMailOptions) => {
  if (!graphClient || !credential) {
    throw new Error(`Graph mailer not configured. Missing: ${missingEnv.join(', ')}`);
  }

  await graphClient.api(`/users/${encodeURIComponent(import.meta.env.MS_SENDER_UPN!)}/sendMail`).post({
    message: {
      subject,
      body: {
        contentType: 'HTML',
        content: html,
      },
      bodyPreview: text.slice(0, 300),
      toRecipients: [{ emailAddress: toGraphRecipient(to) }],
      ccRecipients: cc?.map((recipient) => ({ emailAddress: toGraphRecipient(recipient) })),
      replyTo: replyTo ? [{ emailAddress: toGraphRecipient(replyTo) }] : undefined,
    },
    saveToSentItems,
  });
};

export const isGraphMailerReady = () => missingEnv.length === 0;

export const getMissingGraphEnv = () => missingEnv.slice();

const toGraphRecipient = ({ address, name }: MailRecipient) => ({
  address,
  ...(name ? { name } : {}),
});
