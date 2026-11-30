# Idea: LLM features

Let owners configure an LLM API key and use a model to read, create, and update their recipes. Nothing here is implemented. It's independent of the self-hosting work and can ship on Cloudflare alone.

## Why it fits

- The API is small CRUD (recipes, tags, ideas, shopping list), so each endpoint maps cleanly to a tool.
- The useful jobs are tedious ones: turn pasted text, a URL, or a photo into structured fields; auto-tag; scale or convert units; suggest substitutions; build a shopping list from a few recipes.
- Recipes aren't sensitive. The API key is the secret that matters.

## Where to start

1. **Narrow features.** An "import from text, URL, or photo" button and an "auto-tag" action. Each is a single LLM call with structured output. No agent loop, no tool-calling surface. Most of the value for a fraction of the risk. Build the import first and see whether anyone wants more.
2. **Chat with tools, later.** Tools for search, read, create, and update. Writes show as a diff the user approves before they apply.
3. **MCP server as an alternative to in-app chat.** Expose the existing API over MCP so people use a client they already have. No UI to build and no keys to store. May be the best fit for a self-hosted open source app.

## Things to get right

- **Key storage.** Keep the key in a server env var and make the calls from the Worker or Node server. A browser-held key only makes sense for a single owner, and any XSS exposes it. Don't put a key into a shared Cloudflare-hosted instance unless it's owner-only.
- **Prompt injection.** Imported recipes and web pages are untrusted text, and a malicious page could instruct the model to delete things. Leave deletes out of the tool set (use the existing `archived` flag for soft delete), require approval for writes, and run the editor check on every call.
- **Cost and abuse.** Put the endpoint behind `isEditor`, rate limit it, and cap tokens per request.
- **Provider lock-in.** Hide the provider behind a small interface so people can use OpenAI-compatible or local models such as Ollama.
- **Demo build.** The browser-only demo has no backend, so leave LLM features out of it.

## Touchpoints with the self-hosting plan

- The Node entry's env handling needs to carry the key and provider settings.
- The endpoint relies on the pluggable `isEditor` check.

Neither changes the self-hosting steps.
