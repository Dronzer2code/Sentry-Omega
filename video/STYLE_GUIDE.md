# v3 film style guide (dark premium SaaS launch film, 1920x1080, 30 fps)
Sources: Emil Kowalski animation standards, Linear UI redesign notes, Stripe front-end blog, School of Motion, Open Design easing/launch-story posts, Remotion spring docs.

TYPE: Geist (600/400) for headlines+UI, Geist Mono for labels/data, Instrument Serif italic for ONE accent word per scene at most.
Headline 96–120px, tracking -0.04em, lh 1.02. Subhead 30px, -0.01em, lh 1.35, ~60% white. Mono label 15–18px UPPERCASE +0.08–0.14em, ~40% white.
Entrance = line-mask reveal (ProKit <Lines>): translateY(105%)→0 over 18–22f, ease (0.23,1,0.32,1), lines stagger 3–4f. Per-word: opacity/blur 8→0/y 12→0 over 14f, 2f stagger. Per-char only on one hero word/number.
Hold ≈ 1 s + 0.3 s/word fully legible. Exits 8–10f (opacity→0, y -8, blur 4) or hard cut on beat.

UI: rebuild UI in React with real data (never screenshots as hero). 3D tilt perspective ~2200, rotateX 10°, rotateY -14° settling to 0 over ~45f. Camera drift scale 1.00→1.05; feature push-in 1→1.8 over ~27f; camera still while UI acts, moves after.
Focus: dim surroundings to 40% + 3px blur, or ProKit <Spotlight>. Highlights WITHOUT pills (radius 0–4px): underline draw (12f), row focus (4% white fill + 2px accent rule on left), <Annotation> leader line + mono label, <Brackets> corner ticks, counting numbers.
Cursor (<Cursor>): arced ease-in-out 18–24f, press scale 0.9 for 4f, no overshoot.

LAYOUT: 12-col grid, 120px outer margins, 24px gutters; left-align type (center only hero/CTA); one idea per frame (≤1 headline + 1 UI object + 1 callout); 40–60% negative space; UI text ≥18px; keep everything above y=930 (captions live at bottom).

COLOR: bg #08080A, surface #0F0F12/#16161A, hairlines rgba(255,255,255,.06–.16), text 100/62/40% white. ONE accent lime #D4FF3A on ≤5% of pixels; semantic red #FF4D57 ONLY for the leak moment. Glow: radial accent ~15% behind hero UI. 1px top specular edge. Light sweep (<Sheen>) max once per shot. Grain 3–6%, vignette ~25%.

EASING (30fps): UI enter (0.23,1,0.32,1) 15–24f; moves/morphs (0.77,0,0.175,1) 18–30f; camera (0.65,0,0.35,1) 30–60f; springs {damping:200} (no bounce), overshootClamping for numbers/cursor; never ease-in on entries; never linear on UI (linear only for slow drift).
Shots 60–120f; each: in → hold ≥30f → cut. Type and UI never animate at the same moment.

TRANSITIONS: hard cut on beat (~70%); match cut; shared-element morph (x,y,w,h,radius); zoom-through into an element; clip-path wipe with hairline edge (18f); 8–10f blur-crossfade. NOT: cube/spin, page curl, star wipe, whip-pan on every cut, zoom-blur flashes; RGB glitch at most once (the leak).

DON'TS: pill/capsule badges; stacked drop shadows (use 1px border + top highlight); bounce everywhere; scale(0) pop-ins (start ≥0.94); 2nd accent/rainbow; centering everything; emoji/stock icons; static holds >3 s (keep 1–2% drift); typewriter everywhere; blurry screenshots; long fades on every cut; animating everything at once.
