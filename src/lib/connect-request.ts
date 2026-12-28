/** Assistants open the site to ask for access, so only the web version has a request. */
export const connectRequest = {
  take: (): string | null => null,
  forget: () => undefined,
};
