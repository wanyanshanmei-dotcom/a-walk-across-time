# A Walk Across Time

An interactive musical timeline by Shanmei Wanyan. Trace your life beside Su Shi's chronology and hear the two timelines as a duet. The English exhibit includes 35 historical entries. Personal entries stay in the browser and can be downloaded as a score.

[Open the exhibit](https://wanyanshanmei-dotcom.github.io/a-walk-across-time/)

## How it works

[`curve_engine.py`](curve_engine.py) implements shape-preserving interpolation, age ranges, and sampling for imagined years. [`score_engine.py`](score_engine.py) turns the curves into an age-aligned score for piano, flute, and accompaniment. The chart and composition share the same interpolator. JavaScript connects the compiled engine to the browser interface, saved entries, and Web Audio playback.

[Transcrypt 3.9.5](https://pypi.org/project/Transcrypt/3.9.5/) compiles the Python source to JavaScript, and esbuild bundles it into `engine.js`. The published site and offline preview run in a browser without a local Python installation. The [Transcrypt runtime notice and Apache 2.0 license](assets/licenses/Transcrypt.txt) accompany the build.

## Run and verify

GitHub Pages serves the root of `main`. To preview the checked-in build locally, run `python3 -m http.server 4173 --bind 127.0.0.1` in the repository.

To rebuild the engine and generate a standalone `preview.html`, use Python 3 and Node.js.

```sh
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r requirements-build.txt
npm ci
npm run build
npm run verify
```

For numerical parity, save the [pre-migration model](https://raw.githubusercontent.com/wanyanshanmei-dotcom/a-walk-across-time/570c45f0d703b95539fbbe42ce4aef33b1b5e9b6/model.js) as `original-model.mjs` and run `node verify-parity.mjs /path/to/original-model.mjs`. The check compares complete scores and their notes, passages, sampled curves, deterministic future scenarios, and existing profile files.

See the [piano sample credits](assets/piano/ATTRIBUTION.md). Historical sources and survey methods are linked inside the exhibit.
