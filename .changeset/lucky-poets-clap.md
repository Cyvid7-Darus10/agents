---
"agents": patch
---

Improve the error thrown by `McpAgent.serve()` when the Durable Object binding is missing: it now lists the Durable Object bindings that exist in the environment and shows how to pass the `binding` option. `serve()` defaults to a binding named `MCP_OBJECT` and does not infer the binding from the class, so a name mismatch previously produced an error that gave no hint about the fix.
