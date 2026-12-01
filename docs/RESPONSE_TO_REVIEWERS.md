# Response to the program chairs and reviewers

**How Do You Test Weather You Cannot Schedule? A Visual Lesson on Verifier-Guided Test-Time Scaling for Generative Video**
Alicia Chua, Pawarit Laosunthara, and Eric Tang · Anyscale · NeurIPS 2026 Education Track, Submission 59

We thank the chairs and reviewers for their careful evaluation. Each comment is quoted below, followed by our response. All changes are live in the [interactive lesson](https://cut-ai-edu.pages.dev/) and included in this package.

## Summary of changes

| Comment | Change |
| --- | --- |
| Add up-front context for test-time scaling (chairs, hVUF, 884x) | A new opening chapter explains why rare conditions matter, defines test-time scaling, and contrasts a chatbot that reasons longer with the offline data pipeline used in this lesson |
| Bring classroom material onto the website (chairs, hVUF) | Teaching routes, facilitation prompts, the worksheet, and instructor guidance are on the teaching page and inside the lesson |
| Show why each candidate earned its scores (U3vg) | Each fog candidate shows an observation, a scoring rationale, and the weighted calculation |
| Assess gates, abstention, and selector design (U3vg) | The knowledge check grew from 2 to 8 questions, and the selector includes a rejection threshold that can exclude every candidate |
| Explain how a verifier works (ZHCD) | A judge lab walks through a recorded two-pass review by Qwen3-VL-32B-Instruct and asks learners to compare the blind and paired passes |
| Background for first-year students (q5VZ) | The opening chapter includes a one-minute primer on video generation models |
| Interface fixes and jargon (884x) | Videos can be enlarged, the quality gate has its own threshold control, production terms were replaced with plain instructions, and hosted videos now play on iPhone and iPad |

## Program chairs

> Thank you for the submitted materials on verifier-guided test-time scaling, which is an active area in AI research today. Reviewers commended the clarity, comprehensiveness and accessibility of the submitted materials, and felt that the materials would be a good addition to the track. For these reasons, we support acceptance. For the final version, we recommend that the authors address all reviewer comments and questions, in particular adding more up-front context for test-time scaling, and bring more educational content onto the website to reduce fragmentation.

**Response.** The lesson now opens with a background chapter that precedes the fog exercise. It explains why rare conditions matter, defines test-time scaling, and contrasts online reasoning with the offline data pipeline used here, in which a pretrained generator and a VLM judge spend the extra compute and the curated clips later train a separate driving model. The teaching routes, exercises, printable worksheet, and instructor guidance are now on the lesson website. The downloadable lesson runs offline; the online gallery is optional.

## Reviewer hVUF

> On the negative side, the learning experience is currently fragmented. The initial explanation of the core problem and specific target objectives could be articulated much more clearly inside the web interface. Additionally, it is confusing that the instructions and roadmap for the extended classroom route are relegated to separate offline files in the submitted package rather than being integrated directly into the HTML application.

**Response.** The lesson opens with the problem (rare conditions that a test fleet cannot schedule), states four learning goals, and defines key terms before the first exercise. A lesson map links the background chapter to the fog exercise. Instructors open the teaching page for the 5-minute demonstration, the 15–20 minute self-guided route, and the 35–40 minute classroom route. The printable worksheet follows the same sequence as the lesson: record a blind choice, compare it with the rubric, and explain how a rejection threshold changes the outcome.

## Reviewer U3vg

> A learner has no way to see why a given candidate earned its particular weather, structure, and stability values.

**Response.** Each fog candidate now shows an observation, a scoring rationale, and a weighted calculation. For example, Take 07 earns a high intensity score for a dense plume, and learners can inspect the clip and challenge whether the plume resembles the requested fog. The scores are fixed teaching annotations; the visual evidence supports discussion rather than a uniquely correct rating.

> Objectives 3 and 6 ask learners to apply hard rejection gates, decide when to abstain, and design a selector for a new task, but the two multiple-choice questions do not reach that far.

**Response.** Learners apply rejection gates in the selector: setting the minimum street fidelity to 97 excludes all 8 candidates. The knowledge check grew from 2 to 8 questions, including when to abstain because every candidate fails a gate, proxy optimization as N grows, and designing a selector for a new task. The worksheet then asks learners to design a selector for another task, specify its evidence and thresholds, justify when it should abstain, and propose a validation set.

## Reviewer 884x

> The interactive does a good job of explaining best-of-n selection and the impact of different rubric functions, but does not give an explanation of what test-time scaling is. […] I do not think a reader would come away from this resource knowing what test-time scaling is, nor for example what the effect of selecting all-of-N would be. […] It is not clear to me that the explainer's actual focus, best-of-n selection and rubric/verifier design, is an emerging topic.

**Response.** The new opening chapter defines test-time scaling as spending additional computation at inference, and places it in context: a chatbot that reasons longer at answer time, compared with an offline pipeline in which a pretrained generator and a VLM judge spend the extra compute. The fog exercise isolates one mechanism, sampling more candidates while holding the model, input, prompt, and settings fixed. A retention comparison shows the consequence of keeping all N candidates, failures included. Gated Best-of-N retains the highest-ranked eligible clip, or none if all fail. The emerging topic is inference-time search for generative video; ranking candidates is the established technique the lesson uses to make it observable. The lesson connects this to recent work, including Video-T1 and Ma et al.

> The resulting videos in the "Counterfactuals" section are quite small and make it difficult to see the effect of the reader's choice. […] The diagram in the "quality gate" tab seems incomplete. It has a box that says "revealed after your vote" but none of the votes cast later change this.

**Response.** Generated clips can now be enlarged to compare fog, rain, and snow against the recorded street. The quality gate has its own threshold control: changing it shows which candidate is excluded before ranking, without waiting for a vote later in the lesson.

> Some jargon/terminology is not explained, e.g. "audition", "selection rule" or "director's challenge"; or "nested pools" in the notebook.

**Response.** We replaced production terminology in the activities with direct instructions to compare clips and choose a scoring rule. Both the website and the notebook explain nested pools: the pool of 8 keeps the first 4 candidates and adds 4 more.

> The videos in the "audition" section where users select which sample from various seeds best fits the criteria did not load.

**Response.** We verified that every packaged video reference resolves and decodes, added preview frames and playback controls, and added byte-range support so the hosted videos play on iPhone and iPad. We could not confirm the cause of the failure on the reviewer's device.

## Reviewer ZHCD

> The workings of any examples of verifier models are not explained. It only briefly mentions how a VLM can be used for this, and it provides references to papers. It would be helpful to explain a simple version of the verifier in more detail.

**Response.** The lesson now builds a verifier in three steps: deciding what the judge must check, checking generated footage against real footage, and testing an automated judge. The last step follows a recorded review by Qwen3-VL-32B-Instruct, which reviews each clip twice. The blind pass sees only the generated clip, sampled at 4 frames per second, and rates photorealism, plausibility, temporal consistency, and overall quality. The paired pass sees the source clip and the generated clip, each at 3 frames per second, plus the requested condition, and rates structure preservation, condition achieved, and semantic consistency, listing added objects and contradictions.

Learners make their own call first, then compare the two passes. For a night-rain request that stayed in daylight, the blind pass rated overall quality 5/5; only the paired pass caught the miss, rating the condition 2/5. In a frost-at-dawn clip, the paired pass listed an added striped hood yet rated structure preservation 5/5, and across all 735 paired reviews in the recorded showcase run the structure rating was 5 every time. Learners then add an explicit rule that rejects unrequested foreground objects. The exact prompts and responses are included in `interactive/evidence/reviewed-data.json`. These recorded judgments are separate from the illustrative fog ratings.

## Reviewer q5VZ

> I feel that the current materials are more suitable for graduate students, as they may involve too much advanced background knowledge for first-year university students. If first-year students are indeed the main target audience, I think some general introduction to video generative models and the necessary background would be helpful.

**Response.** The opening chapter now includes a one-minute primer on video generation: the model learns from large amounts of video, builds a clip by removing noise step by step, and is steered by a text prompt and an edge map; the random seed picks the starting noise, so the same request can produce different takes. An animation shows what the model receives and produces. Before seeing scores or thresholds, learners compare haze, lane markings, and vehicles and explain one visible difference. For introductory sessions, instructors can use the 5-minute demonstration and stop after the visual comparison and selection. First-year suitability has not been evaluated in a learner study.
