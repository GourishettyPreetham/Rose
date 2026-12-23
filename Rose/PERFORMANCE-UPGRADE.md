# Rose performance upgrade — 25 November 2026

Rose is still the existing vanilla JavaScript orb interface and Node HTTP server, backed by OpenClaw **2026.11.6**. The configured main model is **google/gemini-3.1-flash-lite**. ElevenLabs **Sarah**, voice ID `EXAVITQu4vr4xnSDxMaL`, **eleven_flash_v2_5**, voice settings, and 128 kbps MP3 output are preserved. The existing dashboard briefing model remains Gemini 4 Argon. Provider model identifiers were checked against the account's model APIs.

## Measured comparison

Same prompt before/after: “In two short sentences, explain artificial intelligence. Do not use tools.” Same configured Gemini model, same machine. Three observations per condition; these are small engineering samples, **not a stable production p95 or a guarantee**. The gateway was already running in both cases. The changed context path is part of the optimization.

| Observed stage | Before median / sample p95 | After median / sample p95 | n |
|---|---:|---:|---:|
| First visible conversation text | 11,180 / 23,637 ms | 865 / 1,002 ms | 3 each |
| Complete conversation reply | 11,449 / 23,831 ms | 927 / 1,084 ms | 3 each |
| ElevenLabs first audio byte | 198 / 291 ms | 202 / 270 ms | 3 each |
| Complete audio download | 302 / 419 ms | 327 / 400 ms | 3 each |

The conversation sample median improved **91.9%**. ElevenLabs network generation did not materially improve; the optimization is starting it earlier and playing before completion.

Additional observations:

- Browser voice test: playback began at **302 ms**, before its audio download completed at **380 ms** (one observation).
- A typed conversational request in voice mode began playback at **1,604 ms**, with the microphone active (one observation; excludes spoken-input/STT time).
- Local time command HTTP round trip: **1.07 ms median / 28.38 ms sample p95**, 10 observations. UI paint and speech are separate.
- Fresh UI server startup with the existing gateway still warm: **1,633 ms**, one observation. Warm health endpoint: **1.18 ms median / 2.17 ms sample p95**, 10 observations.
- Full OpenClaw two-tool test: **23,829 ms total**, two tool completions observed. This path remains substantially slower.
- Batch speech recognition had a **2,781 ms** observed request in this session. This and endpoint silence remain major voice-input delays.

Raw results are in the workspace's `work/performance-baseline.json`, `performance-after.json`, `performance-integration.json`, `performance-startup.json`, `performance-agent-path.json`, and `performance-live-monitor.json`. No prompts, credentials or private transcripts are stored in these performance reports.

## Architecture

1. **Local path:** complete-utterance allowlists handle dashboard actions, time, volume up/down/mute/unmute, collapse, silence and cancellation. Approved application launch shortcuts remain. Unknown or compound commands fall back to OpenClaw. The router never evaluates user-provided shell code.
2. **Conversation path:** a deliberately conservative allowlist identifies self-contained general knowledge and greetings. It uses the exact configured Gemini model via streaming, existing personality/user directives, relevant memory excerpts, and recent session history. Personal, current, ambiguous and action-oriented requests remain with OpenClaw. No global reasoning settings were changed. `performance-config.json` can disable this route.
3. **Agent path:** the existing persistent authenticated OpenClaw gateway/session, tools and permissions remain intact. Tool operations retain the existing confirmation policy. Tool-dependent answers are held for completion before speech, rather than voicing intermediate/unverified tool statements.
4. **Speech:** visible text is split into complete phrases; at most two ElevenLabs HTTP requests are prefetched. Subsequent requests include previous-text context for stitching. MediaSource plays MP3 chunks as they arrive, with an ordered queue and a complete-download fallback on unsupported browsers. No hidden reasoning or tool payloads are sent to speech.
5. **Interruptions:** audio activity is provisional and no longer cancels playback or model generation by itself. A usable final transcript must confirm an interruption. Protected interruptions are on by default: say “Rose” plus the request, or a clear stop/pause command. Empty transcripts, non-speech tags, unrelated background conversation and exact longer playback echoes are ignored. Accepted interruptions abort obsolete generation and retain the new request. Old run identifiers and stale async callbacks are ignored. Explicit silence suppresses further speech from that response. Audio aborts propagate to ElevenLabs fetches.
6. **Recognition:** existing batch Scribe v2 remains default. Audio-thread VAD uses approximately 160 ms sustained-speech confirmation and 650–850 ms endpoint silence, with noise adaptation and echo cancellation. Optional Scribe v2 realtime adds partial transcripts and manual commits using short-lived single-use tokens; it stays **off by default**, because continuous recognition can bill during idle listening. Its protocol handshake was verified without microphone audio.
7. **Dashboard:** shell renders before data; public feeds remain cached and concurrent. Briefings now stream and have a short public-data cache. Superseded or closed-dashboard briefing requests are cancelled. The original orb and restoration behavior remain.

Fast conversation exchanges are persisted using OpenClaw's supported `chat.inject` API as labelled synthetic entries containing both sides of the turn. Rose expands these back into user/assistant messages in its history view; the advanced OpenClaw UI may display the labelled entry. Existing conversations and memory files were not replaced.

## Monitoring, costs and security

Open **Settings → PERFORMANCE MONITOR**, or use `http://127.0.0.1:18888/?debug=1`. The panel shows numeric latency history, medians/sample p95, observed calls/token use, per-model direct Gemini usage, cache hits, UI-process CPU/RAM, and missing instrumentation explicitly. It can play/stop a fixed public voice test. Detailed UI polling runs only while the panel is open. Numeric observations are bounded and kept in memory; no transcript/credential logging was added.

Gemini and ElevenLabs remain the only providers. No paid service, Gemini Live, paid context cache or automatic higher-priced model was enabled. More overlapping TTS HTTP requests can occur, but text is not intentionally duplicated; ElevenLabs character consumption is counted. Only fixed non-sensitive acknowledgments are audio-cached in memory. Exact bills depend on plan, credits and provider accounting. Enter actual **per-model** rates in `desktop/performance-config.json` for direct Gemini estimates; unknown rates remain unknown. Estimates exclude OpenClaw's internal provider usage and ElevenLabs charges.

Credentials stay backend-only, with file-mtime cache invalidation for replacement keys/configuration. The server remains loopback-only and retains Host/Origin/custom-header guards. External public content remains text/data in a separate tool-free briefing call. No OpenClaw core files, security settings, agent permissions, voice identity, existing main model, or reasoning defaults were changed by this upgrade.

## Verification and limits

Passed: noise-guard tests covering empty transcripts, background conversation, synthetic loud transients, repeated keyboard-like clicks and playback echoes; the actual client microphone/transcription callback flow with mocked audio/network confirmed zero cancellations for noise and one cancellation for an addressed command; syntax checks; strict router/ambiguity tests; CRLF/chunked Gemini stream parsing; hidden-thought exclusion; sentence ordering and long responses; bounded prefetch; simulated Gemini/ElevenLabs failures; cancellation during slow streams; VAD/PCM conversion; local-command validation and cross-origin rejection; server health after audio abort; real feed schemas/cache; streamed/cached briefings; ElevenLabs synthesized audio → transcription → recognized dashboard command; realtime protocol handshake; browser audio playback; microphone active during voice response; text-mode silence; dashboard activation/restoration; fast-turn history persistence; and the full two-tool agent test. The volume helper was compiled without changing your current volume during testing.

Not claimed: a long production soak test, a statistically stable p95, controlled provider cold starts, subjective voice-quality scoring, or a physical spoken barge-in/acoustic test. OpenClaw's internal prompt assembly, memory retrieval and exact provider TTFT/billing are not separately exposed over the current gateway. The monitor reports these as unavailable rather than guessing; it does measure direct-path context/memory/prompt preparation and agent/tool boundaries.

The main remaining bottlenecks are batch STT, silence endpointing, and complex OpenClaw tool/reasoning runs. Noise-safe interruption waits for recognized speech, which trades immediate energy-triggered cancellation for fewer false interruptions; real-time recognition can provide provisional recognized-word feedback sooner. Explicit UI Stop remains immediate. Background speech containing the wake word or an actual stop command can still be mistaken for an instruction; no speaker biometrics are enrolled. The optional realtime recognition setting can address the first, with the stated usage tradeoff. Broader fast-route coverage should be added only with appropriate intent and memory tests.

## Modified application files

- Updated `desktop/server.mjs`, `public/app.js`, `public/dashboard-commands.js`, `public/voice-worklet.js`.
- Added `desktop/gemini-stream.mjs`, `performance.mjs`, `performance-config.json`, `Volume.ps1`.
- Added `public/command-router.js`, `streaming-speech.js`, `realtime-recognition.js`, `performance-panel.js`, `speech-guard.js`.
- Added `Rose/Rollback-Performance.ps1` and this report. Test/benchmark scripts live in `work/`.

## Rollback

The pre-upgrade code is in `Rose/rollback/performance-20261124-235836/desktop`.

Run `powershell -NoProfile -File ".\Rose\Rollback-Performance.ps1"`, then reload Rose's Edge tab. This stops only Rose's UI server, restores the previous application entry points and restarts it. It does not overwrite conversations, keys, workspace memory or OpenClaw settings. New unused modules may remain on disk. The rollback script was syntax-checked; executing it would undo the installed upgrade and was intentionally not part of the live test.

Supported API references: [Gemini streaming](https://aistudio.google.com/api-reference/generate-content), [model discovery](https://aistudio.google.com/api-reference/models), [ElevenLabs streaming](https://elevenlabs.io/docs/eleven-api/guides/how-to/websockets/realtime-tts), [realtime recognition](https://elevenlabs.io/docs/api-reference/speech-to-text/v-1-speech-to-text-realtime).
