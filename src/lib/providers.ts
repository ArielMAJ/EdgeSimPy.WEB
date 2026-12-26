/** The ones that log in with an account of somewhere else, in the order they appear */
export const PROVIDERS = ["google", "apple", "github", "arta"] as const;
export type Provider = (typeof PROVIDERS)[number];
export const NAMES: Record<Provider, string> = {
  google: "Google",
  apple: "Apple",
  github: "GitHub",
  arta: "ARTA",
};
