---
title: "Champions Path"
category: "Public repository"
summary: "Reproducible football tournament forecasts using calibrated match models, Monte Carlo simulation and probabilistic backtesting."
status: "Research project"
technologies: ["Python","NumPy","Monte Carlo","Elo"]
order: 5
repository: "https://github.com/rahimhashemi/champions-path"
---

## Problem

Estimate league-phase and knockout-stage outcomes under uncertainty.

## Engineering approach

- Time-ordered calibration of match outcome probabilities.
- Monte Carlo simulation of UEFA Champions League and Europa League tournament paths.
- Comparison against baseline models and reproducible reports.

## Evidence and boundaries

The committed UCL match-level backtest reports a 3.2% reduction in log loss and 4.3% reduction in Brier score against raw Elo on 144 validation matches. These results do not independently validate tournament-level champion probabilities. Europa League parameters remain provisional. See the repository for methodology and dated snapshots.
