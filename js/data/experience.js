/* ==========================================================================
   Experience, Education, Teaching, Skills & Contact Data
   ========================================================================== */

window.PortfolioData = window.PortfolioData || {};

window.PortfolioData.profile = {
  name: "Yeshvant Matey",
  email: "ymatey@ucsd.edu",
  phone: "+1 (858) 241-1187",
  location: "San Diego, CA",
  linkedin: "https://www.linkedin.com/in/yeshvant-matey",
  github: "https://github.com/yeshvantmatey",
  scholar: "https://scholar.google.com/citations?user=Uw1yTUgAAAAJ&hl=en",
  labUrl: "https://scil.ucsd.edu/",
  labProfile: "https://scil.ucsd.edu/yeshvant-matey",
  orcid: "",
  cvPath: "assets/cv/Yeshvant_Matey_CV.pdf"
};

window.PortfolioData.experienceGroups = [
  {
    id: "academic",
    label: "Doctoral Research & Education",
    filterLabel: "Education & Research",
    note: "PhD candidacy and SCIL Lab research run concurrently at UC San Diego"
  },
  {
    id: "industry",
    label: "Industry Experience",
    filterLabel: "Industry",
    note: "Doctoral-era industry roles and prior full-time engineering"
  },
  {
    id: "teaching",
    label: "Teaching & Mentorship",
    filterLabel: "Teaching",
    note: "UC San Diego undergraduate and summer STEM instruction"
  }
];

window.PortfolioData.timeline = [
  /* ------------------------------------------------------------------------
     Group 1: Doctoral Research & Education (strictly reverse-chronological)
     ------------------------------------------------------------------------ */
  {
    id: "ucsd-phd-gsr",
    type: "academic",
    typeLabel: "PhD · GSR",
    role: "PhD Candidate & Graduate Student Researcher",
    org: "University of California, San Diego — Mechanical & Aerospace Engineering (SCIL Lab)",
    location: "San Diego, CA",
    period: "Sep 2022 – Present",
    subPeriod: "Expected Jun 2027 · GSR since Oct 2023",
    advisors: [
      {
        name: "Prof. Raymond de Callafon",
        href: "https://maeresearch.ucsd.edu/callafon/"
      },
      {
        name: "Dr. Ilkay Altintas",
        href: "https://scil.ucsd.edu/ilkay",
        secondary: {
          label: "Scholar",
          href: "https://scholar.google.com/citations?user=PiGurmAAAAAJ&hl=en"
        }
      }
    ],
    summary:
      "Doctoral research in wildfire observation, physics-based simulation, and prediction for decision support under uncertainty.",
    highlights: [
      "Graduate Student Researcher, SCIL Lab (Oct 2023 – Present): Connecting Earth observation, physics-based fire simulation (QUIC-Fire, BurnPro3D, FARSITE), machine learning, uncertainty quantification, and constrained control across prescribed-fire planning, WUI community protection, and active suppression.",
      "Early Graduate Research (Nov 2022 – Dec 2023): Campus microgrid non-intrusive load monitoring (DER Connect), visual-inertial mobile robot SLAM (Particle Filter & EKF), and experimental system identification for active vibration control.",
      "Core Graduate Coursework: Nonlinear Control Systems, Optimal Control, Model Predictive Control, System Identification, Probabilistic Reasoning & Learning, Numerical Methods, Optimization, and Random Processes."
    ],
    links: [
      { label: "Wildfire Research (Chapter I)", href: "#projects" },
      { label: "Early UCSD Projects (Project 07)", projectId: "controls-robotics-energy" },
      { label: "SCIL Lab", href: "https://scil.ucsd.edu/", external: true }
    ]
  },
  {
    id: "nitk-btech",
    type: "academic",
    typeLabel: "Education",
    role: "B.Tech in Mechanical Engineering",
    org: "National Institute of Technology, Karnataka (NITK)",
    location: "Surathkal, India",
    period: "Jul 2015 – May 2019",
    summary:
      "Undergraduate training in mechanics, thermofluids, dynamics, and mechatronics. Thesis: Design and Development of a Manual Rice Transplanter Cam-Actuated 4-Bar Mechanism.",
    highlights: [
      "Undergraduate Thesis: Kinematic and dynamic MATLAB modeling of a cam-actuated four-bar rice transplanter mechanism, validated against physical field-prototype trials.",
      "Research & Robotics Projects: Lab-on-chip micro-heater closed-loop PID thermal cycling, COMSOL piezoelectric acoustic transducer modeling for cell lysis (IEEE EDKCON 2018), and modified-Dijkstra path planning and sensor calibration for a 200 kg payload AGV."
    ],
    links: [
      { label: "Undergrad Case Studies (Project 07)", projectId: "controls-robotics-energy" },
      { label: "Undergraduate Archive", href: "https://sites.google.com/view/yeshvant-matey?usp=sharing", external: true }
    ]
  },

  /* ------------------------------------------------------------------------
     Group 2: Industry Experience (strictly reverse-chronological)
     ------------------------------------------------------------------------ */
  {
    id: "opal-ai",
    type: "industry",
    typeLabel: "Industry",
    role: "Machine Learning Engineer",
    org: "Opal AI",
    location: "Los Angeles, CA",
    period: "Jan 2026 – Apr 2026",
    summary:
      "Landscape-scale wildfire risk modeling, automated FARSITE/FlamMap Burn Probability Index (BPI) ensembles, historical fire-spread verification, and ML ignition probability modeling for Southern California WUI communities.",
    highlights: [
      "Built automated Python ingestion and orchestration pipelines for LANDFIRE fuels, terrain, and HRRR weather grids with temporal alignment, spatial reprojection, arrival contours, and stakeholder risk layers.",
      "Implemented Latin Hypercube Sampling (LHS) workflows driving 21,000+ FARSITE/FlamMap simulations across wind and fuel-moisture parameter space to produce spatially resolved Burn Probability Index (BPI) maps.",
      "Conducted independent historical reconstructions of the 2025 Eaton and Palisades fires against observed CAL FIRE perimeters and progression timestamps to verify simulator fidelity on real Southern California WUI events.",
      "Developed ML-based ignition probability models combining ensemble geospatial predictors with historical fire-occurrence records to inform community exposure mapping and resource pre-positioning."
    ],
    links: [
      { label: "WUI Risk Context (Project 05)", projectId: "wui-threat-burn-probability" }
    ]
  },
  {
    id: "newlight-marine",
    type: "industry",
    typeLabel: "Industry · Internship",
    role: "Controls Engineering Intern — Hydrogen Engine Control & Diagnostics",
    org: "Newlight Marine Technology",
    location: "Oakland, CA",
    period: "Apr 2025 – Aug 2025",
    summary:
      "Real-time multi-sensor data acquisition, hydrogen injection operator interface, fault diagnostics, and Phase-II embedded controller evaluation for a hydrogen internal combustion engine test cell.",
    highlights: [
      "Developed a MATLAB/Simulink and NI-DAQmx acquisition and control system integrating pressure, temperature, FTIR, cylinder pressure, solenoid, and encoder signals via NI cDAQ modules (9205, 9213) across steady-state and transient engine testing.",
      "Built a Python operator UI (Tkinter + NI-DAQmx + Modbus) for hydrogen injection control featuring live telemetry, synchronized logging, safety interlocks, and configurable alarms for unattended operation.",
      "Designed real-time diagnostic algorithms for RPM instability, hydrogen leak detection, and exhaust temperature anomalies using digital filtering, integrator logic, and adaptive thresholds tuned on labeled fault datasets.",
      "Evaluated Phase-II hardware architecture and recommended migration to deterministic embedded real-time controllers (Speedgoat, Raptor ECU) for durability and direct Simulink deployment."
    ]
  },
  {
    id: "mathworks",
    type: "industry",
    typeLabel: "Industry · Internship",
    role: "Thermal Application Engineering Intern",
    org: "MathWorks — Application Engineering",
    location: "Novi, MI",
    period: "Jun 2023 – Sep 2023",
    summary:
      "Automated heat-exchanger parametrization workflows translating manufacturer specification sheets into validated Simscape Fluids thermal system models.",
    highlights: [
      "Mapped thermal and hydraulic performance specifications from 50+ manufacturer datasheets spanning multiple heat-exchanger types and operating ranges into Simscape Fluids block parameters, establishing a reusable reference database.",
      "Built a MATLAB GUI tool paired with an embedded Simscape validation test harness comparing predicted vs. rated thermal performance across datasheet operating points."
    ]
  },
  {
    id: "caterpillar",
    type: "industry",
    typeLabel: "Industry · Full-Time",
    role: "Senior Mechatronics Engineer — Large Power Systems Division",
    org: "Caterpillar",
    location: "Bengaluru, India",
    period: "Jul 2019 – Aug 2022",
    summary:
      "Three years developing Simulink engine control logic, automated MIL/SIL verification tooling, digital-twin augmented fault detection, and 1-D powertrain simulations for G3500/G3600 large natural gas engines.",
    highlights: [
      "Developed and validated Simulink-based engine control logic across combustion, fuel, and air-handling subsystems through model-in-the-loop (MIL) and software-in-the-loop (SIL) test campaigns.",
      "Built MATLAB and Python automation for controller regression verification and combustion-diagnostic log parsing, reducing manual testing effort and accelerating firmware release cycles.",
      "Designed an SVM waste-gate fault detector trained on engine field data augmented with synthetic stiction-failure scenarios from a Simscape turbocharger digital twin to improve recall on rare fault modes.",
      "Conducted 1-D engine and hybrid powertrain thermal and combustion studies in GT-POWER supporting next-generation natural gas platform development."
    ]
  },

  /* ------------------------------------------------------------------------
     Group 3: Teaching & Mentorship (strictly reverse-chronological)
     ------------------------------------------------------------------------ */
  {
    id: "cosmos-teaching",
    type: "teaching",
    typeLabel: "Teaching",
    role: "Co-Instructor, COSMOS Cluster 2: Engineering Design & Control of Kinetic Sculptures",
    org: "California State Summer School for Mathematics and Science (COSMOS), UC San Diego",
    location: "San Diego, CA",
    period: "Summer 2024 & 2025",
    summary:
      "Co-designed and delivered a project-based engineering curriculum integrating mechanical design, sensors, actuators, feedback control, embedded systems, and rapid prototyping for advanced high-school students.",
    highlights: [
      "Mentored student teams end-to-end from system modeling and controller implementation through hardware integration, experimental validation, and live autonomous kinetic-sculpture demonstrations."
    ]
  },
  {
    id: "mae-119-reader",
    type: "teaching",
    typeLabel: "Teaching",
    role: "Reader, MAE 119: Renewable Energy",
    org: "UC San Diego — Mechanical & Aerospace Engineering",
    location: "San Diego, CA",
    period: "Spring 2023 & 2025",
    summary:
      "Supported undergraduate instruction in renewable-energy conversion, solar and wind resources, energy storage, system efficiency, and techno-economic analysis.",
    highlights: [
      "Guided undergraduate students through quantitative energy-system assignments and applied engineering design problems."
    ]
  }
];

window.PortfolioData.skills = [
  {
    group: "Wildfire Modeling & Geospatial",
    items: [
      "FARSITE",
      "FlamMap",
      "QUIC-Fire",
      "BurnPro3D",
      "WindNinja",
      "FastFuels SDK",
      "LANDFIRE",
      "HRRR",
      "USGS 3DEP",
      "VIIRS / MODIS / GOES",
      "NIROPS / NIFC",
      "MTBS",
      "Microsoft Building Footprints",
      "FIREMAP / FIRIS",
      "GeoPandas / GeoJSON",
      "QGIS"
    ]
  },
  {
    group: "Machine Learning & Uncertainty Quantification",
    items: [
      "Python",
      "PyTorch / TensorFlow",
      "LightGBM",
      "scikit-learn",
      "Diffusion & Transformers",
      "Gaussian Processes",
      "SVM & Probabilistic Models",
      "SHAP & Calibration",
      "Uncertainty Quantification",
      "NumPy / SciPy",
      "ANOVA / Experimental Design"
    ]
  },
  {
    group: "Control Systems & Estimation",
    items: [
      "Model Predictive Control (MPC)",
      "Nonlinear & Optimal Control",
      "System Identification (ARX / State-Space)",
      "Kalman & Particle Filtering",
      "PID & State-Space Modeling",
      "MIL / SIL / HIL Verification",
      "Real-Time Control & Diagnostics"
    ]
  },
  {
    group: "Simulation, Optimization & Hardware",
    items: [
      "MATLAB",
      "Simulink",
      "Simscape / Simscape Fluids",
      "GT-POWER",
      "COMSOL Multiphysics",
      "NI-DAQmx / cDAQ",
      "Modbus / Embedded Systems",
      "Numerical Optimization"
    ]
  }
];
