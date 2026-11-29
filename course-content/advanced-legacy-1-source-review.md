# First Advanced Algorithms question: source and adaptation record

Date: 29 November 2026. Author: Codex `/root/source_check`. Status: **needs-review**, pending independent review and confirmation of current course/exam scope. This record does not grant publication approval.

## Scope and lesson brief

User authorized a reusable question-page template and a sample for the first question only, before later NotebookLM generation. Stable ID `legacy-1`; fragment `docs/courses/advanced-algorithms/exam-problems/legacy-1.html`. The learner should be able to reconstruct why the degree bound follows from the size of a node's subtree. Prerequisites are the stated linking/cutting rules, rooted-tree terminology and elementary induction/logarithms. The page explains its symbols, supplies a recurrence warm-up, hides graduated hints and full solutions, and ends with a numerical/reasoning check. Work is on paper. This is a local sample for review, not a claim of current-exam coverage.

The archival title is only the candidate selector. The old HTML and generated course JSON are not teaching authorities. No outside material or model-memory teaching claims were used.

## Original sources inspected

All three documents are in the user-supplied `2026/Semester1/Advanced Algorithems/resources` corpus and in the existing advanced course's SHA-256 source registry. No private PDF, identity watermark, student answer, or local path is embedded in the public fragment.

| Source | Browser source ID | Inspected location | Authority and support |
| --- | --- | --- | --- |
| Course Guide - Unit 1 - Data Structures.pdf | `aa-source-ae95714b2f8998cf` | §2.4, PDF 66–69, printed 64–67; PDF77, printed75 | Official supplied course guide: degree/size definitions, equal-degree linking, loss of at most one child while attached, ordered-child degree bound, Fibonacci size proof, logarithmic conclusion, separate height question |
| הרצאה 2- נושאים מתקדמים באלגו 12112025_260110_222707.pdf | `aa-source-545ea771d547a735` | PDF8, dated 12/11/2025 | Handwritten class notes: Fibonacci indexing `F0=F1=1`, recurrence, exponential growth by `Fn >= 2Fn-2`. Notes establish historical class usage, not current offering alignment. |
| booklet.pdf | `aa-source-28e50179f6d9b1c0` | PDF9, printed9, Maman11 Q4(a) | Official course booklet for 2026א: monotone sequence, recurrence with Δ>=2, bases, logarithmic bound for k divisible by Δ |

Visual inspection used full-page renderings at `tmp/advanced-source-check/guide-{66,67,68,69,77}.png`, `lecture2-8.png`, and `booklet-9.png`. Every cited page was visually inspected in full. Fib-Heap.pdf was inspected as a duplicate scan of the guide section; it adds no independent source. Lecture3 PDF1–2 concerns linear programming and was not used.

## Vocabulary and claim mapping

| Element in the page | Direct evidence / derivation |
| --- | --- |
| ערימת פיבונצ'י; degree, number of children; `D(n)` | Guide PDF66: “הדרגה המרבית D(n) של קודקוד בערימת פיבונאצ'י בעלת n איברים”; PDF68 uses `degree[x]` |
| `size(x)`, including x itself, any node not only roots | Guide PDF67–68: “כמספר הצמתים, כולל x עצמו, בתת-העץ המושרש ב-x” |
| Link equal-degree roots; cut after loss of second child | Guide PDF67–68, explanation and lemma2.1 proof |
| Children in link order; degree(y1)>=0, degree(yi)>=i-2 | Guide PDF68, lemma2.1 and complete proof |
| Fibonacci recurrence and class indexing | Lecture2 PDF8 explicitly lists `F0=1,F1=1,F2=2,F3=3,F4=5,F5=8`, then `Fn=Fn-1+Fn-2 >= 2Fn-2` |
| Fibonacci monotonicity | Direct consequence of positive bases and recurrence; also consistent with displayed source values and note inequality |
| Identity `2+Σ(j=1..k-1)Fj=F(k+1)` | Guide PDF68 lemma2.2, translated to class indexing; page proves base and inductive step explicitly |
| `size(x)>=F(k+1)` | Guide PDF69 lemma2.3 with indexing translation. Page expands the same child-summing argument using induction on subtree size, allowing direct induction on each child instead of introducing the guide's auxiliary minimum-size sequence. The induction parameter is a local exposition choice using exactly the source's tree decomposition and induction tool. No new heap operation/result is assumed. |
| `F(2t)>=2^t` and `F(2t+1)>=2^t` | Explicit completion of repeated doubling in Lecture2 PDF8. Page separately computes even and odd indices to avoid ambiguity in handwritten final exponent. |
| `k<=2log2(n)` and hence `D(n)=O(log n)` | Guide PDF66 exponential-size-to-log-degree argument with the class doubling bound. For k=2t, n>=F(2t+1)>=2^t; for k=2t+1, n>=F(2t+2)>=2^(t+1). These give k<=2log2(n), or k<=2log2(n)-1 respectively. This is an intermediate bound for the requested conclusion, not a stronger result than the guide's phi-based degree bound. |
| Prep problem | Booklet PDF9 Q4(a) narrowed to Δ=2; all relevant monotonicity/base/recurrence assumptions preserved, k still restricted to multiples of Δ. Solution is an explicit derivation from those assumptions. |
| Five-child check and answer13 | Substitute k=5 into the exact degree and subtree-size bounds already proved; includes root and each disjoint child subtree. No claim that equality is always achieved. |
| Degree versus height | Guide PDF77 exercise2.4-1 explicitly asks for a counterexample to a logarithmic-height claim. Page only says the preceding proof does not prove such a height bound; no counterexample is invented. |
| Registry title and lead | `docs/courses/advanced-algorithms/exam-problem-pages.json` title “ערימות פיבונצ'י: החסם על הדרגה” and lead asking how child count relates to subtree size summarize guide PDF66 §2.4. The remainder describes the actual reading/practice sequence rather than adding a teaching claim. The sample notice preserves the unresolved current-exam scope. |
| Generic NotebookLM prompt | `templates/exam-problem/notebooklm-prompt.txt` specifies output structure and enforces the existing course-content policy. It supplies no new course theorem, definition or solution and describes the generated result as a draft for review. |
| Filled NotebookLM prompt | `docs/courses/advanced-algorithms/notebooklm-legacy-1.txt` fills the generic fields with the same topic, three verified source names/pages, indexing difference and Δ=2 adaptation documented above. It asks to retain the unconfirmed current-scope status and does not grant approval to generated material. |

## Differences and uncertainty recorded

1. **Index convention:** lecture notes have `F0=F1=1`, while guide PDF68 has `F0=0,F1=1`. Both are internally consistent index conventions. The page preserves the class indexing, explicitly warns of the shift, and consistently changes the guide's `F(k+2)` bound to `F(k+1)`. This is not described as a correction to the lecturer.
2. **Handwritten doubling:** lecture notes compress the end of repeated doubling and mix exponent/index choices. The page uses only the legible recurrence and `Fn>=2Fn-2`, then computes even and odd cases explicitly. It does not reproduce an uncertain handwritten equality.
3. **Archive errors:** the archive points to §2.2/theorem2.1 and booklet pp1–3. The actual main proof is guide §2.4, PDF66–69. The booklet's relevant exercise is PDF9. These old references were not reused as verified evidence.
4. **Current scope:** the supplied notes are from 12 November2025 and booklet from2026א. No current offering/exam focus was confirmed. The page displays this limitation and remains needs-review even if its historical source fidelity and derivations pass independent inspection.
5. **Question authority:** the full target question is a pedagogical adaptation of guide §2.4, not an invented verbatim past-exam question. The warm-up is separately labeled as adapted official homework, and its answer is author-derived rather than a claimed official solution.

## Review handoff

Independent reviewer `/root/content_review` must inspect the actual PDFs and the final fragment, not rely on this table. Review especially the indexing shift, subtree-size induction, odd/even doubling, numerical check, linked source IDs/pages and the visible current-scope limitation. Record exact reviewed content hash and findings separately; author should resolve actionable findings before the parent updates its review inventory. No publication authorization or approved content status is implied by this file.
