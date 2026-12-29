# Playforge — AI Game Content Engine

**Satyam Yadav** · Independent portfolio project for the dubdub AI Engineer internship application. Not affiliated with dubdub.

Play trivia, logic puzzles and riddles in an original microgame feed; generate new games with Gemini, reject malformed content, and measure prompt quality with reproducible paired tests.

## Live benchmark

[Play the demo](https://playforge-satyam-engine.beefymirth512.chatgpt.site/) · [Read the benchmark](../BENCHMARK.md)

In 100 Gemini requests across eight repeated topic settings, the simple prompt produced 3 structurally valid games in 50 attempts. The guided prompt with schema enforcement produced 43 in 50. These counts include eight HTTP 503 failures across both arms. Factual accuracy was not assessed.

## Quick start

Requires Node.js 18 or newer; no dependencies, installation, database, or API key needed for the offline demo.

```sh
npm test
npm start
# open http://localhost:4173
```

The static `dist/` directory can also be served by GitHub Pages or a static hosting service. Open through HTTP rather than file:// because ES modules need a web origin.

## Live Gemini workflow

1. Obtain your own dedicated test key from [Google AI Studio](https://aistudio.google.com/apikey).
2. In Generate, enter the key and a model ID available to your account; check model access.
3. Choose topic, type, difficulty and prompt version. Request a game.
4. Review generated facts and automated checks, then add a passing game to the feed.
5. In Evaluation lab choose Live Gemini, select 3/5/8 paired topics, run and export the JSON. The key is not included in exports.
6. Clear the key afterwards and revoke it if exposed. Free tier and model availability vary.

The browser sends the entered key directly to Google's Gemini REST API over HTTPS using the x-goog-api-key header; the key lives only in page memory and is never persisted in localStorage or source. **This is a public, bring-your-own-key demo, not a production key management pattern.** Browser keys can be observed in devtools or by extensions. For public production use, route Gemini requests via an authenticated, rate-limited server with a secret environment variable and a restricted key. Never put a shared API secret in frontend source. Google reference: https://ai.google.dev/gemini-api/docs/structured-output and https://ai.google.dev/gemini-api/docs/api-key .

## Architecture

Interest + feedback → prompt builder → Gemini REST response → deterministic validation → human review → playable feed → local events → prompt preference hints.

- `dist/index.html`: app navigation and semantic interface
- `dist/styles.css`: responsive, original interface
- `dist/engine.js`: prompts, schema, validators, fixture dataset, metrics, REST client
- `dist/app.js`: navigation, swipe controls, answer/reaction capture, experiment runner, exports
- `tests/engine.test.mjs`: Node's built-in test suite
- `server.mjs`: local static server

## Evaluation methodology

Each pair uses exactly the same topic, type, difficulty, temperature (0.3), requested JSON fields and model. Baseline asks for a simple JSON game; improved includes explicit uniqueness/answer reasoning constraints and response schema enforcement. Feedback is disabled for paired evaluations. Novelty checks compare normalized exact question text separately for each strategy. Both modes use identical deterministic scoring: schema/domain, length, four distinct options, zero-based index, explanation bounds and exact novelty. A pass requires all six. A received but unparseable response fails checks. HTTP and timeout errors are separate from content quality. Pass rate = passed / received; report the number of attempts, errors, invalid and passed. Latency measured only on successful API responses. Exports contain raw provider text, parsed object, checks, latency, usage metadata when returned and timestamps. A small paired experiment is exploratory, not a statistically robust causal estimate. Factual answer verification and semantic duplicate detection require curated references or manual review. The validator does not infer correctness from prose.

### Evidence categories

- **Authored fixture:** 12 handcrafted games plus 8 paired test examples with deliberate defects in the baseline. The fixture test can demonstrate the validator catching errors; it cannot show an LLM improvement.
- **Live Gemini:** actual responses, measured checks and request latency, only after successful API calls. The benchmark reports live calls separately from mocked unit tests.
- **Browser interactions:** actual local interactions, no fabricated players or traffic. Accuracy uses submitted answers; skip events represent unplayed forward navigation. Latest vote per game counts toward visible totals. Local storage is per browser and can be reset/exported.
- **Test suite:** deterministic unit tests run with Node; tests do not establish factual accuracy or real network availability.

## Feedback iteration

An explicit like adds 3, dislike subtracts 3, skip subtracts 1, answer adds 1 to a topic score. The top three positive topics are included as preference hints when enabled for improved generation. This is a transparent heuristic, not a learned recommendation system. Do not infer engagement uplift from local usage.

## Next production steps

Server-side secret management and access controls; shared event store with consent/retention policy; reference-backed factual validation; semantic deduplication; safety checks; human review queues; rate limits; larger randomized experiment and engagement A/B testing. No automated publish of generated games.

## Reproduced offline checks

All 10 Node tests passed. The Gemini request test uses a mock response. All 12 starter games passed structural validation.

| Designed test set | Accepted | Rejected |
| --- | ---: | ---: |
| Baseline fixtures | 3 | 5 |
| Improved fixtures | 8 | 0 |

The five deliberately introduced errors were a duplicate choice, an invalid index, a short explanation, an unsupported game type and a missing choice. This exercise tests the validator only. See the live benchmark above for measured Gemini results.
