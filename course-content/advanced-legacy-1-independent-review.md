# Independent review: first Advanced Algorithms sample

Date: 29 November 2026. Reviewer: Codex `/root/content_review`, separate from content author `/root/source_check` and integration author `/root`.

Policy: `2026-10-24.1`. Outcome: **historical source fidelity and the bounded derivations checked; current course/exam alignment remains unconfirmed**. Keep the affected educational files `needs-review`. This record neither approves publication nor changes a release authorization.

## Exact reviewed files

SHA-256 below normalizes CRLF to LF only. Final review includes the numbered section labels, question/answer presentation wrappers, source section, and NotebookLM handoff added by the integrating author.

| File | SHA-256 |
| --- | --- |
| `docs/courses/advanced-algorithms/exam-problems/legacy-1.html` | `26f90f8149134eb3b3047418daf97f3b02952daf8230875de391658e2eec618b` |
| `docs/courses/advanced-algorithms/exam-problem-pages.json` | `65a5dc97bd07ecb2de6c364a1d53be18c83f032f5672abc1910f5124a7a7c167` |
| `docs/courses/advanced-algorithms/notebooklm-legacy-1.txt` | `aa31a33beb4ca9d95cea1fc58c41255b8e34007e4bc72b7b38fee7032387ed50` |
| `templates/exam-problem/notebooklm-prompt.txt` | `3a404c92ce86ca1336373ffafefb884030e84c92a916f6a6e392a5abd456d6a4` |

## Independent original-source inspection

The reviewer read the original PDFs, rendered the relevant complete pages, and inspected the images. The author's mapping was used to locate candidate pages, not as authority for their contents. No internet source or other generated lesson was used as evidence.

All paths below are relative to the user's supplied Advanced Algorithms `resources` directory. Temporary review renders are outside the public site in `tmp/pdfs/advanced-independent-review/`.

| Original source | Pages visually read | Verified support |
| --- | --- | --- |
| `lectures/notes/linoy/הרצאה 2- נושאים מתקדמים באלגו 12112025_260110_222707.pdf` | PDF 8 | The displayed sequence is `F0=1,F1=1,F2=2,F3=3,F4=5,F5=8`; the notes display `Fn=Fn-1+Fn-2 >= 2Fn-2` and the repeated-doubling idea. |
| `Course Guide - Unit 1 - Data Structures.pdf` | PDF 66-69, printed 64-67; PDF 77, printed 75 | Section 2.4 defines degree, size including the root, the maximum degree, equal-degree linking, the child-loss rule, link-order lower bounds on children, the Fibonacci counting argument and logarithmic conclusion. Exercise 2.4-1 treats height separately. |
| `booklet.pdf` | PDF 8-9, printed 8-9 | Page 8 identifies Maman 11, course 22910, semester 2026א. Page 9 Q4(a) explicitly gives the nondecreasing sequence, recurrence with `Delta >= 2`, bases `s_k >= k+1` below Delta and the bound for indices divisible by Delta. |
| `mamans/Introduction_to_Algorithms__Third_Edition.pdf` | PDF 544-547, printed 523-526; PDF 75, printed 54 | Authentic CLRS third-edition section 19.4 independently corroborates the guide's ordered-child proof, size argument and conclusion. PDF75 directly defines floor notation, which was subsequently removed from the sample to avoid an unnecessary extra convention. The final page does not claim to use or quote the textbook. |

The three public source IDs were checked against the original file SHA-256 and the existing browser catalog:

- Guide: `aa-source-ae95714b2f8998cf`, full hash `ae95714b2f8998cfea03b1b2fe72109126a727985a293cd75d403122752e81a3`.
- Lecture notes: `aa-source-545ea771d547a735`, full hash `545ea771d547a735eb506e76e4bd4625497f0c3637f8094702472007605a524b`.
- Booklet: `aa-source-28e50179f6d9b1c0`, full hash `28e50179f6d9b1c0cd95d54a44af05a51af953a4fd498bbfc0472e614597d322`.

## Findings resolved before this snapshot

1. The notes and guide use different Fibonacci indices. The page preserves the notes' `F0=F1=1`, explicitly explains the shift, and consistently uses `F(k+1)` where the guide's convention uses `F(k+2)`. Neither convention is mislabeled as a mathematical error.
2. The handwritten repeated-doubling line compresses inequalities and index choices. The final page uses the legible recurrence, supplies explicit even/odd computations, and does not quote the ambiguous compressed equalities as exact algebra.
3. The initial draft introduced floor notation and a definition without a specific direct citation. The author removed both, retaining explicit even/odd cases. The final proof requires no new floor convention.
4. The file named `resources/Introduction_to_Algorithms__Third_Edition.pdf` is misnamed: its title pages identify a medical book. It was excluded. The actual supplied algorithms textbook is under `resources/mamans/`, has 1313 PDF pages, and has SHA-256 `b39fd84f01a32ebdd798409751a3fd6529b825ac50da7d7ff2fbdb04619d1215`. Filename matching alone must not identify the textbook in a future import.

## Review of the final teaching content

- **Terminology and definitions:** degree as number of children, subtree size including the node, maximum degree, equal-degree linking, and the loss-of-second-child rule match the read guide pages. The exposition distinguishes roots from attached children. No new heap operation or theorem name is introduced.
- **Target question and attribution:** the logarithmic degree question is explicitly an adaptation of guide section 2.4. It is not presented as the exact wording of an unidentified past exam or an official solution.
- **Preparatory exercise:** substituting `Delta=2` in official Q4(a) preserves all relevant recurrence, monotonicity, base and index-divisibility assumptions. The answer follows by repeated doubling and taking base-2 logarithms. The `k=0` base is handled. The page identifies the solution as author-derived.
- **Ordered children:** the proof considers current children in link order, uses the at-least `i-1` degree at linking, and accounts for the loss of at most one child. The lower bound `degree[y_i] >= i-2` is not mislabeled as equality.
- **Subtree count:** induction is explicitly on subtree size, so every child subtree is eligible for the induction hypothesis even if its degree is large. The first child is counted separately; the root is included; child subtrees are disjoint. The translated Fibonacci sum identity is separately proved. The resulting `size(x) >= F(k+1)` follows without subtracting two lower-bound inequalities.
- **Final bound:** with `k=2t`, `n >= F(2t+1) >= 2^t`; with `k=2t+1`, `n >= F(2t+2) >= 2^(t+1)`. Both yield `k <= 2 log_2(n)`, including the one-node case. This is a bound sufficient for the requested `O(log n)` result, not an unsupported strengthening of the guide's sharper bound.
- **Understanding check:** the five-child degree bounds `0,0,1,2,3` give subtree-size bounds `1,1,2,3,5`, plus the parent, totaling 13. The page correctly says this is a lower bound. It distinguishes the degree conclusion from a height conclusion without inventing an unsourced construction.
- **Metadata and prompts:** title, lead and navigation fit this content. The sample notice preserves the unresolved current-exam focus. Both NotebookLM prompts require exact course sources, preserve class terminology, block missing-source claims, label adaptations and request provenance. They describe a draft workflow, with no automatic publication or implied PDF transfer.

## Remaining limits

The historical notes, guide and assignment support this bounded sample; they do not establish the current exam's scope. That unresolved alignment is visible in the sample and must remain unresolved in the machine review status. Source fidelity here does not approve the rest of the advanced course backlog or other generated pages. This reviewer did not perform browser rendering/accessibility tests or a learner walkthrough; those are separate from this content review.
