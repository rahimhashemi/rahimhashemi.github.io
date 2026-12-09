---
domain: "modeling"
title: "Champions Path"
category: "Public repository"
summary: "Reproducible football tournament forecasts using calibrated match models, Monte Carlo simulation and probabilistic backtesting."
status: "Research project"
technologies: ["Python","NumPy","Monte Carlo","Elo"]
order: 5
repository: "https://github.com/rahimhashemi/champions-path"
focus: "Probabilistic modeling & simulation"
flow: ["Historical match data","Calibrate probabilities","Simulate tournament","Summarize uncertainty"]
highlight: "3.2% lower log loss versus raw Elo on 144 validation matches."
gallery:
  - file: calibration.svg
    kind: report
    title: "Probability calibration"
    alt: "Calibration plot comparing predicted probability with observed frequency. Blue points rise from the lower left toward the upper right, with a dashed diagonal reference."
    caption: "Original calibration chart from the public Champions Path backtest report. It compares predicted probabilities with observed frequencies; the dashed diagonal represents ideal calibration. The chart is descriptive evidence, not proof of tournament-level forecast accuracy."
    width: 560
    height: 560
    source: "https://github.com/rahimhashemi/champions-path/blob/e7533262078843290591061e23cca1506377dbae/reports/calibration.svg"
---

## Problem

Estimate league-phase and knockout outcomes for 36 teams under uncertain match results and team strength. The engineering challenge is to distinguish probabilistic model quality from simulation precision, retain reproducible inputs, and communicate uncertainty without presenting a dated forecast as a live result.

## Architecture and responsibilities

Champions Path is a Python/NumPy research project with separate historical evaluation and current-season simulation layers.

- **Data:** committed historical match snapshots and a typed [league-phase parser](https://github.com/rahimhashemi/champions-path/blob/e7533262078843290591061e23cca1506377dbae/src/champions_path/data.py); separate competition fixtures, results and strength inputs.
- **Historical match model:** [time-ordered Elo calibration](https://github.com/rahimhashemi/champions-path/blob/e7533262078843290591061e23cca1506377dbae/src/champions_path/calibration.py) and a normalized [correlated-Poisson probability matrix](https://github.com/rahimhashemi/champions-path/blob/e7533262078843290591061e23cca1506377dbae/src/champions_path/probability.py).
- **Current-season strength:** [precision-weighted Bayesian blending](https://github.com/rahimhashemi/champions-path/blob/e7533262078843290591061e23cca1506377dbae/src/champions_path/ratings.py) of preseason ratings, coefficient history and observed form; an optional [form/xG snapshot contract](https://github.com/rahimhashemi/champions-path/blob/e7533262078843290591061e23cca1506377dbae/src/champions_path/features.py).
- **Tournament engine:** batched NumPy [Monte Carlo simulation](https://github.com/rahimhashemi/champions-path/blob/e7533262078843290591061e23cca1506377dbae/src/champions_path/simulation.py) using fixed completed results and sampled remaining matches.
- **Evaluation and reporting:** [baseline comparisons and uncertainty diagnostics](https://github.com/rahimhashemi/champions-path/blob/e7533262078843290591061e23cca1506377dbae/src/champions_path/backtest.py), with a [CLI](https://github.com/rahimhashemi/champions-path/blob/e7533262078843290591061e23cca1506377dbae/src/champions_path/cli.py) for calibration, simulation and report generation.

## Engineering approach

The historical model uses 144 Champions League matches from 2024–25 for parameter selection and 144 from 2025–26 for out-of-sample evaluation. All predictions within a matchday are made before any result from that matchday updates the ratings. The validation season is evaluated sequentially, with ratings updated after each completed matchday but no parameter retuning. Previous-season ratings are shrunk toward 1500 before the next season.

The selection objective is log loss plus class-averaged Brier score. The search evaluates 144 structural combinations, followed by four Dixon-Coles candidates. The [committed parameters](https://github.com/rahimhashemi/champions-path/blob/e7533262078843290591061e23cca1506377dbae/src/champions_path/calibrated_params.json) select home advantage 55, Elo K-factor 32, total expected goals 3.3, margin weight 0.55 and rho 0.00. The correlated-Poisson shared component remains active even when the low-score correction is neutral.

For current-season forecasts, the Bayesian blend increases the weight of form as observations accumulate. Attack and defence estimates are shrunk toward the competition average. The tournament engine draws persistent strength and attack/defence perturbations per simulated tournament, then samples scorelines, league standings and knockout paths. The default is 300,000 simulations, processed in batches of at most 10,000. The same engine supports UCL and UEL snapshots, but the latter reuses UCL-calibrated match parameters.

## Key design decisions

**Time-ordered evaluation rather than random match splits.** Training-only parameter selection, a held-out season and forecasts before matchday updates reduce look-ahead leakage. Rolling-origin evaluation on the training season adds a stability diagnostic. The small number of completed seasons still limits generalization.

**Compare against meaningful baselines.** Uniform probabilities, smoothed historical frequencies and untuned Elo use the same validation matches. Proper probabilistic scores penalize inaccurate probability assignments; accuracy is secondary. A model that predicts the most common outcome can have reasonable accuracy without useful discrimination.

**Separate model uncertainty from Monte Carlo sampling error.** More simulations reduce sampling error, not model bias or input uncertainty. The current-season power blend, goal adjustments and persistent perturbations extend the historical match model and are not independently validated by its backtest. The blend's variance assumptions are heuristic.

**Reproducible snapshots rather than an implicit live feed.** Historical inputs are committed and the current forecasts are dated snapshots. The [project README](https://github.com/rahimhashemi/champions-path/blob/e7533262078843290591061e23cca1506377dbae/README.md) documents provenance and the CLI. A fixed seed supports repeatability with the same code, inputs and dependency environment; dependencies have version ranges rather than a fully locked environment.

## Failure handling

- **Incomplete historical input:** the loader rejects a season without the expected 144 league-phase matches.
- **Uneven optional feature coverage:** the form snapshot must contain exactly the expected team set and provider/as-of metadata; missing xG is not fabricated. This checks coverage, not the truth of the supplied values.
- **Unresolved standings ties:** points, goal difference and goals scored are used first, followed by seeded random ordering when the available criteria cannot separate teams.
- **Probability consistency:** the score matrix is normalized; automated tests check outcome partitions, 36-team output, total champion probability and monotonic stage reach. These are structural checks, not forecast-accuracy guarantees.

## Evidence and validation

The [backtest report](https://github.com/rahimhashemi/champions-path/blob/e7533262078843290591061e23cca1506377dbae/reports/backtest.md) and [machine-readable results](https://github.com/rahimhashemi/champions-path/blob/e7533262078843290591061e23cca1506377dbae/reports/backtest.json) record the following on the 144 validation matches:

| Model | Log loss | Brier | Accuracy |
| --- | ---: | ---: | ---: |
| Uniform | 1.0986 | 0.2222 | 49.3% |
| Historical frequency | 1.0271 | 0.2064 | 49.3% |
| Raw Elo | 0.9989 | 0.1986 | 50.7% |
| Calibrated | 0.9667 | 0.1899 | 55.6% |

Lower log loss and Brier are better; the Brier score is averaged across three outcome classes. The uniform baseline's accuracy comes from selecting the first class when probabilities tie. The calibrated model reports 3.2% lower log loss and 4.3% lower Brier versus raw Elo.

Paired matchday bootstrap (2,000 resamples) reports a log-loss delta of -0.0323 with a 95% interval [-0.0597, -0.0080], and a Brier delta of -0.0087 with interval [-0.0150, -0.0030]. Negative differences favor the calibrated model. Only eight validation matchdays are resampled; these intervals do not establish robust future-season performance. The original reliability plot below pools three outcome probabilities per match into probability bins; it is descriptive, not independent evidence of tournament calibration.

Measured CI evidence: on 6 December 2026 UTC, the [Python 3.12 test job](https://github.com/rahimhashemi/champions-path/actions/runs/47700621099/job/146243592724) passed all 11 tests. The [backtest test](https://github.com/rahimhashemi/champions-path/blob/e7533262078843290591061e23cca1506377dbae/tests/test_backtest.py) checks improvement against raw Elo; [simulation tests](https://github.com/rahimhashemi/champions-path/blob/e7533262078843290591061e23cca1506377dbae/tests/test_simulation.py) run 1,000 simulations per competition and check probability invariants. [Calibration tests](https://github.com/rahimhashemi/champions-path/blob/e7533262078843290591061e23cca1506377dbae/tests/test_calibration.py) check historical match counts and deterministic evaluation. The committed full report was reviewed, not independently regenerated during this portfolio update.

To reproduce the research, check out the linked source revision and install its development dependencies as documented. Run the following from the repository root:

```bash
champions-path calibrate
champions-path backtest
champions-path simulate --competition ucl --sims 300000 --seed 20261106 --output ucl.csv
python -m pytest -q
```

## Boundaries

The backtest evaluates three-way match outcomes, not independently validated tournament-level champion probabilities. The current-season Bayesian layer and UEL adapter need separate validation. The knockout engine models paired-position playoff and round-of-16 draws, but later-round pairing and leg order are simplified; it is not a complete implementation of UEFA draw and tie-break rules. The committed forecasts are dated Matchday 5 snapshots, not live standings. Uniform domestic/xG features are optional and not bundled; injuries, suspensions and expected lineups are absent. A displayed 0.0% can represent a nonzero probability below reporting precision. No betting, production-scale or future accuracy guarantee is made.
