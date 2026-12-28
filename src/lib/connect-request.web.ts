const KEY = "edgesimpy.connect";
let taken: string | null = null;

/**
 * What an assistant asks for, which comes after the "#" and leaves the address at once.
 * It is kept in this tab, as logging in with another account leaves the page and comes back.
 * It opens nothing: it only says which question is being answered, once and for 15 minutes,
 * by who is logged in.
 */
export const connectRequest = {
  take(): string | null {
    const request = new URLSearchParams(window.location.hash.slice(1)).get(
      "request"
    );
    if (request) {
      taken = request;
      attempt(() => sessionStorage.setItem(KEY, request));
      window.history.replaceState(
        window.history.state,
        "",
        window.location.pathname + window.location.search
      );
    }
    return taken ?? attempt(() => sessionStorage.getItem(KEY));
  },
  /** It is answered only once */
  forget() {
    taken = null;
    attempt(() => sessionStorage.removeItem(KEY));
  },
};

function attempt<T>(action: () => T): T | null {
  try {
    return action();
  } catch {
    // Without storage, it is only until the page is left
    return null;
  }
}
