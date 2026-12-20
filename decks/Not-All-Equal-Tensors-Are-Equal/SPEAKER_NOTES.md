# Speaker notes

18 slides, about 17 minutes, plus two backup slides. Numbers are from the paper (snapshot of 2026-12-19). Times are cumulative.

## 1. Title (0:20)

Hi, I'm presenting Mirage, a fuzzer for deep learning libraries that varies how tensors are stored.

## 2. Testing DL libraries (1:20)

Bugs in PyTorch often don't crash. They return wrong numbers. So a tester needs valid inputs and some way to decide a result is wrong. FreeFuzz, TitanFuzz, ACETest and Centaur generate inputs. For oracles, people compare CPU with GPU, different autodiff modes, or equivalent graphs. All of them look at a tensor as a set of values.

## 3. Same values, different representations (2:35)

A strided tensor maps an index to a storage position through an offset and strides. A and B hold the same values. A has strides (3, 1). B has strides (1, 2) and a lazy conjugate bit, so its storage holds 2 − 2i where A holds 2 + 2i. To read element (0, 1), a kernel has to pick the right pair of floats and the right sign. Either can go wrong.

## 4. A sign error from representation alone (3:35)

Here's a real case. from_dlpack returns the right values for x on both devices. Give it x′, same values with a lazy negative bit, and every one of the 1,204 elements comes back with the wrong sign. It happens on 2.7.1 and 2.15.0. You only see this if you test more than one representation.

## 5. Transformations change values (4:25)

So why not just transform the input? Slicing gives a non-contiguous view but throws values away. *(click)* Instead we start from the values we want, put them at spaced positions in a bigger tensor, and slice. Same values, new strides.

## 6. Mirage (5:45)

Centaur gives us a test and its inputs, and we record the original CPU and CUDA results. *(click)* Inside the engine, the state model inspects a tensor, the explorer proposes a transformation path, the registry builds the new tensor, and the tracker keeps only new representations and feeds back to the explorer. *(click)* Each kept tensor replaces one input on one device, and the oracle compares the runs.

## 7. Mutation objective (6:35)

We want B logically equal to A, with a different representation. Logical equality means same shape, dtype, device and values, with lazy bits applied. The representation includes strides, offset, layout flags, overlap, lazy bits and autograd metadata. A different allocation size alone doesn't count.

## 8. Backward–forward construction (7:50)

Four steps. Walk the path backward from A to get a source. Copy it into a fresh contiguous buffer. Run the path forward. Then check the result we actually got, because changing strides can make a later view step fail. "Backward" here is about construction order, not gradients. The registry has 40 transformation types.

## 9. A transposed conjugate view (9:05)

Target A, path transpose then conj. Going backward gives C, which still shares S₀ with A. If we replayed the path on C we would just get A back. contiguous() is what changes things: it copies into S₁ and clears the conj bit. Then transpose and conj give B. Every element of B equals A, but the addressing and the sign interpretation are both different.

## 10. Path search (10:15)

With 40 types and paths up to length 5, that is 81,215,200 paths, and we try at most 256 per tensor. For each input the tracker checks three things. Has this path been tried? We prefer paths that cover new ordered pairs. Is the result new? We hash a representation key. Is it a new class? If so the bandit gets a reward.

## 11. Two oracles (11:30)

Only the CUDA variant gets x′. CO is Centaur's CPU vs. CUDA check. RO compares the variant with the original on the same device, so the backend is fixed. *(click)* They can disagree because tolerance is not transitive. g₀ and g₁ are both within τ of the CPU result, so CO passes twice, but they're 1.5τ apart, so RO flags them. RO checks outputs and gradients.

## 12. Setup (12:25)

Three questions: does mutation find more defects, what does RO add, and does more diversity help. Two PyTorch versions, 10,428 inputs from 522 APIs, 16 H200s, one seed. Four configurations; the last three come from one full run with different oracles switched on.

## 13. Four defects, two only in gradients (13:15)

Full Mirage found four defects on 2.7.1 and two on 2.15.0; Centaur found one and zero.

## 14. RQ1. Does mutation find more defects? (14:35)

RQ1 asks whether changing representations finds more defects when the oracle stays the same, cross-device CO. With the same CO budget, mutants take the place of original inputs. On 2.7.1 Centaur finds the CELU cancellation bug and we find DLPack, with no overlap. On 2.15.0 only we find something. So the DLPack result holds, but the net gain depends on which inputs the budget pushes out.

## 15. RQ2. What does the same-device oracle add? (15:55)

RQ2 keeps the same runs and asks what RO finds that CO doesn't. RO adds two defects that only show up in gradients. For logdet, the forward results agree, but the gradient comes back transposed: transpose it and the error drops from 0.185 to about 1e-15. For AvgPool2d on CUDA with channels-last, the backward pass drops the padding offset; a model of that mistake predicts all 28 observations. Gradient checks cost about 5% of worker time.

## 16. RQ3. Does more diversity find more defects? (17:05)

RQ3 compares seven search strategies: does reaching more representation classes mean finding more defects? All strategies issue the same number of paths. Bandit-1 finds the most new classes but only two of four defects, and none on 2.15.0. Random and the adaptive strategies find all of them. In this run, class count didn't predict which strategy finds these bugs.

## 17. Limitations (17:50)

We use a finite set of constructions and try each path once per input. For each API, RO has to compare only outputs that shouldn't depend on representation; output strides, for example, legitimately change. Tolerances are fixed per dtype, the same on both releases. Too tight flags harmless floating-point differences, too loose hides real errors. And this is one seed and one library.

## 18. Takeaways (18:20)

Representation is worth testing on its own. Backward–forward construction lets us change it without changing values. And comparing on the same device found two defects the cross-device check missed. Thanks, happy to take questions. *(Leave this slide up.)*

## Backup

**Cost.** Worker time adds up across parallel workers, so it isn't wall-clock time.

**Centaur's count.** Their paper reports 13 submissions and 8 confirmations. Of the 12 APIs in their public list, 3 gave no inputs in our corpus, det had no 2.7.1 baseline, and 6 raised no flags under the reported name. That leaves rrelu, which we count as an input-validation issue, and fmin, which is unresolved.

## Likely questions

- *False positives from RO?* A representation change can legitimately change output strides or float operation order. RO only compares outputs the API says don't depend on representation, and skips the rest. Every suspect is replayed and reviewed by hand.
- *Why Centaur?* Both sides share one input generator, so we can separate the effect of mutation from the effect of the oracle.
