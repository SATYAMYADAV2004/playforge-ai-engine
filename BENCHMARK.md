# Playforge live Gemini benchmark

On 29 December 2026, the Playforge Evaluation Lab sent 100 requests to `gemini-2.5-flash`. The guided prompt with a response schema produced 43 structurally valid games in 50 attempts. The simple prompt produced 3 in 50. This is an **80 percentage point increase in valid games per attempt** in this run.

| Measure | Simple prompt | Guided prompt + schema |
|---|---:|---:|
| Requests | 50 | 50 |
| HTTP 503 errors | 2 | 6 |
| Responses received | 48 | 44 |
| Passed all six checks | 3 | 43 |
| Failed validation | 45 | 1 |
| Pass rate among received responses | 6.25% | 97.73% |
| Valid games per attempt | 6% | 86% |
| Approximate mean response time | 6.14 s | 4.91 s |

Of 50 pairs, 42 returned both responses. In those 42 pairs the simple prompt passed 3 times and the guided version passed 41 times. Provider errors affected different pairs and were retained in the per-attempt denominator.

## Batch evidence

Transcribed from the live results screen. Each fraction shows passes / received. Times are browser-measured means in milliseconds for received responses. Overall times weight the displayed rounded means by response counts.

| Batch | Pairs | Simple | ms | Guided | ms | HTTP 503 by arm and topic |
|---|---:|---:|---:|---:|---:|---|
| 1 | 3 | 0/3 | 8560 | 3/3 | 2686 | None |
| 2 | 8 | 0/8 | 6589 | 7/7 | 4867 | Guided Numbers |
| 3 | 8 | 1/8 | 6348 | 5/6 | 5734 | Guided Logic and Geography |
| 4 | 8 | 1/8 | 6959 | 8/8 | 4074 | None |
| 5 | 8 | 1/7 | 4572 | 7/7 | 6382 | Simple Logic, guided Patterns |
| 6 | 5 | 0/5 | 5379 | 4/4 | 5245 | Guided Space |
| 7 | 5 | 0/5 | 6973 | 5/5 | 4222 | None |
| 8 | 5 | 0/4 | 3993 | 4/4 | 5092 | Simple Logic, guided Science |

## What failed

All 45 rejected baseline responses failed the shape check, which requires a supported game type and difficulty plus a nonempty topic of at most 100 characters. Some also failed additional checks. The one rejected guided response failed the question length or type check on Words in batch 3. A shape failure alone does not identify which field was wrong.

## Reproduce and interpret

Use [Playforge Evaluation Lab](https://playforge-satyam-engine.beefymirth512.chatgpt.site/#lab) with Live Gemini after configuring your own key. Run 3, 8, 8, 8, 8, 5, 5 and 5 pairs. The [engine](dist/engine.js) uses temperature 0.3 and the same topic, game type and difficulty within each pair. The [runner](dist/app.js) sends the simple prompt first. Each batch takes the first N settings from Space, Patterns, Everyday objects, Science, Logic, Words, Geography and Numbers. This repeats eight settings across 50 pairs.

The six checks cover field validity, question length, distinct options, answer index range, explanation length and exact normalized question novelty within each arm and batch. Novelty resets between batches. No separate JSON parse rate, cross-batch duplicate rate, factual accuracy or engagement gain was established. Human review is still needed before releasing generated questions.

The guided arm changes both prompt wording and API schema enforcement. The simple prompt leaves the allowed field values underspecified. A follow-up should specify those values in both arms, vary schema enforcement independently and randomize order. Fixed order, provider availability and repeated topics limit generalization. Raw responses and credentials are excluded from this report.
