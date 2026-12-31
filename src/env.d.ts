interface ImportMetaEnv {
  /** "true" once the mailbox exists: turns on the mail and copy buttons. */
  readonly PUBLIC_CONTACT_ACTIVE?: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
