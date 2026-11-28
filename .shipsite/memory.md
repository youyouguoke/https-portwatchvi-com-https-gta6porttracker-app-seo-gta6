# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
- 2026-11-27 · 本项目的全部执行环节使用已连接的 GLM（智谱 zai-coding-cn）账号；Kimi Coding 套餐只接受从老板自己电脑发出的调用，云端直接调用会失败，不要再把执行环节切回 kimi-coding。 — owner's words: "用GLM" — why: 老板明确指示「用GLM」；此前 Kimi 云端调用反复导致文案环节停下。 (from dijiang:turn_90799e614ac043e290e8)

## Never do
_(none yet)_

## Product decisions
_(none yet)_

## Open issues
- 2026-11-28 · 手机 390 上工具必须在上半屏（标题→两行导语→工具），工具站正文不得低于 16px，控件按压态必须与 rest 明显不同、输入框边框 ≥3:1。 — why: 首页渲染 measured_broken 实测：搜索框起于 1195px、正文 13px、chip 按压态与 rest 相同、输入框边框 1.3:1，均判 blocking。 (from run_174209bb-bf3-design)

## Lessons
- 2026-11-28 · The phone (≤430px) header nav lives behind a Menu toggle, not a wrapped row: .menu-btn pill (display:none ≥431px, hover/active mirror .theme-btn) + menuOpen state in SiteChrome.tsx (SSR renders closed), nav id="primary-n — why: Six approved nav labels cannot share one readable row at 375px; run_qa_checks failed chrome:nav:missing-mobile on all 9 pages until the drawer (globals.css ≤430px block) landed; verified overflow-free 320–1440 on the built page, run_qa_checks pages passed. (from run_aee1fe0e-cfb)
- 2026-11-28 · Page titles live in two places that must stay in sync: content/<key>.json "title" (wins at render: PageRenderer pageTitle = content.title || route.title) and the route "title" in lib/site-config.json (feeds fallbacks/llm — why: run_dee2a805-643: /can-i-run-it/ failed with target keyword "can my pc run gta 6" missing from the title; both files now read "Can My PC Run GTA 6? Port Requirements & Tests | GTA 6 Port Radar" — keep them in sync on any later edit. (from run_aee1fe0e-cfb)
- 2026-11-28 · The build check's add_page_link_missing gate counts a link rendered in the target page's own body copy (a markdown sentence in content/<key>.json); related-pages quiet-link rows in the page component and header/footer na — why: run_dee2a805-643: the /pc-release-date/ build check failed add_page_link_missing for /can-i-run-it/ and /is-it-safe/ even though both page components had quiet-link rows; one in-copy markdown sentence per content file cleared it on the next check. (from run_aee1fe0e-cfb)
- 2026-11-28 · jtbd-e2e "core tool output could not be measured" on board-search failed 3 QA runs including AFTER the spec's telemetry was made truthful (was "task-start"/"task-complete" — hyphens the Worker's own validation rejects, 4 — why: The QA harness source is not on the runner machine (runtime is platform-side), so its measurement criterion is unobservable from the repo; every derivable requirement of the capability contract is satisfied. Next run: ask QA for the harness's measurement trans (from run_dee2a805-643)
- 2026-11-28 · The ≤430px phone header can no longer hold all nav labels in one nowrap row: it hides .brand .brand-name, moves the theme button beside the brand (order:2), and wraps the nav links onto their own full-width centered row  — why: Earlier lesson said the row held four links sized by tighter padding/gap; a fifth label can't fit any readable single row. Re-measured scrollWidth overflow-free at 390/360/320 on the built page; quick_check full and run_build_check passed with the wrap. (from run_dee2a805-643)
- 2026-11-28 · QA's jtbd-e2e check measures a tool capability against its spec in lib/site-config.json `capabilities[]`: a capability with no `jtbd` line and no truthful `acceptance` samples fails as "core tool output could not be meas — why: Adding /is-it-safe/ surfaced the pre-existing gap on the board-search capability; adding jtbd (212 chars) plus two verified samples (query "CGBJ" → "1 of 8 projects shown", "ZETTROX" → the unconfirmed row) and renaming the input attribute cleared the line on t (from run_771ab248-aff)
- 2026-11-28 · The 390px header now fits four nav links (Tracker, Projects, Is it safe?, Contact) + theme button: the ≤430px block hides .brand .brand-name and a ≤380px block shrinks nav-link padding to 6px and nav gap to 2px; measured — why: Adding the fourth nav item re-created the overflow trap from the earlier lesson; measured scrollWidth with a Playwright script on the built page at 390/380/360 before shipping. (from run_771ab248-aff)
- 2026-11-28 · The add-page internal-link gate (add_page_link_missing) counts only links rendered in the page's own approved copy — a section in the sibling page's content/*.json (a "Related pages" section) — not links added in the sib — why: Adding /is-it-safe/: run 1's build check failed both /projects/ and /methodology/ with component-only links; adding an in-copy related-pages section to content/projects.json and content/methodology.json made the next check pass. (from run_771ab248-aff)
- 2026-11-28 · The 390px header is one nowrap row sized to Tracker+Projects+Contact+theme with no slack: adding a nav item overflows every page (bar-right 419px > 390). The ≤430px block in app/globals.css hides .brand .brand-name so on — why: Adding Projects to config.nav caused 12 blocking mobile-overflow violations in quick_check; hiding brand-name measured past390: [] on every checked page. (from run_46b06934-fed)
- 2026-11-28 · A page's stored title must carry the h1's target keyword: the gate's content-keyword-placement check derives the keyword from the page h1 and requires it in the rendered <title>. PageRenderer renders content.title || rou — why: Turn 5 run_build_check failed /methodology/:content-keyword-placement: title "GTA 6 Port Verification Methodology | GTA 6 Port Radar" lacked h1 "How We Track GTA 6 PC Port Progress"; "How We Track GTA 6 PC Port Progress: Verification Methodology | GTA 6 Port R (from run_46b06934-fed)
- 2026-11-28 · Content-page fields that hold markdown ("[label](/path/)", **bold**) must render through mdInline (components/native/Prose.tsx) — printing approved copy as a bare expression fails the gate's js_admission_violation:raw_co — why: Turn 2's run_build_check failed exactly this way on MethodologyPage heroText ([Submit a correction](/contact/) rendered as visible brackets); switching it to mdInline made the check pass. (from run_57952c9f-db5)
- 2026-11-28 · check_design 的 visual_recipe.css 里 CSS url() 带双引号会把解析打碎：写 url(/images/...) 或 SVG url(#id) 时不加引号。 — why: 上一回合两次 check_design 失败均由此引起，修复后通过。 (from run_174209bb-bf3-design)
