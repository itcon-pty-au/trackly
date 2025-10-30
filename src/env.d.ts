/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly MS_TENANT_ID?: string;
  readonly MS_CLIENT_ID?: string;
  readonly MS_CLIENT_SECRET?: string;
  readonly MS_SENDER_UPN?: string;
  readonly MS_NOTIFY_TO?: string;
  readonly RECAPTCHA_SECRET_KEY?: string;
  readonly PUBLIC_RECAPTCHA_SITE_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
