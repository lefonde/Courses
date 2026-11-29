# Exam preparation page template

29 November 2026 · Local sample for Advanced Algorithms question `legacy-1`

The user requested a reusable, full reading page modeled on Random Algorithms, with the first Advanced Algorithms question as the only filled sample. The outcome to validate is that the learner can understand the question, try a smaller preparation question, reveal its answer, attempt the full question, open graduated hints or its complete solution, and check their understanding. Further page content will come from NotebookLM.

This is a repository page template, integrated into the existing site. It uses the same RTL reader, local KaTeX, themes, source viewer and navigation. It does not introduce a separate hosted site or personal template skill.

## Files and content contract

- `templates/exam-problem/page.html`: reusable HTML fragment with explicit explanation, question, hint, solution and source blocks. Replace every placeholder before registering a page.
- `templates/exam-problem/page-meta.json`: metadata entry for the course-specific page manifest. Keep the existing question ID.
- `templates/exam-problem/notebooklm-prompt.txt`: reusable content request for manual use with a course notebook. Fill its context fields; no automatic NotebookLM integration is implied.
- `docs/courses/advanced-algorithms/exam-problem-pages.json`: sample manifest, with course and offering identity.
- `docs/courses/advanced-algorithms/exam-problems/legacy-1.html`: the first sample body.

The reading sequence is explanation and tools → preparation question and hidden solution → full question, hints and hidden step-by-step solution → understanding check and hidden answer → sources. Answers remain closed on the first visit. Opening answers is never a learning report. Each disclosure has a stable ID so later insertion of a hint does not reopen a different answer. Existing Random Algorithms disclosures retain their legacy numeric keys. In the sample, the footer asks the user to inspect the template; it does not award completion.

Use `problem-tools`, `problem-basic`, `problem-exam`, `problem-check`, and `problem-sources` as section IDs. Metadata `sections` defines navigation labels and `startSection` defines the primary action target. Add a section only if its content has a distinct purpose, and add its ID to the metadata. IDs on `<details>` must be unique and stable. `<summary>` is the first child. Source links use `data-problem-source` and `data-source-page` with the current course's catalog, never an absolute private path.

Optional presentation classes are `problem-section-label`, `problem-question`, `problem-answer-summary` and `problem-meta`. Formulas use `\(...\)` and `\[...\]`, and table overflow must stay inside `problem-table-scroll`. No new JavaScript, external resources or executable markup belongs in imported lesson content.

## NotebookLM handoff

Use a notebook containing the supplied course sources. The local website's linked PDFs are not automatically shared with NotebookLM. Copy the prepared prompt and paste it manually. NotebookLM returns Markdown, not executable HTML. Review its exact terminology, assumptions, proofs, sources and adaptations under `COURSE_CONTENT_POLICY.md`, then integrate the reviewed text into the fragment. The request for more pages and their publication remains a separate phase.

For each later question, fill one body and one manifest entry; expose its link in the existing preparation item only when the intended local sample or reviewed content is actually present. `pageStatus: "sample"` describes availability as a preview. `contentStatus: "needs-review"` remains a separate academic status. A loaded page, a successful math render and an AI response cannot change that status to approved.

## Scope and validation

Only the first question gets a page in this slice. The other 29 items remain in the preparation list. Existing course progress keys and backup formats remain unchanged. The sample uses the existing course source IDs; no private PDFs are copied into the site. This local preview is not a content release. Release authorizations and gates are unchanged.

Behavior checks cover course routing and source isolation, sample availability without a ready/approved claim, disclosure state, recovery from loading errors and the existing Random Algorithms reader. Render checks cover Hebrew and formulas, visible distinction between questions and answers, section jumps, narrow-screen layout, theme switching and returning after reload. Source review is recorded separately from these technical checks.

## Verification record — 29 November 2026

All **227 automated tests passed**, including the added course-specific reader checks and the preview server's plain-text prompt MIME type. `git diff --check` passed. The final content inventory contains 118 protected files with no missing registrations or stale hashes; the four existing approved records remain unchanged. The other 114 records remain `needs-review`. Three supplied Advanced Algorithms sources were added to the global source catalog with their existing, independently verified SHA-256 identities.

The in-app Chromium preview was exercised at its 1280-pixel desktop width and at 360 and 320 pixels. Verified: the first list item's sample link; all seven disclosures initially closed; preparation solution reveal and restoration after reload; keyboard opening of the full solution; section jumps; dark and light themes; 126 rendered formulas with zero math-error elements; no document-level horizontal overflow; course-specific source links; and the existing unscoped Random Algorithms first-question URL. The preview and the UTF-8 plain-text NotebookLM prompt both returned HTTP 200. No production browser progress was modified. The screenshot is retained outside the repository at `../../tmp/question-template-preview.jpg`.

The source author and a separate reviewer inspected original source pages. The exact reviewed sample, metadata and prompt hashes are in `course-content/advanced-legacy-1-independent-review.md`; the derivation and adaptation map is in `course-content/advanced-legacy-1-source-review.md`. Historical source fidelity does not confirm the current exam scope.

`npm run check:release` remains blocked because this local snapshot differs from the earlier exact publication authorization. No gate, release authorization or content approval was weakened. Nothing was pushed or deployed. Safari, a physical touch device, assistive technology, and a learner walkthrough were not tested. The user's review of this first sample is the next content/structure validation step; the other 29 pages are not generated in this phase.

## NotebookLM revision — 29 November 2026

The user supplied a generated draft for this same question and authorized review and implementation if suitable. Its original attachment SHA-256 is `8862a00fdad109aa49c40e6bda46a1237eda633d49a367340d535823dcc73e92`. The draft was unsuitable for verbatim import: it reported the three requested sources missing from its notebook, left the preparation exercise and answer as placeholders, and substituted a different Fibonacci convention and proof method. Those sources exist locally and were read directly. The notebook's formula-sheet claims were not adopted as verified evidence.

The implemented revision preserves the complete preparation exercise, class indexing and doubling method. It expands the subtree-size induction into a stated claim, justification, base, hypothesis and step; adds a proof summary and a fourth understanding check; makes the final bound explicitly apply to any heap; and updates the sample footer now that generated content has been reviewed. This is a corrected adaptation of useful draft explanations, not a literal import. The definitions remain beside their first use. There is no new glossary framework or change to the other question pages.

The independent original-source and mathematical review of the final bytes is in `course-content/advanced-legacy-1-notebooklm-independent-review.md`. A separate structure pass confirmed five matching navigation sections, seven stable disclosure IDs, complete questions/answers, valid HTML and balanced math delimiters. Existing `viewVersion: template-1` is retained because the main and preparation exercises keep their identities, all prior understanding questions remain, and no saved answer or assessment changes meaning. Opening the added understanding item does not record learning; the page has no answer-draft fields or completion checkbox.

All 227 automated tests passed again; `git diff --check` and the renderer's JavaScript syntax check passed. Browser verification showed 135 rendered formulas and zero KaTeX error elements, all seven disclosures closed initially, keyboard opening of the main proof, open-state restoration after reload, and four complete understanding answers. Desktop width 1280, narrow width 320, and the default 474-pixel preview had no document-level horizontal overflow. The induction and mobile answer layouts were visually inspected. The temporary viewport override was reset, disclosures were closed, and the preview was left at the explanation section. A screenshot is stored outside the repository at `../../tmp/notebooklm-proof-desktop.jpg`.

Only the HTML and sample-footer renderer content hashes are refreshed in the review manifest, with `needs-review` preserved. Historical source fidelity does not establish current exam scope. The earlier review record still describes its earlier exact snapshot. No publication authorization is amended; this revision is local only. A learner walkthrough and the broader device/accessibility checks remain outstanding.

## Authorized online-review release — 29 November 2026

The subsequent request, “Publish the updated first-question page to the site so I can review it online,” authorizes this sample's publication. A separate release checkout starts at published commit `56cb606b8294e69621cbd7c1079e1714ae8fa04a`; it includes exactly ten public changes and excludes unrelated local coin-lesson work. `FIRST_QUESTION_RELEASE_REVIEW.md` records independent integration review. The first-question HTML retains the exact reviewed hash; the shared reader only drops an unrelated unused label option. Original development files remain untouched.

The new dated authorization binds all 380 public files, the source-review record, manifest and catalog, and the exact ten changed paths. Existing source-review states and older authorizations are preserved. The strict inventory check finds 116 registered files, four unchanged approvals and 112 pending reviews, with no missing registrations or stale hashes. `npm run check:release` passes with **245 tests**, including negative authorization tests; the explicit remote-baseline check, syntax checks and whitespace check also pass. GitHub Pages configuration was read from the authenticated API and confirmed as `main` and `/docs`. The publishing hook will check the committed snapshot and actual remote baseline. Deployment and live-page verification follow the push; these checks do not claim that the user's review or current-exam confirmation has occurred.
