# Rose global dashboard

Open Rose at http://127.0.0.1:18888/ and click GLOBAL, or say/type “Rose, show me the global situation.” Close with “Rose, close the dashboard.”

Commands include focus on India/Europe/Asia/Africa/Americas/Middle East/World, show earthquake updates, show weather, expand the news panel, explain this region, and summarize today's global developments. Country clicks focus the map and filter available source headlines. Regional tagging uses headline keywords and is approximate; no matching articles is explicitly shown.

Public sources: Natural Earth geography, BBC World RSS, USGS M2.5+ daily earthquake feed, Open-Meteo modelled weather for six cities, World Bank annual world GDP growth, and Frankfurter daily central-bank reference FX. Rates are delayed references rather than live stock quotes. News is refreshed every five minutes, earthquakes every minute, weather every ten minutes, FX every fifteen minutes, economy hourly. Open dashboards check cached feeds every minute. Timestamps and source links accompany feeds. Broadcast is the official Al Jazeera YouTube embed, loaded only on request; availability is broadcaster/region dependent.

Dashboard JavaScript and CSS load on demand. Closing removes dashboard listeners, timers, requests and broadcast iframe. Existing voice capture and OpenClaw tools remain in their original app. Structured actions are allowlisted. External headlines are rendered as text and passed only to a separate tool-free Gemini briefing request on the backend. Keys remain in the existing backend secret store.

Verification: command validation and cache/feed schema checks; live feeds populated; Gemini generated briefing; browser activation, India focus, news expansion and close restoration; ElevenLabs synthesized command audio was transcribed and recognized. Physical microphone permission/end-to-end spoken interaction still requires a check in the user's normal session. No existing conversations, keys or OpenClaw permissions were changed.
