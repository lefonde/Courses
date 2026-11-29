# Independent first-question release review

Date: 29 November 2026. Author/integrator: Codex `/root`. Independent release reviewer: Codex `/root/release_scope_review`.

Request: “Publish the updated first-question page to the site so I can review it online.” Baseline: `56cb606b8294e69621cbd7c1079e1714ae8fa04a`. The review follows `AGENTS.md`, `COURSE_CONTENT_POLICY.md` version `2026-10-24.1`, and `DEVELOPMENT_PROTOCOL.md`.

Outcome: **the inspected public delta is limited to the requested first Advanced Algorithms sample and the integration needed to reach it**. No runtime or scope blocker was found. This is an online-review release, not approval of current-exam alignment or of the other course content.

## Exact public delta

The reviewer compared the release worktree to the published baseline, including added files rather than relying only on tracked-file diff output. Exactly seven existing public files change and three are added. SHA-256 below uses the repository's canonical CRLF-to-LF normalization for text.

| Path | Canonical SHA-256 |
| --- | --- |
| `docs/app.js` | `cc2e2c2bb414a856ae19e66e4509c8c87c47ece63b93aac743a9fba69a79246c` |
| `docs/course-manifests.js` | `c86f8dd5e0f75a757bc0a9361470e0c417192bb5b51d03506475dfaa7d2a9a70` |
| `docs/course-setup-ui.js` | `257a66097d81a3a39942c013606178fb72f4697c8c973e6d6d6bc28cf61b9713` |
| `docs/courses/advanced-algorithms/exam-prep.json` | `947accddea22e7a69a2383ed24798e02948f73b8aa3b4383a06a7e63f93b8164` |
| `docs/courses/advanced-algorithms/exam-problem-pages.json` | `65a5dc97bd07ecb2de6c364a1d53be18c83f032f5672abc1910f5124a7a7c167` |
| `docs/courses/advanced-algorithms/exam-problems/legacy-1.html` | `29db12cc2f68ba765edf63627bdef4d8b596a2a2fad31736c4ae8f3ff4e3a870` |
| `docs/courses/advanced-algorithms/notebooklm-legacy-1.txt` | `aa31a33beb4ca9d95cea1fc58c41255b8e34007e4bc72b7b38fee7032387ed50` |
| `docs/exam-problem-ui.js` | `844c2fd4094ef296d223599b7d9f000d4a2a43b3f907747af3e57eaa5a0be6c1` |
| `docs/exam-problem.css` | `7ce3bc5dbe8684a793ae5529d62f0b4cd2db911feed3a247cdbfdd384fba777d` |
| `docs/index.html` | `4b774b3b00773d6c4cfbce6d159f7b8c0841c923e2d690e18a0d98b306a7172a` |

## Scope and integration findings

- The shared multi-course foundation is already present in the baseline. This release only enables the Advanced Algorithms problem reader, supplies its manifest/body directory, and exposes the exact `legacy-1` sample link. The other 29 archived entries retain their existing content, status and absence of lesson links.
- The reader validates the selected course/offering, registered question and sample availability before fetching a body. Advanced Algorithms has no glossary, so it does not load the Random Algorithms definitions. Source links retain course-specific source IDs and PDF page locations.
- The first page contains the five matching navigation sections, complete preparation and main questions, graduated hints, hidden solutions, and four understanding checks. The seven disclosure IDs and `template-1` state version are preserved. The sample footer does not award completion. The legacy reader retains its ranking, glossary, learning action and numeric disclosure restoration.
- The new CSS is scoped to the sample presentation, with the notice class explicitly used by this reader. `index.html` changes only the five affected asset-version references.
- Unrelated `coin-long-runs` content and definitions are absent. The Random Algorithms question catalog, page manifest, reference reader and their ten-page tests match the baseline. Its extra glossary registration was excluded, and the renderer's unrelated `meta.hasHints` label option was restored to the baseline fixed label. That changes the renderer hash from the earlier source-review snapshot but leaves every sample educational string unchanged.
- The content manifest changes only the ten listed records; existing statuses are preserved and new records remain `needs-review`. No record is deleted. The source catalog retains its previous 41 entries and appends only the three supplied guide, lecture and booklet identities used by the sample.
- No source PDFs, personal progress, answer drafts, private source mappings or credentials are included in the public delta. Source references are metadata and browser-local links. The release copy of the independent source-review report replaces two local absolute paths with a course-relative location and the supplied draft's SHA-256. I compared those edits: source identities, findings and the reviewed HTML hash are unchanged. The development copy of that review remains intact.

## Verification performed by this reviewer

Read the runtime and test diffs, checked the ten public hashes, inspected the sample metadata and source-reference boundary, compared the content-manifest delta and source-catalog additions, and confirmed exclusion of unrelated Random Algorithms files. Ran the five focused suites for the course reader, app routing, course context, import metadata and preview server: **36 tests passed, zero failed**.

Also independently inspected the new 29-Nov publication validator and its negative tests. The implementation pins the new request, date, baseline, exact ten changed public paths and complete snapshot; rejects deletion, stale content/source-review hashes and moved publishing baselines; preserves prior statuses and unrelated evidence; and leaves the existing strict check and previous dated validators in place. No gate weakening was found. The final authorization JSON/hash and complete release check are the integrating author's subsequent verification step; they were not yet finalized when this record was written.

## Content review and remaining limits

The HTML hash exactly matches `course-content/advanced-legacy-1-notebooklm-independent-review.md`, whose independent reviewer inspected the original course sources. This release review checks identity and integration; it does not substitute for or claim to repeat that source-semantic review. Historical source fidelity remains distinct from current class/exam focus, which is unconfirmed and visibly disclosed. The page and its review records remain `needs-review`.

The browser checks recorded in `QUESTION_PAGE_TEMPLATE.md` were performed during the preceding local revision. This reviewer did not perform a learner walkthrough, new browser/accessibility checks or live deployment verification. The integrating author must run the final release checks and verify the deployed commit and live page. This record makes no claim that publication has already occurred.
