/* The Physio Lab: Interactive OSCE Stations Case Library
   5 UK Finals / UKMLA / Foundation OSCE stations verified against UK guidelines:
   1. Acute Chest Pain (A&E, Suspected NSTEMI / ACS) - NICE NG185, CG95
   2. Shortness of Breath & Wheeze (GP, Uncontrolled Asthma) - BTS/SIGN & NICE NG245 (2024)
   3. Acute Headache (A&E, Thunderclap / Suspected SAH) - NICE NG228 (2022)
   4. Pre-Operative Anaesthetic Assessment (Pre-Op Clinic) - CPOC (2023), AoA
   5. New-Onset Palpitations & Weight Loss (GP, Thyrotoxicosis / AF) - NICE NG145, NG196
   All clinical scripts and mark schemes are flagged for senior clinician / anaesthetist review. */
(function (global) {
  "use strict";

  var DOMAINS = [
    { id: "opening", title: "1. Opening and Rapport" },
    { id: "hpc", title: "2. History of Presenting Complaint" },
    { id: "red_flags", title: "3. Red Flags Screened" },
    { id: "ice", title: "4. Ideas, Concerns and Expectations (ICE)" },
    { id: "background", title: "5. Background History (PMH, DHx, Allergies, FHx, SHx)" },
    { id: "exam", title: "6. Focused Examination and Bedside Tests" },
    { id: "plan", title: "7. Explanation, Management and Safety-Netting" }
  ];

  var STATIONS = [
    /* =====================================================================
       STATION 1: ACUTE CHEST PAIN (A&E - SUSPECTED NSTEMI / ACS)
       ===================================================================== */
    {
      id: "chest-pain-acs",
      title: "Acute Chest Pain",
      subtitle: "Suspected NSTEMI / Acute Coronary Syndrome",
      specialty: "Cardiology",
      setting: "A&E Majors",
      difficulty: "Core UKMLA",
      durationSec: 480,
      candidateRole: "FY2 doctor in A&E",
      patient: {
        name: "Mr David Bennett",
        firstName: "David",
        age: 58,
        dob: "14 March 1968",
        sex: "male",
        voicePitch: 0.92,
        avatar: {
          skin: "#E8BE9E",
          hair: "#5A5F66",
          hairStyle: "short-receding",
          shirt: "#184A63",
          glasses: false,
          defaultExpression: "pain"
        }
      },
      briefing: "You are the FY2 doctor in A&E. Mr David Bennett, a 58-year-old warehouse supervisor, has walked into triage with central chest pain that started 90 minutes ago. Take a focused history, review his observations and focused exam or bedside tests, and explain your working diagnosis and initial management plan to him.",
      openingLine: "Doctor, thanks for seeing me quickly. I have got this horrible heavy tightness right across my chest and I just do not feel right.",
      observations: {
        rr: { val: "20 /min", abnormal: false },
        spo2: { val: "96% on air", abnormal: false },
        bp: { val: "152/90 mmHg", abnormal: false },
        hr: { val: "98 bpm", abnormal: true },
        temp: { val: "36.7 C", abnormal: false },
        acvpu: { val: "Alert", abnormal: false },
        news2: 1,
        news2Band: "Low (NEWS2 1)"
      },
      exams: [
        {
          id: "ex-cardio",
          title: "Cardiovascular and Chest Exam",
          subtitle: "Heart sounds, pulses, JVP and lung bases",
          checklistId: "ex_cardio",
          finding: "Clammy skin. Radial pulses equal bilaterally (98 bpm, regular). Heart sounds S1 and S2 present with no added murmurs. JVP not raised. Chest clear to auscultation bilaterally, no peripheral oedema.",
          abnormal: false
        },
        {
          id: "ex-ecg",
          title: "12-Lead ECG",
          subtitle: "Immediate bedside trace (NICE NG185)",
          checklistId: "ex_ecg",
          finding: "Sinus rhythm at 98 bpm. Horizontal ST-segment depression (1.5 mm) in leads V4 to V6 with T-wave inversion in leads I and aVL. No ST-segment elevation and no new LBBB.",
          abnormal: true
        },
        {
          id: "ex-trop",
          title: "High-Sensitivity Troponin and Bloods",
          subtitle: "Venous sample sent to lab",
          checklistId: "ex_bloods",
          finding: "Baseline hs-Troponin I returned elevated at 84 ng/L (reference < 34 ng/L for men); repeat troponin planned per local pathway. FBC, U&Es and eGFR normal.",
          abnormal: true
        },
        {
          id: "ex-bm",
          title: "Capillary Blood Glucose",
          subtitle: "Point-of-care check",
          checklistId: "ex_bm",
          finding: "Capillary blood glucose 6.4 mmol/L.",
          abnormal: false
        }
      ],
      quickPrompts: [
        { group: "Opening", items: [
          "Hello, I am the FY2 doctor. Can you confirm your full name and date of birth?",
          "Can you tell me what has been happening today?"
        ]},
        { group: "History (SOCRATES)", items: [
          "Where exactly is the pain and does it spread anywhere?",
          "What does the pain feel like and how bad is it out of 10?",
          "When did it start and has anything made it better or worse?",
          "Have you had any sweating, nausea or shortness of breath?"
        ]},
        { group: "Red Flags", items: [
          "Does it feel like a tearing pain going into your back?",
          "Is the pain sharper when you breathe in, or have you had calf swelling or coughed up blood?"
        ]},
        { group: "ICE", items: [
          "What are you most worried might be causing this?",
          "What were you hoping we could do for you today?"
        ]},
        { group: "Background", items: [
          "Do you have any medical conditions, regular medications or allergies?",
          "Does anyone in your family have heart problems? Do you smoke or drink alcohol?"
        ]},
        { group: "Plan", items: [
          "I think this could be a heart attack or NSTEMI, so we will give aspirin 300 mg, pain relief, blood thinners and admit you for monitoring.",
          "Please tell a nurse straight away if the pain gets worse or you feel faint. Do you have any questions?"
        ]}
      ],
      intents: [
        {
          id: "intro",
          checklistId: "open_id",
          tag: "Opening / ID",
          patterns: ["name and date of birth", "confirm your name", "date of birth", "dob", "my name is", "i am dr", "i'm dr", "fy2", "junior doctor", "hello", "good morning", "good afternoon"],
          reply: "Hello doctor. Yes, I am David Bennett, born 14 March 1968. Thanks for seeing me.",
          expression: "pain"
        },
        {
          id: "open_q",
          checklistId: "open_q",
          tag: "Open question",
          patterns: ["brings you in", "what happened", "what has been happening", "tell me more", "how can i help", "what's going on", "whats going on"],
          reply: "I was at work checking pallets about an hour and a half ago when this heavy, tight pain started right in the middle of my chest. I sat down hoping it would pass, but it just stayed there and made me feel sweaty and sick.",
          expression: "pain"
        },
        {
          id: "site_rad",
          checklistId: "hpc_site_rad",
          tag: "Site & Radiation",
          patterns: ["where is the pain", "where exactly", "point to", "radiat", "spread", "go anywhere", "jaw", "left arm", "shoulder"],
          reply: "It is right in the centre of my chest, behind my breastbone. It has been creeping up into my jaw and down the inside of my left arm.",
          expression: "pain"
        },
        {
          id: "onset_timing",
          checklistId: "hpc_onset",
          tag: "Onset & Timing",
          patterns: ["when did it start", "how long", "sudden", "gradual", "come and go", "constant", "started", "before"],
          reply: "It came on fairly quickly about 90 minutes ago while I was walking around the warehouse. It has been constant since then. Looking back, I have had a milder tightness walking uphill over the last month that went away when I rested.",
          expression: "pain"
        },
        {
          id: "char_sev",
          checklistId: "hpc_char_sev",
          tag: "Character & Severity",
          patterns: ["feel like", "describe the pain", "crushing", "sharp", "dull", "heavy", "tight", "out of 10", "out of ten", "severity", "how bad", "scale"],
          reply: "It feels like a heavy crushing band squeezing my chest, like someone sitting on me. Right now it is about 8 out of 10.",
          expression: "pain"
        },
        {
          id: "assoc",
          checklistId: "hpc_assoc",
          tag: "Associated symptoms",
          patterns: ["associated", "other symptoms", "sweat", "clammy", "nausea", "sick", "vomit", "short of breath", "breathless", "sob", "palpitation", "dizzy", "faint"],
          reply: "I have come out in a cold sweat and feel quite nauseous, though I have not vomited. I feel a bit short of breath too, no palpitations or blackouts.",
          expression: "pain"
        },
        {
          id: "exac_rel",
          checklistId: "hpc_exac",
          tag: "Exacerbating / Relieving",
          patterns: ["better", "worse", "reliev", "aggravat", "rest", "exertion", "leaning forward", "gtn", "painkiller", "taken anything"],
          reply: "Resting has not shifted it today, which is what scared me. Walking definitely makes it worse. I have not taken any sprays or painkillers yet.",
          expression: "pain"
        },
        {
          id: "rf_dissection",
          checklistId: "rf_dissection",
          tag: "Red flag: Dissection",
          patterns: ["tearing", "ripping", "between your shoulder blades", "into your back", "back pain", "dissection"],
          reply: "No, it does not feel tearing or ripping at all, and it is not going through to my back.",
          expression: "pain"
        },
        {
          id: "rf_pe",
          checklistId: "rf_pe",
          tag: "Red flag: PE / Pleuritic",
          patterns: ["breathe in", "pleuritic", "coughing up blood", "haemoptysis", "calf", "leg swelling", "long flight", "surgery recently", "clot"],
          reply: "No, taking a deep breath does not make it sharper. No coughing up blood, no swollen calves, and no recent flights or operations.",
          expression: "pain"
        },
        {
          id: "ice_ideas",
          checklistId: "ice_ideas",
          tag: "ICE: Ideas",
          patterns: ["what do you think", "any idea", "thoughts on what", "causing this"],
          reply: "To be honest, doctor, I think it is my heart. It feels far too serious to just be indigestion.",
          expression: "anxious"
        },
        {
          id: "ice_concerns",
          checklistId: "ice_concerns",
          tag: "ICE: Concerns",
          patterns: ["worried", "concern", "scared", "frightened", "anxious", "fear"],
          reply: "I am terrified I am having a heart attack like my dad did. He died of one at 60, and I am 58 now. I do not want to leave my wife on her own.",
          expression: "anxious"
        },
        {
          id: "ice_exp",
          checklistId: "ice_exp",
          tag: "ICE: Expectations",
          patterns: ["hoping", "expect", "want us to do", "like us to do"],
          reply: "I just want to get this pain under control and find out properly if it is my heart so we can treat it.",
          expression: "anxious"
        },
        {
          id: "pmh",
          checklistId: "bg_pmh",
          tag: "Past medical history",
          patterns: ["medical condition", "past medical", "pmh", "health problems", "high blood pressure", "diabetes", "cholesterol", "heart problems before", "operations", "surgery"],
          reply: "I have high blood pressure and slightly high cholesterol, both diagnosed about four years ago. No diabetes, no asthma, and no stomach ulcers or bleeding problems.",
          expression: "calm"
        },
        {
          id: "dhx_allergy",
          checklistId: "bg_dhx_allergy",
          tag: "Medications & Allergies",
          patterns: ["medication", "tablets", "drugs", "prescribed", "dhx", "allerg", "nkda", "react to any", "over the counter", "aspirin"],
          reply: "I take amlodipine 5 mg and atorvastatin 20 mg every day. No over-the-counter or herbal medicines, and I have no known drug allergies.",
          expression: "calm"
        },
        {
          id: "fhx",
          checklistId: "bg_fhx",
          tag: "Family history",
          patterns: ["family", "fhx", "parents", "dad", "father", "mother", "mum", "brother", "sister", "runs in"],
          reply: "My dad had a massive heart attack and passed away when he was 60. My mum is 82 and has arthritis.",
          expression: "anxious"
        },
        {
          id: "shx",
          checklistId: "bg_shx",
          tag: "Social history",
          patterns: ["smoke", "cigarettes", "vape", "alcohol", "drink", "job", "work", "occupation", "live with", "home", "driving", "shx"],
          reply: "I smoke about 15 cigarettes a day and have done since my early twenties. I have a few pints at the weekend, maybe 10 units a week. I live with my wife and work as a warehouse supervisor.",
          expression: "calm"
        },
        {
          id: "plan_dx",
          checklistId: "plan_dx",
          tag: "Working diagnosis",
          patterns: ["heart attack", "nstemi", "acute coronary", "acs", "blocked artery", "reduced blood flow", "ischaemia", "angina"],
          reply: "Thank you for being straight with me, doctor. It is scary to hear it could be a heart attack, but I am glad I am in the right place.",
          expression: "reassured"
        },
        {
          id: "plan_tx",
          checklistId: "plan_tx",
          tag: "Management & Tests",
          patterns: ["aspirin", "300", "gtn", "morphine", "pain relief", "fondaparinux", "blood thinner", "troponin", "ecg", "admit", "cardiology", "monitor", "angiogram", "grace"],
          reply: "That sounds sensible. I am happy to take the aspirin and pain relief, and stay in hospital so the heart team can look after me.",
          expression: "reassured"
        },
        {
          id: "plan_safety",
          checklistId: "plan_safety",
          tag: "Safety-netting & Check",
          patterns: ["tell a nurse", "let us know", "pain gets worse", "worse", "feel faint", "safety net", "does that make sense", "any questions", "understand"],
          reply: "Yes, that makes sense, doctor. I will press the buzzer straight away if the pain gets any worse or I feel faint. Could someone let my wife know I am being kept in?",
          expression: "reassured"
        }
      ],
      fallbackReplies: [
        "I am sorry doctor, my chest is really distracting me. Could you ask me that another way?",
        "I am not completely sure about that, doctor, I mostly just want to get this chest tightness sorted.",
        "Nothing like that that I have noticed, doctor. Is there anything else about the chest pain you need to know?"
      ],
      checklist: [
        { id: "open_id", domain: "opening", label: "Introduces self, role and confirms patient name and DOB", detail: "Mr David Bennett, DOB 14 March 1968." },
        { id: "open_q", domain: "opening", label: "Uses an open opening question", detail: "Central heavy chest tightness starting 90 minutes ago at work." },
        { id: "hpc_site_rad", domain: "hpc", label: "Establishes site and radiation", detail: "Central retrosternal chest pain radiating to jaw and left arm." },
        { id: "hpc_onset", domain: "hpc", label: "Establishes onset, duration and prior exertional episodes", detail: "Started 90 minutes ago; recent exertional tightness over past month." },
        { id: "hpc_char_sev", domain: "hpc", label: "Explores character and severity (0 to 10)", detail: "Crushing/heavy band across chest, 8/10." },
        { id: "hpc_assoc", domain: "hpc", label: "Asks about associated autonomic and respiratory symptoms", detail: "Cold sweat, nausea, mild breathlessness; no syncope." },
        { id: "hpc_exac", domain: "hpc", label: "Checks exacerbating and relieving factors", detail: "Not relieved by rest today; worse on exertion." },
        { id: "rf_dissection", domain: "red_flags", label: "Screens for aortic dissection red flags", detail: "No tearing/ripping interscapular back pain." },
        { id: "rf_pe", domain: "red_flags", label: "Screens for pulmonary embolism / pleuritic features", detail: "Not pleuritic, no haemoptysis, no calf swelling or immobility." },
        { id: "ice_ideas", domain: "ice", label: "Explores Ideas", detail: "Believes it is his heart, not indigestion." },
        { id: "ice_concerns", domain: "ice", label: "Explores Concerns", detail: "Terrified of dying from a heart attack like his father at age 60." },
        { id: "ice_exp", domain: "ice", label: "Explores Expectations", detail: "Wants pain relief and definitive assessment/treatment." },
        { id: "bg_pmh", domain: "background", label: "Past medical history (cardiovascular risk factors and bleeding risk)", detail: "Hypertension and hypercholesterolaemia; no GI bleed/ulcer." },
        { id: "bg_dhx_allergy", domain: "background", label: "Drug history and allergies", detail: "Amlodipine 5 mg, atorvastatin 20 mg; NKDA." },
        { id: "bg_fhx", domain: "background", label: "Family history of premature ischaemic heart disease", detail: "Father died of MI aged 60." },
        { id: "bg_shx", domain: "background", label: "Social history (smoking, alcohol, occupation, home)", detail: "15 cigarettes/day (~25 pack-years), 10 units/week, lives with wife." },
        { id: "ex_cardio", domain: "exam", label: "Performs focused cardiovascular and chest examination", detail: "Equal radial pulses, normal heart sounds, clear chest." },
        { id: "ex_ecg", domain: "exam", label: "Reviews immediate 12-lead ECG", detail: "ST depression V4 to V6, T-wave inversion I and aVL (NSTEMI pattern)." },
        { id: "ex_bloods", domain: "exam", label: "Requests high-sensitivity troponin and baseline bloods", detail: "Baseline hs-Troponin I elevated (84 ng/L)." },
        { id: "ex_bm", domain: "exam", label: "Checks capillary blood glucose", detail: "6.4 mmol/L." },
        { id: "plan_dx", domain: "plan", label: "Explains working diagnosis clearly (suspected NSTEMI / ACS)", detail: "Clear jargon-free explanation addressing his fear empathetically." },
        { id: "plan_tx", domain: "plan", label: "Outlines initial NICE NG185 management", detail: "Aspirin 300 mg orally, analgesia/GTN, fondaparinux (unless immediate angiography), GRACE score, cardiology admission and telemetry." },
        { id: "plan_safety", domain: "plan", label: "Safety-netting and checks understanding / questions", detail: "Alert nurse immediately if worsening pain, breathlessness or faintness." }
      ],
      pearls: [
        "NICE NG185 (Acute coronary syndromes): give a single loading dose of aspirin 300 mg as soon as possible unless contraindicated, and offer an immediate 12-lead ECG.",
        "Offer fondaparinux to patients with NSTEMI/unstable angina who do not have a high bleeding risk, unless immediate coronary angiography is planned; calculate a formal GRACE 6-month mortality score to guide early invasive strategy.",
        "Do not routinely offer supplemental oxygen unless SpO2 is below 94% (or below 88% to 92% in patients at risk of hypercapnic respiratory failure).",
        "Senior clinician review flag: confirm local trust dual antiplatelet agent choice (e.g. ticagrelor vs clopidogrel) and hs-troponin serial timing."
      ]
    },

    /* =====================================================================
       STATION 2: SHORTNESS OF BREATH & WHEEZE (GP - UNCONTROLLED ASTHMA)
       ===================================================================== */
    {
      id: "asthma-review",
      title: "Shortness of Breath and Wheeze",
      subtitle: "Uncontrolled Asthma and Inhaler Review",
      specialty: "Respiratory",
      setting: "GP Surgery",
      difficulty: "Core UKMLA",
      durationSec: 480,
      candidateRole: "FY2 doctor in General Practice",
      patient: {
        name: "Miss Hannah Patel",
        firstName: "Hannah",
        age: 24,
        dob: "22 August 2002",
        sex: "female",
        voicePitch: 1.08,
        avatar: {
          skin: "#C9936B",
          hair: "#1F1D24",
          hairStyle: "long-dark",
          shirt: "#9A348E",
          glasses: true,
          defaultExpression: "breathless"
        }
      },
      briefing: "You are the FY2 doctor in a GP surgery. Miss Hannah Patel, a 24-year-old graphic designer with a history of asthma, has booked an appointment because her breathing has been tight and she keeps running out of her blue inhaler. Take a focused history, check her observations and focused exam/PEF, and agree an updated management plan.",
      openingLine: "Hi doctor. I just came in because my chest has been feeling tight again and I seem to be getting through my blue inhaler really quickly.",
      observations: {
        rr: { val: "18 /min", abnormal: false },
        spo2: { val: "97% on air", abnormal: false },
        bp: { val: "114/70 mmHg", abnormal: false },
        hr: { val: "86 bpm", abnormal: false },
        temp: { val: "36.6 C", abnormal: false },
        acvpu: { val: "Alert", abnormal: false },
        news2: 0,
        news2Band: "Low (NEWS2 0)"
      },
      exams: [
        {
          id: "ex-resp",
          title: "Respiratory Examination",
          subtitle: "Inspection, work of breathing and auscultation",
          checklistId: "ex_resp",
          finding: "Speaking in full sentences, no accessory muscle use. Scattered bilateral end-expiratory polyphonic wheeze on auscultation, good air entry throughout, no focal crackles.",
          abnormal: true
        },
        {
          id: "ex-pef",
          title: "Peak Expiratory Flow (PEF)",
          subtitle: "Best of three efforts vs personal best",
          checklistId: "ex_pef",
          finding: "PEF 340 L/min (personal best 460 L/min; 74% of personal best). Confirms suboptimal control without acute severe features (> 50%).",
          abnormal: true
        },
        {
          id: "ex-inhaler",
          title: "Inhaler Technique Check",
          subtitle: "Observed demonstration with placebo pMDI",
          checklistId: "ex_inhaler",
          finding: "Fires metered-dose inhaler slightly before inhaling and breathes in quickly without a 10-second breath hold. Does not use a spacer.",
          abnormal: true
        },
        {
          id: "ex-feno",
          title: "FeNO / Spirometry Request",
          subtitle: "Objective airway inflammation check",
          checklistId: "ex_feno",
          finding: "Point-of-care FeNO elevated at 52 ppb (indicates active eosinophilic airway inflammation; supports regular ICS-containing therapy).",
          abnormal: true
        }
      ],
      quickPrompts: [
        { group: "Opening", items: [
          "Hello, I am the FY2 doctor. Could you confirm your name and date of birth?",
          "Tell me more about how your breathing has been recently."
        ]},
        { group: "History", items: [
          "How often are you waking up at night with cough or wheeze?",
          "How many times a week are you using your blue inhaler and your preventer inhaler?",
          "Have you noticed any new triggers like pets, dust or cold air?"
        ]},
        { group: "Red Flags", items: [
          "Have you ever been admitted to hospital or intensive care with your asthma?",
          "Have you had any fever, chest pain, weight loss or coughed up blood?"
        ]},
        { group: "ICE", items: [
          "Is there anything in particular you are worried about with your inhalers or asthma?",
          "What were you hoping we could sort out today?"
        ]},
        { group: "Background", items: [
          "Do you have any other medical conditions, medications or allergies?",
          "Do you smoke or vape, and how is this affecting your work?"
        ]},
        { group: "Plan", items: [
          "Your airways are inflamed, so NICE NG245 recommends switching to a combined ICS-formoterol inhaler rather than relying on salbutamol alone.",
          "We will review your inhaler technique, give you a written asthma action plan, and if your reliever is not lasting 4 hours or you cannot speak in full sentences, seek urgent help."
        ]}
      ],
      intents: [
        {
          id: "intro",
          checklistId: "open_id",
          tag: "Opening / ID",
          patterns: ["name and date of birth", "confirm your name", "date of birth", "dob", "my name is", "i am dr", "i'm dr", "fy2", "hello", "good morning", "good afternoon"],
          reply: "Hi doctor. I am Hannah Patel, date of birth 22 August 2002.",
          expression: "breathless"
        },
        {
          id: "open_q",
          checklistId: "open_q",
          tag: "Open question",
          patterns: ["brings you in", "how your breathing", "tell me more", "what has been happening", "how can i help"],
          reply: "Over the last six weeks my chest has felt tight most mornings and when I walk briskly to the station. I have been coughing and wheezing at night too.",
          expression: "breathless"
        },
        {
          id: "nocturnal",
          checklistId: "hpc_nocturnal",
          tag: "RCP 3 Questions / Nocturnal",
          patterns: ["night", "wake", "waking", "sleep", "morning", "daytime", "usual activities", "exercise", "walking"],
          reply: "I am waking up three or four nights a week with a dry cough and wheeze. It also slows me down walking to the Tube and I had to skip my spin class.",
          expression: "breathless"
        },
        {
          id: "inhaler_use",
          checklistId: "hpc_inhalers",
          tag: "Reliever & Preventer Use",
          patterns: ["blue inhaler", "salbutamol", "reliever", "brown inhaler", "preventer", "beclometasone", "steroid inhaler", "how often", "adherence", "stopped"],
          reply: "I am using my blue salbutamol inhaler two or three times every single day now. To be honest, I stopped my brown preventer inhaler about three months ago because I felt fine over the summer and I was worried about taking steroids every day.",
          expression: "anxious"
        },
        {
          id: "triggers",
          checklistId: "hpc_triggers",
          tag: "Triggers",
          patterns: ["trigger", "pet", "cat", "dog", "dust", "pollen", "cold air", "mould", "hay fever", "eczema", "atopy"],
          reply: "Actually, my flatmate and I adopted a cat about two months ago. Cold mornings seem to set it off too, and I get mild hay fever in spring.",
          expression: "calm"
        },
        {
          id: "rf_prev_adm",
          checklistId: "rf_admissions",
          tag: "Red flag: Prior admissions / ICU",
          patterns: ["hospital", "a&e", "admission", "admitted", "intensive care", "icu", "itu", "intubat", "oral steroids", "prednisolone", "attack"],
          reply: "I went to A&E once about two years ago after a bad viral chest infection and had a short course of prednisolone tablets. Never intensive care, thankfully.",
          expression: "calm"
        },
        {
          id: "rf_other",
          checklistId: "rf_other",
          tag: "Red flag: Infection / Malignancy",
          patterns: ["fever", "temperature", "blood", "haemoptysis", "weight loss", "chest pain", "sputum", "phlegm", "calf"],
          reply: "No fever, no chest pain, no weight loss, and I have not coughed up any blood or coloured phlegm.",
          expression: "calm"
        },
        {
          id: "ice_ideas",
          checklistId: "ice_ideas",
          tag: "ICE: Ideas",
          patterns: ["what do you think", "any idea", "causing this"],
          reply: "I wondered if the cold weather and maybe the cat have just flared my asthma up, or if my blue inhaler has stopped working.",
          expression: "anxious"
        },
        {
          id: "ice_concerns",
          checklistId: "ice_concerns",
          tag: "ICE: Concerns",
          patterns: ["worried", "concern", "scared", "steroids", "side effects", "weight gain"],
          reply: "I am really worried that taking a steroid inhaler long term will make me put on weight or weaken my bones, and I am stressed about taking time off work if I have a proper asthma attack.",
          expression: "anxious"
        },
        {
          id: "ice_exp",
          checklistId: "ice_exp",
          tag: "ICE: Expectations",
          patterns: ["hoping", "expect", "want us to do", "like to get"],
          reply: "I originally just wanted a repeat prescription for my blue inhaler, or something simple that actually keeps my chest calm without bad side effects.",
          expression: "calm"
        },
        {
          id: "pmh",
          checklistId: "bg_pmh",
          tag: "Past medical history",
          patterns: ["medical condition", "past medical", "pmh", "other health", "eczema", "reflux", "gerd", "gord"],
          reply: "Just asthma since I was 10 and mild seasonal hay fever. No eczema, no reflux, no heart problems.",
          expression: "calm"
        },
        {
          id: "dhx_allergy",
          checklistId: "bg_dhx_allergy",
          tag: "Medications & Allergies",
          patterns: ["medication", "tablets", "drugs", "dhx", "allerg", "penicillin", "aspirin", "ibuprofen", "nsaid", "beta blocker"],
          reply: "Just the inhalers and the combined contraceptive pill. I do not take ibuprofen or aspirin. I am allergic to penicillin, which gave me a widespread itchy rash as a child.",
          expression: "calm"
        },
        {
          id: "shx_fhx",
          checklistId: "bg_shx_fhx",
          tag: "Social & Family history",
          patterns: ["smoke", "vape", "alcohol", "drink", "job", "work", "occupation", "live", "family", "fhx"],
          reply: "I have never smoked and I do not vape. I work from home three days a week as a graphic designer and live with a flatmate and the cat. My older brother has eczema.",
          expression: "calm"
        },
        {
          id: "plan_dx",
          checklistId: "plan_dx",
          tag: "Explanation & Steroid Reassurance",
          patterns: ["inflam", "airway", "swelling", "uncontrolled", "local", "small dose", "micrograms", "weight gain", "safe"],
          reply: "That actually makes a lot of sense. Knowing the inhaled dose is tiny and acts straight in the lungs rather than all over my body is a huge relief.",
          expression: "reassured"
        },
        {
          id: "plan_tx",
          checklistId: "plan_tx",
          tag: "NICE NG245 AIR / MART Plan",
          patterns: ["mart", "air", "formoterol", "combination", "combined inhaler", "ics", "spacer", "technique", "action plan", "paap", "rinse", "follow up", "review"],
          reply: "Having one combined inhaler that both treats the inflammation and relieves symptoms sounds much easier to stick to. I would definitely like a written action plan and to check my technique.",
          expression: "reassured"
        },
        {
          id: "plan_safety",
          checklistId: "plan_safety",
          tag: "Safety-netting",
          patterns: ["4 hours", "four hours", "full sentences", "999", "a&e", "urgent", "worsen", "safety net", "any questions", "make sense"],
          reply: "Got it. If my symptoms worsen, my reliever is not lasting four hours, or I struggle to finish sentences, I will seek urgent help or call 999. Thank you, doctor.",
          expression: "reassured"
        }
      ],
      fallbackReplies: [
        "Sorry doctor, I am not quite sure what you mean. Could you phrase that another way?",
        "I have not noticed anything like that, doctor. Mostly it is just the tightness, night cough and needing my blue inhaler.",
        "I am not sure about that one, doctor."
      ],
      checklist: [
        { id: "open_id", domain: "opening", label: "Introduces self, role and confirms name and DOB", detail: "Miss Hannah Patel, DOB 22 August 2002." },
        { id: "open_q", domain: "opening", label: "Opens with an open question", detail: "6 weeks of morning tightness, night cough/wheeze and heavy SABA use." },
        { id: "hpc_nocturnal", domain: "hpc", label: "Assesses RCP 3 Questions (night waking, daytime symptoms, activity)", detail: "Waking 3 to 4 nights/week, morning tightness, limiting walking/exercise." },
        { id: "hpc_inhalers", domain: "hpc", label: "Explores reliever overuse and preventer adherence", detail: "Salbutamol 2 to 3 times/day; stopped beclometasone 3 months ago." },
        { id: "hpc_triggers", domain: "hpc", label: "Screens for environmental and atopic triggers", detail: "Newly adopted cat 2 months ago, cold air, seasonal hay fever." },
        { id: "rf_admissions", domain: "red_flags", label: "Checks previous hospital/ICU admissions and oral steroid courses", detail: "One A&E visit 2 years ago with prednisolone; never ICU." },
        { id: "rf_other", domain: "red_flags", label: "Screens out infection, PE and malignancy red flags", detail: "No fever, haemoptysis, chest pain or weight loss." },
        { id: "ice_ideas", domain: "ice", label: "Explores Ideas", detail: "Wonders if cold weather/cat flared asthma or blue inhaler stopped working." },
        { id: "ice_concerns", domain: "ice", label: "Explores Concerns", detail: "Worried about steroid side effects (weight gain/bones) and missing work." },
        { id: "ice_exp", domain: "ice", label: "Explores Expectations", detail: "Came hoping for a blue inhaler repeat or a simple low-side-effect option." },
        { id: "bg_pmh", domain: "background", label: "Past medical history and atopy", detail: "Childhood asthma and mild hay fever." },
        { id: "bg_dhx_allergy", domain: "background", label: "Drug history, NSAID/beta-blocker check and allergies", detail: "COCP; no NSAIDs; penicillin allergy (rash)." },
        { id: "bg_shx_fhx", domain: "background", label: "Social and family history (smoking/vaping, work, home)", detail: "Non-smoker, graphic designer, lives with flatmate and cat." },
        { id: "ex_resp", domain: "exam", label: "Performs focused respiratory examination", detail: "Full sentences, scattered bilateral expiratory wheeze." },
        { id: "ex_pef", domain: "exam", label: "Checks Peak Expiratory Flow vs personal best", detail: "PEF 340 L/min (74% of 460 L/min best)." },
        { id: "ex_inhaler", domain: "exam", label: "Checks inhaler technique", detail: "Poor pMDI coordination, no spacer." },
        { id: "ex_feno", domain: "exam", label: "Reviews objective inflammation marker (FeNO)", detail: "FeNO 52 ppb confirming active eosinophilic inflammation." },
        { id: "plan_dx", domain: "plan", label: "Explains airway inflammation and addresses steroid concerns", detail: "Low-dose inhaled corticosteroid acts locally in micrograms; avoids systemic burden." },
        { id: "plan_tx", domain: "plan", label: "Agrees NICE NG245 management (AIR/MART, technique, PAAP, follow-up)", detail: "Low-dose ICS/formoterol (MART/AIR), avoid SABA-only reliance, inhaler coaching, written PAAP, review in 4 to 8 weeks." },
        { id: "plan_safety", domain: "plan", label: "Clear asthma safety-netting", detail: "Urgent care / 999 if reliever not lasting 4 hours, worsening breathlessness or unable to complete sentences." }
      ],
      pearls: [
        "BTS/SIGN & NICE NG245 (November 2024): do not prescribe SABA without an inhaled corticosteroid (ICS) for asthma. Offer low-dose ICS/formoterol as anti-inflammatory reliever (AIR) or Maintenance and Reliever Therapy (MART) for uncontrolled asthma in people aged 12 and over.",
        "Always check adherence, inhaler technique, triggers (e.g. new pet) and smoking/vaping before escalating doses.",
        "Provide a written Personalised Asthma Action Plan (PAAP) and arrange follow-up in 4 to 8 weeks with objective monitoring (symptom score, PEF or FeNO).",
        "Senior clinician review flag: confirm local formulary choice of licensed ICS/formoterol MART device."
      ]
    },

    /* =====================================================================
       STATION 3: ACUTE HEADACHE (A&E - THUNDERCLAP / SUSPECTED SAH)
       ===================================================================== */
    {
      id: "thunderclap-headache",
      title: "Acute Severe Headache",
      subtitle: "Thunderclap Headache / Suspected Subarachnoid Haemorrhage",
      specialty: "Neurology / Acute Medicine",
      setting: "A&E Resus / Majors",
      difficulty: "High-Yield Acute",
      durationSec: 480,
      candidateRole: "FY2 doctor in A&E",
      patient: {
        name: "Mrs Claire Hughes",
        firstName: "Claire",
        age: 42,
        dob: "9 November 1984",
        sex: "female",
        voicePitch: 1.02,
        avatar: {
          skin: "#F0D1B8",
          hair: "#7B4B2A",
          hairStyle: "bob",
          shirt: "#2B5B84",
          glasses: false,
          defaultExpression: "pain"
        }
      },
      briefing: "You are the FY2 doctor in A&E. Mrs Claire Hughes, a 42-year-old primary school teacher, was brought in by her husband after developing a sudden severe headache 2 hours ago. Take a focused history, review her observations and neurological examination, and explain your working diagnosis and urgent plan.",
      openingLine: "Doctor, please could we dim the light a little? My head is pounding worse than anything I have ever felt in my life.",
      observations: {
        rr: { val: "16 /min", abnormal: false },
        spo2: { val: "99% on air", abnormal: false },
        bp: { val: "164/96 mmHg", abnormal: false },
        hr: { val: "92 bpm", abnormal: true },
        temp: { val: "36.8 C", abnormal: false },
        acvpu: { val: "Alert (GCS 15)", abnormal: false },
        news2: 1,
        news2Band: "Low (NEWS2 1)"
      },
      exams: [
        {
          id: "ex-neuro",
          title: "GCS and Focused Neurological Exam",
          subtitle: "Pupils, cranial nerves, limbs and meningism",
          checklistId: "ex_neuro",
          finding: "GCS 15/15 (E4 V5 M6). Pupils 3 mm equal and reactive to light, no ptosis or third nerve palsy. Full visual fields, normal power 5/5 in all four limbs, plantar responses flexor. Mild neck stiffness on flexion; Kernig sign negative.",
          abnormal: true
        },
        {
          id: "ex-fundi",
          title: "Fundoscopy",
          subtitle: "Optic discs and retinal vessels",
          checklistId: "ex_fundi",
          finding: "Crisp optic disc margins bilaterally, no papilloedema, no subhyaloid haemorrhage seen.",
          abnormal: false
        },
        {
          id: "ex-skin",
          title: "Temperature and Skin Check",
          subtitle: "Screen for meningococcal rash",
          checklistId: "ex_skin",
          finding: "Afebrile at 36.8 C. No non-blanching petechial or purpuric rash on trunk or limbs.",
          abnormal: false
        },
        {
          id: "ex-bm",
          title: "Capillary Glucose and Venous Access",
          subtitle: "Bedside safety check",
          checklistId: "ex_bm",
          finding: "Capillary blood glucose 5.4 mmol/L. Large-bore IV cannula sited; FBC, U&Es, coagulation screen and group and save sent.",
          abnormal: false
        }
      ],
      quickPrompts: [
        { group: "Opening", items: [
          "Hello, I am the FY2 doctor. Can you confirm your name and date of birth? Let me lower the light for you.",
          "Can you tell me exactly how this headache started?"
        ]},
        { group: "History", items: [
          "How quickly did it reach its worst intensity, and where in your head is the pain?",
          "Have you had any nausea, vomiting, light sensitivity or neck stiffness?"
        ]},
        { group: "Red Flags", items: [
          "Have you had any double vision, weakness, numbness, slurred speech or fits?",
          "Have you had any fever, rash or recent head injury?"
        ]},
        { group: "ICE", items: [
          "What are you most worried might be causing this headache?",
          "What were you hoping we would do right now?"
        ]},
        { group: "Background", items: [
          "Do you have any medical conditions, regular medications or allergies?",
          "Does anyone in your family have aneurysms or strokes? Do you smoke?"
        ]},
        { group: "Plan", items: [
          "Because this was a sudden thunderclap headache, we need an urgent CT head scan straight away to rule out a bleed around the brain.",
          "We will give IV pain relief and anti-sickness medicine, keep you nil by mouth, and involve the senior team. Tell the nurse immediately if you feel drowsy or notice weakness."
        ]}
      ],
      intents: [
        {
          id: "intro",
          checklistId: "open_id",
          tag: "Opening / ID",
          patterns: ["name and date of birth", "confirm your name", "date of birth", "dob", "my name is", "i am dr", "i'm dr", "fy2", "dim the light", "lower the light", "hello"],
          reply: "Thank you, doctor, dimming the light helps a bit. I am Claire Hughes, born 9 November 1984.",
          expression: "pain"
        },
        {
          id: "open_q",
          checklistId: "open_q",
          tag: "Open question",
          patterns: ["how this headache started", "brings you in", "what happened", "tell me more"],
          reply: "I was lifting a box of school books out of my car boot two hours ago when I suddenly felt like someone had hit me on the back of the head with a cricket bat.",
          expression: "pain"
        },
        {
          id: "thunderclap",
          checklistId: "hpc_thunderclap",
          tag: "Thunderclap Onset & Site",
          patterns: ["how quickly", "peak", "seconds", "minutes", "sudden", "where", "back of", "occipital", "out of 10", "severity", "worst"],
          reply: "It went from nothing to 10 out of 10 in a couple of seconds, right at the back of my head spreading forwards. Easily the worst headache I have ever had.",
          expression: "pain"
        },
        {
          id: "meningism",
          checklistId: "hpc_meningism",
          tag: "Meningism & Vomiting",
          patterns: ["light", "photophobia", "neck", "stiff", "nausea", "vomit", "sick"],
          reply: "Yes, the bright lights are hurting my eyes, my neck feels really stiff when I try to nod, and I was sick once in the car on the way here.",
          expression: "pain"
        },
        {
          id: "rf_neuro",
          checklistId: "rf_neuro",
          tag: "Red flag: Focal Neurology / Seizure",
          patterns: ["vision", "double vision", "diplopia", "weakness", "numb", "speech", "slurred", "fit", "seizure", "blackout", "faint", "confused"],
          reply: "No double vision, no weakness or numbness in my face or arms, my speech is normal, and I did not pass out or have a fit.",
          expression: "pain"
        },
        {
          id: "rf_inf_trauma",
          checklistId: "rf_inf_trauma",
          tag: "Red flag: Fever / Rash / Trauma",
          patterns: ["fever", "temperature", "rash", "head injury", "hit your head", "trauma", "fall", "migraine before"],
          reply: "No fever, no rash, and I definitely did not bang my head. I have never had migraines like this before.",
          expression: "pain"
        },
        {
          id: "ice_ideas",
          checklistId: "ice_ideas",
          tag: "ICE: Ideas",
          patterns: ["what do you think", "any idea", "causing this"],
          reply: "I am terrified it is a bleed on the brain or a stroke, especially because of my mum.",
          expression: "anxious"
        },
        {
          id: "ice_concerns",
          checklistId: "ice_concerns",
          tag: "ICE: Concerns",
          patterns: ["worried", "concern", "scared", "frightened", "mum", "mother"],
          reply: "My mum had a brain aneurysm in her fifties and needed major surgery. I keep thinking the same thing is happening to me.",
          expression: "anxious"
        },
        {
          id: "ice_exp",
          checklistId: "ice_exp",
          tag: "ICE: Expectations",
          patterns: ["hoping", "expect", "want us to do"],
          reply: "Please can I have something strong for the pain and a scan to check what is going on?",
          expression: "anxious"
        },
        {
          id: "pmh",
          checklistId: "bg_pmh",
          tag: "Past medical history",
          patterns: ["medical condition", "past medical", "pmh", "high blood pressure", "kidney", "polycystic", "health"],
          reply: "I was diagnosed with high blood pressure two years ago. Nothing else, no kidney problems.",
          expression: "pain"
        },
        {
          id: "dhx_allergy",
          checklistId: "bg_dhx_allergy",
          tag: "Medications & Allergies",
          patterns: ["medication", "tablets", "drugs", "dhx", "allerg", "blood thinner", "anticoagulant", "warfarin", "apixaban", "lisinopril"],
          reply: "I am prescribed lisinopril 10 mg, though I admit I forget to take it quite often. No blood thinners, and no allergies to any medicines.",
          expression: "pain"
        },
        {
          id: "fhx_shx",
          checklistId: "bg_fhx_shx",
          tag: "Family & Social history",
          patterns: ["family", "fhx", "aneurysm", "stroke", "smoke", "alcohol", "drink", "job", "work", "live"],
          reply: "My mum had a ruptured brain aneurysm at 54. I smoke about 10 cigarettes a day and drink a couple of glasses of wine at weekends. I teach Year 4 and live with my husband.",
          expression: "anxious"
        },
        {
          id: "plan_dx",
          checklistId: "plan_dx",
          tag: "Working diagnosis (SAH)",
          patterns: ["subarachnoid", "bleed", "haemorrhage", "aneurysm", "thunderclap", "rule out"],
          reply: "Thank you for taking this seriously straight away, doctor. I am really frightened, so having a clear plan helps.",
          expression: "reassured"
        },
        {
          id: "plan_ct",
          checklistId: "plan_ct",
          tag: "Urgent CT Head & LP Pathway",
          patterns: ["ct", "scan", "6 hours", "six hours", "lumbar puncture", "lp", "xanthochromia", "neurosurg", "senior", "registrar"],
          reply: "Okay, I am ready to go for the CT scan as soon as the porters are here.",
          expression: "reassured"
        },
        {
          id: "plan_support",
          checklistId: "plan_support",
          tag: "Analgesia, NBM & Safety-Netting",
          patterns: ["pain relief", "analgesia", "anti-sickness", "antiemetic", "nil by mouth", "nbm", "drowsy", "weakness", "worse", "tell the nurse", "any questions"],
          reply: "Yes please to the pain relief and anti-sickness medicine. I will not eat or drink anything, and my husband will let the nurse know immediately if I seem drowsy or worse.",
          expression: "reassured"
        }
      ],
      fallbackReplies: [
        "Sorry doctor, my head is throbbing so much it is hard to think. Could you ask me that again simply?",
        "No, nothing like that that I have noticed, doctor.",
        "I am not sure, doctor, it just hurts so badly at the back of my head."
      ],
      checklist: [
        { id: "open_id", domain: "opening", label: "Introduces self, checks ID and shows empathy for photophobia", detail: "Mrs Claire Hughes, DOB 9 November 1984." },
        { id: "open_q", domain: "opening", label: "Asks an open question about onset", detail: "Sudden onset while lifting a box 2 hours ago." },
        { id: "hpc_thunderclap", domain: "hpc", label: "Identifies thunderclap onset (< 1 minute to peak) and occipital site", detail: "10/10 peak within seconds, 'hit with a bat' at occiput." },
        { id: "hpc_meningism", domain: "hpc", label: "Asks about photophobia, neck stiffness and vomiting", detail: "Photophobia, stiff neck and one episode of vomiting." },
        { id: "rf_neuro", domain: "red_flags", label: "Screens for focal neurology, diplopia and seizures", detail: "No focal weakness, diplopia, speech change or seizure." },
        { id: "rf_inf_trauma", domain: "red_flags", label: "Screens for fever, rash and head trauma", detail: "Afebrile, no rash, no head trauma." },
        { id: "ice_ideas", domain: "ice", label: "Explores Ideas", detail: "Suspects a brain bleed or stroke." },
        { id: "ice_concerns", domain: "ice", label: "Explores Concerns", detail: "Frightened because her mother had a ruptured brain aneurysm." },
        { id: "ice_exp", domain: "ice", label: "Explores Expectations", detail: "Wants urgent pain relief and a brain scan." },
        { id: "bg_pmh", domain: "background", label: "Past medical history (hypertension / ADPKD risk)", detail: "Hypertension diagnosed 2 years ago." },
        { id: "bg_dhx_allergy", domain: "background", label: "Drug history (adherence, anticoagulants) and allergies", detail: "Lisinopril 10 mg (poor adherence); no anticoagulants; NKDA." },
        { id: "bg_fhx_shx", domain: "background", label: "Family history of aneurysm and smoking history", detail: "Mother had ruptured aneurysm at 54; smokes 10/day." },
        { id: "ex_neuro", domain: "exam", label: "Performs GCS and focused neurological exam", detail: "GCS 15, mild neck stiffness, no focal deficit or CN III palsy." },
        { id: "ex_fundi", domain: "exam", label: "Checks fundoscopy", detail: "No papilloedema." },
        { id: "ex_skin", domain: "exam", label: "Checks temperature and skin for meningococcal rash", detail: "Afebrile 36.8 C, no petechial rash." },
        { id: "ex_bm", domain: "exam", label: "Checks capillary glucose and IV access / bloods", detail: "BM 5.4 mmol/L; IV access and baseline bloods." },
        { id: "plan_dx", domain: "plan", label: "Explains suspected subarachnoid haemorrhage clearly", detail: "Plain-English explanation of ruling out a bleed around the brain." },
        { id: "plan_ct", domain: "plan", label: "Arranges immediate non-contrast CT head (< 6 h) and senior review", detail: "NICE NG228: urgent CT head within 6 hours; if negative after > 6 h, LP >= 12 hours for xanthochromia." },
        { id: "plan_support", domain: "plan", label: "Analgesia, antiemetic, NBM and deterioration safety-netting", detail: "IV analgesia/antiemetic, keep NBM, alert staff if drowsiness/weakness." }
      ],
      pearls: [
        "NICE NG228 (2022): a thunderclap headache (peaking in seconds to 1 minute) is a red flag for aneurysmal subarachnoid haemorrhage (aSAH). Do not rule out SAH solely because the patient is alert or has no focal neurology.",
        "Arrange an urgent non-contrast CT head. If performed within 6 hours of symptom onset and reported negative by an appropriate radiologist, do not routinely offer a lumbar puncture (consider alternative diagnoses).",
        "If CT head is done more than 6 hours after onset and is negative, consider a lumbar puncture at least 12 hours after symptom onset to check for xanthochromia (bilirubin spectrophotometry).",
        "Senior clinician review flag: confirm urgent escalation to senior A&E doctor and neurosurgery if SAH is confirmed (nimodipine 60 mg 4-hourly and neurosurgical transfer)."
      ]
    },

    /* =====================================================================
       STATION 4: PRE-OPERATIVE ANAESTHETIC ASSESSMENT (PRE-OP CLINIC)
       ===================================================================== */
    {
      id: "preop-assessment",
      title: "Pre-Operative Anaesthetic Assessment",
      subtitle: "Elective Laparoscopic Cholecystectomy",
      specialty: "Anaesthetics",
      setting: "Pre-Op Assessment Clinic",
      difficulty: "Anaesthetics Focus",
      durationSec: 480,
      candidateRole: "FY2 doctor in Pre-Op Clinic",
      patient: {
        name: "Mr Robert Clarke",
        firstName: "Robert",
        age: 66,
        dob: "3 June 1960",
        sex: "male",
        voicePitch: 0.88,
        avatar: {
          skin: "#E6C1A6",
          hair: "#9AA3AE",
          hairStyle: "short-grey",
          shirt: "#3B556E",
          glasses: true,
          defaultExpression: "calm"
        }
      },
      briefing: "You are the FY2 doctor in the Pre-Operative Assessment Clinic. Mr Robert Clarke, a 66-year-old retired bus driver, is booked for an elective laparoscopic cholecystectomy next week. Take a focused anaesthetic pre-operative history (comorbidities, functional capacity, airway/OSA risk, previous anaesthetics, medications and allergies), perform focused checks, and explain fasting, medication instructions and the anaesthetic plan.",
      openingLine: "Morning doctor. I am here for my pre-op check before my gallbladder operation next Tuesday.",
      observations: {
        rr: { val: "15 /min", abnormal: false },
        spo2: { val: "96% on air", abnormal: false },
        bp: { val: "144/84 mmHg", abnormal: false },
        hr: { val: "72 bpm", abnormal: false },
        temp: { val: "36.5 C", abnormal: false },
        acvpu: { val: "Alert (BMI 33)", abnormal: true },
        news2: 0,
        news2Band: "Low (NEWS2 0)"
      },
      exams: [
        {
          id: "ex-airway",
          title: "Airway and Dental Assessment",
          subtitle: "Mallampati, mouth opening, TMD, neck and teeth",
          checklistId: "ex_airway",
          finding: "Mallampati class 3, mouth opening > 3 cm, thyromental distance 6.5 cm, full neck flexion/extension, jaw protrusion normal. Loose upper right incisor noted (document and warn of dental injury risk).",
          abnormal: true
        },
        {
          id: "ex-cardio",
          title: "Cardiorespiratory Examination",
          subtitle: "Heart sounds, chest and ankles",
          checklistId: "ex_cardio",
          finding: "Heart sounds S1 and S2 normal, no murmurs. Chest clear bilaterally. No peripheral oedema.",
          abnormal: false
        },
        {
          id: "ex-ecg",
          title: "Pre-Op 12-Lead ECG",
          subtitle: "NICE NG45 pre-op ECG check",
          checklistId: "ex_ecg",
          finding: "Normal sinus rhythm at 72 bpm. Normal axis, normal PR and QTc intervals, no ischaemic changes.",
          abnormal: false
        },
        {
          id: "ex-bloods",
          title: "Pre-Op Bloods and HbA1c",
          subtitle: "FBC, U&Es and glycaemic control",
          checklistId: "ex_bloods",
          finding: "Hb 138 g/L, eGFR 74 mL/min/1.73m2, K+ 4.4 mmol/L. HbA1c 56 mmol/mol (below CPOC 69 mmol/mol threshold for elective surgery).",
          abnormal: false
        }
      ],
      quickPrompts: [
        { group: "Opening", items: [
          "Hello, I am the FY2 doctor. Could you confirm your full name and date of birth?",
          "Have you had any operations or general anaesthetics before, and how did they go?"
        ]},
        { group: "Anaesthetic History", items: [
          "Do you snore loudly, stop breathing in your sleep or feel sleepy during the day?",
          "Do you have any reflux, loose teeth, crowns or dentures?",
          "How far can you walk on the flat or up stairs without stopping?"
        ]},
        { group: "Red Flags", items: [
          "Has anyone in your family ever had a severe reaction to an anaesthetic?",
          "Have you had any chest pain, fainting or ankle swelling?"
        ]},
        { group: "ICE", items: [
          "Is there anything in particular you are worried about with the anaesthetic?",
          "What would you like to know about the day of surgery?"
        ]},
        { group: "Background", items: [
          "What medical conditions do you have, and what regular medications do you take?",
          "Do you have any allergies to medicines or latex?"
        ]},
        { group: "Plan", items: [
          "Please fast for 6 hours from food and milk, and 2 hours from clear fluids. Hold your ramipril on the morning of surgery, and we will give anti-sickness medicines and use latex-free equipment.",
          "We will monitor your anaesthetic depth closely so you stay safely asleep, and we have noted your loose tooth. Do you have any questions?"
        ]}
      ],
      intents: [
        {
          id: "intro",
          checklistId: "open_id",
          tag: "Opening / ID",
          patterns: ["name and date of birth", "confirm your name", "date of birth", "dob", "my name is", "i am dr", "i'm dr", "fy2", "hello", "good morning"],
          reply: "Hello doctor. I am Robert Clarke, born 3 June 1960.",
          expression: "calm"
        },
        {
          id: "prev_anaes",
          checklistId: "hpc_prev_anaes",
          tag: "Previous Anaesthetics & PONV",
          patterns: ["previous anaesthetic", "operations before", "surgery before", "general anaesthetic", "how did it go", "sick after", "ponv", "nausea"],
          reply: "I had a hernia repair about ten years ago. I woke up fine, but I was horribly sick for hours afterwards, vomiting repeatedly. That really put me off anaesthetics.",
          expression: "anxious"
        },
        {
          id: "osa",
          checklistId: "hpc_osa",
          tag: "OSA / Sleep Apnoea Screen",
          patterns: ["snore", "snoring", "sleep apnoea", "osa", "stop breathing", "daytime sleepiness", "tired during the day", "stop-bang", "stop bang"],
          reply: "My wife says I snore very loudly and sometimes gasp or pause breathing in my sleep. I do often nod off in my armchair in the afternoon.",
          expression: "calm"
        },
        {
          id: "airway_reflux",
          checklistId: "hpc_airway_reflux",
          tag: "Teeth & Reflux",
          patterns: ["teeth", "loose tooth", "dentures", "crowns", "caps", "reflux", "heartburn", "acid", "neck"],
          reply: "Yes, my upper right front tooth has been a bit wobbly for a few months, no dentures. I get mild heartburn only after a big spicy meal, nothing regular.",
          expression: "calm"
        },
        {
          id: "functional",
          checklistId: "hpc_functional",
          tag: "Functional Capacity (METs)",
          patterns: ["walk", "stairs", "exercise", "mets", "how far", "breathless on exertion", "active"],
          reply: "I can walk comfortably for 20 minutes on the flat and climb two flights of stairs at home without getting chest pain or having to stop.",
          expression: "calm"
        },
        {
          id: "rf_mh",
          checklistId: "rf_mh",
          tag: "Red flag: Family Anaesthetic Reaction",
          patterns: ["family", "malignant hyperthermia", "reaction to anaesthetic", "suxamethonium", "severe reaction", "fhx"],
          reply: "No, nobody in my family has ever had a bad reaction to an anaesthetic.",
          expression: "calm"
        },
        {
          id: "rf_cardiac",
          checklistId: "rf_cardiac",
          tag: "Red flag: Unstable Cardiac Symptoms",
          patterns: ["chest pain", "palpitation", "faint", "blackout", "ankle swelling", "orthopnoea", "stroke"],
          reply: "No chest pain, no fainting spells, and no swollen ankles.",
          expression: "calm"
        },
        {
          id: "ice_concerns",
          checklistId: "ice_concerns",
          tag: "ICE: Concerns",
          patterns: ["worried", "concern", "scared", "anxious", "frightened", "waking up", "awareness"],
          reply: "To be honest, doctor, I am worried about two things: being terribly sick afterwards like last time, and the thought of waking up halfway through the operation.",
          expression: "anxious"
        },
        {
          id: "ice_exp",
          checklistId: "ice_exp",
          tag: "ICE: Expectations",
          patterns: ["hoping", "expect", "like to know", "questions about the day"],
          reply: "I just want to know which of my tablets to take on the morning, when to stop eating, and that I will be kept safely asleep.",
          expression: "calm"
        },
        {
          id: "pmh",
          checklistId: "bg_pmh",
          tag: "Comorbidities",
          patterns: ["medical condition", "past medical", "pmh", "diabetes", "blood pressure", "asthma", "copd", "kidney"],
          reply: "I have high blood pressure and type 2 diabetes, both controlled with tablets. No asthma or COPD.",
          expression: "calm"
        },
        {
          id: "dhx",
          checklistId: "bg_dhx",
          tag: "Drug History",
          patterns: ["medication", "tablets", "drugs", "dhx", "metformin", "ramipril", "blood thinner", "anticoagulant", "insulin"],
          reply: "I take metformin 1 g twice a day, ramipril 10 mg in the morning, and atorvastatin 20 mg at night. No insulin and no blood thinners.",
          expression: "calm"
        },
        {
          id: "allergies",
          checklistId: "bg_allergies",
          tag: "Allergies (Latex & Codeine)",
          patterns: ["allerg", "latex", "react to", "nkda", "codeine"],
          reply: "Yes, I am allergic to latex, it gives me an itchy red rash on my skin. And codeine makes me feel awful and very constipated.",
          expression: "calm"
        },
        {
          id: "shx",
          checklistId: "bg_shx",
          tag: "Social History",
          patterns: ["smoke", "alcohol", "drink", "live", "home", "wife", "retired"],
          reply: "I gave up smoking 15 years ago. I have maybe six units of alcohol a week. I live with my wife who can pick me up after surgery.",
          expression: "calm"
        },
        {
          id: "plan_fasting",
          checklistId: "plan_fasting",
          tag: "Fasting Rules (6h / 2h)",
          patterns: ["fast", "nil by mouth", "6 hours", "six hours", "2 hours", "two hours", "clear fluid", "stop eating", "water"],
          reply: "Six hours for food and milk, and clear water up to two hours before. That is easy to remember, thank you.",
          expression: "reassured"
        },
        {
          id: "plan_meds",
          checklistId: "plan_meds",
          tag: "Perioperative Medications",
          patterns: ["ramipril", "hold", "omit", "metformin", "morning of surgery", "atorvastatin", "blood pressure tablet"],
          reply: "Okay, I will skip my morning ramipril on the day of surgery and follow the written sheet for my metformin.",
          expression: "reassured"
        },
        {
          id: "plan_anaes",
          checklistId: "plan_anaes",
          tag: "Anaesthetic Plan, PONV, Latex & Risks",
          patterns: ["anti-sickness", "antiemetic", "ondansetron", "dexamethasone", "tiva", "latex-free", "latex free", "loose tooth", "dental", "monitor", "asleep", "osa", "sleep apnoea", "intubat"],
          reply: "That puts my mind at rest, doctor. Knowing you will give anti-sickness medicine proactively, keep the theatre latex-free, look after my wobbly tooth and monitor me closely the whole time is very reassuring.",
          expression: "reassured"
        }
      ],
      fallbackReplies: [
        "Sorry doctor, I did not quite catch that. Could you ask me another way?",
        "Nothing like that that I know of, doctor.",
        "I am not sure about that one, doctor, is it something for the day of surgery?"
      ],
      checklist: [
        { id: "open_id", domain: "opening", label: "Introduces self, role and confirms name and DOB", detail: "Mr Robert Clarke, DOB 3 June 1960." },
        { id: "hpc_prev_anaes", domain: "hpc", label: "Asks about previous anaesthetics and complications", detail: "Hernia repair 10 years ago with severe PONV." },
        { id: "hpc_osa", domain: "hpc", label: "Screens for obstructive sleep apnoea (STOP-BANG risk)", detail: "Loud snoring, witnessed apnoeas, daytime sleepiness, BMI 33, HTN, male, age > 50." },
        { id: "hpc_airway_reflux", domain: "hpc", label: "Checks dentition and gastro-oesophageal reflux", detail: "Loose upper right incisor; occasional post-prandial heartburn." },
        { id: "hpc_functional", domain: "hpc", label: "Assesses functional capacity (METs >= 4)", detail: "Walks 20 minutes flat and 2 flights of stairs comfortably." },
        { id: "rf_mh", domain: "red_flags", label: "Screens for family history of anaesthetic reactions (MH / suxamethonium apnoea)", detail: "No family history of anaesthetic reactions." },
        { id: "rf_cardiac", domain: "red_flags", label: "Screens out unstable cardiac symptoms", detail: "No chest pain, syncope or heart failure symptoms." },
        { id: "ice_concerns", domain: "ice", label: "Explores Concerns", detail: "Worried about severe PONV and accidental awareness." },
        { id: "ice_exp", domain: "ice", label: "Explores Expectations", detail: "Wants clear fasting and medication instructions." },
        { id: "bg_pmh", domain: "background", label: "Identifies comorbidities (HTN, T2DM)", detail: "Hypertension and diet/tablet-controlled type 2 diabetes." },
        { id: "bg_dhx", domain: "background", label: "Full drug history including anticoagulants", detail: "Metformin 1 g BD, ramipril 10 mg OD, atorvastatin 20 mg ON; no anticoagulants." },
        { id: "bg_allergies", domain: "background", label: "Identifies allergies including latex", detail: "Latex allergy (rash) and codeine intolerance." },
        { id: "bg_shx", domain: "background", label: "Social history (smoking, alcohol, home support)", detail: "Ex-smoker (15 years), 6 units/week, lives with wife." },
        { id: "ex_airway", domain: "exam", label: "Performs structured airway and dental exam", detail: "Mallampati 3, loose upper right incisor documented." },
        { id: "ex_cardio", domain: "exam", label: "Performs cardiorespiratory exam", detail: "Clear chest, normal heart sounds." },
        { id: "ex_ecg", domain: "exam", label: "Reviews pre-op 12-lead ECG", detail: "Normal sinus rhythm 72 bpm." },
        { id: "ex_bloods", domain: "exam", label: "Reviews pre-op bloods and HbA1c", detail: "Hb 138 g/L, eGFR 74, HbA1c 56 mmol/mol." },
        { id: "plan_fasting", domain: "plan", label: "Explains AoA / ESAIC fasting rules (6 h solids/milk, 2 h clear fluids)", detail: "Clear, practical fasting guidance." },
        { id: "plan_meds", domain: "plan", label: "Gives clear perioperative medication instructions", detail: "Hold ramipril on morning of surgery (intraoperative hypotension risk); metformin per CPOC / local trust protocol." },
        { id: "plan_anaes", domain: "plan", label: "Addresses PONV prophylaxis, latex-free theatre, loose tooth, OSA and awareness reassurance", detail: "Dual antiemetics / TIVA option, latex-free list, dental risk warning, continuous monitoring." }
      ],
      pearls: [
        "CPOC Perioperative Care of People with Diabetes (2023): elective surgery can proceed safely if HbA1c is < 69 mmol/mol. Metformin can usually be continued if eGFR > 60 and only one meal is missed (avoiding contrast); always check local trust drug-holding policy.",
        "ACE inhibitors (such as ramipril) are commonly omitted on the morning of surgery to reduce refractory intraoperative hypotension.",
        "Standard UK adult elective fasting (AoA / ESAIC): 6 hours for solid food and milk, 2 hours for clear fluids (water). Encourage clear fluids up to 2 hours pre-op.",
        "Anaesthetist review flag: confirm ASA grading (II vs III with probable OSA and BMI 33) and post-op monitoring plan with the responsible anaesthetist."
      ]
    },

    /* =====================================================================
       STATION 5: NEW-ONSET PALPITATIONS & WEIGHT LOSS (GP - THYROTOXICOSIS / AF)
       ===================================================================== */
    {
      id: "palpitations-thyroid",
      title: "Palpitations and Weight Loss",
      subtitle: "Suspected Thyrotoxicosis with Atrial Fibrillation",
      specialty: "Endocrinology / Cardiology",
      setting: "GP Surgery",
      difficulty: "Integrated UKMLA",
      durationSec: 480,
      candidateRole: "FY2 doctor in General Practice",
      patient: {
        name: "Ms Sophie Turner",
        firstName: "Sophie",
        age: 37,
        dob: "18 May 1989",
        sex: "female",
        voicePitch: 1.06,
        avatar: {
          skin: "#F2D2BD",
          hair: "#C48A3B",
          hairStyle: "shoulder",
          shirt: "#1D6F8A",
          glasses: false,
          defaultExpression: "anxious"
        }
      },
      briefing: "You are the FY2 doctor in a GP surgery. Ms Sophie Turner, a 37-year-old project manager, has booked an appointment because her heart keeps racing and she feels wired and exhausted. Take a focused history, review her observations, focused exam and 12-lead ECG, and explain your working diagnosis and next steps.",
      openingLine: "Hi doctor. My heart has been fluttering and racing on and off for two months, and I just feel constantly wired and knackered.",
      observations: {
        rr: { val: "16 /min", abnormal: false },
        spo2: { val: "99% on air", abnormal: false },
        bp: { val: "138/76 mmHg", abnormal: false },
        hr: { val: "112 bpm (irreg)", abnormal: true },
        temp: { val: "37.1 C", abnormal: false },
        acvpu: { val: "Alert", abnormal: false },
        news2: 2,
        news2Band: "Low (NEWS2 2)"
      },
      exams: [
        {
          id: "ex-pulse",
          title: "Pulse and Cardiovascular Exam",
          subtitle: "Rate, rhythm, heart sounds and chest",
          checklistId: "ex_pulse",
          finding: "Radial pulse 112 bpm, irregularly irregular. BP 138/76 mmHg. Heart sounds S1 and S2 normal with no murmurs. Chest clear, no peripheral oedema.",
          abnormal: true
        },
        {
          id: "ex-thyroid",
          title: "Thyroid, Hands and Eye Exam",
          subtitle: "Tremor, palms, neck palpation and orbit",
          checklistId: "ex_thyroid",
          finding: "Fine resting tremor of outstretched hands, warm sweaty palms. Smooth, non-tender diffuse thyroid enlargement moving on swallowing, no retrosternal extension. Mild lid lag; no proptosis, eye pain or diplopia.",
          abnormal: true
        },
        {
          id: "ex-ecg",
          title: "12-Lead ECG",
          subtitle: "In-surgery rhythm confirmation",
          checklistId: "ex_ecg",
          finding: "Atrial fibrillation with ventricular rate 112 bpm. Absent P waves, irregularly irregular R-R intervals, narrow QRS complexes, no ischaemic ST changes.",
          abnormal: true
        },
        {
          id: "ex-bloods",
          title: "Urgent Blood Tests Plan",
          subtitle: "TFTs, TRAb and baseline FBC/LFTs",
          checklistId: "ex_bloods",
          finding: "Bloods booked today: TSH, free T4, free T3, TSH-receptor antibodies (TRAb), plus baseline FBC, U&Es and LFTs prior to any antithyroid medication.",
          abnormal: false
        }
      ],
      quickPrompts: [
        { group: "Opening", items: [
          "Hello, I am the FY2 doctor. Can you confirm your full name and date of birth?",
          "Tell me more about these episodes of your heart racing."
        ]},
        { group: "History", items: [
          "Does your heartbeat feel regular or irregular, and how long do episodes last?",
          "Have you noticed any weight loss, appetite changes, feeling hot or shaky hands?",
          "Have your bowels, periods or eyes changed at all?"
        ]},
        { group: "Red Flags", items: [
          "Have you had any chest pain, fainting, dizziness or severe shortness of breath?",
          "Have you had any eye pain, double vision or neck swelling causing difficulty swallowing?"
        ]},
        { group: "ICE", items: [
          "What do you think might be causing this, and what worries you most?",
          "What were you hoping we could check today?"
        ]},
        { group: "Background", items: [
          "Do you take any regular medications, over-the-counter supplements or have any allergies?",
          "Does anyone in your family have thyroid or heart problems? How much caffeine or alcohol do you have?"
        ]},
        { group: "Plan", items: [
          "Your ECG shows atrial fibrillation and your symptoms point to an overactive thyroid, so we will check urgent thyroid blood tests and start a beta blocker like propranolol to calm your heart rate.",
          "We will refer you to endocrinology, assess stroke risk, and please go to A&E or call 999 if you get chest pain, fainting or severe breathlessness."
        ]}
      ],
      intents: [
        {
          id: "intro",
          checklistId: "open_id",
          tag: "Opening / ID",
          patterns: ["name and date of birth", "confirm your name", "date of birth", "dob", "my name is", "i am dr", "i'm dr", "fy2", "hello"],
          reply: "Hi doctor. I am Sophie Turner, born 18 May 1989.",
          expression: "anxious"
        },
        {
          id: "open_q",
          checklistId: "open_q",
          tag: "Open question",
          patterns: ["tell me more", "brings you in", "what has been happening", "racing", "episodes"],
          reply: "For the past two months I keep noticing my heart fluttering and thumping in my chest, even when I am just sitting at my desk. I am also exhausted yet cannot sleep properly.",
          expression: "anxious"
        },
        {
          id: "palp_char",
          checklistId: "hpc_palp",
          tag: "Palpitation Character",
          patterns: ["regular", "irregular", "tap it out", "how fast", "how long", "start", "stop", "pattern"],
          reply: "It feels fast and all over the place, definitely irregular, like a bird fluttering. Sometimes it lasts a few hours and today it feels like it has been going all morning.",
          expression: "anxious"
        },
        {
          id: "thyroid_sx",
          checklistId: "hpc_thyroid",
          tag: "Thyrotoxic Symptoms",
          patterns: ["weight loss", "lost weight", "appetite", "eating", "hot", "heat", "sweat", "shaky", "tremor", "hands"],
          reply: "Actually yes, I have lost about five kilos over two months even though I am eating more than usual. I feel boiling hot when my colleagues are in jumpers, and my hands have a slight shake when I hold my mug.",
          expression: "calm"
        },
        {
          id: "bowel_periods",
          checklistId: "hpc_bowel_periods",
          tag: "Bowels, Periods & Pregnancy",
          patterns: ["bowel", "diarrhoea", "stool", "period", "menstru", "pregnant", "pregnancy", "lmp"],
          reply: "My bowels have been looser, going three times a day. My periods have become much lighter and further apart. Definitely not pregnant, my last period was three weeks ago and a home test was negative.",
          expression: "calm"
        },
        {
          id: "rf_cardiac",
          checklistId: "rf_cardiac",
          tag: "Red flag: Cardiac Syncope / Chest Pain",
          patterns: ["chest pain", "faint", "blackout", "syncope", "dizzy", "short of breath", "breathless"],
          reply: "No chest pain and I have not fainted or felt like passing out. Just slightly puffier going up stairs.",
          expression: "calm"
        },
        {
          id: "rf_eye_neck",
          checklistId: "rf_eye_neck",
          tag: "Red flag: Thyroid Eye / Compressive",
          patterns: ["eye pain", "double vision", "diplopia", "bulging", "gritty", "swallow", "neck lump", "hoarse", "voice"],
          reply: "No eye pain or double vision, and no trouble swallowing or voice changes, though my neck felt slightly fuller when I wore a necklace last week.",
          expression: "calm"
        },
        {
          id: "ice_ideas",
          checklistId: "ice_ideas",
          tag: "ICE: Ideas & Concerns",
          patterns: ["what do you think", "worried", "concern", "burnout", "anxiety", "stress"],
          reply: "I thought I was just burning out with anxiety from work, or maybe there is something seriously wrong with my heart.",
          expression: "anxious"
        },
        {
          id: "ice_exp",
          checklistId: "ice_exp",
          tag: "ICE: Expectations",
          patterns: ["hoping", "expect", "want us to do", "check today"],
          reply: "I was hoping for a heart trace and blood tests so I know whether this is physical or stress.",
          expression: "calm"
        },
        {
          id: "pmh_dhx_allergy",
          checklistId: "bg_dhx_allergy",
          tag: "PMH, Meds & Allergies",
          patterns: ["medical condition", "past medical", "pmh", "asthma", "medication", "tablets", "supplements", "herbal", "allerg", "nkda"],
          reply: "I am normally fit and well with no asthma or heart problems. I do not take any regular medications or herbal supplements, and I have no known drug allergies.",
          expression: "calm"
        },
        {
          id: "fhx_shx",
          checklistId: "bg_fhx_shx",
          tag: "Family & Social (Caffeine / Smoking)",
          patterns: ["family", "fhx", "sister", "thyroid", "caffeine", "coffee", "energy drink", "smoke", "alcohol", "recreational"],
          reply: "My older sister has an underactive thyroid and takes levothyroxine. I drink two coffees a day, no energy drinks, I do not smoke, and I rarely drink alcohol.",
          expression: "calm"
        },
        {
          id: "plan_dx",
          checklistId: "plan_dx",
          tag: "Working Diagnosis (Thyrotoxicosis + AF)",
          patterns: ["overactive thyroid", "hyperthyroid", "thyrotoxic", "graves", "atrial fibrillation", "af", "irregular heartbeat"],
          reply: "Oh, an overactive thyroid! That explains why I feel hot, shaky and my heart is racing all at once. I am actually relieved it is something treatable.",
          expression: "reassured"
        },
        {
          id: "plan_tx",
          checklistId: "plan_tx",
          tag: "Tests, Beta Blocker & Endocrinology Plan",
          patterns: ["tft", "thyroid blood", "beta blocker", "propranolol", "rate control", "endocrinolog", "carbimazole", "anticoagul", "chad", "stroke risk"],
          reply: "Starting a beta blocker to calm my heart rate while we wait for the thyroid blood results and endocrinology plan makes complete sense.",
          expression: "reassured"
        },
        {
          id: "plan_safety",
          checklistId: "plan_safety",
          tag: "Safety-netting",
          patterns: ["chest pain", "faint", "999", "a&e", "breathless", "fever", "sore throat", "mouth ulcer", "safety net", "any questions", "make sense"],
          reply: "I will definitely go straight to A&E or call 999 if I get chest pain, feel faint or severely breathless. Thank you for explaining everything so clearly, doctor.",
          expression: "reassured"
        }
      ],
      fallbackReplies: [
        "Sorry doctor, my mind is racing a bit today. Could you ask me that another way?",
        "I have not noticed anything like that, doctor.",
        "I am not sure about that one, doctor."
      ],
      checklist: [
        { id: "open_id", domain: "opening", label: "Introduces self, role and confirms name and DOB", detail: "Ms Sophie Turner, DOB 18 May 1989." },
        { id: "open_q", domain: "opening", label: "Uses an open opening question", detail: "2 months of intermittent fluttering/racing heart and exhaustion." },
        { id: "hpc_palp", domain: "hpc", label: "Characterises palpitations (fast, irregular, duration)", detail: "Fast, irregularly irregular fluttering lasting hours." },
        { id: "hpc_thyroid", domain: "hpc", label: "Elicits classic thyrotoxic symptoms", detail: "5 kg weight loss with increased appetite, heat intolerance, fine tremor." },
        { id: "hpc_bowel_periods", domain: "hpc", label: "Checks bowels, periods and pregnancy status", detail: "Looser stools, lighter irregular periods, not pregnant." },
        { id: "rf_cardiac", domain: "red_flags", label: "Screens cardiac red flags (chest pain, syncope, severe dyspnoea)", detail: "No chest pain or syncope." },
        { id: "rf_eye_neck", domain: "red_flags", label: "Screens thyroid eye disease and compressive neck symptoms", detail: "No eye pain, diplopia, dysphagia or stridor." },
        { id: "ice_ideas", domain: "ice", label: "Explores Ideas and Concerns", detail: "Worried about anxiety/burnout or serious heart disease." },
        { id: "ice_exp", domain: "ice", label: "Explores Expectations", detail: "Hoping for an ECG and blood tests." },
        { id: "bg_dhx_allergy", domain: "background", label: "Checks PMH (including asthma), meds, supplements and allergies", detail: "No asthma, no regular/herbal meds, NKDA." },
        { id: "bg_fhx_shx", domain: "background", label: "Family history of autoimmune thyroid disease and stimulants", detail: "Sister has hypothyroidism; 2 coffees/day, non-smoker." },
        { id: "ex_pulse", domain: "exam", label: "Performs pulse and cardiovascular exam", detail: "Irregularly irregular pulse 112 bpm, clear chest." },
        { id: "ex_thyroid", domain: "exam", label: "Performs thyroid, hands and eye exam", detail: "Fine tremor, warm palms, smooth diffuse goitre, mild lid lag." },
        { id: "ex_ecg", domain: "exam", label: "Reviews 12-lead ECG", detail: "Atrial fibrillation at 112 bpm, narrow QRS." },
        { id: "ex_bloods", domain: "exam", label: "Requests TFTs, TRAb and baseline FBC/LFTs", detail: "TSH, free T4/T3, TRAb, FBC and LFTs." },
        { id: "plan_dx", domain: "plan", label: "Explains suspected hyperthyroidism causing AF clearly", detail: "Connects thyroid overactivity to irregular fast heartbeat." },
        { id: "plan_tx", domain: "plan", label: "Outlines NICE NG145 / NG196 management", detail: "Urgent TFTs, beta blocker (propranolol, no asthma), CHA2DS2-VASc stroke-risk assessment, endocrinology referral." },
        { id: "plan_safety", domain: "plan", label: "Safety-netting for cardiac deterioration (and carbimazole agranulocytosis if mentioned)", detail: "A&E / 999 for chest pain, syncope, severe dyspnoea or thyroid storm symptoms." }
      ],
      pearls: [
        "NICE NG145 (Thyroid disease): measure TSH, free T4 and free T3; check TSH-receptor antibodies (TRAb) to confirm Graves' disease, and baseline FBC and LFTs before starting antithyroid drugs.",
        "Offer a non-selective beta blocker (e.g. propranolol) for rapid adrenergic symptom and heart-rate control unless contraindicated (always check for asthma).",
        "NICE NG196 (Atrial fibrillation): assess stroke risk formally (CHA2DS2-VASc) and bleeding risk (ORBIT) when AF is newly diagnosed; refer to endocrinology for definitive antithyroid management (carbimazole requires counselling on agranulocytosis: stop and get urgent FBC if sore throat, mouth ulcers or fever).",
        "Senior clinician review flag: confirm local threshold for same-day medical assessment vs urgent GP/endocrinology pathway for stable AF at 112 bpm."
      ]
    }
  ];

  global.OSCE_CASES = {
    DOMAINS: DOMAINS,
    STATIONS: STATIONS
  };
})(window);
