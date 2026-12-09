# Loan Desk Estimator

A small, offline browser tool for comparing Basic COCOMO I with the COCOMO II Early Design model using a campus equipment-loan system as the case study.

## Run it

Download or clone this repository, then open `loan-desk-estimator.html` in a modern browser. No installation, server, or internet connection is needed.

## Use it

Edit the estimated new lines of code for each module, the monthly labor rate in SAR, or the model assumptions. The page calculates effort, duration, average staffing, and estimated labor cost for both models. Choose **Restore baseline** to return to the example values.

The starting case uses 4,800 LOC across four modules and a labor rate of SAR 14,000 per person-month. These are illustrative project assumptions, not measured results. COCOMO II uses nominal scale factors and lets you vary the team experience multiplier (PREX).

## References

- Boehm et al., *COCOMO II Model Definition Manual*, version 2.1, 2000.
- Keesee, “Satellite Systems Software,” MIT OpenCourseWare, 16.851 Satellite Engineering, Fall 2003.
