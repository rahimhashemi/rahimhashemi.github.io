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

Estimate league-phase and knockout-stage outcomes under uncertainty.

## Engineering approach

- Time-ordered calibration of match outcome probabilities.
- Monte Carlo simulation of UEFA Champions League and Europa League tournament paths.
- Comparison against baseline models and reproducible reports.

## Key design decisions

**Time-ordered evaluation.** Model selection uses the 2024–25 training season, with 2025–26 held out for validation. Raw Elo and simpler baselines help establish whether calibration adds value.

**Simulation is not validation.** More Monte Carlo samples reduce sampling noise, not model bias or input uncertainty. Match-level evaluation is therefore kept separate from tournament forecasts.

## Validation results

| Model | Log loss | Brier score |
| --- | ---: | ---: |
| Raw Elo | 0.9989 | 0.1986 |
| Calibrated | 0.9667 | 0.1899 |

The [backtest report](https://github.com/rahimhashemi/champions-path/blob/master/reports/backtest.md) includes paired matchday-bootstrap intervals and baseline comparisons. The validation set contains eight matchdays; cross-season generalization remains uncertain.

## Evidence and boundaries

The committed UCL match-level backtest reports a 3.2% reduction in log loss and 4.3% reduction in Brier score against raw Elo on 144 validation matches. These results do not independently validate tournament-level champion probabilities. Europa League parameters remain provisional. See the repository for methodology and dated snapshots.
