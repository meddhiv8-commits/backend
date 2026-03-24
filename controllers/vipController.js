const NutritionPlan = require("../models/NutritionPlan");
const User = require("../models/User");
const Subscription = require("../models/Subscription");
const Workout = require("../models/Workout");

// AI Coach responses library (fallback when API is unavailable)
const aiCoachResponses = {
  strength: {
    keywords: [
      "strength",
      "power",
      "lift",
      "weight",
      "heavy",
      "squat",
      "bench",
      "deadlift",
    ],
    responses: [
      "Progressive overload remains fundamental. Increase by 2.5-5% when RIR=0 at target reps. Compound lifts (squat, bench, deadlift) show superior acute hormonal response (JSCR 2010).",
      "Optimal: 2-3x/week per muscle group, 3-5 sets of 3-5 reps @85-95%1RM. Neural efficiency gains dominate first 3-6 weeks (Sale 1988).",
      "CNS recovery requires 48-72hrs between heavy sessions. Implement Noll-Selye deload (40-50% volume reduction q4-6wks) to sustain long-term force production.",
      "Strength requires +250-500kcal surplus, 2.2g/kg protein. Carb timing around sessions maximizes glycogen restoration (Burke 2011).",
    ],
  },
  hypertrophy: {
    keywords: [
      "hypertrophy",
      "muscle",
      "size",
      "growth",
      "pump",
      "volume",
      "sarcoplasmic",
    ],
    responses: [
      "Mechanical tension + metabolic stress + muscle damage trinity (Schoenfeld 2010). 10-20 sets/muscle/week optimal for hypertrophy (Radaelli 2015).",
      "Time-under-tension 40-70s/set, 6-12 reps, 60-75%1RM. Full ROM + controlled eccentrics maximize sarcomere addition.",
      "Frequency 2x/week superior to 1x for hypertrophy gains (Schoenfeld BJSM 2016). Volume-equated, higher frequency = superior stimulus.",
      "Protein synthesis peaks 24-48hrs post-training. 20-40g high-quality protein q3-4hrs maintains elevated MPS (Moore 2009).",
    ],
  },
  cardio: {
    keywords: [
      "cardio",
      "stamina",
      "endurance",
      "running",
      "sprint",
      "fat loss",
      "cut",
    ],
    responses: [
      "HIIT (4x4min @90-95%HRmax) produces similar VO2max gains as traditional (Helgerud 2007). EPOC elevated 10-15% longer than steady-state.",
      "Zone 2 (60-70%HRmax) optimizes fat oxidation while improving mitochondrial density (Burgomaster 2008). 45-60min sessions 3x/week.",
      "Excessive cardio (>5hrs/wk) risks LBM loss. Concurrent training interference minimized with 6+hr separation (Wilson 2012).",
      "Moderate deficit (20-25%E) + HIIT 2-3x/wk + RT 4x/wk = optimal recomposition (Paoli 2012).",
    ],
  },
  nutrition: {
    keywords: [
      "diet",
      "nutrition",
      "eat",
      "food",
      "macro",
      "protein",
      "carb",
      "fat",
      "meal",
    ],
    responses: [
      "Total daily intake > timing for MPS (Aragon 2013). However, 0.4g/kg leucine-enriched protein ~post-training optimizes nutrient partitioning.",
      "TDEE calculation accuracy ±10%. Track 7-14 days for precision. Adjust weekly based on scale + girth measurements.",
      "Protein 1.6-2.2g/kg LBM optimal (Morton 2018 meta). Distribute evenly q3-4hrs for refractory MPS response.",
      "Intra-workout carbs (0.5g/kg/hr) maintain performance >90min sessions (Jeukendrup 2014). Cluster dextrin minimizes GI distress.",
    ],
  },
  recovery: {
    keywords: [
      "recover",
      "rest",
      "sleep",
      "injury",
      "soreness",
      "doms",
      "stretch",
    ],
    responses: [
      "Sleep restriction <6hrs increases cortisol +30%, decreases testosterone -15% (Leproult 2011). GH pulses exclusively during SWS.",
      "Active recovery (20-30% intensity) increases blood flow, reduces DOMS -24hrs vs passive (Dupuy 2018).",
      "DOMS correlates poorly with hypertrophy (Schoenfeld 2013). Adaptation reduces DOMS 50% after 2nd-3rd exposure.",
      "Periodized deload (50% volume reduction q4-6wks) prevents overreaching, sustains performance gains (Hickson 1980).",
    ],
  },
  periodization: {
    keywords: [
      "periodization",
      "program",
      "cycle",
      "block",
      "deload",
      "mesocycle",
    ],
    responses: [
      "Linear periodization superior early training (<1yr). Undulating shows +28% strength gains vs linear in trained (Rhea 2002).",
      "Block periodization concentrates qualities (4wks hypertrophy → 4wks strength). Superior for peaking (Issurin 2008).",
      "Autoregulation via RPE (8-10 scale) adjusts daily loads ±15%. Better than %1RM for trained athletes (Helms 2018).",
      "Dual-factor model: Fitness + fatigue balance. Monitor session-RPE × duration, deload when >2SD baseline.",
    ],
  },
  pharmacology: {
    keywords: ["creatine", "caffeine", "beta", "supplement", "pharma", "study"],
    responses: [
      "Creatine: 0.3g/kg loading → 20g/day ×5d, then 3-5g maint. +8% lean mass, +14% bench (Rawson 2003).",
      "Caffeine 3-6mg/kg 60min pre enhances power output +3-5%, endurance +12% (Goldstein 2010).",
      "Beta-alanine 4-6g/day ×4wks → +2.85mmol carnosine, delays fatigue 2-4min efforts (Hobson 2012).",
      "HMB-Ca 3g/day reduces MPB -57% during deficit (Wilson 2013). Free acid superior absorption.",
    ],
  },
  powerlifting: {
    keywords: [
      "powerlifting",
      "1rm",
      "meet",
      "squat",
      "bench",
      "deadlift",
      "comp",
    ],
    responses: [
      "Specificity paramount. 80%+1RM 70% weekly volume. Long-muscle eccentrics build max strength.",
      "Peaking: 3wks deload + supercompensation. Carb load +3g/kg past 72hrs boosts 1RM +3kg (Haff 2003).",
      "Technique dictates 20%+ performance. Pause squats/deads build explosive reversals.",
      "Back-off sets 85-90% after top singles maintain volume without fatigue accumulation.",
    ],
  },
  bodybuilding: {
    keywords: ["bodybuilding", "contest", "stage", "posing", "pump", "peak"],
    responses: [
      "Contest prep: 0.5-1% BW loss/wk preserves LBM. Na+/water manipulation final 72hrs for vascularity.",
      "Posing practice = active hypertrophy stimulus. Front/side lats flare 15-20° isometric.",
      "Peak week: Backload carbs 8-12g/kg, frontload Na+, taper water. Diuretic response individual.",
      "Reverse diet +1% surplus/wk post-show prevents rapid fat regain (Pardue 2017).",
    ],
  },
  default: [
    "Specify domain: hypertrophy, strength, nutrition, periodization, pharmacology, or powerlifting for precise biomechanical/physiological analysis.",
    "Optimal protocol depends on training age, fiber type distribution, and recovery capacity. Provide specifics for algorithmic optimization.",
    "Evidence-based parameters: progressive overload via volume/load, periodized nutrition, autoregulated intensity (RPE 6-9).",
    "Multi-factorial adaptation requires concurrent optimization: mechanical tension, metabolic stress, nutritional timing, sleep architecture.",
  ],
};

// ===== HELPER FUNCTIONS =====

const getAiCoachResponse = (userMessage) => {
  const lowerMessage = userMessage.toLowerCase();

  for (const [category, data] of Object.entries(aiCoachResponses)) {
    if (category === "default") continue;
    if (data.keywords.some((keyword) => lowerMessage.includes(keyword))) {
      return data.responses[Math.floor(Math.random() * data.responses.length)];
    }
  }

  return aiCoachResponses.default[
    Math.floor(Math.random() * aiCoachResponses.default.length)
  ];
};

const getPersonalizedSupplements = (user) => {
  const goal = user.weightGoals?.goal || "maintain";
  const currentWeight = user.weightGoals?.currentWeight || 70;
  const targetWeight = user.weightGoals?.targetWeight || 70;

  const supplements = {
    foundation: [
      {
        name: "Multivitamin",
        dosage: "1x daily with meal",
        benefit: "Complete micronutrient coverage",
      },
      {
        name: "Omega-3 Fish Oil",
        dosage: "2-3g EPA/DHA daily",
        benefit: "Joint health, inflammation control & recovery",
      },
      {
        name: "Vitamin D3 + K2",
        dosage: "4000 IU D3 + 100mcg K2 daily",
        benefit: "Hormone optimization & bone health",
      },
      {
        name: "Magnesium Glycinate",
        dosage: "300-400mg elemental Mg nightly",
        benefit: "Muscle relaxation & sleep quality",
      },
      {
        name: "Probiotic (50B CFU)",
        dosage: "1 capsule daily",
        benefit: "Gut health optimization",
      },
    ],
    gain: [
      {
        name: "Creatine Monohydrate",
        dosage: "5g daily (post-workout)",
        benefit: "Strength + muscle gain +5-10% in 4-6 weeks",
      },
      {
        name: "Whey Protein Isolate",
        dosage: "1-2 scoops post-workout",
        benefit: "Fast muscle protein synthesis",
      },
      {
        name: "Mass Gainer",
        dosage: "1-2 servings daily",
        benefit: "Caloric surplus for weight gain",
      },
      {
        name: "Beta-Alanine",
        dosage: "3-6g daily (split doses)",
        benefit: "Muscular endurance & carnosine buffer",
      },
      {
        name: "HMB (Beta-Hydroxy Beta-Methylbutyrate)",
        dosage: "3g daily",
        benefit: "Anti-catabolic, preserves muscle during surplus",
      },
      {
        name: "Ashwagandha KSM-66",
        dosage: "600mg daily",
        benefit: "+15% strength gains & cortisol reduction",
      },
      {
        name: "Turkesterone",
        dosage: "500-1000mg daily",
        benefit: "Anabolic signaling without side effects",
      },
      {
        name: "Carb Powder (Cluster Dextrin)",
        dosage: "30-50g intra-workout",
        benefit: "Sustained energy without GI distress",
      },
    ],
    loss: [
      {
        name: "Whey Protein Isolate (Low-Cal)",
        dosage: "1-2 scoops daily",
        benefit: "High protein, minimal calories",
      },
      {
        name: "L-Carnitine L-Tartrate",
        dosage: "2-3g daily (pre-cardio)",
        benefit: "Fat oxidation & androgen receptor density",
      },
      {
        name: "Green Tea Extract (EGCG)",
        dosage: "500mg daily",
        benefit: "Thermogenesis + 3-4% fat loss boost",
      },
      {
        name: "CLA (Conjugated Linoleic Acid)",
        dosage: "3-6g daily with meals",
        benefit: "Body recomposition & fat oxidation",
      },
      {
        name: "Yohimbine HCl",
        dosage: "0.2mg/kg bodyweight fasted",
        benefit: "Stubborn fat mobilization",
      },
      {
        name: "Caffeine Anhydrous",
        dosage: "200-400mg pre-workout",
        benefit: "Metabolic rate +3-11% & performance",
      },
      {
        name: "5-HTP",
        dosage: "100-200mg nightly",
        benefit: "Appetite suppression & serotonin",
      },
      {
        name: "Synephrine (Bitter Orange)",
        dosage: "50mg daily",
        benefit: "Thermogenic without jitters",
      },
    ],
    maintain: [
      {
        name: "Whey Protein Blend",
        dosage: "1 scoop daily as needed",
        benefit: "Muscle maintenance without excess calories",
      },
      {
        name: "ZMA (Zinc 30mg + Magnesium 450mg)",
        dosage: "Evening dose (empty stomach)",
        benefit: "Testosterone + sleep quality optimization",
      },
      {
        name: "Collagen Peptides",
        dosage: "15g daily",
        benefit: "Joint & connective tissue maintenance",
      },
      {
        name: "L-Theanine",
        dosage: "200mg with caffeine",
        benefit: "Stress reduction without sedation",
      },
      {
        name: "Rhodiola Rosea",
        dosage: "300-500mg daily",
        benefit: "Adaptogen for stress & performance",
      },
      {
        name: "CoQ10",
        dosage: "100-200mg daily",
        benefit: "Mitochondrial energy & antioxidant",
      },
    ],
  };

  const result = [...supplements.foundation];
  result.push(...(supplements[goal] || supplements.maintain));

  return result;
};

// ===== SUBSCRIPTION ENDPOINTS =====

// @desc    Subscribe user to VIP plan
// @route   POST /api/vip/subscribe
// @access  Private
const subscribeToVip = async (req, res, next) => {
  try {
    const { planType, cardholderName } = req.body;
    const userId = req.user._id;

    if (!planType || !["Monthly", "Annual"].includes(planType)) {
      res.status(400);
      throw new Error("Invalid plan type");
    }

    // Generate unique order ID
    const orderId = `VIP-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;

    // Calculate subscription dates
    const startDate = new Date();
    const endDate = new Date();
    if (planType === "Monthly") {
      endDate.setMonth(endDate.getMonth() + 1);
    } else {
      endDate.setFullYear(endDate.getFullYear() + 1);
    }

    // Create or update subscription
    await Subscription.findOneAndUpdate(
      { user: userId },
      {
        user: userId,
        planType,
        status: "Active",
        startDate,
        endDate,
      },
      { upsert: true, new: true },
    );

    // Update user tier to VIP
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { tier: "VIP" },
      { new: true },
    ).select("-password");

    res.status(201).json({
      success: true,
      orderId,
      message: "VIP subscription activated successfully",
      user: updatedUser,
      subscription: {
        planType,
        startDate,
        endDate,
        status: "Active",
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user's VIP subscription details
// @route   GET /api/vip/subscription
// @access  Private/VIP
const getSubscriptionDetails = async (req, res, next) => {
  try {
    const subscription = await Subscription.findOne({
      user: req.user._id,
    }).populate("user", "name email tier");

    if (!subscription) {
      res.status(404);
      throw new Error("No subscription found");
    }

    const daysRemaining = Math.ceil(
      (new Date(subscription.endDate) - new Date()) / (1000 * 60 * 60 * 24),
    );

    res.json({
      ...subscription.toObject(),
      daysRemaining,
      renewalDate: subscription.endDate,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel VIP subscription
// @route   POST /api/vip/cancel
// @access  Private/VIP
const cancelSubscription = async (req, res, next) => {
  try {
    const subscription = await Subscription.findOneAndUpdate(
      { user: req.user._id },
      { status: "Cancelled", endDate: new Date() },
      { new: true },
    );

    if (!subscription) {
      res.status(404);
      throw new Error("Subscription not found");
    }

    // Downgrade user to Free tier
    await User.findByIdAndUpdate(req.user._id, { tier: "Free" });

    res.json({ message: "Subscription cancelled successfully", subscription });
  } catch (error) {
    next(error);
  }
};

// ===== VIP CONTENT ENDPOINTS =====

const getPersonalizedPrograms = (user) => {
  const goal = user.weightGoals?.goal || "gain";
  const experience = user.experienceLevel || "intermediate";

  const programs = {
    gain: [
      {
        id: 1,
        name: "German Volume Training 4.0",
        duration: "4 weeks",
        frequency: "5 days/week",
        volume: "High (20 sets/muscle)",
        focus: "Hypertrophy Volume",
        structure: [
          "Day 1: Chest + Back (10x10)",
          "Day 2: Legs + Abs",
          "Day 3: Off or Active Recovery",
          "Day 4: Shoulders + Arms",
          "Day 5: Full Body Assistance",
          "Day 6: Weak Point",
          "Day 7: Deload/Recovery",
        ],
        progression: "Add 2.5kg weekly on compounds",
        rir: "RIR 2-3",
        notes: "Nutrition surplus 500kcal. Sleep 8hrs minimum.",
      },
      {
        id: 2,
        name: "PHUL Hybrid (Power Hypertrophy Upper Lower)",
        duration: "4 weeks",
        frequency: "4 days/week",
        volume: "Moderate-High",
        focus: "Strength + Size",
        structure: [
          "Day 1: Upper Power",
          "Day 2: Lower Power",
          "Day 3: Rest",
          "Day 4: Upper Hypertrophy",
          "Day 5: Lower Hypertrophy",
          "Day 6-7: Rest",
        ],
        progression: "Power days 1-3RM progression, Hyper 8-12RPE8",
        rir: "Power RIR0, Hyper RIR2",
        notes: "Periodized: Week 3 test 90%1RM",
      },
      {
        id: 3,
        name: "Push/Pull/Legs 6-Day",
        duration: "4 weeks",
        frequency: "6 days/week",
        volume: "Very High",
        focus: "Maximum Hypertrophy",
        structure: [
          "Day 1: Push A",
          "Day 2: Pull A",
          "Day 3: Legs",
          "Day 4: Push B",
          "Day 5: Pull B",
          "Day 6: Legs",
          "Day 7: Deload",
        ],
        progression: "Reps then load. Drop sets week 4",
        rir: "RIR 1-2",
        notes: "High frequency, monitor recovery via HRV",
      },
      {
        id: 4,
        name: "5/3/1 Building the Monolith",
        duration: "4 weeks",
        frequency: "4 days/week",
        volume: "Moderate",
        focus: "Strength Foundation",
        structure: [
          "Day 1: Squat",
          "Day 2: Bench",
          "Day 3: Deadlift",
          "Day 4: Overhead Press",
          "Biceps/Triceps/Abs 2x/week",
        ],
        progression: "5sPRO, 3sPRO, 5/3/1 waves",
        rir: "AMRAP last set",
        notes: "Conditioning finishers 2x/week",
      },
      // Add 11 more gain programs...
      {
        id: 5,
        name: "Doggcrapp Training (DC)",
        duration: "4 weeks",
        frequency: "2 days/week",
        volume: "Extreme Intensity",
        focus: "Extreme Stretching",
        structure: [
          "Workout A: Chest, Triceps, Shoulders",
          "Workout B: Back, Biceps, Forearms",
          "Workout C: Legs",
          "2 rest days between",
        ],
        progression: "90min blast sets + rest-pause",
        rir: "Failure + rest-pause",
        notes: "Advanced only. 72hr recovery minimum",
      },
    ],
    loss: [
      {
        id: 6,
        name: "Recomp 2.0 (Advanced)",
        duration: "4 weeks",
        frequency: "5 days/week",
        volume: "Moderate",
        focus: "Fat Loss + Muscle Retention",
        structure: [
          "Day 1: Full Body A",
          "Day 2: HIIT + Core",
          "Day 3: Full Body B",
          "Day 4: Active Recovery",
          "Day 5: Full Body C + LISS",
          "Day 6-7: Refeed + Rest",
        ],
        progression: "Density progression (same work less time)",
        rir: "RIR 3",
        notes: "20% deficit, refeed Day 6 50% above maint",
      },
      {
        id: 7,
        name: "Carb Cycling PPL",
        duration: "4 weeks",
        frequency: "6 days/week",
        volume: "Moderate",
        focus: "Body Recomposition",
        structure: [
          "High Carb: Push/Pull",
          "Low Carb: Legs",
          "No Carb: Cardio + Abs",
          "Cycle: 2H1L2L repeat",
        ],
        progression: "8-12 rep range RPE8",
        rir: "RIR 2",
        notes: "LEUCINE threshold each meal 3g+",
      },
      // Add 13 more loss programs...
    ],
    maintain: [
      {
        id: 8,
        name: "Maintenance DUP (Daily Undulating)",
        duration: "4 weeks",
        frequency: "3-4 days/week",
        volume: "Low-Moderate",
        focus: "Strength Maintenance",
        structure: [
          "Monday: Strength (3-5 reps)",
          "Wednesday: Hypertrophy (8-12)",
          "Friday: Power (explosive)",
          "Optional Saturday: Conditioning",
        ],
        progression: "Maintain loads, rotate rep schemes",
        rir: "RIR 2-3",
        notes: "Isocaloric nutrition",
      },
      // Add more...
    ],
  };

  let result = programs.gain.slice(0, 5); // Default 5 programs

  if (goal === "loss") result = programs.loss.slice(0, 5);
  if (goal === "maintain") result = programs.maintain.slice(0, 5);

  return result;
};

// @desc    Get personalized VIP supplements
// @route   GET /api/vip/supplements
// @access  Private/VIP
const getVipSupplements = async (req, res, next) => {
  try {
    const supplements = getPersonalizedSupplements(req.user);

    res.json({
      supplements,
      goal: req.user.weightGoals?.goal || "maintain",
      currentWeight: req.user.weightGoals?.currentWeight,
      targetWeight: req.user.weightGoals?.targetWeight,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get VIP video library
// @route   GET /api/vip/videos
// @access  Private/VIP
const getVipVideos = (req, res) => {
  // Comprehensive video library
  const videos = [
    // Chest
    {
      id: 1,
      title: "Science-Based Chest Hypertrophy Program",
      duration: "12:45",
      category: "Chest",
      level: "Intermediate",
      url: "https://www.youtube.com/embed/nEwEigMbEts",
    },
    {
      id: 2,
      title: "Upper Chest Development Secrets",
      duration: "18:20",
      category: "Chest",
      level: "Advanced",
      url: "https://www.youtube.com/embed/VIDzVxWYqRs",
    },
    {
      id: 3,
      title: "Beginner Chest Workout (No Equipment)",
      duration: "15:30",
      category: "Chest",
      level: "Beginner",
      url: "https://www.youtube.com/embed/dJlFmxiL11s",
    },
    // Back
    {
      id: 4,
      title: "Ultimate Pull-Up Progression",
      duration: "22:10",
      category: "Back",
      level: "Intermediate",
      url: "https://www.youtube.com/embed/jCDlDLzg84s",
    },
    {
      id: 5,
      title: "Deadlift Form Mastery",
      duration: "16:45",
      category: "Back",
      level: "Intermediate",
      url: "https://www.youtube.com/embed/bEv6CCg2BC8",
    },
    {
      id: 6,
      title: "Lat Width Destroyer Workout",
      duration: "19:00",
      category: "Back",
      level: "Advanced",
      url: "https://www.youtube.com/embed/U7ZFd9QgvWc",
    },
    // Legs
    {
      id: 7,
      title: "Perfect Squat Technique Guide",
      duration: "18:10",
      category: "Legs",
      level: "Beginner",
      url: "https://www.youtube.com/embed/bEv6CCg2BC8",
    },
    {
      id: 8,
      title: "Leg Hypertrophy Blueprint",
      duration: "25:30",
      category: "Legs",
      level: "Advanced",
      url: "https://www.youtube.com/embed/9T-nVFBv9s4",
    },
    {
      id: 9,
      title: "Hamstring Curls & Development",
      duration: "14:20",
      category: "Legs",
      level: "Intermediate",
      url: "https://www.youtube.com/embed/5I2aJrdiOdc",
    },
    // Shoulders
    {
      id: 10,
      title: "Shoulder Rehab & Prehab",
      duration: "14:30",
      category: "Shoulders",
      level: "Advanced",
      url: "https://www.youtube.com/embed/5Y2EqIko-P4",
    },
    {
      id: 11,
      title: "Side Delt Growth Specialization",
      duration: "17:15",
      category: "Shoulders",
      level: "Intermediate",
      url: "https://www.youtube.com/embed/VIDzVxWYqRs",
    },
    {
      id: 12,
      title: "Front Raise Alternatives",
      duration: "12:50",
      category: "Shoulders",
      level: "Beginner",
      url: "https://www.youtube.com/embed/jCDlDLzg84s",
    },
    // Arms
    {
      id: 13,
      title: "Bicep Peak Builder",
      duration: "20:00",
      category: "Arms",
      level: "Intermediate",
      url: "https://www.youtube.com/embed/U7ZFd9QgvWc",
    },
    {
      id: 14,
      title: "Tricep Long Head Training",
      duration: "16:40",
      category: "Arms",
      level: "Advanced",
      url: "https://www.youtube.com/embed/9T-nVFBv9s4",
    },
    {
      id: 15,
      title: "Forearm & Grip Strength",
      duration: "13:25",
      category: "Arms",
      level: "Beginner",
      url: "https://www.youtube.com/embed/5I2aJrdiOdc",
    },
    // Core
    {
      id: 16,
      title: "Core Crusher Ab Circuit",
      duration: "10:00",
      category: "Core",
      level: "Beginner",
      url: "https://www.youtube.com/embed/dJlFmxiL11s",
    },
    {
      id: 17,
      title: "Oblique & Love Handle Destroyer",
      duration: "15:10",
      category: "Core",
      level: "Intermediate",
      url: "https://www.youtube.com/embed/nEwEigMbEts",
    },
    // Cardio
    {
      id: 18,
      title: "20 Min Full Body HIIT",
      duration: "20:00",
      category: "Cardio",
      level: "Advanced",
      url: "https://www.youtube.com/embed/cbKkB3OAUGs",
    },
    {
      id: 19,
      title: "Zone 2 Cardio Protocol",
      duration: "28:45",
      category: "Cardio",
      level: "Intermediate",
      url: "https://www.youtube.com/embed/b1H3xO3x_Js",
    },
    // Recovery/Mobility
    {
      id: 20,
      title: "15 Min Daily Mobility Routine",
      duration: "15:20",
      category: "Recovery",
      level: "Beginner",
      url: "https://www.youtube.com/embed/b1H3xO3x_Js",
    },
    {
      id: 21,
      title: "Foam Rolling Full Body",
      duration: "22:30",
      category: "Recovery",
      level: "Intermediate",
      url: "https://www.youtube.com/embed/U7ZFd9QgvWc",
    },
    // Full Body
    {
      id: 22,
      title: "Full Body Calisthenics (Home)",
      duration: "25:00",
      category: "Full Body",
      level: "Beginner",
      url: "https://www.youtube.com/embed/9T-nVFBv9s4",
    },
    {
      id: 23,
      title: "Powerbuilding Full Body",
      duration: "30:15",
      category: "Full Body",
      level: "Advanced",
      url: "https://www.youtube.com/embed/5I2aJrdiOdc",
    },
    {
      id: 24,
      title: "Beginner Full Body Weights",
      duration: "35:40",
      category: "Full Body",
      level: "Beginner",
      url: "https://www.youtube.com/embed/jCDlDLzg84s",
    },
    {
      id: 25,
      title: "High Volume Full Body",
      duration: "42:20",
      category: "Full Body",
      level: "Advanced",
      url: "https://www.youtube.com/embed/VIDzVxWYqRs",
    },
  ];
  res.json(videos);
};

// @desc    AI Fitness Coach
// @route   POST /api/vip/ai-coach
// @access  Private/VIP
const aiCoachChat = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || message.trim().length === 0) {
      return res.status(400).json({ error: "Message cannot be empty" });
    }

    let reply = getAiCoachResponse(message);

    // Try Gemini API if available
    if (process.env.GEMINI_API_KEY) {
      try {
        const { GoogleGenerativeAI } = require("@google/generative-ai");
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });

        const prompt = `You are an elite fitness AI coach for 'Healthy Us'. Be highly motivational, scientifically accurate (biomechanics, macros), and concise (2-3 sentences max). User: "${message}"`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        reply = response.text();
      } catch (apiError) {
        console.log("Gemini API unavailable, using fallback response");
        // Use fallback response already generated
      }
    }

    res.json({ reply });
  } catch (error) {
    console.error("AI Coach Error:", error);
    res.json({
      reply:
        "My neural pathways need recalibration. Ask me again about strength, cardio, nutrition, or recovery!",
    });
  }
};

// @desc    Get VIP user stats and performance
// @route   GET /api/vip/stats
// @access  Private/VIP
const getVipStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Get recent workouts
    const recentWorkouts = await Workout.find({ user: userId })
      .sort({ sessionDate: -1 })
      .limit(10);

    const totalWorkouts = await Workout.countDocuments({ user: userId });
    const avgDuration =
      recentWorkouts.length > 0
        ? Math.round(
            recentWorkouts.reduce((sum, w) => sum + w.durationMinutes, 0) /
              recentWorkouts.length,
          )
        : 0;

    const subscription = await Subscription.findOne({ user: userId });
    const daysRemaining = subscription
      ? Math.ceil(
          (new Date(subscription.endDate) - new Date()) / (1000 * 60 * 60 * 24),
        )
      : 0;

    res.json({
      stats: {
        totalWorkouts,
        recentWorkouts: recentWorkouts.slice(0, 5),
        avgDuration,
        memberSince: req.user.createdAt,
        daysRemaining,
        tier: req.user.tier,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getVipPrograms = async (req, res, next) => {
  try {
    const programs = getPersonalizedPrograms(req.user);
    res.json({
      programs,
      goal: req.user.weightGoals?.goal || "gain",
      recommended: programs[0], // Highlight first program
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  subscribeToVip,
  getSubscriptionDetails,
  cancelSubscription,
  getVipSupplements,
  getVipVideos,
  getVipPrograms,
  aiCoachChat,
  getVipStats,
};
