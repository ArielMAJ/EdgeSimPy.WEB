import { connectRequest } from "../src/lib/connect-request.web";
import { leaveForGood } from "../src/lib/leave";
import {
  address,
  ana,
  answer,
  asked,
  names,
  openApp,
  page,
  press,
  refusal,
  type,
  tokenOf,
  useApp,
} from "./helpers/app";

jest.mock("../src/lib/leave", () => ({
  leaveTo: jest.fn(),
  leaveForGood: jest.fn(),
}));

const MCP = "https://app.test/mcp";
const BACK = "https://claude.ai/api/mcp/auth_callback?code=x";
const asks = { name: "Claude", goesTo: "claude.ai", canChange: true };

describe("a request of an assistant", () => {
  useApp();
  beforeEach(() => {
    connectRequest.forget();
    jest.mocked(leaveForGood).mockClear();
    answer({ connectionRequest: asks, answerConnection: BACK });
  });

  it("is shown, and leaves the address", async () => {
    await openApp("/connect#request=the-secret");
    expect(asked("connectionRequest")).toEqual([{ request: "the-secret" }]);
    expect(address()).toBe("/connect");
    for (const text of ["Claude is requesting", "claude.ai", ana.email])
      expect(page()).toContain(text);
    await press("Authorize");
    expect(asked("answerConnection")).toEqual([
      { request: "the-secret", agrees: true, canChange: true },
    ]);
    expect(leaveForGood).toHaveBeenCalledWith(BACK);
    // Going back to this page doesn't ask again
    await openApp("/connect");
    expect(page()).toContain("No pending request");
  });

  it("can be only to view, or refused", async () => {
    await openApp("/connect#request=the-secret");
    await press("Allow changes");
    await press("Authorize");
    await openApp("/connect#request=another");
    await press("Decline");
    expect(asked("answerConnection")).toEqual([
      { request: "the-secret", agrees: true, canChange: false },
      { request: "another", agrees: false, canChange: false },
    ]);
  });

  it("that only asks to view has no choice", async () => {
    answer({ connectionRequest: { ...asks, canChange: false } });
    await openApp("/connect#request=the-secret");
    expect(page()).not.toContain("Allow changes");
    await press("Authorize");
    expect(asked("answerConnection")[0].canChange).toBe(false);
  });

  it("waits for the login, also when it is in another site", async () => {
    answer({ login: { accessToken: tokenOf(7) } });
    await openApp("/connect#request=the-secret", { account: null });
    expect(address()).toBe("/login");
    expect(asked("connectionRequest")).toEqual([]);
    await type("Email", ana.email);
    await type("Password", "a long password");
    await press("Log in");
    expect(address()).toBe("/connect");
    expect(asked("connectionRequest")).toEqual([{ request: "the-secret" }]);
  });

  it("that expired says what to do", async () => {
    answer({
      connectionRequest: refusal(
        "REQUEST_OVER",
        "This request expired. Connect again from the assistant."
      ),
    });
    await openApp("/connect#request=old");
    expect(page()).toContain("This request has expired. Start the connection");
    expect(names("button")).not.toContain("Authorize");
  });
});

describe("the assistants of an account", () => {
  useApp();
  const connection = {
    ...asks,
    id: "3",
    usedAt: new Date(2026, 0, 5).toISOString(),
  };

  it("aren't there while it is off", async () => {
    await openApp("/account");
    expect(page()).not.toContain("Assistants");
    expect(asked("connections")).toEqual([]);
  });

  it("are listed, and can be ended", async () => {
    let all = [connection, { ...connection, id: "4", name: "Other" }];
    answer({
      assistantAddress: MCP,
      connections: () => all,
      endConnection: ({ id }: { id: string }) => {
        all = all.filter((one) => one.id !== id);
        return true;
      },
    });
    await openApp("/account");
    expect(page()).toContain(MCP);
    expect(page()).toContain("claude.ai. Last used: Jan 5");
    await press("Revoke access for Claude");
    expect(asked("endConnection")).toEqual([{ id: "3" }]);
    expect(page()).toContain("Access revoked: Claude");
    expect(names("button")).toContain("Revoke access for Other");
    expect(names("button")).not.toContain("Revoke access for Claude");
  });
});
