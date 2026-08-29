import { createExecutionContext } from "cloudflare:test";
import { env } from "cloudflare:workers";
import { describe, expect, it } from "vitest";
import { McpAgent } from "../../mcp";

/**
 * Tests for the error thrown by McpAgent.serve() when the Durable Object
 * binding cannot be found.
 *
 * serve() defaults to a binding named "MCP_OBJECT" and does not infer the
 * binding from the class, so a mismatch between the wrangler configuration
 * and the (often implicit) `binding` option is a common first-run failure.
 * The error should name the Durable Object bindings that do exist so users
 * can immediately see which name to pass.
 */

function makeInitializeRequest() {
  return new Request("http://example.com/mcp", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream"
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: "1",
      method: "initialize",
      params: {
        capabilities: {},
        clientInfo: { name: "test", version: "1.0" },
        protocolVersion: "2025-03-26"
      }
    })
  });
}

describe("McpAgent.serve() binding errors", () => {
  it("suggests the available Durable Object bindings when the binding is missing", async () => {
    const handler = McpAgent.serve("/mcp", { binding: "NOT_A_REAL_BINDING" });
    const ctx = createExecutionContext();

    await expect(
      handler.fetch(makeInitializeRequest(), env, ctx)
    ).rejects.toThrow(
      /Could not find McpAgent binding for NOT_A_REAL_BINDING.*"MCP_OBJECT"/s
    );
  });

  it("shows how to pass the binding option in the suggestion", async () => {
    const handler = McpAgent.serve("/mcp", { binding: "NOT_A_REAL_BINDING" });
    const ctx = createExecutionContext();

    await expect(
      handler.fetch(makeInitializeRequest(), env, ctx)
    ).rejects.toThrow(/binding:/);
  });

  it("omits the suggestion when the env has no Durable Object bindings", async () => {
    const handler = McpAgent.serve("/mcp");
    const ctx = createExecutionContext();
    const emptyEnv = { SOME_VAR: "value" };

    await expect(
      handler.fetch(makeInitializeRequest(), emptyEnv, ctx)
    ).rejects.toThrow(
      /Could not find McpAgent binding for MCP_OBJECT\. Did you update your wrangler configuration\?$/
    );
  });
});
