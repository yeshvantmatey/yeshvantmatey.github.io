/* ==========================================================================
   Research Projects & Core Ideas Data
   Designed for project-by-project enrichment: drop figures into assets/figures/,
   add GitHub & Zenodo URLs, and refine summaries as we review each project folder.
   ========================================================================== */

window.PortfolioData = window.PortfolioData || {};

window.PortfolioData.projectCategories = [
  { id: "all", label: "All Projects" },
  { id: "earth-obs", label: "Satellites & Wildfire AI" },
  { id: "physics-sim", label: "Fire Simulation & Risk" },
  { id: "control-opt", label: "Planning & Control" },
  { id: "robotics-controls", label: "Robotics, Controls & Energy" }
];

window.PortfolioData.projects = [
  {
    id: "satellite-reliability-generative",
    featured: true,
    category: "earth-obs",
    categoryLabel: "Satellites & Wildfire AI",
    status: "WACV 2027 Accepted",
    timeframe: "2024 – Present",
    title: "Unobserved but Burning: Satellite Blind Spots & Wildfire AI Reliability",
    tagline:
      "When clouds or smoke hide an active fire from satellites, AI spread models go blind the next day—audited across 607 wildfires (13,607 fire-days) in WildfireSpreadTS, with public reliability flags released on Zenodo (WACV 2027).",
    summary:
      "Daily satellite fire maps only show what a sensor could see—not everything that burned. Clouds, heavy smoke, and sensor limits routinely leave maps blank while a wildfire is still spreading. Auditing the widely used WildfireSpreadTS benchmark (607 fires, 13,607 fire-days), I flagged 1,732 unreliable blank days (12.73%), introduced a fairer evaluation protocol, and discovered that standard U-Net fire-spread models suffer near-total 'post-gap blindness' after a blank input (41–65% down to 0–4% predicted probability on burning pixels)—motivating ongoing work on reconstructing hidden fire states before forecasting.",
    coverFigure: {
      src: "assets/figures/proj01_overview_plate.png",
      caption: "Top: Example satellite gap (Fire_25410483 drops to 0 detected pixels on day 2, then jumps to 874 pixels on day 3). Bottom-left: Weather drivers & reliability tiers (88.6% high-confidence T1). Bottom-right: Single-day U-Net post-gap blindness collapse (0.63 → 0.01)."
    },
    headlineMetrics: [
      { value: "1,732 Days (12.73%)", label: "Unreliable blank satellite days flagged across 607 wildfires & 13,607 fire-days (1,532 high-confidence)" },
      { value: "41–65% → 0–4%", label: "U-Net fire-prediction collapse on real burning pixels right after a blank satellite day (7 models, 4 years)" },
      { value: "43.3% / 0.66%", label: "5-day temporal model (U-TAE) post-gap recall vs. precision—partial recovery, high false-alarm cost" }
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
        title: "1. Auditing Hidden Satellite Gaps in WildfireSpreadTS (WACV 2027 Accepted · Datasets Track)",
        bullets: [
          "The Gap Between Sensors & Reality: Across 607 wildfires (13,607 fire-days) in WildfireSpreadTS (375 m VIIRS thermal-satellite data), 39.7% of days show zero fire—and 1,803 active-span days (18.0%) sit inside 804 'interior gaps' (median 2 days, max 14 days) where fire is actively detected both before and after.",
          "Three Independent Proofs of Unobserved Fire: (1) Fire continuity: in 51.0% of gaps, the fire emerges the same size or larger (33.1% grow >1.5×); (2) Weather: gap days are significantly wetter, more humid, cooler, and lower in Energy Release Component (ERC — fuel dryness/fire intensity index; paired Wilcoxon p ≤ 2.6×10⁻⁸ across 411 fires; persists on burned-through gaps, p = 8.65×10⁻³¹); (3) Other sensors & burn scars: companion VIIRS VNP14A1 data detects fire during 42.3% of high-confidence gaps, and independent MTBS burn-severity maps (post-fire satellite burn scars; 588/607 fires) show a median 74% overlap.",
          "Public Reliability Flags (Zenodo v1.0.0): Classifies every interior gap as high-confidence unobserved fire (T1: 88.6%, sensitivity range 80.5–94.7%), ambiguous (T2: 10.2%), or plausible true pause (T3: 1.2%, unflagged)—releasing 1,732 per-day reliability flags (12.73% of the dataset, including 1,532 T1 days)."
        ],
        figures: [
          {
            src: "assets/figures/proj01_fig3_filmstrip.png",
            wide: true,
            caption: "Figure 3 (WACV 2027): Example satellite gap in Fire_25410483—active fire grows from 326 px (day 0) to 491 px (day 1), vanishes completely on day 2 (0 px, red box), then reappears expanded at 874 px (day 3) and 632 px (day 4)."
          },
          {
            src: "assets/figures/proj01_fig1_prevalence.png",
            caption: "Figure 1 (WACV 2027): Length of 804 interior satellite gaps (median 2 days, left) and burning pixels before vs. after each gap (right)—51.0% of fires emerge at or above their pre-gap size."
          },
          {
            src: "assets/figures/proj01_fig2_attribution.png",
            caption: "Figure 2 (WACV 2027): Weather drivers (higher daily rain and lower ERC on gap days) and reliability-tier breakdown (88.6% high-confidence unobserved fire T1, 10.2% ambiguous T2, 1.2% plausible pause T3)."
          }
        ]
      },
      {
        title: "2. Fairer Evaluation & Post-Gap Blindness in Fire-Spread AI (U-Net & U-TAE)",
        bullets: [
          "Observation-Aware Scoring: A missed satellite pass hurts twice—first as a false-zero label on day k+1, then as a blank input on day k+2. Our flagged-only protocol excludes flagged blank targets from scoring while keeping them as realistic model inputs. Across four test years (2018–2021), this shifts Average Precision (AP — overall detection accuracy) by +0.67% to +1.36% relative (vs. +1.54% to +13.31% under naive detection-day filtering).",
          "Post-Gap Blindness Collapse (Hidden by Overall Averages): Breaking down test scores by what the model saw the day before exposes a dramatic failure. Across all seven single-day U-Net (image-segmentation neural network) models spanning 4 test years, mean predicted probability on real burning pixels plunges from 41–65% (after a normal day) to 0–4% (after a flagged blank day), with non-overlapping 95% fire-clustered bootstrap confidence intervals. Simply dropping flagged days during training fails to fix it (0.615 → 0.010 on fold 0).",
          "Multi-Day Memory (5-Day U-TAE) & Next Steps: A 5-day temporal model (U-TAE — video/time-series attention network) tested on 2020 (192 matched post-gap positive crops) recovers 43.3% recall (vs. 0% for U-Net at 0.5 threshold), but at only 0.66% precision (F1 = 0.013)—meaning heavy false alarms. Ongoing unpublished work builds on this by reconstructing unobserved fire states from history and reliability masks before forecasting."
        ],
        figures: [
          {
            src: "assets/figures/proj01_fig4_blindness_fold0.png",
            caption: "Figure 4 (WACV 2027): Post-gap blindness on fold 0 (2021 test year; 95% fire-clustered bootstrap CIs)—mean predicted probability on burning pixels collapses from ~0.61–0.65 to 0.002–0.038 after a flagged blank input across seeds and training controls."
          },
          {
            src: "assets/figures/proj01_fig5_blindness_replication.png",
            caption: "Figure 5 (WACV 2027): Cross-year replication of post-gap blindness on test years 2021 (fold 0: 0.633 → 0.011) and 2018 (fold 7: 0.535 → ~0.000), confirmed across all seven single-day U-Net fits."
          }
        ]
      }
    ],
    deepDive: {
      idea:
        "Satellite fire maps record what sensors detected, not everything that burned. In sequential wildfire-AI benchmarks, one missed satellite pass silently corrupts both today's label and tomorrow's input—causing severe model blindness that overall averages completely hide.",
      methodology: [
        "Audited all 607 wildfires (13,607 fire-days) in WildfireSpreadTS using fire continuity across 804 interior gaps, paired fire-level weather tests, companion VIIRS VNP14A1 cloud/fire flags, and independent MTBS post-fire burn scars.",
        "Released 1,732 per-day reliability flags (12.73% of dataset; 1,532 high-confidence T1) on Zenodo (DOI 10.5281/zenodo.23876108) with an observation-aware evaluation protocol.",
        "Tested seven single-day U-Net models across four held-out years (2018–2021) plus a 5-day U-TAE temporal baseline on 2020 using stratified post-gap diagnostics and 2,000-resample fire-clustered bootstrap 95% confidence intervals."
      ],
      headlineResults: [
        "Flagged 1,732 unreliable blank fire-days (12.73% of WildfireSpreadTS), with 88.6% of interior gaps confirmed as high-confidence unobserved fire (T1; 80.5–94.7% across sensitivity thresholds).",
        "Exposed near-total post-gap blindness in single-day U-Nets (predicted probability on real burning pixels drops from 41–65% to 0–4% across all 7 fits), which filtering training labels alone does not solve.",
        "Showed a 5-day U-TAE recovers partial recall (43.3% vs. 0% U-Net on 192 positive crops) but at only 0.66% precision—establishing the case for reconstructing hidden fire states before forecasting."
      ]
    }
  },
  {
    id: "multi-sensor-perimeter-uq",
    featured: true,
    category: "earth-obs",
    categoryLabel: "Satellites & Wildfire AI",
    status: "Work in Progress · Not Yet Published",
    timeframe: "2024 – Present",
    title: "Hourly Wildfire Maps from Satellites Alone—with Honest Uncertainty",
    tagline:
      "Turning coarse satellite heat spots (VIIRS, MODIS, GOES) into hourly fire outlines with calibrated 50% and 80% uncertainty bands—tested against 523 aircraft flights across 15 California wildfires.",
    summary:
      "Night-time infrared aircraft (NIROPS) produce sharp fire maps, but they fly at most once a night and only on major fires. Public weather and Earth-observing satellites (VIIRS, MODIS, GOES) see fires much more often, but only as blurry hot pixels. This project converts those public satellite signals into hourly fire outlines paired with honest 50% and 80% uncertainty bands, an early-warning edge for fast growth, and estimated burn-time windows—tested in realistic real-time mode across 15 California fires. Work in progress, not yet published; numbers and figures may change—please ask before reusing.",
    coverFigure: {
      src: "assets/figures/proj02_overview_plate.png",
      caption: "Left: Real-time satellite outlines and 50%/80% uncertainty bands on Park, Caldor, Bobcat, and Mosquito vs. later aircraft maps. Right: Per-fire accuracy (IoU) across 15 California fires (523 flights) and uncertainty-band calibration."
    },
    headlineMetrics: [
      { value: "0.82 IoU", label: "Real-time outline overlap (0–1 scale) across 15 CA fires & 523 aircraft flights (0.83 looking back)" },
      { value: "80.2% / 51.8%", label: "Actual share of fire edges inside stated 80% & 50% uncertainty bands on held-out fires" },
      { value: "0.91 IoU", label: "Best-scoring fire: Caldor 2021 (try the interactive 47-day replay in the Live Lab)" }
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
        venue: "Work in Progress · Not Yet Published (Leave-One-Fire-Out Held-Out Testing)",
        summary:
          "Produces four hourly map layers from public polar-orbiting (VIIRS, MODIS) and fixed-view geostationary (GOES) satellites: a best-estimate fire outline, nested 50% and 80% uncertainty bands, an early-warning edge for new growth beyond the outline, and an earliest/latest burn-time window per spot. Real-time mode uses only data available by each hour with realistic delivery delays; each fire is scored using settings tuned only on the other 14 fires (results overview only; unpublished method internals omitted).",
        bullets: [
          "Whole-Outline Accuracy (15 CA Fires, 2020–2024): Mean real-time IoU (Intersection over Union — 0 to 1 map overlap score) of 0.82 (0.821) against 523 NIROPS aircraft flights—nearly matching hindsight reconstruction with all data (0.83). Best fire: Caldor 2021 (0.91); hardest: Line 2024, Zogg 2020, and LNU 2020 (0.69–0.72). New ground burned between flights: 0.20 IoU (220 flight pairs).",
          "Honest Uncertainty Bands: Across held-out aircraft edges, the labeled 80% outer band contained the true fire edge 80.2% of the time, and the 50% inner band contained it 51.8% of the time. Per flight, 85% of the aircraft edge fell inside the outer band on average (~1.2 km average width), though individual fires still vary (e.g., LNU at 69%).",
          "Early Warnings & Burn Timing (Held Out): The GOES early-warning layer flagged 79% of new growth roughly 9 hours before the next polar satellite passed overhead (11% false alerts); burn-time windows matched aircraft timing 86–87% of the time (11-hour average window)."
        ],
        figures: [
          {
            src: "assets/figures/proj02_fig1_accuracy_per_fire.png",
            caption: "Per-Fire Map Overlap (IoU) Against NIROPS Aircraft Maps Across 15 California Fires (523 Flights): Real-time mode using data as it arrived (blue, mean 0.82) vs. looking back with all data (green, mean 0.83). Flight counts shown in brackets."
          },
          {
            src: "assets/figures/proj02_fig2_uncertainty_band.png",
            caption: "Uncertainty Band Calibration (Held Out): Left—labeled probability vs. actual share of aircraft edges inside the band (51.8% vs. 50% inner; 80.2% vs. 80% outer). Right—per-fire edge coverage inside the real-time outer band (mean 85%)."
          },
          {
            src: "assets/figures/proj02_fig4_live_maps.png",
            wide: true,
            caption: "Real-Time Maps on Four Fires (Park 2024, Caldor 2021, Bobcat 2020, Mosquito 2022) Just Before an Aircraft Flight: Black shows the later aircraft map; purple shows our real-time outline with 50% (darker) and 80% (lighter) uncertainty bands; red dashed marks the GOES early-warning edge."
          }
        ]
      },
      {
        title: "Track 2 · Benchmark Against NASA FEDS, Caldor 2021 Replay & Limitations",
        venue: "7 Shared Fires (136 Flight Pairs) · Interactive Replay Compressed 96% (10 MB → 411 KB)",
        summary:
          "Compares our real-time satellite outlines directly against NASA's 12-hourly Fire Event Data Suite (FEDS — NASA's operational satellite fire-tracking product) across all 7 shared California fires (136 flight pairs), paired with an interactive replay of Caldor 2021 in the Live Lab.",
        bullets: [
          "Honest Comparison with NASA FEDS: Tied on whole-outline overlap (0.821 ours vs. 0.824 FEDS; −0.003 gap well within fire-to-fire noise). On new ground burned since the last flight, FEDS is slightly ahead (0.174 vs. 0.205; gap −0.031, 95% range −0.065 to 0.000). Rather than claiming to beat FEDS on outline shape alone, this work adds hourly updates, calibrated uncertainty bands, early warnings, and burn-time windows.",
          "Known Limits: All 15 test fires are in California (an independent multi-fire holdout test is underway); aircraft maps are hand-drawn with approximate timestamps; new-ground overlap (~0.20) remains hard for every satellite product during fast runs; and uncertainty bands are calibrated on average rather than guaranteed on every single fire.",
          "Data Credits: NIROPS aircraft maps (USDA Forest Service), FEDS (NASA, Chen et al., 2022), GOFER (Liu et al., 2024), VIIRS & MODIS detections (NASA FIRMS), GOES detections (NOAA GOES-R), and CAL FIRE FRAP final perimeters."
        ],
        figures: [
          {
            src: "assets/figures/proj02_fig3_vs_feds.png",
            wide: true,
            caption: "Real-Time Comparison Against NASA FEDS Across 7 Overlapping California Fires (136 Flight Pairs): Tied on whole-outline overlap (0.821 vs. 0.824), with FEDS slightly ahead on new ground since the prior flight (0.205 vs. 0.174, 95% range −0.065 to 0.000)."
          }
        ]
      }
    ],
    deepDive: {
      idea:
        "Satellite-only fire maps can update every hour on any wildfire without waiting for rare aircraft flights—and showing a calibrated uncertainty band alongside the outline gives responders an honest picture of where the true fire edge could be.",
      methodology: [
        "Combines public active-fire detections from polar-orbiting (VIIRS, MODIS) and geostationary (GOES) satellites into hourly outlines, 50%/80% uncertainty bands, early-warning edges, and burn-time windows (results overview only; unpublished algorithm omitted).",
        "Tested in strict simulated real-time mode (only data delivered by each hour) and looking-back mode via leave-one-fire-out validation across 15 California wildfires (2020–2024) and 523 NIROPS aircraft flights.",
        "Benchmarked head-to-head against NASA FEDS on 7 shared fires (136 flight pairs) on both whole-outline and new-ground overlap (IoU) with fire-resampled 95% confidence ranges."
      ],
      headlineResults: [
        "Reached 0.82 mean real-time outline overlap (IoU) across 15 California fires and 523 aircraft flights (vs. 0.83 looking back), peaking at 0.91 on Caldor 2021.",
        "Uncertainty bands matched their labels on held-out fires: 80.2% of true edges fell inside the 80% outer band and 51.8% inside the 50% inner band (~1.2 km average width; 85% mean per-flight coverage).",
        "Matched NASA FEDS on whole-outline overlap (0.821 vs. 0.824) and trailed slightly on new ground (0.174 vs. 0.205), while adding hourly updates, uncertainty bands, GOES early warnings (79% caught ~9 h early, 11% false alerts), and burn-time windows (86–87% consistent)."
      ]
    }
  },
  {
    id: "fireline-outcomes-ml",
    featured: true,
    category: "earth-obs",
    categoryLabel: "Satellites & Wildfire AI",
    status: "Under Review (AMS AIES)",
    timeframe: "2024 – 2026",
    title: "When Do Firelines Hold? Predicting Containment Outcomes from Weather & Terrain",
    tagline:
      "Using machine learning on 304,143 Western U.S. firefighting lines (381 wildfires, 2020–2024) to estimate whether containment lines hold or burn over—and identifying which weather and fuel factors matter most.",
    summary:
      "Firefighters build containment lines (cleared strips meant to stop a fire), yet predicting when a line will hold or burn over remains difficult. Linking 304,143 recorded fireline units across 381 Western U.S. wildfires (2020–2024) with archived weather forecasts (HRRR), vegetation maps (LANDFIRE), and terrain (USGS 3DEP), this study tests probabilistic machine learning (LightGBM) and interpretable decision trees on unseen future fire seasons. Manuscript under peer review at AMS Artificial Intelligence for the Earth Systems (AIES); high-level results are summarized here without unpublished methodology.",
    coverFigure: {
      src: "assets/figures/proj03_overview_plate.png",
      caption: "Left: Geographic map of 381 Western U.S. wildfires (304,143 fireline units, 2020–2024). Top-right: Future-year LightGBM vs. historical Held-rate baseline (2021–2024). Bottom-right: Top environmental drivers (SHAP)."
    },
    headlineMetrics: [
      { value: "304,143 Units", label: "Western U.S. containment line segments analyzed across 381 wildfires (2020–2024)" },
      { value: "0.192 vs. 0.222", label: "Future-year Brier score (probability error; lower is better) vs. historical baseline (Δ = −0.030)" },
      { value: "56.3% – 96.0%", label: "Observed Held rates on unseen 2023–2024 fires across 8 interpretable condition groups" }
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
        title: "1. Multi-Year Western U.S. Fireline Scope & Predictive Accuracy",
        bullets: [
          "Dataset Scale: Linked 304,143 recorded fireline units across 381 Western U.S. wildfires (2020–2024) from national incident records (NIFC: Held vs. Burned Over) with aircraft fire maps (NIROPS), hourly weather forecasts (HRRR), fuel/canopy maps (LANDFIRE), and 3D elevation (USGS 3DEP).",
          "Beating Historical Averages on Future Years: Tested LightGBM (a fast gradient-boosted tree model) against tree and linear baselines on unseen fires and strictly future fire seasons (2021–2024). It lowered Brier score (probability error; lower is better) from 0.222 to 0.192 across 2021–2024 (Δ = −0.030, 95% fire-bootstrap CI [−0.039, −0.019]), beating the historical baseline every year, with ROC-AUC (0.5 = random, 1.0 = perfect ranking) of 0.719 (5-fold) and 0.690 (forward-year).",
          "Why Evaluation Design Matters: Ranking works much better across all fires combined (pooled ROC-AUC 0.719) than among segments inside a single fire (within-fire ROC-AUC 0.581). Equal-segment vs. equal-fire weighting also shifts baseline margins—showing evaluation metrics must match the real operational decision."
        ],
        figures: [
          {
            src: "assets/figures/proj03_fig2_study_map.png",
            caption: "Geographic Scope (2020–2024): Locations of the 381 Western U.S. wildfires covering 304,143 analyzed containment line units across five fire seasons."
          },
          {
            src: "assets/figures/proj03_fig4_forward_year.png",
            caption: "Future-Year Predictive Skill (2021–2024): Annual Pooled vs. Within-Fire ROC-AUC (left) and lower Pooled Brier Score (probability error) vs. the historical Held-rate baseline across all four test years (right)."
          },
          {
            src: "assets/figures/proj03_fig5_weighting_brier.png",
            wide: true,
            caption: "How Weighting Changes Evaluation (2021–2024): Model-minus-baseline Brier score gap (95% whole-fire bootstrap intervals) comparing equal fireline-unit weighting (left) vs. equal fire weighting (right)."
          }
        ]
      },
      {
        title: "2. Top Weather & Fuel Drivers (SHAP) & Condition Groups",
        bullets: [
          "What Drives Predictions Most: Out-of-fire SHAP attribution (which inputs drive predictions) shows forecast weather (HRRR, 44.8%) and fuels & canopy (LANDFIRE, 23.9%) account for ~69% of predictive signal—well ahead of observation context (11.8%), terrain (10.3%), and fire approach (9.3%).",
          "Simple Risk Regimes on Unseen Seasons: A compact decision tree trained on 2020–2022 and tested unchanged on 2023–2024 separated eight plain condition groups whose real-world Held rates ranged from 56.3% to 96.0%—highlighting testable field hypotheses without overclaiming causation.",
          "Peer-Review Note: Exact data-curation pipelines, model settings, and learned split rules are withheld while the manuscript is under review at AMS AIES and will be posted upon publication."
        ],
        figures: [
          {
            src: "assets/figures/proj03_fig6_shap.png",
            caption: "Top Environmental Drivers (SHAP): Relative share of out-of-fire prediction contributions across five input groups in LightGBM, led by HRRR forecast weather (44.8%) and LANDFIRE fuels & canopy (23.9%)."
          }
        ]
      }
    ],
    deepDive: {
      idea:
        "Predicting whether a firefighting line will hold—while honestly separating across-fire patterns from within-fire ranking and testing evaluation weighting—gives wildfire planners a realistic baseline for AI decision support.",
      methodology: [
        "Overview (Under Review): Combines NIFC fireline outcomes, NIROPS aircraft maps, HRRR weather forecasts, LANDFIRE fuels/canopy, and USGS 3DEP terrain across 304,143 Western U.S. fireline units (381 fires, 2020–2024).",
        "Models & Testing: Compares gradient-boosted trees (LightGBM) against tree and linear baselines using unseen-fire and forward-year splits, whole-fire bootstrap confidence intervals, SHAP attribution, and compact decision-tree grouping (full details pending AMS AIES peer review)."
      ],
      headlineResults: [
        "Cut future-year Brier score (probability error) to 0.192 vs. 0.222 for the historical baseline across 2021–2024 (Δ = −0.030, 95% CI [−0.039, −0.019]), beating the baseline in all four test years (5-fold ROC-AUC 0.719; forward-year 0.690).",
        "Found forecast weather (44.8%) and fuels/canopy (23.9%) drive ~69% of predictions, while exposing the gap between across-fire ranking (0.719) and within-fire ranking (0.581).",
        "Separated unseen 2023–2024 Held rates from 56.3% to 96.0% across eight interpretable condition groups learned on 2020–2022 fires."
      ]
    }
  },
  {
    id: "prescribed-fire-optimization",
    featured: true,
    category: "physics-sim",
    categoryLabel: "Fire Simulation & Risk",
    status: "Published (Fire 2026, ICCS 2024) & Under Review",
    timeframe: "2023 – 2026",
    title: "Safer, Lower-Cost Controlled Burns via 3D Fire Simulation (QUIC-Fire)",
    tagline:
      "Combining 3D fire-atmosphere simulations (QUIC-Fire / BurnPro3D) with cost optimization to design safer controlled-burn boundaries—halving required fire engines on Mount Laguna (Fire 2026) and analyzing 1,600 burn scenarios.",
    summary:
      "Controlled (prescribed) burns clear dry vegetation before extreme wildfires hit, but managers must keep the fire safely inside the unit on tight crew and engine budgets. Across three connected studies using 3D QUIC-Fire simulations, I found the cost-optimal pre-burned safety strip width in Auburn, CA (ICCS 2024), cut required fire engines in half on a Mount Laguna burn unit (Fire 2026), and ran 1,600 BurnPro3D simulations to rank how fuels, plant dryness, weather, and ignition patterns shape burn outcomes (Fire, under review).",
    coverFigure: {
      src: "assets/figures/proj04_overview_plate.png",
      caption: "Top: Fire 2026 Mount Laguna optimized containment zones (cutting fire engines 6 → 3). Bottom-left: ICCS 2024 blackline-width cost curve (16 m optimum). Bottom-right: 1,600-run BurnPro3D factor importance (ANOVA ω²)."
    },
    headlineMetrics: [
      { value: "6 → 3 Engines", label: "Mount Laguna optimized plan ($97,319 → $95,266) while preventing simulated escape (Fire 2026)" },
      { value: "16 m Optimum", label: "Lowest-cost blackline (pre-burned buffer) width across 8–24 m Auburn sweep (ICCS 2024)" },
      { value: "1,600 Runs", label: "BurnPro3D/QUIC-Fire study: Strip ignition ranks #1 in 24 of 25 fuel–dryness regimes" }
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
        title: "1. Cost- & Engine-Guided Containment Planning (Published · Fire 2026, 9(5), 187)",
        bullets: [
          "The Problem: On a 14.2-hectare Mount Laguna, CA burn unit (ID: F025414001) with standard 4 m control lines under 6 m/s (105°) winds, 3D QUIC-Fire (a fast 3D physics fire-and-wind simulator) showed the burn escaping toward nearby roads and buildings.",
          "Stage 1 — Blocking Escapes (S1): Flagged 15 high-risk boundary segments exceeding a 0.55 m/s escape rate and placed 9 Fuel Removal zones (clearing brush) and 6 Moisture Treatment zones (wetting edges)—eliminating the simulated escape.",
          "Stage 2 — Halving Fire Engines (S2 → S3): Priced real 20-person hand crews ($749.53/h), fire-engine crews ($6,495.97/day), and structure-proximity escape penalties across 32 zone combinations. Rebalancing to 12 Fuel Removal + 3 Moisture zones cut required engines from 6 to 3 and reduced total cost ($97,319 → $95,266) with full simulated containment."
        ],
        figures: [
          {
            src: "assets/figures/proj04_fire26_escape.png",
            caption: "Baseline QUIC-Fire Escape (Fire 2026): Under 6 m/s wind (105°), the controlled burn breaches the 4 m control line along the western edge of the 14.2-ha Mount Laguna unit."
          },
          {
            src: "assets/figures/proj04_fire26_penalty.png",
            caption: "Spatial Escape Penalty Map (Fire 2026): Combines open-land cost ($6/m²) with higher penalties near nearby structures (yellow/green) to steer Stage-2 zone placement."
          },
          {
            src: "assets/figures/proj04_fire26_s3.png",
            wide: true,
            caption: "Stage-2 Optimized Plan S3 (Fire 2026): 12 Fuel Removal zones (brown) and 3 Moisture zones (indigo) halve required fire engines (6 → 3) and cut total cost ($97,319 → $95,266) while keeping simulated fire inside the control line."
          }
        ]
      },
      {
        title: "2. Finding the Cost-Optimal Blackline Width (Published · ICCS 2024, LNCS 14833)",
        bullets: [
          "Width Trade-Off in Auburn, CA: Swept blackline (pre-burned safety strip) widths from 8 m to 24 m in 2 m steps using QUIC-Fire across multiple wind angles (255°, 270°, 285°)—too narrow risks costly escape; too wide wastes clearing budget.",
          "Optimization Model: Combined slope- and fuel-dependent clearing costs, escape penalties, and an effort term, then minimized a 6th-order curve using BFGS basin-hopping (a numerical global optimizer).",
          "Optimal Width: Found 16 m as the lowest-cost width for the simulated Auburn site—stopping the major escapes seen at 8–12 m without overspending on 20–24 m clearing."
        ],
        figures: [
          {
            src: "assets/figures/proj04_iccs24_sweep.png",
            caption: "QUIC-Fire Blackline-Width Sweep (ICCS 2024): Simulated burn outcomes at 60 min across wider safety strips—narrow strips (top row, a–c) suffer large downwind escapes, while wider strips contain the burn."
          },
          {
            src: "assets/figures/proj04_iccs24_cost_opt.png",
            caption: "Total Burn Cost vs. Blackline Width (ICCS 2024): Combined clearing + escape + effort costs with 6th-order curve fit minimized via BFGS basin-hopping at an optimal 16 m width."
          }
        ]
      },
      {
        title: "3. 1,600-Run BurnPro3D Sensitivity Study (Fire · Under Review)",
        bullets: [
          "What Matters Most (Results Summary): Ran 1,600 QUIC-Fire simulations through BurnPro3D across 5 Southern California fuel types (GR2, GS1, GS2, SH2, SH5), 5 curing states (how dry/brown the grass is), 4 ignition patterns, 4 wind speeds, and 4 fuel-moisture levels. Measured with Type II ANOVA ω² (share of variance explained), fuel type had the largest impact (ω² = 0.208 consumption, 0.206 active area, 0.146 patchiness), followed by curing state and its interaction with ignition orientation—while moderate wind and moisture shifts mattered less.",
          "Strip vs. Flank Ignition Speed: Strip ignition (lines lit perpendicular to wind) ranked #1 across all three metrics in 24 of 25 fuel–curing regimes (14 near-ties within <2 percentage points). Across 400 runs per layout, Strip Broken and Strip Dot hit 50% fuel consumption in 47.25% and 43.75% of runs (median 23 min), vs. 20.50% and 26.25% for Flank layouts (median 37–38 min; 0% Flank runs reached 80%).",
          "Open Archive & Peer-Review Note: Processed outputs and scripts are public on GitHub and Zenodo (v1.0.0); detailed design equations remain summarized at a results level while under review at Fire."
        ],
        figures: [
          {
            src: "assets/figures/proj04_doe_anova.png",
            caption: "Factor Importance (Type II ANOVA ω²) Across 1,600 Simulations: Fuel type, plant dryness (curing), and their interactions with ignition orientation explain the largest share of fuel consumption C(T), treated area A(T), and patchiness P(T)."
          },
          {
            src: "assets/figures/proj04_doe_temporal.png",
            caption: "60-Min Burn Outcomes (400 Runs per Ignition Pattern): Strip patterns consume roughly twice as much fuel on average, reach 50% consumption more than twice as often, and get there 14–15 minutes faster than Flank patterns."
          }
        ]
      }
    ],
    deepDive: {
      idea:
        "Turning 3D fire-physics simulations into practical controlled-burn plans means connecting broad 'what-if' sensitivity studies directly to real crew, fire-engine, and budget constraints.",
      methodology: [
        "Fire 2026 (Published): Two-stage QUIC-Fire zoning on a 14.2-ha Mount Laguna unit pairing escape-rate screening (Stage 1) with crew/engine cost models and structure-proximity penalties across 32 zone mixes (Stage 2).",
        "ICCS 2024 (Published): QUIC-Fire blackline-width sweep (8–24 m) in Auburn, CA minimizing combined clearing and escape costs via BFGS basin-hopping.",
        "Fire Under Review (Results Overview): 1,600-run full-factorial BurnPro3D/QUIC-Fire ensemble across Southern California fuels, curing, ignition layouts, wind, and moisture analyzed via Type II ANOVA (ω²) and timing thresholds; archive on Zenodo & GitHub."
      ],
      headlineResults: [
        "Cut required fire engines in half (6 → 3) and lowered total cost ($97,319 → $95,266) on Mount Laguna while maintaining full simulated containment (Fire 2026).",
        "Found a 16 m cost-optimal blackline width balancing clearing costs against escape risk across multiple wind angles in Auburn, CA (ICCS 2024).",
        "Showed across 1,600 BurnPro3D runs that fuel type (ω² up to 0.208), curing state, and ignition orientation outweigh moderate wind/moisture shifts, with Strip layouts ranking #1 in 24/25 regimes (23 min vs. 37–38 min median to 50% consumption)."
      ]
    }
  },
  {
    id: "wui-threat-burn-probability",
    featured: true,
    category: "physics-sim",
    categoryLabel: "Fire Simulation & Risk",
    status: "Published (Fire 2025) & Industry",
    timeframe: "2024 – 2026",
    title: "Neighborhood Wildfire Threat Indexing & Landscape Burn Probability",
    tagline:
      "Pinpointing which canyon hillsides threaten Pacific Palisades homes 10× more sharply than regional maps (Fire 2025), alongside 21,000+ regional burn-probability simulations built at Opal AI.",
    summary:
      "In the Wildland–Urban Interface (WUI — where homes meet wildland), state hazard maps often paint entire hillsides uniformly 'Very High.' This work spans two separate, complementary efforts: (1) UC San Diego research scoring block-by-block community threat across Pacific Palisades using ~450 high-fidelity 3D QUIC-Fire runs (Fire 2025), plus an exploratory 2 m parcel-risk prototype and 3D digital twin; and (2) independent industry engineering at Opal AI automating 21,000+ FARSITE/FlamMap simulations for Southern California burn-probability maps. High-threat spots found at fine scale can feed targeted ignitions into broader regional risk models.",
    coverFigure: {
      src: "assets/figures/proj05_overview_plate.png",
      caption: "Top: Uniform CAL FIRE hazard map (FHSZ) vs. block-scale Boundary-Threat Index (Fire 2025). Bottom: Conceptual Burn Probability & 95% uncertainty maps (Opal AI workflow)."
    },
    headlineMetrics: [
      { value: "10× Sharper", label: "Priority focus at top 10% threshold (4.183 km² → 0.418 km²) vs. uniform state hazard map (Fire 2025)" },
      { value: "1.86× Focus", label: "Higher threat concentration within 0–250 m of homes across ~450 Santa Ana QUIC-Fire runs" },
      { value: "21,000+ Runs", label: "Automated FARSITE / FlamMap simulations for regional Burn Probability maps (Opal AI)" }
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
        title: "1. Block-Scale WUI Boundary-Threat Index (UC San Diego · Fire, 2025)",
        bullets: [
          "The Gap: Regional maps like CAL FIRE's Fire Hazard Severity Zones (FHSZ) flag entire foothills uniformly 'Very High.' Local fire departments need block-level rankings to decide where to clear brush or stage engines first.",
          "Physics-Based Threat Score (WUI-BTI): Simulated ~450 ignitions across 4.183 km² of Pacific Palisades foothills in 3D QUIC-Fire under Santa Ana wind conditions. Each ignition block is scored 0–5 from three operational outcomes: how much neighborhood edge burns (L_c, 200 m midpoint), how fast fire arrives (T_p, 15 min midpoint), and closest approach for near-miss ember risk (D_min, 250 m buffer).",
          "Sharper Prioritization & Stability: Narrowed the 4.183 km² 'Very High' hillside down to 0.418 km² of top-10% priority blocks (10× Area Reduction Factor; 5× at top 20%, 4× at top 25%), with 1.86× enrichment within 0–250 m of homes and stable rankings under ±25% parameter stress tests."
        ],
        figures: [
          {
            src: "assets/figures/proj05_study_domain.png",
            caption: "Pacific Palisades Study Area (Fire 2025): Fire Station 69 jurisdiction spanning Temescal Gateway Park, Rivas Canyon, and Will Rogers State Historic Park—4.183 km² of wildland foothills directly bordering homes."
          },
          {
            src: "assets/figures/proj05_metrics_schematic.png",
            caption: "How WUI-BTI Scores Each Ignition Block: Fires reaching homes are scored by impacted edge length (L_c) and arrival time (T_p); non-reaching fires are scored by closest approach (D_min) to capture near-miss ember exposure."
          },
          {
            src: "assets/figures/proj05_wui_bti_map.png",
            caption: "WUI Boundary-Threat Index Map (0–5 Scale, 4 m Grid): Aggregating ~450 QUIC-Fire runs under Santa Ana winds pinpoints concentrated canyon hotspots right along the blue neighborhood edge."
          },
          {
            src: "assets/figures/proj05_sensitivity.png",
            caption: "Robustness Check (±25% Parameter Shifts): Stress-testing score midpoints (β₁, β₂, β₃) and slopes (α) confirms stable hotspot rankings anchored by realistic initial-attack thresholds (200 m frontage, 15 min arrival)."
          },
          {
            src: "assets/figures/proj05_fhsz_vs_wuibti.png",
            wide: true,
            caption: "Beyond Uniform Hazard Maps: CAL FIRE's static hazard zones (left/center) paint the entire hillside uniformly red ('Very High'), whereas WUI-BTI (right) isolates top-10% priority ignition blocks (10× sharper focus)."
          }
        ]
      },
      {
        title: "2. Regional Burn Probability & Fire-Model Verification (Opal AI — Separate Industry Work)",
        bullets: [
          "Automated 21,000+ Run Pipeline: Built Python workflows running FARSITE and FlamMap (fast 2D landscape fire simulators) across Southern California using LANDFIRE fuels, terrain, and HRRR weather grids. Used Latin Hypercube Sampling (LHS — smart sampling across wind and fuel-moisture scenarios) to produce Burn Probability Index (BPI) maps, 95% confidence interval maps, arrival contours, and ML ignition-risk models.",
          "Separate 2025 Eaton & Palisades Fidelity Check: In a standalone verification task (completely separate from the LHS Burn Probability ensemble), reconstructed the 2025 Eaton and Palisades fires against real CAL FIRE perimeters strictly to verify FARSITE's simulation accuracy on major Southern California events.",
          "Bridging Fine & Regional Scales: Although built independently, high-threat canyon blocks identified by 3D QUIC-Fire (Track 1) can serve as targeted ignitions for broader landscape-scale FARSITE risk runs."
        ],
        figures: [
          {
            src: "assets/figures/proj05_opal_workflow.png",
            wide: true,
            caption: "Automated Burn Probability Workflow (Opal AI — Non-Proprietary Schematic): End-to-end Python pipeline feeding LANDFIRE fuels and HRRR weather into 21,000+ FARSITE/FlamMap simulations, shown alongside the separate 2025 Eaton & Palisades fidelity check."
          },
          {
            src: "assets/figures/proj05_opal_bpi_ci.png",
            wide: true,
            caption: "Conceptual Burn Probability & 95% Confidence Interval Maps (Non-Proprietary Schematic): Sampling wind and moisture uncertainty yields both mean burn probability (left) and uncertainty width (right)—highest along fire flanks and the neighborhood edge."
          }
        ]
      },
      {
        title: "3. Fast 2 m Parcel Risk Map & 3D Digital Twin (Unpublished Exploratory Prototype)",
        bullets: [
          "Why Simulation-Free at 2 m Scale: Full 3D fire ensembles are slow at street resolution. This prototype scores risk directly across 7.68 km² of Pacific Palisades (1,643 × 1,673 grid at 2 m pixels, 3,447 buildings) under a 40 mph, 75° offshore wind scenario without running hundreds of spread simulations.",
          "Fire Potential Layer (Fuels, Wind–Slope & Embers): Combines FastFuels 3D vegetation, FBFM40 burnability, dead fuel moisture (PSW-82), and Energy Release Component (ERC — fuel heat potential) with terrain-adjusted WindNinja winds (2 m) and an analytical short-range ember deposition model (Roberts et al.) to map steep canyon fire corridors and ember hotspots.",
          "Community Access & Combined Risk: Layers OpenStreetMap roads, 3,447 building footprints, and LADWP fire hydrants with a slope-constrained road-access mask (excluding ≥35° slopes and water) to score property exposure and firefighting access distance, combining Fire Potential × Community Risk down to individual buildings.",
          "Interactive 3D Digital Twin (142 KB): Compressed 96+ MB Plotly 3D exports (canyon terrain, 801k canopy voxels, 313k building voxels, roads, 53 hydrants, and Micro-Hazard Index) by 99.85% into a 142 KB browser viewer—click 'Launch Interactive Demo' above to orbit it live."
        ],
        figures: [
          {
            src: "assets/figures/proj05_rp1_hotspots_2x2.png",
            caption: "Fuel Heat × Ember Risk (2 m Grid): Fuel Energy Release Component (ERC, top-left) multiplied by short-range ember landing density (top-right) isolates Low / Medium / High wildfire hotspots (bottom panels)."
          },
          {
            src: "assets/figures/proj05_rp1_wind_terrain.png",
            caption: "Wind & Steep-Slope Alignment (40 mph, 75° WindNinja): 2 m terrain winds aligned with canyon slope steepness highlight corridors where fires accelerate rapidly uphill."
          },
          {
            src: "assets/figures/proj05_rp1_fire_potential.png",
            caption: "Fire Potential Map: Weighted blend of fuel burnability (0.4), ember hotspots (0.5), and wind–slope alignment (0.6) across 7.68 km² of Pacific Palisades."
          },
          {
            src: "assets/figures/proj05_rp1_community_risk.png",
            caption: "Community Exposure & Access Map: Scores vulnerability across 3,447 buildings based on structure density and distance from roads, water, and LADWP fire hydrants."
          },
          {
            src: "assets/figures/proj05_rp1_integrated_risk.png",
            caption: "Integrated Community Impact Risk (Fire Potential × Community Risk): Highlights canyon-edge streets where severe physical hazard overlaps dense homes and limited firefighting access."
          },
          {
            src: "assets/figures/proj05_palisades_3d_preview.png",
            caption: "3D Pacific Palisades Digital Twin (Terrain · 3D Canopy · 3D Buildings · Roads · 53 Hydrants): Real 3D scene compressed 99.85% (96+ MB → 142 KB) into the Live Lab interactive explorer."
          }
        ]
      }
    ],
    deepDive: {
      idea:
        "Different scales call for different tools: 3D QUIC-Fire pinpoints block-scale hotspots next to homes, FARSITE/FlamMap scales to 21,000+ runs for regional burn probability, and analytical 2 m physics layers map street-level ember and hydrant risk without heavy simulations.",
      methodology: [
        "WUI-BTI (UCSD · Fire 2025): Tiled ~450 QUIC-Fire ignitions across Pacific Palisades (4 m grid), combining breach length (L_c), arrival time (T_p), and minimum distance (D_min) via smooth sigmoids, validated with Area Reduction Factor (ARF), Enrichment Factor (EF), and ±25% sensitivity tests.",
        "Regional Burn Probability (Opal AI): Automated Python pipelines aligning LANDFIRE fuels and HRRR weather across 21,000+ Latin Hypercube FARSITE/FlamMap runs for spatial Burn Probability & 95% CI maps and ML ignition-risk layers.",
        "Standalone FARSITE Verification (Opal AI): Separate reconstructions of the 2025 Eaton and Palisades fires against CAL FIRE perimeters strictly to verify simulator fidelity.",
        "2 m Analytical Risk Prototype (Unpublished): Simulation-free fusion of FastFuels 3D fuels, ERC, Roberts et al. ember deposition, WindNinja winds, road/hydrant accessibility, and parcel exposure paired with a 142 KB 3D Digital Twin."
      ],
      headlineResults: [
        "Narrowed a 4.183 km² uniformly 'Very High' hillside down to 0.418 km² of top-10% priority blocks (10× sharper focus) with 1.86× near-boundary threat concentration within 0–250 m (Fire 2025).",
        "Confirmed stable hotspot rankings under ±25% parameter shifts, anchored by operational initial-attack thresholds (200 m frontage, 15 min arrival).",
        "Automated 21,000+ FARSITE/FlamMap simulations for Southern California Burn Probability & uncertainty mapping, backed by separate fidelity checks on the 2025 Eaton and Palisades fires.",
        "Built a 2 m Pacific Palisades Community Impact Risk prototype across 3,447 structures and a 142 KB interactive 3D Digital Twin (99.85% smaller than 96+ MB Plotly files)."
      ]
    }
  },
  {
    id: "scenario-mpc-suppression",
    featured: true,
    category: "control-opt",
    categoryLabel: "Planning & Control",
    status: "IEEE eScience 2026 Poster · Journal Paper in Progress",
    timeframe: "2024 – Present",
    title: "Real-Time Wildfire Response Planning via Model Predictive Control",
    tagline:
      "Comparing ground-crew and helicopter suppression plans every hour across multiple weather forecasts in FARSITE, acting only when a plan beats doing nothing—cutting simulated 4-hour burn by 3.3–43.0%.",
    summary:
      "Wildfire winds shift quickly, making static firefighting plans go stale. This project frames active suppression as Scenario Model Predictive Control (MPC — replanning every hour across multiple possible weather forecasts) coupled with FARSITE (a physics-based fire-spread simulator). Every hour, the system tests feasible ground lines and aerial drops against a matched 'no-action' forecast—deploying a plan only when it genuinely reduces damage, then replanning from the updated fire state.",
    coverFigure: {
      src: "assets/figures/proj06_overview_plate.png",
      caption: "Closed-Loop FARSITE Scenario MPC: 30 m footprint comparison for representative case I1–W2, paired outcomes across 10 archived scenarios (40 hourly decisions), and 4-hour burned-area curves."
    },
    headlineMetrics: [
      { value: "3.3–43.0%", label: "Simulated 4-hr burned-area reduction across 10 archived FARSITE scenarios (40 hourly decisions)" },
      { value: "21.0%", label: "Mean-representative case I1–W2 (530.0 → 418.8 acres; −111.2 net acres avoided)" },
      { value: "49.6%", label: "Net burn avoided in IEEE eScience 2026 poster run (382.6 hectares reduced)" }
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
        title: "Track 1 · Hourly Replanning Loop & IEEE eScience 2026 Poster",
        venue: "22nd IEEE International Conference on eScience (Naples, Italy, pp. 822–823 · Published Poster)",
        summary:
          "Introduces finite-action Scenario MPC for active wildfire suppression using FARSITE. Instead of locking in one fixed plan, the controller tracks both the fire (burned area and built barriers) and crews/aircraft (readiness and turnaround times) in an hourly Generate → Simulate → Compare → Select loop.",
        bullets: [
          "Realistic Plan Options: Forecasts uncontained spread across multiple weather members to find high-value containment zones, snaps candidate firelines to roads and existing barriers, and enforces crew/aircraft readiness limits.",
          "Fair Apples-to-Apples Testing: Simulates every candidate plan side by side with a 'do-nothing' baseline under the exact same fire state and weather scenarios so benefits come directly from the chosen action.",
          "Built-In Safety Rule: Scores each plan on asset protection and operational cost relative to doing nothing—acting only when a plan clearly beats no action.",
          "Naples Poster Result: In the featured closed-loop experiment, the controller avoided 382.6 hectares of net burn (49.6% reduction), including cutting one step's growth at t = 120 min from 99.8 ha (no action) to 40.3 ha."
        ],
        figures: [
          {
            src: "assets/figures/proj06_escience26_closed_loop.png",
            wide: true,
            caption: "IEEE eScience 2026 Poster — Closed-Loop Decision at t = 120 min (Panels A–F): Weather ensemble, suppression opportunity map, candidate lines, matched no-action comparison, and plan ranking (382.6 ha / 49.6% net reduction)."
          },
          {
            src: "assets/figures/proj06_escience26_poster.png",
            wide: true,
            caption: "Full IEEE eScience 2026 Conference Poster (Naples, Italy): Finite Action Scenario Model Predictive Control for Wildfire Suppression. Click to enlarge or open the Poster PDF above."
          }
        ]
      },
      {
        title: "Track 2 · 10-Scenario FARSITE Archive & Journal Paper in Progress",
        venue: "Journal Paper in Progress · Preliminary Simulated Results (Unpublished)",
        summary:
          "Extending the poster toward a full journal paper, this study tests hourly replanning across ten archived synthetic scenarios (40 hourly decisions; 4-hour horizons; 5 weather forecasts per decision). Results show simulated in-domain burned-area behavior against matched no-suppression baselines—not field validation or claims of structures saved.",
        bullets: [
          "Hourly Replanning Cycle: Tests candidate ground and aerial actions over a 2-hour lookahead (with a 6-hour strategic forecast for longer lines), applies the next 1 hour of actions, and replans from the updated state.",
          "Ten-Scenario Archive (Preliminary): Across ten saved cases spanning model revisions, 4-hour simulated burned-area reductions ranged from 3.3% to 43.0% compared to restart-aligned no-suppression baselines.",
          "Average-Case Example (I1–W2): Chosen to represent the archive average rather than the best run—4-hour burned area dropped from 530.0 acres (no action) to 418.8 acres (controlled), a net reduction of 111.2 acres (21.0%: 114.1 acres saved vs. 2.9 acres minor local shift on the 30 m grid).",
          "Scope & Ongoing Work: Archived runs used simplified filled-barrier models in a bounded domain. Separate ongoing work explores firefighter safety diagnostics (refuges, road access, escape timing) and independent ELMFIRE simulator pilots—distinct from these FARSITE results."
        ],
        figures: [
          {
            src: "assets/figures/proj06_workflow.png",
            wide: true,
            caption: "Six-Step Hourly Planning Loop (Preliminary): Forecast spread across 5 weather members, build feasible ground/aerial options, simulate a 2-hour lookahead (plus 6-hour context), pick the best plan, apply 1 hour, and repeat."
          },
          {
            src: "assets/figures/proj06_scenario_outcomes.png",
            caption: "4-Hour Simulated Burn Across Ten Saved Scenarios (40 Hourly Decisions): Paired outcomes comparing no-suppression baselines (gray circles) vs. closed-loop suppression (teal diamonds), with 3.3%–43.0% reductions."
          },
          {
            src: "assets/figures/proj06_hourly_progression.png",
            caption: "Hourly Burn Progression for Representative Case I1–W2: Four hourly decisions cut 4-hour simulated burn from 530.0 acres (no action) to 418.8 acres (−111.2 acres, or −21.0%—near the ten-case average)."
          },
          {
            src: "assets/figures/proj06_spatial_comparison.png",
            wide: true,
            caption: "30 m Spatial Comparison for I1–W2 (4-Hour Final State): No-action baseline (530.0 acres), closed-loop suppression with cyan treatment lines (418.8 acres), and difference map isolating 114.1 acres avoided (teal) vs. 2.9 acres minor local shift (orange)."
          }
        ]
      }
    ],
    deepDive: {
      idea:
        "Static attack plans fail fast when wildfire winds shift. Framing suppression as Scenario MPC lets a fire simulator test realistic ground and helicopter options against a matched 'no-action' forecast across weather scenarios—acting only when benefits beat costs and replanning every hour.",
      methodology: [
        "Built finite-action Scenario MPC over FARSITE tracking Fire State (burned area and barriers) and Resource State (crew/aircraft readiness and turnaround) across 5-member weather ensembles (IEEE eScience 2026 poster).",
        "Anchored candidate ground lines and aerial drops to roads and barriers under timing constraints, comparing every option against a restart-aligned no-suppression baseline.",
        "Archived ten synthetic 4-hour scenarios (40 hourly decisions) pairing a 2-hour evaluation window with a 6-hour strategic lookahead and spatial avoided-burn diagnostics.",
        "Separately investigating firefighter safety diagnostics (refuges, access, escape timing) and independent ELMFIRE pilots (ongoing, distinct from FARSITE results)."
      ],
      headlineResults: [
        "Presented finite-action Scenario MPC at IEEE eScience 2026 (Naples), showing a 382.6 ha (49.6%) net burned-area reduction in a featured closed-loop experiment.",
        "Reduced 4-hour simulated burn by 3.3% to 43.0% across ten archived synthetic FARSITE scenarios (40 hourly decisions) vs. matched no-suppression baselines.",
        "On average-case scenario I1–W2, cut 4-hour burn from 530.0 to 418.8 acres (−111.2 net acres / −21.0%: 114.1 acres avoided vs. 2.9 acres local shift on the 30 m grid)."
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
    title: "Robotics Mapping (SLAM), Vibration Control Modeling & Smart-Grid Energy AI",
    tagline:
      "Inferring hidden physical states from noisy sensors—GPS-free robot mapping (SLAM), data-driven vibration modeling (System Identification), and identifying campus appliances from power data (NILM).",
    summary:
      "Before focusing full-time on wildfire AI, I tackled the same core engineering problem across robotics, structural vibrations, and campus energy systems at UC San Diego and NIT Karnataka: turning noisy real-world sensor streams into accurate physical models and real-time state estimates.",
    coverFigure: {
      src: "assets/figures/proj07_overview_plate.png",
      caption: "GPS-Free Robot Mapping (EKF & Particle Filter SLAM), Active Vibration System ID & 50-Week Campus Energy Monitoring (NILM)."
    },
    headlineMetrics: [
      { value: "86.36%", label: "Appliance-recognition accuracy across 86 UCSD library devices using TS2Vec (vs. 74.5% baseline)" },
      { value: "99% CI", label: "4th-order ARX vibration model passing statistical residual bounds across 4,096 samples" },
      { value: "0.02 m", label: "2D LiDAR indoor floor-map resolution via 100-particle SLAM + 3D stereo-camera EKF" }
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
