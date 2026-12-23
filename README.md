# Rose

A Windows desktop assistant for voice and text conversations, desktop control, document search and local workflows. Rose uses OpenClaw for agent tools, Gemini for reasoning and ElevenLabs for voice.

![The global dashboard in Rose](Rose-global-dashboard.jpg)

## Start on Windows

1. Install [Node.js 26.1 or newer in the 26.x series](https://nodejs.org/) with npm. Use Windows 11 x64 with Edge and Windows PowerShell.
2. [Download Rose](https://github.com/GourishettyPreetham/Rose/archive/refs/heads/main.zip) and extract the entire folder to a short, writable local path. Keep it there after setup.
3. Double-click **Start-Rose.cmd**. First launch installs OpenClaw 2026.11.6 and desktop dependencies locally, applies a Windows accessibility fix to that private runtime and creates a fresh workspace. Allow several minutes.
4. Enter your own Gemini and ElevenLabs keys in the local dialog. Cancel to explore the interface and local tools without paid calls. For Gemini alone, run `powershell -NoProfile -ExecutionPolicy Bypass -File .\Enter-Rose-Keys.ps1 -GeminiOnly` from the project folder. Restart the services after changing keys.

Open http://127.0.0.1:18888/ in Edge if the tab does not appear. Try opening the global dashboard or calculating 7 × 8 in Nexus. Use the same launcher next time.

## What runs locally

Rose starts two background Node processes on loopback ports 18789 and 18888. Close other OpenClaw or Rose instances before starting. Closing the tab leaves the services running. To stop them, use Task Manager's Details view with the Command line column and end only the Node processes for this folder's gateway and desktop server. Check Rose/state logs for startup problems.

The assistant can use your signed-in Edge profile, run commands and operate Windows. Run as a standard user on a trusted PC. Keep both ports private. Review requested actions and folder grants. The module approval controls do not sandbox the full OpenClaw agent.

Provider features send relevant prompts, audio and selected context to external services and can incur charges. Live dashboard feeds require internet access. Your keys are stored locally in Rose/state/.env. Never share your configured installation. The generated state and workspace are ignored by Git.

## Explore and test

- The eight modules are Nexus, Switch, Gravity, Recall, Flow, Cortex, Pulse and Sentinel. See [dashboard controls](Rose/GLOBAL-DASHBOARD.md) and [performance notes](Rose/PERFORMANCE-UPGRADE.md).
- After setup, run **node tests/offline.mjs** from this folder for the nine offline suites. Run **node tests/test-rose-mcp.mjs** with Rose running to check tool discovery and calculation. Other integration tests can use paid services or interact with your desktop.
- Native Windows helper source and executable are in Rose/desktop/expansion. Font licenses accompany the fonts. Historical rollback scripts and snapshots are for the original upgrade sequence. For a fresh installation use the current launcher.

![Speech controls](Rose-noise-protection.jpg)
![Performance monitor](Rose-performance-monitor.jpg)
