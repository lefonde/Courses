# Independent review: NotebookLM revision of Advanced Algorithms sample 1

Date: 29 November 2026. Reviewer: Codex `/root/notebook_source_audit`, separate from revising/integrating author `/root`.

Policy: `2026-10-24.1`. Outcome: **the final bounded sample is supported by the inspected historical course sources and its mathematical elaborations are valid; current course/exam alignment remains unconfirmed**. Keep `needs-review`. This review grants no publication authorization and does not certify the advanced course backlog.

## Exact reviewed snapshot

The reviewer read the entire revised HTML, including hints, answers, the new induction explanation, answer summary, fourth understanding question, and attribution. Renderer review covers the sample-facing wording, particularly the revised completion footer; this is not a general JavaScript correctness or browser-rendering certification.

SHA-256 uses the repository policy's canonical normalization of CRLF to LF only. All other bytes remain significant.

| File | Canonical SHA-256 |
| --- | --- |
| `docs/courses/advanced-algorithms/exam-problems/legacy-1.html` | `29db12cc2f68ba765edf63627bdef4d8b596a2a2fad31736c4ae8f3ff4e3a870` |
| `docs/exam-problem-ui.js` | `cfc7fe453bdc7704e3dcf598b2c6908a1f5fe3d67615a31a5d590b37843bf7ba` |

## Original-source inspection

Original PDF file hashes were independently checked. The reviewer visually read their complete relevant page renders in `tmp/advanced-source-check/` and `tmp/pdfs/advanced-independent-review/`. Existing review records were used as locators, not as course evidence. Neither the old generated sample nor NotebookLM's asserted citations were treated as authorities. No internet source or model-memory substitute was used.

The following original paths are relative to the user's supplied Advanced Algorithms `resources/` directory. The publication copy omits the local account path; source identities and review findings are unchanged.

| Source and original SHA-256 | Pages actually inspected | Direct evidence and scope |
| --- | --- | --- |
| `Course Guide - Unit 1 - Data Structures.pdf`; `ae95714b2f8998cfea03b1b2fe72109126a727985a293cd75d403122752e81a3` | PDF 66-69 / printed 64-67, section 2.4 | PDF66 introduces the goal `D(n)=O(log n)` through an exponential lower bound on the subtree. PDF67 defines `size(x)` including its root, uses `degree[x]`, describes equal-degree linking and a still-attached child's loss of at most one child. PDF68 lemma 2.1 states `degree[y_1] >= 0`, `degree[y_i] >= i-2` for current children in linking order; lemma 2.2 gives the Fibonacci sum identity in the guide's indexing. PDF69 lemma 2.3 and corollary 2.4 give the subtree-size bound and logarithmic conclusion for an arbitrary node. |
| Same guide and hash | PDF 77 / printed 75, exercise 2.4-1 | The exercise distinguishes height from degree and asks for legal operations producing a chain with `n` nodes. The sample uses only the distinction; it does not claim to solve that construction exercise. |
| `lectures/notes/linoy/הרצאה 2- נושאים מתקדמים באלגו 12112025_260110_222707.pdf`; `545ea771d547a735eb506e76e4bd4625497f0c3637f8094702472007605a524b` | PDF 8 | The handwritten sequence explicitly reads `F0=1, F1=1, F2=2, F3=3, F4=5, F5=8`. The displayed calculation starts `F_n=F_{n-1}+F_{n-2} >= 2F_{n-2}` and repeats this step. These are direct support for class indexing and the doubling method. |
| `booklet.pdf`; `28e50179f6d9b1c0cd95d54a44af05a51af953a4fd498bbfc0472e614597d322` | PDF 8-9 / printed 8-9 | Page 8 identifies Maman 11, course 22910, semester 2026א. Page 9 Q4 gives a nondecreasing sequence, `s_k >= s_{k-Delta}+s_{k-1}`, `Delta >= 2`, and bases `s_k >= k+1` below Delta. Part (a) asks for `k <= Delta log_2(s_k)` when Delta divides k. In particular, the original recurrence is not a sum of all Delta preceding terms. |

The cited public source IDs retain the corresponding original hash prefixes: guide `aa-source-ae95714b2f8998cf`, notes `aa-source-545ea771d547a735`, booklet `aa-source-28e50179f6d9b1c0`.

## NotebookLM draft findings and decisions

The user-supplied draft is `Pasted text.txt`, SHA-256 `8862a00fdad109aa49c40e6bda46a1237eda633d49a367340d535823dcc73e92`. It explicitly reports that the three requested sources were absent from its notebook. Consequently its preparation question and solution were placeholders, its equal-degree linking premise remained unverified there, and it substituted past-exam formula-sheet notation and a golden-ratio proof for the requested class convention. These are notebook-source gaps, not missing files in this workspace. Its purported formula-sheet citations were not used as evidence for the integrated page and are not certified by this review.

The revised page is a source-checked adaptation prompted by that draft, not a literal import. It retains the locally supported preparation exercise and class convention, fills no gap from memory, and removes the draft's unfinished placeholders. It omits the draft's unnecessary general decrease-key procedure, the conflation of height and depth, and the modified-heap/chain constructions that were not established by the cited argument.

There is a relevant notation nuance in the draft: it defines `D(n)` as the maximum in a particular heap and then selects a node attaining that maximum. That step is internally consistent with that per-heap definition; it should not be labeled inherently false. The site instead defines the maximum possible degree over heaps with `n` nodes. The revised conclusion explicitly quantifies over every node in every such heap, correctly supporting the site's definition without mixing the two meanings.

## Review of the complete final page

1. **Terms and definitions.** Degree as the number of children, subtree size including its root, maximum degree, linking, and the child-loss rule are directly supported by the guide pages above. The page distinguishes an attached node from a root. It does not introduce the draft's alternative `deg`, `T(x)`, or `D_max` notation, a new heap-operation specification, or an unsourced theorem name.

2. **Class convention and recorded source difference.** The guide uses `F_0=0,F_1=1`, while the notes use `F_0=F_1=1`. Both conventions are valid. The page explicitly explains the shift and consistently writes `F_{k+1}` where the guide writes `F_{k+2}`. The notes' compressed repeated-doubling calculation is not transcribed as an unconditional equality involving `n/2`; the final page supplies explicit even and odd cases. This is a labeled clarification from the recurrence, not a purported verbatim lecture transcript.

3. **Preparation exercise.** Setting `Delta=2` in booklet Q4(a) preserves its recurrence, monotonicity, bases `s_0>=1,s_1>=2`, and divisibility condition. The page keeps the target for even indices. The supplied answer derives `s_{2t}>=2^t s_0>=2^t`, handles `t=0`, and applies base-2 logarithms correctly. It is clearly author-derived rather than an official answer. The preparation sequence is not falsely identified with the class Fibonacci sequence, whose second base value differs.

4. **Ordered children.** The current children are counted by linking time, not by key. At the linking of `y_i`, at least the preceding current children are present. Equal-degree linking and the loss of at most one child give `degree[y_i]>=i-2`; the first child's degree is at least zero. The page correctly retains inequalities instead of asserting exact child degrees.

5. **Sum identity and subtree induction.** The translated identity `2+sum_{j=1}^{k-1} F_j=F_{k+1}` is separately proved for `k>=1`. The empty sum and degree-one case are handled. The expanded induction is explicitly on subtree size: every child subtree is smaller, so its own degree can be used in the hypothesis. Combining that hypothesis with the ordered-child lower bound and nondecreasing Fibonacci numbers yields `size(y_i)>=F_{i-1}` for `i>=2`. Counting the first child, disjoint child subtrees and their parent gives `size(x)>=F_{k+1}`. This is an explicit elaboration of the guide's counting argument, not a quotation of its induction wording.

6. **New explanation of the induction variable.** The page accurately says that a lower bound on a child's degree does not show its degree is smaller than the parent's. It does not overclaim that every possible degree-based proof fails. Proper containment of the child subtree supplies the actual induction justification. The fourth understanding question tests exactly this step, with a matching answer and no new construction or assumption.

7. **Growth and final quantifiers.** The two-step recurrence gives `F_{2t}>=2^t` and `F_{2t+1}>=2^t`. For degree `k=2t`, `n>=F_{2t+1}>=2^t`; for `k=2t+1`, `n>=F_{2t+2}>=2^{t+1}`. Thus `k<=2 log_2 n` in both cases, including the one-node base case. The concluding statement now explicitly applies to every heap and every node, so it bounds the maximum possible `D(n)`. This sufficient bound does not import the guide's sharper golden-ratio method as the teaching method.

8. **Understanding checks and answer summary.** For five children the degree lower bounds `0,0,1,2,3` yield size lower bounds `1,1,2,3,5`; adding the parent gives 13, correctly labeled a lower bound. The second answer uses the one-child-loss rule. The height answer only states what the proof does and does not establish, with the guide exercise identified separately. The new summary restates the same source-supported chain of implications and adds no claim.

9. **Attribution, structure and footer.** The page identifies the target as an adapted practice question, preserves the original-source links and locations, and acknowledges that NotebookLM prompted the revision. It does not attribute the expanded proof or answers to a lecturer. Its sample notice and revised renderer footer accurately describe a complete sample with an explanation, preparation question, full solution and understanding check while explicitly leaving current exam alignment pending. The five page sections and seven hint/solution disclosures retain their pedagogical sequence.

## Remaining limits and disposition

No unresolved source, terminology, or mathematical blocker was found for this bounded historical sample at the exact hashes above. **Current class/exam focus remains unconfirmed**, so the educational unit must remain `needs-review`; these findings are not an `approved` decision. The inspected historical notes and assignment cannot establish current exam inclusion.

This record does not update release authorizations, cover other generated lessons, certify raw NotebookLM citations, or replace browser/accessibility testing. The reviewer wrote only this independent-review record and did not modify the educational page or renderer.
