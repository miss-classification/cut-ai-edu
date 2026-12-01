<div align="center">

# How Do You Test Weather You Cannot Schedule?

### A Visual Lesson on Verifier-Guided Test-Time Scaling for Generative Video

Alicia Chua, Pawarit Laosunthara, and Eric Tang · Anyscale

[![NeurIPS 2026 Education Track](https://img.shields.io/badge/NeurIPS%202026-Education%20Track-ffb444?labelColor=11161c)](https://neurips-education-track.github.io/2026/)
[![Interactive lesson](https://img.shields.io/badge/lesson-cut--ai--edu.pages.dev-ffb444?labelColor=11161c)](https://cut-ai-edu.pages.dev/)
[![Offline use](https://img.shields.io/badge/offline-no%20GPU%20or%20installation-7ee7e1?labelColor=11161c)](START_HERE.md)
[![Content license](https://img.shields.io/badge/content-CC%20BY%204.0-a6abb3?labelColor=11161c)](LICENSE_CONTENT_CC-BY-4.0.txt)
[![Code license](https://img.shields.io/badge/code-Apache%202.0-a6abb3?labelColor=11161c)](LICENSE_CODE_APACHE-2.0.txt)

<a href="interactive/media/montage-rain-fog-night-clear.mp4"><img src="docs/assets/weather-montage.gif" width="760" alt="A recorded urban drive rendered as rain, fog, night, and clear conditions"></a>

*One recorded drive, restaged under four conditions with NVIDIA Cosmos Transfer 2.5. Road layout, vehicles, and camera motion follow the recording.*

**[Open the lesson](https://cut-ai-edu.pages.dev/)** · [Paper (PDF)](paper/cut_neurips2026_education.pdf) · [Teaching page](https://cut-ai-edu.pages.dev/teaching) · [Projector mode](https://cut-ai-edu.pages.dev/present) · [Evidence](https://cut-ai-edu.pages.dev/evidence) · [Paint the Trail Gallery](https://paint-the-trail-gallery.pages.dev/)

</div>

---

## Contents

1. [Start here](#start-here)
2. [What the lesson teaches](#what-the-lesson-teaches)
3. [Walk through the lesson](#walk-through-the-lesson)
4. [How the judge works](#how-the-judge-works)
5. [Run everything offline](#run-everything-offline)
6. [Regenerate the videos](#regenerate-the-videos)
7. [Repository map](#repository-map)
8. [Scope and limitations](#scope-and-limitations)
9. [Related work, citation, and license](#related-work)

---

## Start here

| I want to… | Go to | Time | Needs |
| --- | --- | ---: | --- |
| **Take the lesson** | [cut-ai-edu.pages.dev](https://cut-ai-edu.pages.dev/), or [offline](#run-everything-offline) | 15–20 min | A browser |
| **Present it** (poster, talk, class opener) | [Projector mode](https://cut-ai-edu.pages.dev/present) | 5 min | A browser; arrow keys advance |
| **Teach it** | [Teaching page](https://cut-ai-edu.pages.dev/teaching), [teaching guide](docs/TEACHING_GUIDE.md), [worksheet](docs/LEARNER_WORKSHEET.md), [answer key](docs/ANSWER_KEY.md) | 5, 15–20, or 35–40 min | A browser; printable PDFs in [`pdf/`](pdf/) |
| **Check the claims** | [Evidence page](https://cut-ai-edu.pages.dev/evidence), [reproducibility record](docs/REPRODUCIBILITY.md), [media provenance](docs/MEDIA_PROVENANCE.md) | 10 min | A browser |
| **Experiment with the selector** | [`source/scoring.py`](source/scoring.py), [`notebooks/selector_lab.ipynb`](notebooks/selector_lab.ipynb) | 15 min | Python 3; Jupyter for the notebook. No other packages |
| **Regenerate the videos** | [Regenerate the videos](#regenerate-the-videos) | Varies | NVIDIA GPUs with 48 GB or more, Hugging Face access |

---

## What the lesson teaches

Rare driving conditions such as dense fog, heavy snow, or low-sun glare are hard to record safely and on demand. A controllable video model can restage a recorded drive under a requested condition while spatial guidance keeps the road layout in place. Individual samples still vary in how well they show the condition, preserve the scene, and stay stable over time.

This resource teaches **verifier-guided test-time scaling** for generative video:

1. **Generate.** Spend extra inference compute to sample N candidate videos from a fixed generator. Only the random seed changes.
2. **Verify.** Score each candidate against an application rubric, and remove any candidate that fails a hard requirement.
3. **Select.** Keep the best eligible candidate, or keep none when nothing qualifies.

> Generation creates options. The judge turns options into a decision.

Learners see how the candidate budget, the rubric weights, and the gate thresholds change the final selection, and how an incomplete scoring rule can favor the wrong clip as N grows.

**Audience.** First-time NeurIPS attendees and first-year university students for the core route; the judge lab and research notes go further. No code, diffusion maths, or GPU is required.

---

## Walk through the lesson

The full lesson is one page, [`interactive/index.html`](interactive/index.html). The chapter bar at the top jumps to parts 1, 2, 3, 5, 6, and 9.

| # | Part | What the learner does |
| ---: | --- | --- |
| 1 | **Why this matters** | Sees why rare conditions are scarce in fleet data, compares four ways to get such data, and learns what test-time scaling is and where its extra compute is spent. |
| 2 | **Start with fog** | Votes between two fog takes from the same drive, prompt, and settings, before seeing any score. |
| 3 | **Select a candidate** | Grows N from 1 to 8 and watches the selected take change. Then adjusts rubric weights and a minimum street-fidelity gate: intensity alone picks Take 07, a smoke-like plume; the balanced rubric picks Take 04; a gate of 97 rejects all eight. |
| 4 | **Repeat for rain and snow** | Runs the same comparison with the same 4 seeds under rain and snow prompts. |
| 5 | **Judge lab** | Builds a judge in three steps. **Criteria:** follows one road edge through each generated scene, starting with the embedded [Paint the Trail Gallery](https://paint-the-trail-gallery.pages.dev/). **Reference:** compares generated snow with real footage of the same place. **Automation:** reviews a clip, reveals a recorded VLM judgment, and compares the blind and paired passes. See [How the judge works](#how-the-judge-works). |
| 6 | **Lessons learned** | Reviews what the recorded cases showed, each with what was observed and the next test to run. |
| 7 | **Check your understanding** | Answers 8 questions on sampling, gates, abstention, proxy optimization, and selector design. Answers are in [`docs/ANSWER_KEY.md`](docs/ANSWER_KEY.md). |
| 8 | **Design a verifier** | Writes a selector for a new task: what counts as useful, what forces rejection, and how to test the judge itself. |
| 9 | **The final cut** | Picks a scene, reveals the edit, and decides whether to keep it, reject it, or ask for more evidence. |

<table>
<tr>
<td width="50%"><img src="docs/assets/fog-vote.gif" alt="Fog Take 04 and fog Take 07 side by side"></td>
<td width="50%"><img src="docs/assets/candidate-pool.gif" alt="The eight fog candidates in the candidate pool"></td>
</tr>
<tr>
<td><b>Blind comparison.</b> Two fog candidates from the same drive, prompt, and settings. Learners choose before any score is shown.</td>
<td><b>Candidate budget.</b> The pool grows from N = 1 to N = 8. Which take wins depends on the rubric.</td>
</tr>
</table>

**Other pages**

| Page | Online | Purpose |
| --- | --- | --- |
| [`interactive/present.html`](interactive/present.html) | [Open](https://cut-ai-edu.pages.dev/present) | Projector mode: six stops, controlled with the arrow keys |
| [`interactive/teaching.html`](interactive/teaching.html) | [Open](https://cut-ai-edu.pages.dev/teaching) | Teaching routes, facilitation prompts, assessment guidance, and a printable worksheet |
| [`interactive/evidence.html`](interactive/evidence.html) | [Open](https://cut-ai-edu.pages.dev/evidence) | Recorded judge responses, documented failure cases, measured timings, and data sources |

**Tips.** The gallery is open by default; add `?gallery=closed` to the lesson URL to start with it closed, for example when presenting. Keyboard navigation, visible focus, and reduced-motion settings are supported throughout.

---

## How the judge works

The fog exercise (parts 2 and 3) uses **fixed illustrative scores** based on visual inspection, so learners first see selection without a model. Each candidate shows its observation, scoring rationale, and weighted calculation.

The judge lab (part 5) follows a **recorded review by Qwen3-VL-32B-Instruct** (greedy decoding, up to 700 output tokens). The judge reviews each clip twice:

| | Blind pass | Paired pass |
| --- | --- | --- |
| **Sees** | The generated clip only, at 4 frames per second | The source clip and the generated clip, each at 3 frames per second, plus the target condition |
| **Returns** | Photorealism, physical plausibility, temporal consistency, and overall quality, each 1 to 5, plus a description of weather and light | Structure preservation, condition achieved, and semantic consistency, each 1 to 5, plus lists of added objects and contradictions |
| **Can catch** | Clips that look broken on their own | Clips that miss the request or change the scene |

The two passes fail differently, and comparing them is the point of the lab:

- **Night rain.** The request was night with steady rain, but the clip stayed in daylight. The blind pass rated overall quality **5/5**. Only the paired pass, which knows the request, caught it: condition achieved **2/5**.
- **Frost at dawn.** The paired pass listed an added striped hood among the new objects, yet rated structure preservation **5/5**. Across all 735 paired reviews in the recorded showcase run, the structure rating was 5 every time.

Learners therefore read the judge's text as well as its numbers, and add an explicit gate where a rating does not discriminate.

**Where the data is.** The exact prompts and every recorded response shown in the lesson are in [`interactive/evidence/reviewed-data.json`](interactive/evidence/reviewed-data.json); [`interactive/evidence/README.md`](interactive/evidence/README.md) maps each claim to its source record. No model runs in the browser.

---

## Run everything offline

Everything except the online gallery runs from this repository with no account, network connection, GPU, model download, or package installation.

**1. Get the files.** Clone the repository, or download and unzip it:

```bash
git clone https://github.com/miss-classification/cut-ai-edu.git
cd cut-ai-edu
```

**2. Start a local web server** from the repository root. Browsers block some video playback from `file://` pages, so a server is the reliable option:

```bash
python3 -m http.server 8000
```

**3. Open the lesson** at [http://localhost:8000/interactive/](http://localhost:8000/interactive/). The projector, teaching, and evidence pages are at `present.html`, `teaching.html`, and `evidence.html` in the same folder.

Offline, the embedded gallery cannot load; the lesson shows 10 recorded comparisons in its place.

**Explore the selector from the command line.** No dependencies beyond Python 3:

```bash
python3 source/scoring.py --n 8                                        # balanced rubric: Take 04 wins
python3 source/scoring.py --n 8 --weather 100 --structure 0 --stability 0   # intensity only: Take 07 wins
python3 source/scoring.py --n 8 --reject take07                        # exclude a candidate
```

**Notebook.** [`notebooks/selector_lab.ipynb`](notebooks/selector_lab.ipynb) examines candidate budget, rubric weights, proxy failure, and rating uncertainty. It uses only the Python standard library:

```bash
pip install jupyterlab
jupyter lab notebooks/selector_lab.ipynb
```

---

## Regenerate the videos

The browser lesson does not need this. Follow these steps only to regenerate the lesson's 8 fog candidates and the 4 rain and 4 snow candidates with NVIDIA Cosmos Transfer 2.5, using the Ray wrapper in [`generation/`](generation/).

### What this reproduces

| Videos | Reproducible from this repository |
| --- | --- |
| The 16 fog, rain, and snow candidates used in the lesson | **Yes.** Configurations, prompts, and seeds are in [`generation/experiments/`](generation/experiments/) |
| The gallery and evidence comparisons (Boreas, GOOSE, GrandTour, TartanDrive 2.0, Wikimedia Commons) | **No.** These were produced with a separate depth-control pipeline, [`cosmos-offroad-ray`](https://github.com/miss-classification/cosmos-offroad-ray). The lesson ships the resulting clips, prompts, seeds, and recorded judge responses |

Generated videos will not be byte-identical to the published ones. The model-weight revision was not recorded, and outputs vary with the GPU type. See [`docs/REPRODUCIBILITY.md`](docs/REPRODUCIBILITY.md).

### Before you start

- **GPUs:** NVIDIA GPUs with **48 GB or more** each, such as L40S, A100 80 GB, H100, or B200. The model does not fit on 40 GB cards.
- **Model access:** a Hugging Face account that has accepted the terms for [`nvidia/Cosmos-Transfer2.5-2B`](https://huggingface.co/nvidia/Cosmos-Transfer2.5-2B) and its guardrail models, plus a read token.
- **Disk:** about 60 GB for the container image and the model cache.

### Option A: container on one machine (H100 or B200)

Requires Docker, the NVIDIA Container Toolkit, and NVIDIA driver 580 or newer.

```bash
# 1. Build the image (from the repository root)
docker build -f generation/docker/Dockerfile -t cut-cosmos:cu130 .

# 2. Download the source drive
export DATA=$HOME/cut-data CACHE=$HOME/cut-cache
mkdir -p "$DATA/cosmos-tests/car" "$CACHE/hf"
curl -L -o "$DATA/cosmos-tests/car/car_input.mp4" \
  https://media.githubusercontent.com/media/nvidia-cosmos/cosmos-transfer2.5/2ff49d0717af02057ae79bc75c00fbff9da1b4e7/assets/car_example/car_input.mp4

# 3. Start the container
export HF_TOKEN=...   # your Hugging Face read token; never commit it
docker run --rm -it --gpus all --ipc=host --shm-size=64g -e HF_TOKEN \
  -v "$DATA":/mnt/user_storage -v "$CACHE":/mnt/cluster_storage cut-cosmos:cu130 bash

# 4. Inside the container: validate, then generate (-n = number of GPUs)
ray start --head
FLAGS="--venv-path $COSMOS_VENV --cosmos-src $COSMOS_SRC --hf-home /mnt/cluster_storage/hf"
python -m cosmos_ray plan generation/experiments/directors_cut.yaml $FLAGS
python -m cosmos_ray run  generation/experiments/directors_cut.yaml $FLAGS --engine actor-pool -n 8
python -m cosmos_ray run  generation/experiments/weather_replication.yaml $FLAGS --engine actor-pool -n 8
```

Outputs land in `$DATA/cosmos-runs/<experiment>/`, with a `manifest.jsonl` recording status, timings, and peak memory per video. The [container guide](generation/docker/README.md) explains each step. The image follows the build steps used for the lesson but has not yet been run end to end on H100 or B200; please report problems in the repository issues.

### Option B: an existing Ray cluster

Every worker must see the same shared storage. Edit the input and output paths in `generation/experiments/*.yaml`, then:

```bash
export PYTHONPATH="$PWD/generation"
python generation/tests/test_cosmos_ray.py                          # driver-side tests, no GPU needed
python -m cosmos_ray plan generation/experiments/directors_cut.yaml  # validate inputs, paths, environment
python -m cosmos_ray run  generation/experiments/directors_cut.yaml --engine actor-pool -n 4
python -m cosmos_ray run  generation/experiments/weather_replication.yaml --engine actor-pool -n 4
```

The [Ray cluster guide](generation/README.md) covers environment setup.

### Recorded lesson configuration

| Setting | Value |
| --- | --- |
| Model | Cosmos Transfer 2.5, `edge/distilled`, source revision `2ff49d0` |
| Denoising steps | 4 |
| Guidance | 4 |
| Frames | 93 |
| Edge control weight | 0.65 |
| Guardrails | Enabled |
| Hardware | Four NVIDIA L40S GPUs |

Guardrails are on by default. A blocked sample is recorded as `guardrail_blocked`; review all generated media before reuse.

---

## Repository map

| Path | Contents |
| --- | --- |
| [`interactive/`](interactive/) | The browser lesson, projector mode, teaching page, evidence page, and compressed media |
| [`interactive/evidence/`](interactive/evidence/) | Recorded judge prompts and responses, annotations, and the claim-to-record map |
| [`paper/`](paper/) | Camera-ready paper in the NeurIPS 2026 template, with LaTeX source |
| [`docs/`](docs/) | Teaching guide, worksheet, answer key, rubric, accessibility, provenance, and reproducibility notes |
| [`pdf/`](pdf/) | Printable teaching guide, worksheet, and answer key |
| [`data/`](data/) | Illustrative selector annotations |
| [`notebooks/`](notebooks/) | Selector analysis notebook |
| [`source/`](source/) | Scoring script, lesson configurations, and sanitized generation manifests |
| [`generation/`](generation/) | Cosmos Transfer 2.5 and Ray wrapper, experiment configurations, tests, and the H100/B200 container |
| [`references/`](references/) | Research and implementation references |

---

## Scope and limitations

This resource demonstrates generation, evaluation, and selection for teaching. It makes no claims about autonomous-driving performance, physical realism, or vehicle safety, and no downstream perception or planning system was evaluated.

- The fog scores are illustrative annotations, not measurements.
- The judge responses are recorded model outputs, not human labels. Estimating verifier error requires independent labels.
- Instructors adapting the lesson to another application should replace the example pool and annotations with material from that application.

---

<a id="related-work"></a>
## Related work, citation, and license

**Related work.** Verifier-guided video search (Video-T1, ICCV 2025), inference-time scaling for diffusion models (Ma et al., CVPR 2025), video reward models from human feedback (NeurIPS 2025), application-driven video judging (WorldModelBench, NeurIPS 2025), verifier imperfection in test-time scaling (ROC-n-reroll, ICLR 2026), and coverage and reward hacking in inference-time alignment (ICML 2025). Full references are in [`references/REFERENCES.bib`](references/REFERENCES.bib).

**Upstream resources.** [Cosmos Transfer 2.5 source](https://github.com/nvidia-cosmos/cosmos-transfer2.5) · [Cosmos Transfer 2.5 model](https://huggingface.co/nvidia/Cosmos-Transfer2.5-2B) · [Ray documentation](https://docs.ray.io/)

**Citation**

```bibtex
@inproceedings{chua2026weather,
  title     = {How Do You Test Weather You Cannot Schedule? A Visual Lesson on Verifier-Guided Test-Time Scaling for Generative Video},
  author    = {Chua, Alicia and Laosunthara, Pawarit and Tang, Eric},
  booktitle = {NeurIPS 2026 Education Track},
  year      = {2026},
  url       = {https://cut-ai-edu.pages.dev/}
}
```

**License.** Original educational content is licensed under [CC BY 4.0](LICENSE_CONTENT_CC-BY-4.0.txt) and original code under [Apache 2.0](LICENSE_CODE_APACHE-2.0.txt). Third-party software, model materials, source media, generated media, names, and trademarks remain subject to their upstream terms. Clips derived from GOOSE, GrandTour, and some Wikimedia Commons files are licensed CC BY-SA 4.0. See [LICENSE_SCOPE.md](LICENSE_SCOPE.md), [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md), and [docs/MEDIA_PROVENANCE.md](docs/MEDIA_PROVENANCE.md).
