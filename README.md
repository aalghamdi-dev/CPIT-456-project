# Loan Desk Estimator

A browser tool for comparing **Basic COCOMO I** with the **COCOMO II Early Design** model using a campus equipment-loan system as the case study (`CPIT-456`).

## Run it

Download or clone this repository, then open `loan-desk-estimator.html` in a modern browser. No installation, server, or internet connection is needed.

## Features

- **Section-by-section layout:** A sidebar opens one section at a time: Overview, Size (LOC), COCOMO I, COCOMO II, Comparison, Schedule & team, Cost (SAR), Size sensitivity, and Method & references. Each model section shows its calculation step by step with your current numbers, a live summary bar stays at the top, and Previous/Next buttons make it easy to present in order.
- **Scenarios:** Choose **Baseline**, **Tight & complex**, or **Large scale**. Each card explains its purpose, key assumptions, and when to use it. Switching scenarios or clicking **Reset to baseline** after editing asks for confirmation first.
- **Module editor:** Edit each module's new logical LOC and see its share of total size and the running total. Add or remove modules; a removed module can be restored with **Undo**. Invalid sizes show an inline message on the affected field.
- **Full COCOMO I & II controls:** Choose the COCOMO I development mode (`Organic`, `Semi-detached`, `Embedded`) and COCOMO II `PREX`. Expand **Advanced COCOMO II drivers** to adjust all 5 Scale Factors (`PREC`, `FLEX`, `RESL`, `TEAM`, `PMAT`) and the 6 other Early Design Effort Multipliers, grouped as Product (`RCPX`, `RUSE`), Platform (`PDIF`), Personnel (`PERS`), and Project (`FCIL`, `SCED`). Each driver has a short explanation, and changed drivers are highlighted.
- **Results & comparison:** Effort, duration, average staffing, and labor cost are shown for both models with zero-based comparison bars and a plain-language difference. After you edit, a line shows the impact of your changes compared with the starting scenario.
- **Analysis:** **Why the estimates differ** splits the effort ratio exactly into a starting multiplier and a size-scaling factor. Also includes a **Difference analysis** table, an interactive **effort vs. project size** chart (mouse, touch, or keyboard), case-study assumptions, and live substituted formulas.
- **Export:** **Export PDF** opens a print-optimised report (results first, all sections expanded); **Copy summary** copies a plain-text summary.
- **Accessibility:** Keyboard operable, visible focus, labelled controls and errors, WCAG AA contrast in light and dark themes (the dark theme follows the OS setting by default), and responsive layouts from phone to desktop.

## Verify calculations

Run the included Node.js verification script to check the COCOMO I and COCOMO II Early Design formulas inside `loan-desk-estimator.html`:

```sh
node verify-cocomo.mjs
```

## References

- Boehm et al., *COCOMO II Model Definition Manual*, version 2.1, 2000.
- Keesee, “Satellite Systems Software,” MIT OpenCourseWare, 16.851 Satellite Engineering, Fall 2003.
