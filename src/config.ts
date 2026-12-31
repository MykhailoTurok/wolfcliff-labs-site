/** Everything that is likely to change after launch lives here. */
export const config = {
  contact: {
    email: 'hello@wolfclifflabs.com',
    /** The mailbox does not exist yet. While false, the address is plain text with a note. */
    active: import.meta.env.PUBLIC_CONTACT_ACTIVE === 'true',
  },
  /** Which hero button is filled. Switch to 'products' when MedBase is in the stores. */
  primaryAction: 'idea' as 'idea' | 'products',
  privacyUpdated: '2026-12-31',
} as const;
