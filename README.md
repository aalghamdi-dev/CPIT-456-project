# Loan Desk Estimator

A browser tool for comparing **Basic COCOMO I** with the **COCOMO II Early Design** model using a campus equipment-loan system as the case study (`CPIT-456`).

## Run it

Download or clone this repository, then open `loan-desk-estimator.html` in a modern browser. No installation, server, or internet connection is needed.

## Features

- **Module breakdown & custom modules:** Edit estimated new logical LOC for each module, view each module's percentage share of total size, or add/remove modules dynamically.
- **Quick scenarios:** Switch between **Baseline (4.8 KLOC)**, **Tight & complex**, and **Large scale (20 KLOC)** presets, or click **Restore baseline** to reset.
- **Full COCOMO I & II controls:** Choose the COCOMO I development mode (`Organic`, `Semi-detached`, `Embedded`), select COCOMO II `PREX` across the 7-point rating scale, and expand **Advanced COCOMO II parameters** to adjust all 5 Scale Factors (`PREC`, `FLEX`, `RESL`, `TEAM`, `PMAT`) and the remaining 6 Early Design Effort Multipliers (`RCPX`, `RUSE`, `PDIF`, `PERS`, `FCIL`, `SCED`).
- **Visual & tabular comparison:** View side-by-side effort and labor cost bars, a difference column (`II vs I`) across every metric, a live SVG **Size sensitivity curve** (`KLOC vs. Effort`), live substituted formulas in **How the estimates work**, and a **Print / PDF** view.

## Verify calculations

Run the included Node.js verification script to check the COCOMO I and COCOMO II Early Design formulas inside `loan-desk-estimator.html`:

```sh
node verify-cocomo.mjs
```

## References

- Boehm et al., *COCOMO II Model Definition Manual*, version 2.1, 2000.
- Keesee, “Satellite Systems Software,” MIT OpenCourseWare, 16.851 Satellite Engineering, Fall 2003.
