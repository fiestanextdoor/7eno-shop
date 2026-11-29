/**
 * The name of the 7ENO account, the way a shop names its members. Working
 * name: "7ONE" reads as "zone", by the same rule as the brand (the 7 stands
 * for the Z). One place to change it.
 */
export const MEMBERS_NAME = '7ONE'

/** Fired on window to open the account panel from anywhere on a page. */
export const ACCOUNT_OPEN_EVENT = '7eno:account-open'

export type AccountMode = 'login' | 'register'
