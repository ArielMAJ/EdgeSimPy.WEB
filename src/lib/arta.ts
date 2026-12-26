import type { Provider } from "./providers";

/** The web version has its own file. The phones don't have these logins yet. */
export interface ArtaLogin {
  authorizeUrl: string;
  clientId: string;
}
/** A login that waits to be connected to the account that is already here */
export interface Pending {
  ticket: string;
  email: string;
  /** How to show that the account is theirs: a provider, `password` or `email` */
  ways: string[];
  provider: Provider;
}
export interface ArtaReturn {
  /** Where the person came from, or ARTA when it isn't known */
  provider: Provider;
  /** Nothing came back: someone opened the page, as from the list of apps of ARTA */
  isNew: boolean;
  /** To ask the login with. Null when the person gave up or the address isn't complete */
  input: { code: string; verifier: string; redirectUri: string } | null;
  gaveUp: boolean;
  /** Something went wrong there, or in the way back */
  failed: boolean;
  /** The account that asked to be connected, or null when it was to log in */
  connecting: string | null;
  /** This login was to show that the account here is theirs, and connect that one */
  pending: Pending | null;
}

export const HAS_ARTA = false;
export const goToArta = async (
  _provider: Provider,
  _login: ArtaLogin,
  _connecting: string | null,
  _leave?: (address: string) => void,
  _pending?: Pending | null
): Promise<void> => undefined;
export const takeArtaReturn = (): ArtaReturn => ({
  provider: "arta",
  isNew: false,
  input: null,
  gaveUp: false,
  failed: false,
  connecting: null,
  pending: null,
});
