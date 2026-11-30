# Start here

**How Do You Test Weather You Cannot Schedule? A Visual Lesson on Verifier-Guided Test-Time Scaling for Generative Video**

Alicia Chua, Pawarit Laosunthara, and Eric Tang · Anyscale · NeurIPS 2026 Education Track

This package is a self-contained browser lesson. It needs no account, network connection, GPU, model download, or package installation. The same lesson is online at [cut-ai-edu.pages.dev](https://cut-ai-edu.pages.dev/).

## 1. Open the lesson

From the folder that contains this file:

```bash
python3 -m http.server 8000
```

Then open **http://localhost:8000/interactive/** in a modern browser.

A local server is recommended because some browsers block video playback from `file://` pages. If Python is not available, opening `interactive/index.html` directly usually works.

| Page | Path | Use |
| --- | --- | --- |
| Full lesson | `interactive/index.html` | Learners, self-guided, 15–20 minutes |
| Projector mode | `interactive/present.html` | Presenters, 5 minutes, arrow keys advance |
| Teaching page | `interactive/teaching.html` | Instructors: routes, prompts, assessment, printable worksheet |
| Evidence page | `interactive/evidence.html` | Recorded judge responses, failure cases, timings, and sources |

The online Paint the Trail Gallery cannot load offline; the lesson shows 10 recorded comparisons in its place.

## 2. Choose a teaching route

| Route | Time | Outline |
| --- | ---: | --- |
| Demonstration | 5 min | Projector mode: blind vote, grow N, reveal the winner, move one weight, show the invented-hood case |
| Self-guided | 15–20 min | The full lesson, including the judge lab and the 8-question check |
| Classroom | 35–40 min | The full lesson plus the worksheet: learners write a rubric, add a hard gate, compare rankings, and design a verifier for another task |

Materials: [teaching guide](docs/TEACHING_GUIDE.md), [learner worksheet](docs/LEARNER_WORKSHEET.md), [answer key](docs/ANSWER_KEY.md), and printable PDFs in `pdf/`.

## 3. What learners should leave with

1. **Explain** Best-of-N as generation, scoring, and selection.
2. **Identify** what is fixed in a controlled comparison and why changing only the seed produces a meaningful candidate pool.
3. **Apply** a weighted rubric and hard rejection gates to select a candidate or abstain.
4. **Analyze** the tradeoff among larger N, diversity, compute cost, and selector workload.
5. **Diagnose** proxy optimization when an incomplete criterion rewards an undesirable candidate.
6. **Create** a selector for another task and assign evidence to humans, metrics, multimodal models, or hard gates.

## 4. The central idea

For source video `v`, condition `c`, generator `p`, and application rubric `r`:

```text
y_1, ..., y_N ~ p(. | v, c)          # generate N candidates; only the seed changes
y* = argmax over eligible i of score_r(y_i; v, c)   # or keep none if no candidate passes the gates
```

Increasing N expands the search. The selector decides whether that extra search produces a useful result.

## 5. Scope

The fog scores are fixed illustrative annotations, not measurements. The judge lab shows recorded responses from Qwen3-VL-32B-Instruct; no model runs in the browser. This is a teaching resource, not an autonomous-driving benchmark or a safety certification.

## Going further

The [README](README.md) covers the judge in detail, the command-line selector and notebook, regenerating the videos on NVIDIA GPUs, and the full repository map. Licensing is described in [LICENSE_SCOPE.md](LICENSE_SCOPE.md) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
