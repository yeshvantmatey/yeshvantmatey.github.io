/* ==========================================================================
   Research Projects & Core Ideas Data
   Designed for project-by-project enrichment: drop figures into assets/figures/,
   add GitHub & Zenodo URLs, and refine summaries as we review each project folder.
   ========================================================================== */

window.PortfolioData = window.PortfolioData || {};

window.PortfolioData.projectCategories = [
  { id: "all", label: "All Projects" },
  { id: "earth-obs", label: "Earth Observation & AI" },
  { id: "physics-sim", label: "Physics Simulation & WUI" },
  { id: "control-opt", label: "Control & Optimization" },
  { id: "robotics-controls", label: "Robotics, Controls & Energy" }
];

window.PortfolioData.projects = [
  {
    id: "satellite-reliability-generative",
    featured: true,
    category: "earth-obs",
    categoryLabel: "Earth Observation & AI",
    status: "WACV 2027 Accepted",
    timeframe: "2024 – Present",
    title: "Unobserved but Burning: Satellite-Observation Reliability & Wildfire Reconstruction",
    tagline:
      "Auditing missing VIIRS satellite labels across 607 wildfires (13,607 fire-days) in WildfireSpreadTS, exposing severe post-gap blindness in wildfire-spread models (WACV 2027 Datasets Track), and motivating causal fire-state reconstruction.",
    summary:
      "Satellite active-fire maps record where a sensor detected thermal radiance, not where fire actually burned. Clouds, smoke, and detection limits routinely leave daily maps blank while a wildfire is still spreading—corrupting both evaluation targets and next-day model inputs. Auditing WildfireSpreadTS (607 events, 13,607 fire-days), I released per-day reliability flags covering 1,732 unreliable empty fire-days (12.73%), introduced an observation-aware evaluation protocol, and uncovered a severe post-gap blindness collapse across seven U-Net models (41–65% → 0–4% predicted probability on burning pixels)—motivating ongoing work on causal generative fire-state reconstruction.",
    coverFigure: {
      src: "assets/figures/proj01_overview_plate.png",
      caption: "Top: Representative interior satellite gap (Fire_25410483 drops to 0 px on day 2, then expands to 874 px on day 3). Bottom-left: Weather attribution & reliability tiers (88.6% high-confidence T1). Bottom-right: Single-day U-Net post-gap blindness collapse (0.63 → 0.01)."
    },
    headlineMetrics: [
      { value: "1,732 Days (12.73%)", label: "Unreliable empty fire-days flagged across 607 wildfires & 13,607 fire-days (1,532 high-confidence T1)" },
      { value: "41–65% → 0–4%", label: "Single-day U-Net predicted probability collapse on burning pixels after a flagged empty input (7 fits, 4 years)" },
      { value: "43.3% / 0.66%", label: "5-day U-TAE post-gap recall vs. precision on 192 positive crops—showing partial recovery at high false-positive cost" }
    ],
    tags: ["WACV 2027", "WildfireSpreadTS", "VIIRS & VNP14A1", "MTBS", "U-Net & U-TAE", "Dataset Auditing"],
    links: {
      github: "https://github.com/yeshvantmatey/unobserved-but-burning-wsts",
      zenodo: "https://doi.org/10.5281/zenodo.23876108",
      demoId: ""
    },
    publicationIds: ["wacv-2027-unobserved"],
    figures: [],
    subprojects: [
      {
        title: "1. Multi-Signal Reliability Audit of WildfireSpreadTS (WACV 2027 Accepted · Datasets Track)",
        bullets: [
          "The Sensor vs. Reality Gap: Across 607 wildfire events and 13,607 fire-days in WildfireSpreadTS (WSTS; 375 m VIIRS active-fire channel), 39.7% of fire-days are empty and 1,803 of 10,014 active-span fire-days (18.0%) fall inside 804 interior gaps (median length 2 days, max 14 days) flanked by active fire before and after.",
          "Three Corroborating Evidence Streams: (1) Fire continuity: 51.0% of gaps 'burn through' with post-gap burning pixels ≥ pre-gap count (33.1% exceed 1.5×); (2) Meteorology: gap days are significantly wetter, more humid, cooler, and lower in Energy Release Component (all fire-level Wilcoxon p ≤ 2.6×10⁻⁸ across 411 fires; persists on burned-through gaps, p = 8.65×10⁻³¹); (3) Companion satellite & burn scars: VIIRS VNP14A1 detects fire during 42.3% of high-confidence gaps, while independent MTBS burn-severity maps (588/607 fires) show a median 74% cumulative footprint overlap.",
          "Public Reliability Annotations (Zenodo v1.0.0): Explicitly classifies interior gaps into high-confidence unobserved fire (T1: 88.6% of gaps, sensitivity range 80.5–94.7% across joint thresholds), ambiguous (T2: 10.2%), and plausible true pause (T3: 1.2%, unflagged)—releasing 1,732 per-day reliability flags (12.73% of WSTS, including 1,532 T1 days)."
        ],
        figures: [
          {
            src: "assets/figures/proj01_fig3_filmstrip.png",
            wide: true,
            caption: "Figure 3 (WACV 2027): Representative interior satellite gap in Fire_25410483—active fire grows from 326 px (day 0) to 491 px (day 1), disappears completely on day 2 (0 px, red box), then reappears expanded at 874 px (day 3) and 632 px (day 4)."
          },
          {
            src: "assets/figures/proj01_fig1_prevalence.png",
            caption: "Figure 1 (WACV 2027): Interior-gap length distribution across 804 events (median 2 days, left) and burning-pixel counts before vs. after each gap (right)—51.0% of gaps end at or above pre-gap fire size."
          },
          {
            src: "assets/figures/proj01_fig2_attribution.png",
            caption: "Figure 2 (WACV 2027): Meteorological attribution (higher daily precipitation and lower ERC on interior-gap days) alongside the reliability-tier breakdown (88.6% T1 high-confidence unobserved fire, 10.2% T2 ambiguous, 1.2% T3 plausible true pause)."
          }
        ]
      },
      {
        title: "2. Observation-Aware Evaluation & Post-Gap Blindness Across U-Net and U-TAE",
        bullets: [
          "Observation-Aware Evaluation Protocol: Because a missing observation acts first as a corrupted target (day k+1) and next as a blank fire-location input (day k+1 → k+2), our flagged-only protocol excludes flagged empty targets while retaining them as model inputs. Across four held-out test years (2018–2021), flagged-only scoring shifts Average Precision (AP) by +0.67% to +1.36% relative (vs. +1.54% to +13.31% under detection-day filtering, which also removes unflagged empty targets).",
          "Post-Gap Blindness Collapse (Hidden by Aggregate Scores): Stratifying observed-target test samples by input type reveals severe failure when a single-day U-Net receives a flagged empty fire-day as input. Across all seven independently trained U-Net fits (spanning 4 test years, seeds, and training regimes), mean predicted probability on observed burning pixels collapses from 41–65% (after-observed) down to 0–4% (after-flagged) with non-overlapping 95% fire-clustered bootstrap CIs—and removing flagged targets during training (exclude-flagged) fails to fix it (0.615 → 0.010 on fold 0).",
          "Multi-Day Temporal Baseline (5-Day U-TAE) & Ongoing Reconstruction Direction: Evaluating a five-day U-TAE on the 2020 test fold (192 matched after-flagged positive target crops) partially recovers recall to 43.3% (vs. 0% for single-day U-Net at threshold 0.5), but with only 0.66% precision (F1 = 0.013), exposing a severe false-positive cost. Directly motivated by these findings, ongoing unpublished work explores causal generative fire-state reconstruction conditioned on observation history and reliability masks prior to forecasting."
        ],
        figures: [
          {
            src: "assets/figures/proj01_fig4_blindness_fold0.png",
            caption: "Figure 4 (WACV 2027): Post-gap blindness on fold 0 (test year 2021; 95% fire-clustered bootstrap CIs)—mean predicted probability on observed burning pixels collapses from ~0.61–0.65 to 0.002–0.038 after a flagged empty input across baseline seeds, exclude-flagged training, and random-drop controls."
          },
          {
            src: "assets/figures/proj01_fig5_blindness_replication.png",
            caption: "Figure 5 (WACV 2027): Cross-year replication of post-gap blindness across held-out test years 2021 (fold 0: 0.633 → 0.011) and 2018 (fold 7: 0.535 → ~0.000), confirmed across all seven single-day U-Net fits."
          }
        ]
      }
    ],
    deepDive: {
      idea:
        "Satellite active-fire maps record detections rather than ground-truth fire presence, and in sequential wildfire benchmarks a single missed overpass silently corrupts both a supervision target and the next day's input—causing severe post-gap model blindness concealed by aggregate metrics.",
      methodology: [
        "Audited all 607 wildfires and 13,607 fire-days in WildfireSpreadTS using fire continuity across 804 interior gaps, non-parametric day-level and paired fire-level meteorological tests, companion VIIRS VNP14A1 detections/cloud flags, and independent MTBS burn-severity footprint checks.",
        "Released 1,732 per-day reliability flags (12.73% of WSTS; 1,532 high-confidence T1) on Zenodo (DOI 10.5281/zenodo.23876108) with an observation-aware evaluation protocol excluding flagged empty targets while keeping flagged inputs.",
        "Evaluated seven single-day U-Net fits across four seasonal test folds (2018–2021) plus a five-day U-TAE baseline on 2020 using stratified post-gap diagnostics and 2,000-resample fire-clustered bootstrap 95% confidence intervals."
      ],
      headlineResults: [
        "Flagged 1,732 unreliable empty fire-days (12.73% of WSTS), with 88.6% of interior-gap events classified as high-confidence unobserved fire (T1; 80.5–94.7% across joint sensitivity thresholds).",
        "Uncovered near-total post-gap blindness in single-day U-Nets (mean probability on observed burning pixels collapsing from 41–65% after observed inputs to 0–4% after flagged inputs across all 7 fits), unresolved by filtering flagged training targets alone.",
        "Showed that a five-day U-TAE partially recovers post-gap recall (43.3% vs. 0% U-Net on 192 positive crops) at only 0.66% precision—establishing the empirical motivation for causal unobserved-state reconstruction before forecasting."
      ]
    }
  },
  {
    id: "multi-sensor-perimeter-uq",
    featured: true,
    category: "earth-obs",
    categoryLabel: "Earth Observation & AI",
    status: "Work in Progress · Not Yet Published",
    timeframe: "2024 – Present",
    title: "Wildfire Perimeters from Satellites Alone, with Honest Uncertainty",
    tagline:
      "Hourly satellite-only fire perimeters from VIIRS, MODIS, and GOES paired with calibrated 50% and 80% spatial uncertainty bands, evaluated across 15 California wildfires and 523 aircraft flights.",
    summary:
      "Night-time airborne infrared maps (NIROPS) offer detailed fire outlines but arrive at most once per night and only on selected incidents, whereas satellites observe fires repeatedly as coarse hot pixels. This work turns public VIIRS, MODIS, and GOES fire detections into hourly burned-area outlines with calibrated spatial uncertainty bands, an early-warning signal beyond the outline, and burn-time windows—evaluated in realistic real-time mode under leave-one-fire-out testing. Work in progress, not yet published; numbers and figures may change—please ask before reusing.",
    coverFigure: {
      src: "assets/figures/proj02_overview_plate.png",
      caption: "Left: Real-time satellite-only outlines and calibrated 50%/80% uncertainty bands on Park, Caldor, Bobcat, and Mosquito vs. later NIROPS aircraft maps. Right: Per-fire IoU across 15 California fires (523 flights) and held-out band calibration."
    },
    headlineMetrics: [
      { value: "0.82 IoU", label: "Real-time whole-outline overlap across 15 CA fires & 523 flights (0.83 looking back)" },
      { value: "80.2% / 51.8%", label: "Held-out edge coverage vs. stated 80% outer & 50% inner uncertainty bands" },
      { value: "0.91 IoU", label: "Caldor 2021 best-scoring fire (live interactive hour-by-hour replay in Chapter II)" }
    ],
    tags: ["VIIRS", "MODIS", "GOES", "NIROPS", "FEDS Benchmark", "Calibrated Uncertainty"],
    links: {
      github: "",
      zenodo: "",
      demoId: "perimeter-replay"
    },
    publicationIds: [],
    subprojects: [
      {
        title: "Track 1 · Hourly Outline Accuracy & Calibrated Uncertainty Bands (15 Fires, 523 Flights)",
        venue: "Work in Progress · Not Yet Published (Leave-One-Fire-Out Held-Out Evaluation)",
        summary:
          "Produces four hourly outputs from public polar-orbiting (VIIRS, MODIS) and geostationary (GOES) satellite fire detections: a best-estimate burned-area outline, nested 50% and 80% uncertainty bands, an early-warning edge for active growth beyond the outline, and an earliest/latest burn-time window per location. Real-time mode uses only data available by each hour under realistic delivery delays; every fire is scored using settings tuned exclusively on the other 14 fires (overview and scores only; unpublished method internals omitted).",
        bullets: [
          "Whole-Outline Accuracy (15 CA Fires, 2020–2024): Mean real-time IoU of 0.82 (0.821) across 523 NIROPS aircraft flights—nearly matching looking-back reconstruction with all data (0.83). Best fire: Caldor 2021 (0.91); hardest: Line 2024, Zogg 2020, and LNU 2020 (0.69–0.72). Real-time new-ground IoU between flights: 0.20 (220 flight pairs).",
          "Honest Uncertainty Band Calibration: Across every held-out aircraft edge point, the stated 80% outer band contained the true edge 80.2% of the time, and the stated 50% inner band contained it 51.8% of the time. Per flight, 85% of the aircraft edge fell inside the outer band on average (mean band width ~1.2 km), though fire-to-fire spread remains (e.g., LNU at 69%).",
          "Additional Hourly Outputs (15 Fires, Held Out): The GOES early-warning signal caught 79% of new growth roughly 9 hours before the next polar-satellite overpass (11% false alerts); burn-time windows were consistent with aircraft maps 86–87% of the time (11-hour average window)."
        ],
        figures: [
          {
            src: "assets/figures/proj02_fig1_accuracy_per_fire.png",
            caption: "Per-Fire Whole-Outline Overlap (IoU) Against NIROPS Aircraft Maps Across 15 California Fires (523 Flights): Real time using data as it arrived (blue, mean 0.82) vs. looking back with all data (green, mean 0.83). Flight counts shown in brackets."
          },
          {
            src: "assets/figures/proj02_fig2_uncertainty_band.png",
            caption: "Uncertainty Band Calibration (Held Out): Left—stated probability vs. observed share of aircraft edge points inside the band (51.8% vs. 50% inner; 80.2% vs. 80% outer). Right—per-fire share of the aircraft edge inside the real-time outer band (mean 85%)."
          },
          {
            src: "assets/figures/proj02_fig4_live_maps.png",
            wide: true,
            caption: "Real-Time Maps on Four Fires (Park 2024, Caldor 2021, Bobcat 2020, Mosquito 2022) at the Last Hour Before an Aircraft Flight: Black line shows the subsequent NIROPS map; purple shows our real-time outline with 50% (darker) and 80% (lighter) uncertainty bands; red dashed marks the GOES early-warning edge."
          }
        ]
      },
      {
        title: "Track 2 · Benchmark Against NASA FEDS, Caldor 2021 Replay & Limitations",
        venue: "7 Shared Fires (136 Flight Pairs) · Interactive Replay Compressed 96% (10 MB → 411 KB)",
        summary:
          "Benchmarks our real-time satellite-only outlines against NASA's 12-hourly Fire Event Data Suite (FEDS) on all 7 overlapping California fires (136 aircraft flight pairs), paired with an offline-ready hour-by-hour replay of Caldor 2021 in Chapter II.",
        bullets: [
          "Honest Comparison with NASA FEDS: Level on whole-outline overlap (0.821 ours real-time vs. 0.824 FEDS; difference −0.003 well within fire-to-fire noise). On new ground burned since the prior flight, FEDS is slightly ahead (0.174 vs. 0.205; gap −0.031, 95% bootstrap range −0.065 to 0.000). We do not beat FEDS on the outline itself—what this work adds is hourly updates, a calibrated spatial uncertainty band, a GOES early-warning edge, and per-location burn-time windows.",
          "Known Limitations: All 15 benchmark fires are in California (an independent holdout test on additional fires is in progress); NIROPS aircraft maps are hand-drawn with approximate timing; new-ground IoU remains challenging (~0.20) for every satellite product during fast runs between passes; and the uncertainty band is calibrated on average rather than uniformly on every single fire.",
          "Data Credits: NIROPS airborne infrared perimeters (USDA Forest Service), FEDS (NASA, Chen et al., 2022), GOFER (Liu et al., 2024), VIIRS & MODIS active-fire detections (NASA FIRMS), GOES active-fire detections (NOAA GOES-R), and CAL FIRE FRAP final perimeters."
        ],
        figures: [
          {
            src: "assets/figures/proj02_fig3_vs_feds.png",
            wide: true,
            caption: "Real-Time Comparison Against NASA FEDS Across 7 Overlapping California Fires (136 Flight Pairs): Whole-outline overlap is level (0.821 vs. 0.824), while FEDS holds a slight edge on new ground since the previous flight (0.205 vs. 0.174, 95% fire-resampled range −0.065 to 0.000)."
          }
        ]
      }
    ],
    deepDive: {
      idea:
        "Satellite-only fire perimeters can run live on any wildfire without waiting for infrequent aircraft flights—and pairing the hourly outline with a calibrated uncertainty band, early-warning edge, and burn-time window communicates where the true fire edge probably lies rather than presenting a falsely certain line.",
      methodology: [
        "Combines public active-fire detections from polar-orbiting VIIRS and MODIS alongside geostationary GOES satellites to issue hourly outlines, nested 50% and 80% uncertainty bands, early-warning edges, and burn-time windows (overview only; unpublished algorithmic details omitted).",
        "Evaluated in strict simulated real-time mode (using only data delivered by each hour) and looking-back mode via leave-one-fire-out validation across 15 California wildfires (2020–2024) and 523 NIROPS aircraft flights.",
        "Benchmarked directly against NASA's FEDS product on the 7 shared fires (136 flight pairs) using whole-outline IoU and new-ground IoU with fire-resampled 95% confidence ranges."
      ],
      headlineResults: [
        "Mean real-time whole-outline IoU of 0.82 across 15 California fires and 523 aircraft flights (vs. 0.83 looking back with all data), peaking at 0.91 on Caldor 2021.",
        "Held-out edge coverage closely matched nominal labels: 80.2% inside the stated 80% outer band and 51.8% inside the stated 50% inner band (~1.2 km average outer width; 85% mean per-flight coverage).",
        "Level with NASA FEDS on whole-outline IoU (0.821 vs. 0.824) and slightly behind on new ground (0.174 vs. 0.205), while adding hourly updates, calibrated uncertainty bands, GOES early warnings (79% recall ~9 h early, 11% false alerts), and burn-time windows (86–87% consistent)."
      ]
    }
  },
  {
    id: "fireline-outcomes-ml",
    featured: true,
    category: "earth-obs",
    categoryLabel: "Earth Observation & AI",
    status: "Under Review (AMS AIES)",
    timeframe: "2024 – 2026",
    title: "When Do Firelines Hold? Predicting Recorded Outcomes from Weather and Landscape Conditions",
    tagline:
      "Large-scale probabilistic machine learning across 304,143 Western U.S. fireline units (381 wildfires, 2020–2024) quantifying Held probabilities, evaluation sensitivity, and key weather-and-fuel drivers.",
    summary:
      "Understanding when containment firelines are more likely to hold or burn over is critical for wildfire suppression planning. Combining multi-year NIFC suppression records, NIROPS fire progression, HRRR weather forecasts, LANDFIRE fuels, and USGS 3DEP terrain across 304,143 fireline units from 381 Western U.S. fires (2020–2024), this study benchmarks probabilistic tree-ensemble models (LightGBM) and interpretable decision-tree groupings under fire-held-out and forward-year testing. Manuscript currently under peer review at AMS Artificial Intelligence for the Earth Systems (AIES); high-level results are summarized here without detailing unpublished methodology.",
    coverFigure: {
      src: "assets/figures/proj03_overview_plate.png",
      caption: "Left: Geographic scope of 381 Western U.S. wildfires (304,143 fireline units, 2020–2024). Top-right: Forward-year LightGBM vs. historical Held-rate baseline (2021–2024). Bottom-right: High-level SHAP feature-group attribution."
    },
    headlineMetrics: [
      { value: "304,143 Units", label: "Western U.S. fireline units analyzed across 381 wildfires (2020–2024)" },
      { value: "0.192 vs. 0.222", label: "Forward-year pooled Brier score (2021–2024) vs. historical Held-rate baseline (Δ = −0.030)" },
      { value: "56.3% – 96.0%", label: "Out-of-sample 2023–2024 observed Held rates across 8 interpretable condition groups" }
    ],
    tags: ["LightGBM", "SHAP", "NIFC & NIROPS", "HRRR Forecasts", "LANDFIRE & 3DEP", "Bootstrap UQ"],
    links: {
      github: "https://github.com/yeshvantmatey/when-do-firelines-hold",
      zenodo: "https://doi.org/10.5281/zenodo.24148495",
      demoId: ""
    },
    publicationIds: ["aies-firelines"],
    figures: [],
    subprojects: [
      {
        title: "1. Multi-Year Western U.S. Fireline Scope & Probabilistic Predictive Skill",
        bullets: [
          "Study Scope: Analyzed 304,143 recorded fireline units across 381 Western U.S. wildfires (2020–2024), linking NIFC outcome labels (Held vs. Burned Over) with NIROPS airborne progression, archived HRRR weather forecasts, LANDFIRE fuels/canopy, and USGS 3DEP topography.",
          "Out-of-Fire & Forward-Year Skill: Using LightGBM (benchmarked against multiple gradient-boosted, random-forest, and linear baselines) under fire-held-out cross-validation and strictly forward-year testing (2021–2024), predicted probabilities reduced equal-unit Brier score from 0.222 (historical Held-rate baseline) to 0.192 across 2021–2024 (Δ = −0.030, 95% cluster-bootstrap CI [−0.039, −0.019]), outperforming the baseline in every test year, with pooled ROC-AUC of 0.719 (five-fold) and 0.690 (forward-year).",
          "Evaluation Scope & Weighting Findings: Separating across-fire from within-fire performance revealed substantially stronger ordering across the combined dataset (pooled ROC-AUC 0.719) than among units within individual fires (within-fire ROC-AUC 0.581). Comparing equal fireline-unit weights against equal fire weights further showed how weighting choices change baseline comparisons—clarifying how evaluation design must match the intended operational decision."
        ],
        figures: [
          {
            src: "assets/figures/proj03_fig2_study_map.png",
            caption: "Geographic Scope (2020–2024): Distribution of the 381 Western U.S. wildfires spanning 304,143 analyzed fireline units across five fire seasons."
          },
          {
            src: "assets/figures/proj03_fig4_forward_year.png",
            caption: "Forward-Year Predictive Skill (2021–2024): Annual Pooled vs. Within-Fire ROC-AUC (left) and lower Pooled Brier Score relative to the historical Held-rate baseline across all four test years (right)."
          },
          {
            src: "assets/figures/proj03_fig5_weighting_brier.png",
            wide: true,
            caption: "Evaluation Weighting Results (2021–2024): Model-minus-baseline Brier score differences (with 95% whole-fire bootstrap intervals) illustrating how apparent advantage shifts between equal fireline-unit weighting (left) and equal fire weighting (right)."
          }
        ]
      },
      {
        title: "2. Environmental Drivers (SHAP) & Out-of-Sample Condition Stratification",
        bullets: [
          "Dominant Physical Predictors: Out-of-fire SHAP feature-group attribution identified HRRR forecast weather (44.8%) and LANDFIRE fuels & canopy (23.9%) as the two largest contributors (~69% combined), ahead of observation context (11.8%), USGS 3DEP terrain (10.3%), and fire approach (9.3%).",
          "Fire-Day Context & Out-of-Sample Regime Stratification: Diagnostic comparisons showed strong predictive signal shared at the fire-and-day level. Independently, a compact decision-tree grouping trained on 2020–2022 and evaluated unchanged on 2023–2024 fires separated eight interpretable condition groups spanning 56.3% to 96.0% observed Held rates—providing concrete hypotheses for future field investigation without overclaiming causal effects from observational records.",
          "Peer-Review Note: Detailed curation pipeline, model configurations, and exact learned group definitions are withheld on this portfolio page while the manuscript is under review at AMS AIES and will be updated upon publication."
        ],
        figures: [
          {
            src: "assets/figures/proj03_fig6_shap.png",
            caption: "Physical Driver Attribution (SHAP): Relative share of out-of-fire SHAP contributions across the five predictor groups in LightGBM, led by HRRR forecast weather (44.8%) and LANDFIRE fuels & canopy (23.9%)."
          }
        ]
      }
    ],
    deepDive: {
      idea:
        "Estimating how likely mapped firelines are to hold under forecast weather and landscape conditions—while rigorously separating across-fire skill from within-fire ranking and testing how evaluation weighting affects baseline comparisons—provides an honest foundation for future wildfire suppression decision support.",
      methodology: [
        "Brief Method Overview (Under Review): Integrates multi-year NIFC fireline outcomes, NIROPS airborne progression, HRRR weather forecasts, LANDFIRE fuels/canopy, and USGS 3DEP terrain across 304,143 Western U.S. fireline units (381 fires, 2020–2024).",
        "Models & Evaluation Named Briefly: Probabilistic gradient-boosted decision trees (LightGBM and tree/linear benchmarks), fire-held-out and forward-year evaluation, whole-fire bootstrap confidence intervals, SHAP attribution, and compact decision-tree condition grouping. Full methodological details will be published upon completion of peer review at AMS AIES."
      ],
      headlineResults: [
        "Reduced forward-year pooled Brier score to 0.192 vs. 0.222 for the historical Held-rate baseline across 2021–2024 (Δ = −0.030, 95% CI [−0.039, −0.019]), improving over the baseline in all four test years (5-fold pooled ROC-AUC 0.719; forward-year 0.690).",
        "Established HRRR forecast weather (44.8%) and LANDFIRE fuels & canopy (23.9%) as the dominant SHAP predictor groups while demonstrating the gap between pooled ranking (0.719) and within-fire ranking (0.581) as well as weighting sensitivity.",
        "Separated observed 2023–2024 Held fractions from 56.3% to 96.0% out-of-sample across eight interpretable condition groups learned on 2020–2022 fires."
      ]
    }
  },
  {
    id: "prescribed-fire-optimization",
    featured: true,
    category: "physics-sim",
    categoryLabel: "Physics Simulation & WUI",
    status: "Published (Fire 2026, ICCS 2024) & Under Review",
    timeframe: "2023 – 2026",
    title: "Prescribed-Fire Treatment Planning & Full-Factorial QUIC-Fire Ensembles",
    tagline:
      "Coupling 3D fire-atmosphere QUIC-Fire/BurnPro3D simulations with economic optimization for prescribed-fire containment (Fire 2026, ICCS 2024) and a 1,600-run full-factorial treatment-sensitivity study (Fire, under review).",
    summary:
      "Prescribed burning reduces hazardous fuel loads, but managers must balance ecological fuel removal against containment risk, crew resources, and budget constraints. Across three linked studies, I built computational and economic planning frameworks using QUIC-Fire—optimizing blackline width in Auburn, CA (ICCS 2024), allocating cost- and engine-constrained fuel-removal and moisture zones in Mount Laguna, CA (Fire 2026), and quantifying how vegetation structure, curing state, weather, and ignition layout govern treatment outcomes across 1,600 BurnPro3D simulations (Fire, under review).",
    coverFigure: {
      src: "assets/figures/proj04_overview_plate.png",
      caption: "Top: Fire 2026 Mount Laguna Stage-2 optimized containment zoning (cutting fire engines 6 → 3). Bottom-left: ICCS 2024 BFGS blackline-width cost curve (16 m optimum). Bottom-right: 1,600-run BurnPro3D/QUIC-Fire Type II ANOVA ω² effect sizes."
    },
    headlineMetrics: [
      { value: "6 → 3 Engines", label: "Mount Laguna Stage-2 containment plan ($97,319 → $95,266) while holding simulated escape (Fire 2026)" },
      { value: "16 m Optimum", label: "Cost-minimizing blackline width via BFGS basin-hopping over 8–24 m QUIC-Fire sweep (ICCS 2024)" },
      { value: "1,600 Runs", label: "Full-factorial BurnPro3D/QUIC-Fire ensemble: Strip layouts rank #1 in 24/25 fuel–curing regimes" }
    ],
    tags: ["QUIC-Fire", "BurnPro3D", "Cost Optimization", "BFGS", "Type II ANOVA (ω²)", "Prescribed Fire"],
    links: {
      github: "https://github.com/yeshvantmatey/bp3d-prescribed-fire-doe",
      zenodo: "https://doi.org/10.5281/zenodo.24294778",
      demoId: ""
    },
    publicationIds: [
      "fire-2026-fuel-treatment",
      "fire-full-factorial",
      "iccs-2024-prescribed-burn"
    ],
    figures: [],
    subprojects: [
      {
        title: "1. Simulation- and Cost-Guided Fuel Treatment Planning (Published · Fire 2026, 9(5), 187)",
        bullets: [
          "Two-Stage Containment & Resource Allocation: Coupled 3D QUIC-Fire simulations on a 14.2-ha prescribed-fire unit near Mount Laguna, California (ID: F025414001; baseline 4 m control lines under 6 m/s, 105° wind) with a two-stage zoning workflow targeting simulated escape corridors near surrounding roads and structures.",
          "Stage 1 (Initial Containment Zoning, S1): Flagged 15 high-risk boundary segments exceeding a 0.55 m/s escape-rate threshold, assigning 9 Fuel Removal zones and 6 Moisture Treatment zones along the perimeter—eliminating the baseline simulated fire escape.",
          "Stage 2 (Cost- & Engine-Constrained Refinement, S2 → S3): Integrated operational 20-person hand-crew costs ($749.53/h), fire-engine crew costs ($6,495.97/day), and spatially decaying infrastructure escape penalties across all 32 zoning permutations. Reallocating to S3 (12 Fuel Removal + 3 Moisture Treatment zones) cut required fire engines in half (6 → 3) and lowered total implementation cost from $97,319 to $95,266 while maintaining full simulated containment."
        ],
        figures: [
          {
            src: "assets/figures/proj04_fire26_escape.png",
            caption: "Baseline QUIC-Fire Escape (Fire 2026): Under 6 m/s wind (105°), the prescribed burn breaches the 4 m control line along the western flank of the 14.2-ha Mount Laguna unit."
          },
          {
            src: "assets/figures/proj04_fire26_penalty.png",
            caption: "Spatial Escape Penalty Surface (Fire 2026): Encodes base open-land value ($6/m²) and exponentially decaying building-proximity losses near nearby structures (yellow/green) to guide Stage-2 reallocation."
          },
          {
            src: "assets/figures/proj04_fire26_s3.png",
            wide: true,
            caption: "Stage-2 Optimized Containment Configuration S3 (Fire 2026): 12 Fuel Removal zones (brown) and 3 Moisture Treatment zones (indigo) halve required fire engines (6 → 3) and cut total cost ($97,319 → $95,266) while confining simulated fire progression (B) inside the control line."
          }
        ]
      },
      {
        title: "2. Computational & Economic Blackline-Width Optimization (Published · ICCS 2024, LNCS 14833)",
        bullets: [
          "Blackline Width Trade-Off in Auburn, CA: Evaluated prescribed-burn blackline widths from 8 m to 24 m (in 2 m increments) using QUIC-Fire across multiple wind angles (255°, 270°, 285°) to quantify how wider fuel breaks reduce escape penalties while raising mechanical/manual clearing costs.",
          "Economic Objective & Optimization: Formulated total burn cost combining slope- and fuel-density-dependent fuel-removal costs, fire-escape structure/land penalty costs, and an effort regularization term, then minimized a smooth 6th-order polynomial surrogate via BFGS inside a basin-hopping global optimization framework.",
          "Optimal Containment Width: Identified 16 m as the cost-optimal blackline width for the simulated Auburn scenario—eliminating the heavy escape penalties seen at 8–12 m while avoiding diminishing returns from over-clearing at 20–24 m."
        ],
        figures: [
          {
            src: "assets/figures/proj04_iccs24_sweep.png",
            caption: "QUIC-Fire Blackline-Width Sweep (ICCS 2024): Simulated fuel-density outcomes at t = 3,600 s across increasing blackline widths—narrow lines (top row, a–c) suffer large downwind escapes, whereas wider blacklines (middle & bottom rows) contain the burn."
          },
          {
            src: "assets/figures/proj04_iccs24_cost_opt.png",
            caption: "Total Burn Cost vs. Blackline Width (ICCS 2024): Empirical total costs (fuel removal + escape penalty + effort) with 6th-order polynomial fit minimized via BFGS basin-hopping at an optimal width of 16 m."
          }
        ]
      },
      {
        title: "3. 1,600-Run Full-Factorial BurnPro3D Sensitivity Results (Fire · Under Review)",
        bullets: [
          "Large-Scale Factor Attribution (Results Summary): Evaluated 1,600 idealized QUIC-Fire simulations via BurnPro3D spanning five Southern California fuel models (GR2, GS1, GS2, SH2, SH5), five curing states, four ignition layouts, four wind speeds, and four surface fuel-moisture levels using Type II ANOVA omega-squared (ω²) effect sizes. Fuel model had the largest effect across all three outcomes (ω² = 0.208 consumption, 0.206 active area, 0.146 patchiness), followed strongly by curing state and its interactions with fuel model and ignition-line orientation—while wind speed and surface fuel moisture had smaller effects within tested prescribed-burn ranges.",
          "Strip vs. Flank Performance & Timing: Strip ignition layouts (perpendicular to wind) ranked first across all three metrics in 24 of 25 fuel model–curing combinations (with 14 near-ties within <2 percentage points between the top two layouts). Across 400 runs per layout, Strip Broken and Strip Dot reached 50% fuel consumption in 47.25% and 43.75% of runs (median 23 min), compared with 20.50% and 26.25% for Flank Broken and Flank Dot (median 37–38 min; 0% Flank runs reached 80% consumption).",
          "Open Reproducible Archive & Peer-Review Note: Processed datasets and analysis scripts are released on GitHub and Zenodo (v1.0.0); detailed experimental-design equations remain summarized at a results level here while under peer review at Fire."
        ],
        figures: [
          {
            src: "assets/figures/proj04_doe_anova.png",
            caption: "Type II ANOVA Effect Sizes (ω²) Across 1,600 Simulations: Fuel model, curing state, and their interactions with ignition-line orientation explain the dominant share of variance in fuel consumption C(T), active treated area A(T), and consumption patchiness P(T)."
          },
          {
            src: "assets/figures/proj04_doe_temporal.png",
            caption: "60-Min Treatment Outcomes Across 400 Runs per Ignition Layout: Strip layouts achieve roughly double the mean final fuel consumption, reach 50% consumption more than twice as often, and reach the 50% threshold 14–15 minutes faster in median time than Flank layouts."
          }
        ]
      }
    ],
    deepDive: {
      idea:
        "Prescribed-fire planning requires translating 3D physics-based fire-atmosphere simulations into practical decisions under crew, engine, and budget limits—connecting scenario screening across fuel and ignition conditions with site-specific economic containment optimization.",
      methodology: [
        "Fire 2026 (Published): Two-stage QUIC-Fire containment zoning on a 14.2-ha Mount Laguna unit combining escape-rate zone classification (Stage 1) with crew/engine cost models and spatially decaying infrastructure penalties across 32 permutations (Stage 2).",
        "ICCS 2024 (Published): Parametric QUIC-Fire blackline-width sweep (8–24 m) in Auburn, CA coupled with slope/fuel removal costs, escape penalties, and 6th-order polynomial BFGS basin-hopping optimization.",
        "Fire Under Review (Brief Method Naming): 1,600-run full-factorial BurnPro3D/QUIC-Fire ensemble across Southern California fuel models, curing states, ignition layouts, wind speeds, and surface moistures analyzed with Type II ANOVA (ω²) and temporal threshold metrics; processed outputs archived on Zenodo and GitHub."
      ],
      headlineResults: [
        "Halved required fire engines (6 → 3) and cut total implementation cost ($97,319 → $95,266) on the Mount Laguna unit while maintaining simulated containment (Fire 2026).",
        "Identified a 16 m cost-optimal blackline width balancing fuel-clearing costs against escape penalties across multi-angle wind runs in Auburn, CA (ICCS 2024).",
        "Quantified across 1,600 BurnPro3D runs that fuel model (ω² up to 0.208), curing state, and orientation interactions outweigh moderate wind/moisture variations, with Strip layouts ranking #1 in 24/25 regimes and reaching 50% consumption in 23 min median vs. 37–38 min for Flank layouts."
      ]
    }
  },
  {
    id: "wui-threat-burn-probability",
    featured: true,
    category: "physics-sim",
    categoryLabel: "Physics Simulation & WUI",
    status: "Published (Fire 2025) & Industry",
    timeframe: "2024 – 2026",
    title: "WUI Boundary-Threat Indexing & Landscape Burn Probability Mapping",
    tagline:
      "Block-scale wildfire boundary-threat indexing with high-fidelity QUIC-Fire simulations (Fire, 2025) alongside independent landscape-scale FARSITE/FlamMap Burn Probability modeling at Opal AI.",
    summary:
      "At the Wildland–Urban Interface (WUI)—where vegetated foothills meet residential neighborhoods—coarse regional hazard maps often label entire hillsides uniformly 'Very High.' This portfolio entry presents two distinct, complementary WUI exposure efforts: (1) my doctoral research developing a block-scale Boundary-Threat Index using ~450 high-fidelity QUIC-Fire simulations in Pacific Palisades (Fire, 2025), and (2) my industry engineering work at Opal AI building automated FARSITE/FlamMap pipelines for 21,000+ Latin Hypercube Sampling Burn Probability ensembles across Southern California. High-threat locations identified with high-fidelity simulators can be used as targeted ignitions for broader FARSITE risk simulations.",
    coverFigure: {
      src: "assets/figures/proj05_overview_plate.png",
      caption: "Top: Static CAL FIRE FHSZ vs. block-scale WUI-BTI (Fire 2025). Bottom: Conceptual spatial Burn Probability & 95% CI maps (Opal AI workflow)."
    },
    headlineMetrics: [
      { value: "10× Sharper", label: "Area Reduction Factor (ARF) at top 10% priority (4.183 km² → 0.418 km²) vs. uniform FHSZ" },
      { value: "1.86× Enrichment", label: "Near-boundary threat concentration (0–250 m) across ~450 Santa Ana QUIC-Fire runs" },
      { value: "21,000+ Runs", label: "LHS FARSITE / FlamMap ensemble for landscape Burn Probability & CI mapping (Opal AI)" }
    ],
    tags: ["WUI-BTI", "QUIC-Fire", "FARSITE & FlamMap", "Latin Hypercube Sampling", "LANDFIRE & HRRR", "CAL FIRE FHSZ"],
    links: {
      github: "https://github.com/yeshvantmatey/wui-boundary-threat-index-",
      zenodo: "",
      datasetNote: "Dataset available on request",
      datasetMailto: "mailto:ymatey@ucsd.edu?subject=WUI-BTI%20(Fire%202025)%20Dataset%20Request",
      demoId: "palisades-3d"
    },
    publicationIds: ["fire-2025-wui-threat"],
    figures: [],
    subprojects: [
      {
        title: "1. Scenario-Based WUI Boundary-Threat Indexing (UC San Diego · Fire, 2025)",
        bullets: [
          "Context: Regional hazard classifications such as CAL FIRE's Fire Hazard Severity Zones (FHSZ) provide long-term landscape context, but often classify entire wildland–urban foothills uniformly 'Very High.' Planners need block-scale prioritization to focus mitigation and initial-attack staging.",
          "Physics-Driven Scoring Construct: Exhaustively tiled ignition blocks across 4.183 km² of Pacific Palisades foothills (~450 dynamic QUIC-Fire simulations under standardized Santa Ana wind conditions) and mapped three boundary-anchored outcomes—impacted frontage L_c (midpoint β₁ = 200 m, ~30-min line capacity), arrival time T_p (β₂ = 900 s / 15 min), and minimum approach distance D_min (β₃ = 250 m spotting buffer)—through monotone sigmoids into an interpretable 0–5 severity index.",
          "Within-Footprint Benchmarking & Robustness: Achieved a 10× Area Reduction Factor (ARF) at the top 10% threshold (4.183 km² → 0.418 km²; 5× at 20%, 4× at 25%) and a 1.86× Ring-Stratified Enrichment Factor (EF) within 0–250 m of the boundary (with depletion beyond 500 m), while ±25% parameter sensitivity tests confirmed stable hotspot rankings."
        ],
        figures: [
          {
            src: "assets/figures/proj05_study_domain.png",
            caption: "Pacific Palisades Study Footprint (Fire 2025): Fire Station 69 jurisdiction spanning Temescal Gateway Park, Rivas Canyon, and Will Rogers State Historic Park—4.183 km² of wildland foothills directly bordering residential neighborhoods."
          },
          {
            src: "assets/figures/proj05_metrics_schematic.png",
            caption: "How WUI-BTI Scores Every Ignition Block: Fires that breach the community boundary are scored by impacted frontage length (L_c) and arrival time (T_p); non-breaching fires are scored by minimum approach distance (D_min) to capture near-miss spotting exposure."
          },
          {
            src: "assets/figures/proj05_wui_bti_map.png",
            caption: "WUI Boundary-Threat Index Surface (0–5 Scale, 4 m Grid): Aggregating ~450 QUIC-Fire simulations under standardized Santa Ana winds reveals concentrated canyon ignition hotspots right along the blue community perimeter."
          },
          {
            src: "assets/figures/proj05_sensitivity.png",
            caption: "Parameter Robustness (±25% Perturbations): Sensitivity analysis across sigmoid midpoints (β₁, β₂, β₃) and slopes (α) confirms stable hotspot ranking governed primarily by operationally grounded breach midpoints (β₁ = 200 m frontage, β₂ = 900 s arrival)."
          },
          {
            src: "assets/figures/proj05_fhsz_vs_wuibti.png",
            wide: true,
            caption: "Complementing Regional Hazard Maps: CAL FIRE's static Fire Hazard Severity Zones (left/center) classify the entire foothill zone uniformly red ('Very High'), whereas WUI-BTI (right) resolves block-scale boundary-threat priorities—achieving a 10× Area Reduction Factor at the top 10% threshold."
          }
        ]
      },
      {
        title: "2. Landscape Burn Probability Mapping & FARSITE Fidelity Checks (Opal AI — Separate Industry Work)",
        bullets: [
          "Burn Probability & Uncertainty Ensemble (21,000+ LHS Runs): Developed automated Python pipelines driving FARSITE and FlamMap across Southern California WUI regions, ingesting LANDFIRE fuels, terrain, and High-Resolution Rapid Refresh (HRRR) weather grids with automated spatial reprojection and temporal alignment. Implemented Latin Hypercube Sampling (LHS) across wind and fuel-moisture parameter space to generate spatially resolved Burn Probability Index (BPI) maps, confidence interval (CI) maps, arrival contours, and geospatial ML ignition probability models.",
          "Separate FARSITE Fidelity Check (2025 Eaton & Palisades Fires): In a completely separate exercise from the LHS Burn Probability uncertainty ensemble, reconstructed the 2025 Eaton and Palisades fires from historical LANDFIRE fuels, terrain, and HRRR weather strictly to validate FARSITE's ability to reproduce observed CAL FIRE perimeters and progression timestamps—nothing more.",
          "Conceptual Link Across Scales: While developed independently, high-threat locations identified with high-fidelity simulators (such as QUIC-Fire in Track 1) can serve as targeted ignition inputs for faster landscape-scale FARSITE risk simulations."
        ],
        figures: [
          {
            src: "assets/figures/proj05_opal_workflow.png",
            wide: true,
            caption: "Automated Burn Probability Pipeline (Opal AI — Non-Proprietary Workflow Schematic): End-to-end Python ingestion of LANDFIRE fuels and HRRR weather into 21,000+ Latin Hypercube FARSITE/FlamMap ensembles, shown alongside the separate standalone 2025 Eaton & Palisades FARSITE fidelity benchmark."
          },
          {
            src: "assets/figures/proj05_opal_bpi_ci.png",
            wide: true,
            caption: "Conceptual Spatial Burn Probability Map & 95% Confidence Interval Map (Non-Proprietary Schematic): Illustrates how Latin Hypercube Sampling across wind and fuel-moisture uncertainty produces both a spatial Mean Burn Probability surface (left) and a matched 95% CI width map (right)—highlighting low uncertainty near the ignition core and peak ensemble uncertainty along fire flanks and the WUI boundary."
          }
        ]
      },
      {
        title: "3. Simulation-Free Multi-Factor WUI Risk Product & 3D Terrain Explorer (Unpublished Exploratory Prototype)",
        bullets: [
          "Motivation & Domain (2 m Micro-Scale Grid): Rather than relying solely on computationally expensive fire-spread ensembles, this unpublished prototype builds a simulation-free, physics-informed WUI risk product across 7.68 km² of Pacific Palisades (1,643 × 1,673 cells at 2 m native resolution, spanning 3,447 structures) under a terrain-resolved 40 mph, 75° offshore wind scenario.",
          "Physical Fire-Potential Engine (Fuels, Wind–Slope Alignment & Roberts Ember Hotspots): Integrates FastFuels 3D fuel loads, Scott & Burgan FBFM40 fuel burnability, PSW-82 dead fuel moisture (1-h / 10-h / 100-h), and spatially resolved NFDRS Energy Release Component (ERC) with upscaled WindNinja velocity/direction fields (20 m → 2 m) to score upslope wind–topography alignment. Multiplies ERC with an analytical Roberts et al. short-range ember deposition kernel (accounting for plume lofting height, downwind elongation, and aspect penalties) to isolate Low/Medium/High wildfire hotspots and their spatial influence.",
          "Community Exposure, Suppression Accessibility & Composite Risk: Combines OpenStreetMap road networks, 3,447 building footprints, and LADWP fire hydrants with a BFS road-connectivity terrain accessibility mask (excluding slopes ≥ 35° and water; 1.54M accessible vs. 1.21M inaccessible cells) to build a weighted suppression-access distance map (0.50 road + 0.25 water + 0.25 hydrant) and parcel property-exposure matrix. Separately scores Fire Potential (0.4 × Fuel + 0.5 × Hotspot + 0.6 × Wind-Terrain) and Community Risk (1 + 0.5 × Exposure + 0.3 × Access Distance), multiplying both into an Integrated Community Impact Risk Map alongside KD-Tree building-level risk scoring.",
          "Low-Memory 3D WUI Digital Twin: Pairs these 2 m risk surfaces with the full 3D Palisades scene built in 3D_view.html—704 × 936 canyon DEM (80.5–339.9 m), 801,519 3D FastFuels canopy voxels, 313,399 3D building voxels, 34,435 road points, and 53 LADWP fire hydrants plus MHI and aspect overlays—compressed 99.85% from 96+ MB Plotly WebGL HTMLs into a 142 KB interactive viewer. Click 'Launch Interactive Demo' above (or scroll to Chapter II) to orbit and toggle layers live."
        ],
        figures: [
          {
            src: "assets/figures/proj05_rp1_hotspots_2x2.png",
            caption: "Fuel Energy × Analytical Ember Deposition (2 m Grid): Spatially resolved NFDRS Energy Release Component (ERC, top-left) multiplied with the analytical Roberts et al. short-range ember deposition kernel (rho_final, top-right) yields the Combined Hotspot Map (ERC × Ember, bottom-left) and segmented Low / Medium / High wildfire hotspot clusters (bottom-right)."
          },
          {
            src: "assets/figures/proj05_rp1_wind_terrain.png",
            caption: "Wind–Terrain Aligned Fire Risk (40 mph, 75° WindNinja): Downscaled 2 m terrain-resolved wind fields combined with DEM slope steepness and upslope wind–aspect alignment (tan(slope) · cos(aspect − wind) · U) highlight steep canyon corridors that accelerate upslope fire runs."
          },
          {
            src: "assets/figures/proj05_rp1_fire_potential.png",
            caption: "Fire Potential Composite Score: Weighted fusion of normalized FBFM40 fuel burnability (0.4), ember-coupled hotspot influence (0.5), and wind–terrain alignment risk (0.6), resolving sharp canyon-ridge fire potential across the 7.68 km² Pacific Palisades domain."
          },
          {
            src: "assets/figures/proj05_rp1_community_risk.png",
            caption: "Community Exposure & Suppression-Access Score: Parcel-level vulnerability multiplier (1 + 0.5 × Property Exposure + 0.3 × Weighted Suppression Access Distance) across 3,447 Pacific Palisades structures, capturing building density alongside road, water, and LADWP hydrant access deficits."
          },
          {
            src: "assets/figures/proj05_rp1_integrated_risk.png",
            caption: "Integrated Community Impact Risk Map (Fire Potential × Community Risk): Multiplicative synthesis of landscape fire potential and street-scale community vulnerability, identifying canyon-edge neighborhoods where extreme hazard overlaps high exposure and limited suppression access."
          },
          {
            src: "assets/figures/proj05_palisades_3d_preview.png",
            caption: "3D Pacific Palisades WUI Digital Twin (DEM · 3D FastFuels Canopy · 3D Buildings · Roads · 53 Hydrants): Real 3D scene from 3D_view.html compressed 99.85% (96+ MB → 142 KB) into a live drag-to-orbit interactive 3D explorer in Chapter II."
          }
        ]
      }
    ],
    deepDive: {
      idea:
        "High-fidelity fire-atmosphere simulators like QUIC-Fire excel at pinpointing block-scale, topographically amplified threat hotspots near a community boundary, whereas faster operational simulators like FARSITE and FlamMap scale to tens of thousands of runs for landscape-wide burn probability mapping—and simulation-free analytical physics layers can fuse fuel moisture, wind–terrain alignment, ember deposition, and hydrant/road accessibility directly at 2 m parcel resolution.",
      methodology: [
        "WUI-BTI (UCSD · Fire 2025): Scenario-based, simulator-conditional framework tiling ~450 QUIC-Fire ignitions across Pacific Palisades (4 m scale), combining breach frontage (L_c), arrival time (T_p), and minimum approach distance (D_min) via operationally calibrated sigmoids, benchmarked with ARF, ring-stratified EF, and ±25% sensitivity tests.",
        "Landscape Burn Probability Ensembles (Opal AI): Automated Python pipelines aligning LANDFIRE fuels and HRRR weather to execute 21,000+ Latin Hypercube Sampling (LHS) FARSITE/FlamMap simulations producing spatial Burn Probability Index (BPI) and confidence interval (CI) maps, arrival contours, and ML ignition probability layers.",
        "Standalone FARSITE Verification (Opal AI): Separate historical reconstructions of the 2025 Eaton and Palisades fires against CAL FIRE perimeters conducted strictly to confirm FARSITE's simulation fidelity—independent of the LHS Burn Probability ensemble.",
        "Exploratory 2 m WUI Risk Product (Unpublished): Simulation-free analytical pipeline combining FastFuels 3D fuels, PSW-82 moisture, NFDRS ERC, Roberts et al. ember deposition, upscaled WindNinja wind–slope alignment, BFS road/hydrant accessibility, and parcel exposure into decoupled Fire Potential and Community Risk surfaces."
      ],
      headlineResults: [
        "Compressed a 4.183 km² uniformly 'Very High' FHSZ foothill footprint into 0.418 km² of top-10% priority ignition blocks (10× Area Reduction Factor) with 1.86× near-boundary threat enrichment within 0–250 m (Fire, 2025).",
        "Confirmed stable priority rankings under ±25% parameter perturbations, governed cleanly by initial-attack breach midpoints (200 m frontage, 15 min arrival).",
        "Automated 21,000+ LHS FARSITE/FlamMap runs for spatial Burn Probability & CI mapping across Southern California WUI regions, backed by separate FARSITE fidelity verification on the 2025 Eaton and Palisades fires.",
        "Prototyped a 2 m resolution (1,643 × 1,673) simulation-free Pacific Palisades Community Impact Risk product across 3,447 structures, paired with a 142 KB interactive 3D WUI Digital Twin (DEM, 3D fuel canopy, 3D buildings, roads & 53 hydrants; 99.85% smaller than 96+ MB Plotly exports)."
      ]
    }
  },
  {
    id: "scenario-mpc-suppression",
    featured: true,
    category: "control-opt",
    categoryLabel: "Control & Optimization",
    status: "IEEE eScience 2026 Poster · Journal Paper in Progress",
    timeframe: "2024 – Present",
    title: "Scenario Model Predictive Control for Active Wildfire Suppression",
    tagline:
      "Forecast possible fire growth, compare feasible ground and aerial response plans with FARSITE under weather ensembles, apply the next control interval, and replan from the updated state.",
    summary:
      "Formulates active wildfire suppression as a finite-action scenario Model Predictive Control (MPC) loop coupled with FARSITE. At each decision step, the controller evaluates candidate containment geometries, crew/aerial assignments, and activation timings across a multi-member weather forecast ensemble against a matched no-suppression counterfactual—executing an intervention only when it improves on no action.",
    coverFigure: {
      src: "assets/figures/proj06_overview_plate.png",
      caption: "Closed-Loop FARSITE Scenario MPC: 30 m spatial footprint comparison for representative case I1–W2, paired outcomes across 10 archived scenarios (40 hourly decisions), and 4-hour burned-area progression."
    },
    headlineMetrics: [
      { value: "3.3–43.0%", label: "Simulated 4-hr burned-area reduction across 10 archived FARSITE scenarios (40 decisions)" },
      { value: "21.0%", label: "Representative I1–W2 net reduction (530.0 → 418.8 acres; −111.2 acres near archive mean)" },
      { value: "49.6%", label: "Net burn avoided in IEEE eScience 2026 poster closed-loop run (382.6 ha reduced)" }
    ],
    tags: ["Scenario MPC", "FARSITE", "Stochastic Control", "Optimization", "Counterfactuals", "IEEE eScience 2026"],
    links: {
      github: "",
      zenodo: "",
      posterPdf: "assets/posters/Matey_eScience2026_Scenario_MPC_Poster.pdf",
      posterLabel: "eScience 2026 Poster (PDF)",
      scholarUrl: "https://scholar.google.com/citations?view_op=view_citation&hl=en&user=Uw1yTUgAAAAJ&citation_for_view=Uw1yTUgAAAAJ:eQOLeE2rZwMC",
      demoId: "mpc-suppression"
    },
    publicationIds: ["escience-2026-scenario-mpc"],
    subprojects: [
      {
        title: "Track 1 · Finite-Action Scenario MPC & IEEE eScience 2026 Poster",
        venue: "22nd IEEE International Conference on eScience (Naples, Italy, pp. 822–823 · Published Poster)",
        summary:
          "Introduces the finite-action scenario MPC architecture for active wildfire suppression using FARSITE as the computational fire model. Rather than committing to a single static attack plan, the controller propagates Fire State (burned footprint and cumulative barriers) and Resource State (readiness and turnaround times) in a Generate → Simulate → Compare → Select receding-horizon loop.",
        bullets: [
          "Feasible Plan Generation: Runs a no-action weather forecast ensemble to estimate burn probability, arrival time, intensity, and spread rate, then identifies worthwhile suppression regions, snaps candidate fireline shapes to roads and existing barriers, and enforces resource readiness and turnaround constraints.",
          "Matched Counterfactual Evaluation: Simulates every feasible candidate plan alongside the no-action control under the exact same initial fire state and weather scenarios so predicted differences are directly attributable to suppression actions.",
          "No-Action Safety Rule: Normalizes multi-objective scores (asset and corridor protection, operational/treatment costs, and operational rewards) against the no-action baseline and executes a plan only when it strictly improves on no action.",
          "Representative Naples Poster Run: Across the closed-loop experiment, the controller avoided 382.6 ha of net burned area (49.6% relative reduction; 393.1 ha avoided footprint), including cutting step growth at t = 120 min from 99.8 ha (no action) to 40.3 ha (59.5 ha avoided)."
        ],
        figures: [
          {
            src: "assets/figures/proj06_escience26_closed_loop.png",
            wide: true,
            caption: "IEEE eScience 2026 Poster — Representative Closed-Loop Decision at t = 120 min (Panels A–F): Scenario context, forecast ensemble, suppression opportunity fields, candidate geometry, matched no-action comparison, and score ranking (382.6 ha net reduction / 49.6%)."
          },
          {
            src: "assets/figures/proj06_escience26_poster.png",
            wide: true,
            caption: "Full IEEE eScience 2026 Conference Poster (Naples, Italy): Finite Action Scenario Model Predictive Control for Wildfire Suppression. Click to open full-resolution view, or use the Poster PDF link above."
          }
        ]
      },
      {
        title: "Track 2 · 10-Scenario FARSITE Archive & Journal Paper in Progress",
        venue: "Journal Paper in Progress · Preliminary Simulated Results (Unpublished)",
        summary:
          "Expanding the conference formulation toward an upcoming journal manuscript, this study evaluates repeated hourly closed-loop planning across ten selected archived synthetic scenarios on a mapped landscape (40 hourly planning decisions; 4-hour horizons; 5 planning-weather members per decision). Reported figures illustrate simulated, in-domain burned-area behavior relative to restart-aligned no-suppression baselines—not field validation or claims of structures saved.",
        bullets: [
          "Receding-Horizon Planning Cycle: Evaluates candidate ground and aerial actions over a 2-hour primary lookahead (supported by a separate 6-hour forecast for longer-term line planning), applies the next 1-hour control interval, and replans from the updated fire and resource state.",
          "Ten-Scenario Archive (Preliminary): Across ten selected archived cases spanning model revisions, 4-hour modeled burned-area reductions ranged from 3.3% to 43.0% relative to no-suppression baselines following the same simulator restart schedules.",
          "Mean-Representative Example (I1–W2): Selected for proximity to the archive mean rather than best-case performance—final 4-hour burned area dropped from 530.0 acres (no suppression) to 418.8 acres (with suppression), a net reduction of 111.2 acres (21.0%), separating 114.1 acres of avoided burn from 2.9 acres of additional local burn on the 30 m grid.",
          "Scope & Ongoing Extensions: Archived runs used a simplified filled-barrier representation within a finite modeled domain. Ongoing work separately investigates firefighter-informed safety diagnostics (refuge candidates, access, escape timing, and uncertainty) and independent ELMFIRE continuation/performance pilots—distinct from the reported FARSITE results."
        ],
        figures: [
          {
            src: "assets/figures/proj06_workflow.png",
            wide: true,
            caption: "The Six-Step Decision-Support Loop (Preliminary Research): Forecast possible growth across 5 planning-weather members, construct constrained ground and aerial options, simulate alternatives over a 2-hour lookahead (with 6-hour strategic context), select a plan, apply the next 1-hour interval, and update."
          },
          {
            src: "assets/figures/proj06_scenario_outcomes.png",
            caption: "Modeled 4-Hour Burned Area Across Ten Saved Synthetic Scenarios (40 Hourly Decisions): Paired outcomes comparing restart-aligned no-suppression baselines (gray circles) against closed-loop suppression (teal diamonds), with reductions spanning 3.3% to 43.0% across earlier and later archive batches."
          },
          {
            src: "assets/figures/proj06_hourly_progression.png",
            caption: "Hourly Burned-Area Progression for Representative Case I1–W2: Four successive hourly decisions reduce 4-hour modeled burned area from 530.0 acres without suppression to 418.8 acres with suppression (−111.2 acres, or −21.0%—close to the ten-case archive mean)."
          },
          {
            src: "assets/figures/proj06_spatial_comparison.png",
            wide: true,
            caption: "Spatial Footprint Comparison for I1–W2 (30 m Grid, 4-Hour Final State): No-suppression baseline (530.0 acres), closed-loop suppression with cyan newly added treatment polygons (418.8 acres), and spatial difference isolating 114.1 acres of avoided burn (teal) vs. 2.9 acres of additional local burn (orange) for 111.2 net acres avoided."
          }
        ]
      }
    ],
    deepDive: {
      idea:
        "Static wildfire attack plans degrade rapidly when wind speed or direction shifts. Framing suppression as a finite-action scenario MPC loop lets a physics simulator continuously test feasible ground and aerial actions against matched no-action counterfactuals across weather ensembles, acting only when predicted benefits outweigh operational costs and replanning every hour as conditions evolve.",
      methodology: [
        "Formulated finite-action scenario MPC over FARSITE propagating Fire State (burned footprint and cumulative barriers) and Resource State (crew/aerial readiness and turnaround windows) under 5-member weather forecast ensembles (IEEE eScience 2026 poster).",
        "Constructed feasible anchored suppression geometries snapped to roads and existing barriers, enforcing timing and resource constraints and comparing every candidate against a restart-aligned no-suppression counterfactual.",
        "Archived ten synthetic 4-hour scenarios (40 hourly decisions) pairing a 2-hour primary evaluation horizon with a 6-hour strategic lookahead and reproducible spatial diagnostics separating avoided burn from local trade-offs.",
        "Separately advancing firefighter-informed refuge/access/escape-timing diagnostics and independent ELMFIRE continuation pilots (ongoing research, distinct from the archived FARSITE results)."
      ],
      headlineResults: [
        "Presented finite-action scenario MPC at the 22nd IEEE International Conference on eScience (Naples, 2026), demonstrating a 382.6 ha (49.6%) net burned-area reduction in a representative closed-loop experiment.",
        "Reduced 4-hour modeled burned area by 3.3% to 43.0% across ten selected archived synthetic FARSITE scenarios (40 hourly planning decisions) relative to restart-aligned no-suppression controls.",
        "On mean-representative scenario I1–W2, lowered final 4-hour burned area from 530.0 to 418.8 acres (−111.2 net acres / −21.0%: 114.1 acres avoided vs. 2.9 acres local burn increase on the 30 m grid)."
      ]
    }
  },
  {
    id: "controls-robotics-energy",
    featured: false,
    category: "robotics-controls",
    categoryLabel: "Robotics, Controls & Energy",
    status: "Completed Projects (UCSD & NITK)",
    timeframe: "2018 – 2025",
    title: "Visual-Inertial SLAM, Active Vibration System Identification & Campus Microgrid NILM",
    tagline:
      "Probabilistic state estimation for GPS-free robot mapping (SLAM), experimental dynamic modeling for vibration control (System Identification), and low-frequency appliance recognition on a campus microgrid (NILM).",
    summary:
      "Across robotics, structural dynamics, and distributed energy systems at UC San Diego and NIT Karnataka, these projects address a shared engineering challenge: inferring hidden physical states and reliable dynamics from noisy, real-world sensor measurements.",
    coverFigure: {
      src: "assets/figures/proj07_overview_plate.png",
      caption: "Visual-Inertial EKF SLAM, 2D LiDAR Particle Filter Occupancy Grid, Active Vibration System ID & 50-Week Campus NILM."
    },
    headlineMetrics: [
      { value: "86.36%", label: "TS2Vec contrastive NILM accuracy across 86 Geisel Library devices (vs. 74.5% MLP)" },
      { value: "99% CI", label: "Order-4 ARX vibration model validated across 4,096 experimental samples" },
      { value: "0.02 m", label: "Log-odds 2D LiDAR occupancy grid resolution via 100-particle SLAM + SE(3) EKF" }
    ],
    tags: ["Visual-Inertial SLAM", "EKF & Particle Filter", "System Identification (ARX / State-Space)", "NILM", "GMM & TS2Vec"],
    links: {
      github: "",
      zenodo: "",
      demoId: ""
    },
    publicationIds: ["edkcon-2018-transducer"],
    figures: [],
    subprojects: [
      {
        title: "1. Visual-Inertial & Particle Filter SLAM (UC San Diego · ECE 276A)",
        bullets: [
          "Context: Simultaneous Localization and Mapping (SLAM) enables a mobile robot to estimate its own trajectory while constructing a map of an unknown environment without GPS.",
          "Quaternion Orientation Tracking: Calibrated raw 3-axis Inertial Measurement Unit (IMU) accelerometer and gyroscope readings against VICON optical ground truth, then solved a unit-quaternion projected gradient descent optimization in JAX (reducing orientation cost by 85–95% across 9 datasets) for spherical panorama stitching.",
          "Particle Filter SLAM & Texture Mapping: Implemented a 100-particle Bayes filter fusing 40 Hz wheel encoder odometry, 10 Hz low-pass filtered IMU yaw, and 270° Hokuyo 2D LiDAR scans using Bresenham ray-tracing and log-odds grid updates (0.02 m resolution), followed by Kinect RGB-D floor texture projection.",
          "Visual-Inertial EKF SLAM: Built a coupled Extended Kalman Filter over the 3D rigid-body pose group SE(3), combining IMU kinematic prediction with stereo-camera landmark triangulation and joint pose-landmark Jacobian updates on Datasets 03 and 10."
        ],
        figures: [
          {
            src: "assets/figures/proj07_ekf_slam.png",
            wide: true,
            caption: "Visual-Inertial EKF SLAM (Dataset 03): Joint SE(3) pose estimation (red trajectory) and triangulated 3D stereo-camera landmarks (blue) updated simultaneously through an Extended Kalman Filter—allowing a robot to localize and map without GPS."
          },
          {
            src: "assets/figures/proj07_pf_occupancy.png",
            caption: "Particle Filter 2D LiDAR Occupancy Grid: Fusing wheel encoder odometry, filtered IMU yaw, and Hokuyo 2D laser scans across 100 particle hypotheses to build a probabilistic log-odds floor map at 0.02 m grid resolution."
          },
          {
            src: "assets/figures/proj07_pf_texture.png",
            caption: "RGB-D Floor Texture Projection: Synchronized Kinect depth and color frames transformed from camera coordinates into the world frame to colorize the mapped indoor floor."
          }
        ]
      },
      {
        title: "2. System Identification of an Active Vibration Control Platform (UC San Diego · MAE 283A)",
        bullets: [
          "Context: System Identification infers mathematical models of a physical system directly from experimental input–output measurements—the essential first step before synthesizing feedback vibration controllers.",
          "Spectral & Non-Parametric Analysis: Evaluated input auto-covariance and periodogram bandwidth across N = 4,096 samples (Nyquist frequency 2,513 rad/s), computing moving-average Empirical Transfer Function Estimates (ETFE) to identify resonant modes.",
          "Parametric Modeling & Validation: Estimated Finite Impulse Response (FIR) coefficients, performed Hankel-matrix SVD State-Space realization, and selected a parsimonious 4th-order ARX (AutoRegressive with eXogenous input) model whose input–residual cross-covariance stayed within 99% confidence bounds, showing tight agreement between measured, simulated, and 1-step-ahead predicted outputs."
        ],
        figures: [
          {
            src: "assets/figures/proj07_sysid_impulse.png",
            caption: "Impulse Response Agreement (MAE 283A): Close match between a non-parametric Finite Impulse Response (FIR) estimate (red) and a realized State-Space model derived via Hankel-matrix singular value decomposition (blue)."
          },
          {
            src: "assets/figures/proj07_sysid_arx_validation.png",
            caption: "Residual Validation Against 99% Confidence Bounds: The cross-covariance between prediction errors and inputs for the selected 4th-order ARX model remains inside the 99% statistical bounds, confirming no unmodeled dynamics remain."
          },
          {
            src: "assets/figures/proj07_sysid_bode.png",
            wide: true,
            caption: "Non-Parametric Frequency Response (ETFE Bode Plot): Magnitude and phase estimates up to the 2,513 rad/s Nyquist frequency revealing the platform's dominant structural resonance peaks."
          }
        ]
      },
      {
        title: "3. Non-Intrusive Load Monitoring on a Campus Microgrid (UCSD · DER Connect / Klessil Lab)",
        bullets: [
          "Context: Non-Intrusive Load Monitoring (NILM) infers appliance identities and operating modes directly from power measurements, enabling facility-scale demand response without deploying costly high-frequency sub-meters.",
          "Unsupervised Mode & Change Detection: Analyzed 15-minute power streams (Oct 2021 – Jan 2023) from MODBUS-enabled BERT smart plugs across 86 devices in UCSD Geisel Library, using 3-component Gaussian Mixture Models (GMM) and K-means weekly clustering to separate standby/active regimes and flag device swaps over 50-week horizons.",
          "Time-Series Representation Learning: Compared a baseline Multi-Layer Perceptron (MLP) against TS2Vec—a self-supervised contrastive time-series encoder—raising low-frequency appliance identification accuracy from 74.5% to 86.36% under label-scarcity constraints."
        ],
        figures: [
          {
            src: "assets/figures/proj07_nilm_microgrid.png",
            caption: "DER Connect Campus Microgrid Context: Identifying building plug loads informs automated scheduling alongside solar PV, battery storage, and EV chargers on the UC San Diego microgrid."
          },
          {
            src: "assets/figures/proj07_nilm_confusion.png",
            caption: "7-Class Appliance Classification Confusion Matrix: Evaluating supervised device recognition from low-frequency (15-minute) BERT smart-plug power time series across 86 devices in UCSD Geisel Library."
          },
          {
            src: "assets/figures/proj07_nilm_gmm.png",
            wide: true,
            caption: "50-Week Unsupervised Load Tracking (MPRNT 4340): A 3-component Gaussian Mixture Model (GMM) separates weekly standby vs. active power thresholds, clearly exposing off periods and plugged-device changes over a year."
          }
        ]
      },
      {
        title: "4. Undergraduate Mechatronics, Micro-Thermal Control & Acoustics (NIT Karnataka & IISc Bangalore)",
        bullets: [
          "Manual Rice Transplanter Mechanism (NITK): Designed, simulated (MATLAB, Mathematica, CATIA), TIG-welded, and functionally tested a proof-of-concept cam-actuated four-bar transplanting linkage derived from user/market benchmarking.",
          "PCR Lab-on-Chip Micro-Heaters (IISc Bangalore · CeNSE): Experimentally characterized Gold and Platinum thin-film micro-heaters using IR thermography to extract their Temperature Coefficient of Resistance (TCR), then built a plant model and Simulink transient temperature controller tracking PCR cycling plateaus (~95 / 75 / 55 °C).",
          "Miniaturized Piezoelectric Acoustic Transducer (NITK · IEEE EDKCON 2018): Adapted a sonar emitter to micro-scale in COMSOL Multiphysics, studying 1 MHz acoustic pressure fields, head geometry, and directivity index for non-contact cell lysis.",
          "Industrial AGV & Multi-Bot Path Planning (NITK · Daimler AG Funded): Built a 200 kg payload magnetic-tape Automated Guided Vehicle (AGV) prototype at a $3,030 build cost (mechanical chambers, weight distribution, sensor calibration, motor control) and implemented modified-Dijkstra multi-robot shortest-path routing with camera localization across an 8-node Smart City testbed."
        ],
        figures: [
          {
            src: "assets/figures/proj07_ug_rice_transplanter.png",
            caption: "Manual Rice Transplanter Prototype (NITK): Fabricated proof-of-concept chassis and cam-actuated four-bar transplanting mechanism synthesized in MATLAB/Mathematica and modeled in CATIA."
          },
          {
            src: "assets/figures/proj07_ug_microheater_ir.png",
            caption: "Infrared Thermography of PCR Micro-Heaters (IISc Bangalore · CeNSE): Thermal distribution across Gold and Platinum micro-heater traces used to extract the Temperature Coefficient of Resistance (TCR) for closed-loop PCR thermal cycling."
          },
          {
            src: "assets/figures/proj07_ug_comsol_acoustic.png",
            caption: "COMSOL 1 MHz Acoustic Pressure Field (IEEE EDKCON 2018): Multi-slice 3D finite-element simulation evaluating pressure distribution and directivity of a miniaturized piezoelectric transducer for cell lysis."
          },
          {
            src: "assets/figures/proj07_ug_agv.png",
            caption: "Daimler-Funded 200 kg Industrial AGV (Robotics Club NITK): Low-cost ($3,030) magnetic-tape guided vehicle featuring custom battery/trolley structural design, sensor calibration, and motor control scripting."
          }
        ]
      }
    ],
    deepDive: {
      idea:
        "Physical systems rarely provide clean, direct observations of their internal state. Across GPS-free robotics (SLAM), structural dynamics (System Identification), and building energy analytics (NILM), these projects pair first-principles physical modeling with probabilistic estimation and statistical validation.",
      methodology: [
        "Probabilistic Robotics (SLAM): Implemented quaternion trajectory optimization, a 100-particle 2D LiDAR log-odds occupancy filter with RGB-D floor projection, and a joint SE(3) stereo Visual-Inertial Extended Kalman Filter.",
        "Experimental System Identification: Combined non-parametric ETFE spectral analysis, FIR regression, Hankel-SVD State-Space realization, and ARX model-order selection validated against 99% residual cross-covariance bounds.",
        "Low-Frequency NILM: Coupled 3-component GMM standby/active thresholding with self-supervised TS2Vec contrastive time-series embeddings on 15-minute MODBUS smart-plug data."
      ],
      headlineResults: [
        "TS2Vec contrastive time-series embeddings improved low-frequency (15-min) device identification accuracy from 74.5% (baseline MLP) to 86.36% across 86 real devices in UCSD Geisel Library, while 3-component GMM clustering tracked operating modes and device swaps over 50 weeks.",
        "Identified a parsimonious 4th-order ARX vibration control model passing 99% confidence-bound cross-covariance validation across 4,096 samples with close agreement between measured, simulated, and 1-step-ahead predicted time responses.",
        "Reconstructed consistent 0.02 m indoor occupancy/RGB-D floor maps and joint SE(3) stereo landmark trajectories across multiple real-world robotic datasets."
      ]
    }
  }
];
