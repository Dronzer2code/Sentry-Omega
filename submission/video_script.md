# Demo video: recording and edit script

**Target:** 75–80 s, 1920×1080, 30 fps, MP4 (H.264). Upload to YouTube as Unlisted or Public, then paste the link into `submission/post.md` (the `{{PENDING: public narrated demo URL}}` line).

**Style reference:** the Wix example in ContentBeta's "8 Best Demo Video Examples" (YouTube `xJDAOZRzQQ4`, 1:54–2:54). The brief below describes that type of SaaS product demo: bright, fast and UI-first. Check it against the clip itself before editing.

---

## 1. Style brief (give this to the AI video maker first)

```
STYLE: Modern SaaS product demo, Wix-style. Bright, clean, confident, fast.
LENGTH: 78 seconds, 9 scenes. Cut on the music beat.
BACKGROUND: Soft gradient canvas (off-white #F7F7FB to pale lavender #ECE9FF). Screen recordings
  never fill the frame edge-to-edge: place them inside a floating rounded browser mockup
  (12 px radius, soft drop shadow, light 3D tilt of 4–8° that eases flat as each scene starts).
CAMERA: Every screen recording gets smooth punch-in zooms (ease-in-out, 0.4–0.6 s) to the exact
  UI element being talked about, then pulls back out. Never static for more than 2 s.
CURSOR: Enlarged cursor with a soft highlight ring; a click ripple on every click.
TYPOGRAPHY: Bold geometric sans (Inter / Poppins / Satoshi). Kinetic text: words slide up and
  fade in one at a time, 2–5 words per card. Key numbers count up.
COLOR CODING: Leak/bad = red #E5484D. Fix/good = green #30A46C. Sentry purple #6C5FC7 for
  Sentry UI callouts. Neutral text #1C1B22.
CALLOUTS: Rounded pill labels with an arrow pointing at the UI element; outline-box highlights
  that draw on (stroke animation 0.3 s) around important values.
TRANSITIONS: Mostly hard cuts on the beat. Use a "zoom-through" (push into a UI element, it fills
  the frame, it becomes the next scene) twice; a quick whip-pan once; a glitch flicker only on the
  leak reveal. No dissolves, no star wipes.
MUSIC: Upbeat modern electronic / lo-fi pop, 110–120 BPM, royalty-free. Duck to 20% under voice.
  The beat drops out (half-second silence) at the leak reveal, then returns.
SFX: Soft whoosh on transitions, UI click ticks, a low "thud" on the leak reveal, a bright
  "ding" on the fix.
VOICE: Calm, confident, first person, slightly conversational. ~150 words per minute.
CAPTIONS: Burned-in captions, bottom center, 2 lines max, white text on 60% black pill.
```

---

## 2. What you record (raw clips)

**Before every recording:**
- Browser at 1920×1080, zoom 125%, bookmarks bar hidden, extensions hidden. Use an incognito window that's signed in to Sentry only.
- Never show `.env`, a terminal with keys, or the Sentry token page. All the data is synthetic.
- Move the mouse slowly and pause for 1 s on each thing you click. The editor will speed it up later.
- Record each clip 3–5 s longer at both ends than you need.
- Tool: OBS or Windows Game Bar (Win+Alt+R), 30 fps.

| Clip | What to record | How |
|---|---|---|
| **R1** v2 leak chat | Two browser windows side by side. Left: C-001 · Ada Vale. Right: C-002 · Ben Grove. | In PowerShell at the repo root:<br>`$env:OMEGA_VARIANT='v2-cache'; $env:GROQ_MODEL='openai/gpt-oss-120b'; $env:SENTRY_ENVIRONMENT='video-v2-1'; uv run uvicorn omega.api:app --port 8000`<br>Open `http://127.0.0.1:8000/` twice and snap the windows left and right. Left types **Where is my order?** and waits for the answer. Right types **where's my order?** Hold on both answers for 4 s. The right answer must show the **cache hit · ~7 ms · 0 tokens** badges and ORD-1001 / ORD-1002. Stop the server with Ctrl+C. |
| **R2** v3 fixed chat | Same layout, scoped version. | `$env:OMEGA_VARIANT='v3-scoped'; $env:SENTRY_ENVIRONMENT='video-v3-1'; uv run uvicorn omega.api:app --port 8000`<br>Reload both windows, pick the same customers and ask the same questions in the same order. The right answer should show **agent run** and Ben's own orders (ORD-1003…). Stop the server. |
| **R3** leak trace | Sentry trace of the leaked turn. | Open `https://subarnas-org.sentry.io/explore/traces/trace/19b891f0cdbe4af28cd10e3430a8a95c/` and expand **All spans**. Slowly click the `cache.get` span and show `cache.hit = true` and the source customer **C-001**. Then click the `omega.provenance` span and show **tenant.crossed = true**. Scroll the waterfall to show there's **no gen_ai.chat** and **no execute_tool**. |
| **R4** normal trace (contrast) | A normal agent turn with model and tool calls. | Open `https://subarnas-org.sentry.io/explore/traces/trace/2f2a10955bee4951a4b94ebde45ace98/`. Expand the spans and hover over `gen_ai.chat` (tokens, cost) and `gen_ai.execute_tool lookup_orders`. 8 s is enough. |
| **R5** Conversations | The leaked answer inside the conversation view. | **Explore → Agents → Conversations**. Search `leakdemo-v2-cache-1a9b2c-C-002`, open it, and show the message with 0 tokens. |
| **R6** dashboard | The dashboard broken down by release. | `https://subarnas-org.sentry.io/dashboard/11144349/`, last 7 days. Pan slowly across the widgets: **tenant.crossed by release**, **cache hit/miss**, **cost**, **tokens**. |
| **R7** monitor | The alert that guards the fix. | **Alerts / Monitors** → open the monitor on `tenant.crossed`. Show the query `tags[tenant.crossed,boolean]:true` and the threshold. |
| **R8** code | The one-line fix. | In VS Code (dark theme, font 20), open `src/omega/cache.py` and scroll to the namespace line that includes the customer id. Hold for 5 s. *(Or let the AI tool render this as an animated code card; see scene 7.)* |
| **R9** broken tool call *(optional)* | The rejected tool call. | Open `https://subarnas-org.sentry.io/explore/traces/trace/3a0b55d38e89400b9c999bd685e40078/` and click the red `gen_ai.chat` span to show the 400 error. There's no tool span under it. |
| **VO** | Narration. | Read section 3 into a phone or headset mic in a quiet room, one scene per take. Or use an AI voice (ElevenLabs etc.) from the same lines. |

---

## 3. Shot-by-shot script

| # | Time | Visual (source) | Edit and animation | On-screen text | Voice-over | Sound |
|---|---|---|---|---|---|---|
| 1 | 0:00–0:06 | Black, then gradient canvas | Kinetic text slams in word by word, on the beat. On "wrong customer" a red glitch flicker hits the text. | **7 ms.** → **0 tokens.** → **Wrong customer.** | "My support agent answered in seven milliseconds, used zero tokens… and sent a customer someone else's orders." | Music starts; thud on "wrong" |
| 2 | 0:06–0:12 | Title card with the floating R4 mockup tilting in | The R4 browser mockup flies in from below, tilted 8°, then settles flat. A purple "Sentry Agent Tracing" pill pops in. | **Omega Desk** · traced with **Sentry Agent Tracing** | "I built Omega Desk, a support agent, and traced every model call, tool call and token with Sentry." | Whoosh |
| 3 | 0:12–0:22 | R1, left window only (crop to the left half, then widen) | Punch in on Ada's question, then on the answer. A green box draws around ORD-1001 / ORD-1002. Pill label: "Ada's orders". | **v2: semantic cache** (top-left chip) | "To save tokens, version two caches answers. Ada asks where her order is. She gets her two orders." | Typing ticks |
| 4 | 0:22–0:32 | R1, widen to both windows | Hard cut on the beat. Ben's question types out. When the answer lands, **freeze frame for 0.5 s**, the music drops, and the right answer flashes red. Zoom into the badges: **cache hit · 7 ms · 0 tokens**. Red arrows link both windows' ORD-1001. | **Ben got Ada's orders.** | "Ben asks almost the same thing. Seven milliseconds. Zero tokens. Ada's orders." | Silence, then thud |
| 5 | 0:32–0:46 | Zoom-through: push into Ben's answer → R3 (Sentry trace) | Waterfall slides in. Highlight 1: the `cache.get` row glows purple, label "hit from C-001". Highlight 2: `tenant.crossed = true` pops in red. Highlight 3: a dashed empty slot labelled "no model call · no tool call" where `gen_ai.chat` would be. 1.5 s split-screen flash of R4 (a normal trace full of spans) for contrast. | **No model. No tool. No error.** | "Sentry showed why. The answer came straight from Ada's cache entry. No model call, no tool call, so no ownership check and no error to alert on. At first even the AI views missed it, so I record cache-served turns as an agent span with zero tokens." | Whoosh in; soft ticks on each highlight |
| 6 | 0:46–0:54 | R6 (dashboard), plus R5 for 2 s | Pan across the dashboard. Animated stat cards rise over it: **−46% cost** (green, counts up) next to **15% of replies leaked** (red, counts up). Quick 2 s cut to R5 Conversations with the 0-token message boxed. | **Looked 46% cheaper.** / **Leaked on 15% of turns.** | "On a cost dashboard, version two looked 46% cheaper. Broken down by release, it leaked on fifteen percent of turns." | Two counter tick-ups |
| 7 | 0:54–1:06 | R8 code card → R2 (v3 chat) | An animated code card types the namespace line, with the customer id highlighted in green. Whip-pan to R2. Ben's answer now shows **agent run** and his own orders, and a green box draws on. Three green check pills stack in: "cache per customer", "only public answers cached", "every order checked against tool evidence". | **v3: scoped cache** | "Version three keeps the customer id outside the embedding, caches only public answers, and checks every order id in a reply against that customer's own tool results." | Ding on the green box |
| 8 | 1:06–1:14 | R7 monitor, then an animated results table | Monitor rule slides in with the query boxed. It cuts to a clean animated 3-column table that builds row by row: **Leaks 0 / 3 / 0**, **Tokens/turn 982 / 364 / 846**. The v2 column tints red, v3 green. Optional 1.5 s flash of R9 with the label "broken tool call: caught too". | **0 leaks.** **22% of the savings kept.** | "Zero leaks, and a Sentry monitor fires if a reply ever crosses customers again. The honest price: I kept only twenty-two percent of the savings." | Ding |
| 9 | 1:14–1:20 | Gradient end card | Logo-style title. GitHub link and DEV handle slide up. Small "#sentrychallenge" chip. | **Cache the answer, not the customer.** · github.com/Dronzer2code/Sentry-Omega · dev.to/dronzer2code | "Cache the answer — not the customer." | Music resolves |

**Total VO is about 190 words, roughly 76 s at a relaxed pace.** If it runs long, cut the last sentence of scene 5 first.

---

## 4. Cuts, edits and animation glossary (for an editor or AI tool)

- **Hard cut on beat:** change the shot exactly on a music downbeat. It's the default between scenes.
- **Punch-in zoom:** scale the screen recording 100% → 160–220% toward one UI element, ease-in-out, 0.5 s. Hold, then ease back out.
- **Zoom-through:** keep zooming into an element until it fills the frame, then cut to the next scene, which starts zoomed in and eases out. Use it for scenes 4→5 and 7→8.
- **Whip-pan:** a 0.25 s horizontal motion-blurred slide between two clips (scene 7).
- **Freeze frame:** hold one frame for 0.5 s at the leak reveal (scene 4).
- **Glitch flicker:** 3–4 frames of RGB split and offset (scene 1, and optionally at the scene 4 reveal). Use it nowhere else.
- **Draw-on box:** a rounded rectangle whose stroke animates around a value in 0.3 s. Red for leaks, green for fixes, purple for Sentry fields.
- **Pill callout:** a rounded label with a small arrow, scaling in from 80% with a slight overshoot.
- **Counter:** a number animates from 0 to its value in 0.6 s (stat cards in scene 6).
- **3D tilt settle:** the browser mockup enters rotated 8° on the Y axis and settles flat over 0.6 s.
- **Speed ramp:** play waiting time in recordings (model thinking, page loads) at 4–8×. Never speed up the 7 ms / 0 tokens badge moment.
- **Audio ducking:** music at 100% without voice and 20% under voice.

---

## 5. Prompt for the AI video maker (paste as-is)

```yaml
project: "Omega Desk — Sentry Agent Tracing demo"
format: {resolution: 1920x1080, fps: 30, duration_seconds: 80, aspect: "16:9"}
style: >
  Wix-style modern SaaS product demo. Soft off-white to lavender gradient background.
  Screen recordings inside floating rounded browser mockups with soft shadow and slight 3D tilt
  that settles flat. Smooth punch-in zooms to UI elements. Kinetic bold sans-serif text (Inter).
  Red #E5484D = leak, green #30A46C = fix, purple #6C5FC7 = Sentry. Hard cuts on the beat.
music: "upbeat modern electronic, 115 BPM, royalty-free; duck to 20% under voice; drop out for 0.5 s at scene 4 reveal"
voice: "calm confident first-person male/female narrator, ~150 wpm"
captions: "burned-in, bottom center, white on 60% black pill"
scenes:
  - id: 1
    duration: 6
    visual: "Black to gradient. Kinetic text, one phrase per beat: '7 ms.' '0 tokens.' 'Wrong customer.' Red glitch on the last phrase."
    voiceover: "My support agent answered in seven milliseconds, used zero tokens… and sent a customer someone else's orders."
  - id: 2
    duration: 6
    clip: R4
    visual: "Browser mockup with clip R4 flies in tilted, settles flat. Title 'Omega Desk' and purple pill 'Sentry Agent Tracing'."
    voiceover: "I built Omega Desk, a support agent, and traced every model call, tool call and token with Sentry."
  - id: 3
    duration: 10
    clip: R1 (left half)
    visual: "Punch-in on Ada's question then answer. Green draw-on box around ORD-1001 and ORD-1002, pill 'Ada's orders'. Chip 'v2: semantic cache'."
    voiceover: "To save tokens, version two caches answers. Ada asks where her order is. She gets her two orders."
  - id: 4
    duration: 10
    clip: R1 (both windows)
    visual: "Ben's question types. On the answer: freeze 0.5 s, music drops, answer flashes red. Zoom to badges 'cache hit · 7 ms · 0 tokens'. Red arrows link the same order IDs in both windows. Text 'Ben got Ada's orders.'"
    voiceover: "Ben asks almost the same thing. Seven milliseconds. Zero tokens. Ada's orders."
  - id: 5
    duration: 14
    clip: R3, with a 1.5 s flash of R4
    transition_in: zoom-through
    visual: "Sentry trace waterfall. Highlight cache.get row purple with label 'hit from C-001'; pop 'tenant.crossed = true' in red; dashed empty slot labelled 'no model call · no tool call'. Brief split-screen flash of a normal trace R4. Text 'No model. No tool. No error.'"
    voiceover: "Sentry showed why. The answer came straight from Ada's cache entry. No model call, no tool call, so no ownership check and no error to alert on. At first even the AI views missed it, so I record cache-served turns as an agent span with zero tokens."
  - id: 6
    duration: 8
    clip: R6, plus 2 s of R5
    visual: "Pan across the dashboard. Stat cards count up: green '−46% cost' beside red '15% of replies leaked'. 2 s cut to the Conversations view with the 0-token message boxed."
    voiceover: "On a cost dashboard, version two looked 46% cheaper. Broken down by release, it leaked on fifteen percent of turns."
  - id: 7
    duration: 12
    clip: R8 then R2
    visual: "Animated dark code card types the cache namespace line, customer id highlighted green. Whip-pan to clip R2: Ben's answer shows 'agent run' and his own orders, green box. Three green check pills stack: 'cache per customer', 'only public answers cached', 'every order checked against tool evidence'. Chip 'v3: scoped cache'."
    voiceover: "Version three keeps the customer id outside the embedding, caches only public answers, and checks every order id in a reply against that customer's own tool results."
  - id: 8
    duration: 8
    clip: R7, then a generated table (optional 1.5 s flash of R9)
    visual: "Monitor rule slides in, query boxed. Animated table builds row by row — columns v1 / v2 / v3; 'Leaks 0 / 3 / 0'; 'Tokens per turn 982 / 364 / 846'; v2 column tinted red, v3 green. Text '0 leaks. 22% of the savings kept.'"
    voiceover: "Zero leaks, and a Sentry monitor fires if a reply ever crosses customers again. The honest price: I kept only twenty-two percent of the savings."
  - id: 9
    duration: 6
    visual: "Gradient end card. 'Cache the answer, not the customer.' Below: github.com/Dronzer2code/Sentry-Omega · dev.to/dronzer2code · chip '#sentrychallenge'."
    voiceover: "Cache the answer — not the customer."
```

---

## 6. Before you export

- [ ] Every number on screen matches `evidence/results.md`: 7 ms, 0 tokens, 46%, 15%, 0 / 3 / 0, 982 / 364 / 846, 22%.
- [ ] Freeze-frame and blur anything that isn't synthetic: no `.env`, no keys, no email inbox, no personal tabs.
- [ ] The chat badges in R1 really show **cache hit** and **0 tokens**. If a take doesn't, record it again; never fake a badge in the edit.
- [ ] Captions are spelled correctly: "Sentry", "gen_ai.chat", "tenant.crossed".
- [ ] Export MP4 H.264 1080p30 and upload to YouTube. Send me the link and I'll put it into the post.
