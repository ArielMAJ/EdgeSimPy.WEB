import { graphql } from "../src/lib/api";
import { clock, emailWait } from "../src/lib/email-wait";

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

it("waits a minute, for each person and each kind of email", () => {
  emailWait.start("reset", " Ana@Example.com ");
  expect(emailWait.left("reset", "ana@example.com")).toBe(60);
  expect(emailWait.left("confirm", "ana@example.com")).toBe(0);
  expect(emailWait.left("reset", "bia@example.com")).toBe(0);
  jest.advanceTimersByTime(60_000);
  expect(emailWait.left("reset", "ana@example.com")).toBe(0);
});

it("learns from the server how long is left", async () => {
  const answer = (message: string) => {
    globalThis.fetch = (async () => ({
      json: async () => ({ data: null, errors: [{ message, code: "X" }] }),
    })) as unknown as typeof fetch;
    return graphql("{ info }").catch((error: Error) => error as Error);
  };
  const refused = (await answer(
    "Too many requests. Wait 42 seconds."
  )) as Error;
  emailWait.learn("confirm", "ana@example.com", refused);
  expect(emailWait.left("confirm", "ana@example.com")).toBe(42);
  // Another problem doesn't make anyone wait
  const failed = (await answer(
    "There is a problem with our notifications."
  )) as Error;
  emailWait.learn("confirm", "bia@example.com", failed);
  expect(emailWait.left("confirm", "bia@example.com")).toBe(0);
});

it("is read as in a clock", () => {
  expect([60, 42, 5].map(clock)).toEqual(["1:00", "0:42", "0:05"]);
});
