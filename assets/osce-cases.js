/* The Physio Lab: Interactive OSCE Stations Case Library
   15 UK Finals / UKMLA / Foundation OSCE stations verified against UK guidelines:
   1. Acute Chest Pain (A&E, Suspected NSTEMI / ACS) - NICE NG185, CG95
   2. Shortness of Breath & Wheeze (GP, Uncontrolled Asthma) - BTS/SIGN & NICE NG245 (2024)
   3. Acute Headache (A&E, Thunderclap / Suspected SAH) - NICE NG228 (2022)
   4. Pre-Operative Anaesthetic Assessment (Pre-Op Clinic) - CPOC (2023), AoA
   5. New-Onset Palpitations & Weight Loss (GP, Thyrotoxicosis / AF) - NICE NG145, NG196
   6. Spinal Anaesthesia Consent for Elective Caesarean Section (Obstetric Anaesthetics) - OAA / Labour Pains, AoA, Montgomery
   7. Acute Confusion / Delirium - Collateral History (Medical Ward) - NICE CG103
   8. Breaking Bad News: New Diagnosis of Heart Failure (Ward / Clinic, SPIKES) - NICE NG106
   9. Post-Operative Calf Swelling & Pleuritic Chest Pain (Surgical Ward, Suspected DVT/PE) - NICE NG158
   10. Acute Lower Abdominal Pain & Missed Period (A&E, Suspected Ectopic Pregnancy) - NICE NG126
   11. Difficult Airway & General Anaesthesia Pre-Op Plan (Pre-Op Clinic) - DAS (2015 / 2020 ATI), AoA
   12. Acute Back Pain & Cauda Equina Red Flags (A&E Majors) - GIRFT CES Pathway (2023), NICE NG59
   13. Paediatric Fever & Non-Blanching Rash: Worried Parent (A&E Paeds) - NICE NG143, NICE NG240 (2024)
   14. ReSPECT & DNACPR Discussion (Medical Ward) - RCUK ReSPECT, GMC End of Life Care
   15. Medication Error & Duty of Candour (Medical Ward) - GMC Duty of Candour, CQC Regulation 20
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
      filterCategory: "ae",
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
          patterns: ["brings you in", "what happened", "what has been happening", "tell me more", "how can i help", "what's going on", "whats going on", "been going on", "what is going on", "what brings you", "what can i do for you"],
          reply: "I was at work checking pallets about an hour and a half ago when this heavy, tight pain started right in the middle of my chest. I sat down hoping it would pass, but it just stayed there and made me feel sweaty and sick.",
          expression: "pain"
        },
        {
          id: "site_rad",
          checklistId: "hpc_site_rad",
          tag: "Site & Radiation",
          patterns: ["where is the pain", "where exactly", "point to", "radiat", "spread", "go anywhere", "jaw", "left arm", "shoulder", "move anywhere", "travel anywhere", "where it hurts", "where does it hurt", "show me where", "whereabouts", "into your neck", "down your arm", "down the arm"],
          reply: "It is right in the centre of my chest, behind my breastbone. It has been creeping up into my jaw and down the inside of my left arm.",
          expression: "pain"
        },
        {
          id: "onset_timing",
          checklistId: "hpc_onset",
          tag: "Onset & Timing",
          patterns: ["when did it start", "how long", "sudden", "gradual", "come and go", "constant", "started", "before", "come on", "came on", "began", "kick off", "kicked off", "first come on"],
          reply: "It came on fairly quickly about 90 minutes ago while I was walking around the warehouse. It has been constant since then. Looking back, I have had a milder tightness walking uphill over the last month that went away when I rested.",
          expression: "pain"
        },
        {
          id: "char_sev",
          checklistId: "hpc_char_sev",
          tag: "Character & Severity",
          patterns: ["feel like", "describe the pain", "crushing", "sharp", "dull", "heavy", "tight", "out of 10", "out of ten", "severity", "how bad", "scale", "feels like", "describe what"],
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
          patterns: ["breathe in", "pleuritic", "coughing up blood", "haemoptysis", "calf", "leg swelling", "long flight", "surgery recently", "clot", "calves", "swollen legs", "swelling in your legs"],
          reply: "No, taking a deep breath does not make it sharper. No coughing up blood, no swollen calves, and no recent flights or operations.",
          expression: "pain"
        },
        {
          id: "ice_ideas",
          checklistId: "ice_ideas",
          tag: "ICE: Ideas",
          patterns: ["what do you think", "any idea", "thoughts on what", "causing this", "any thoughts", "might be going on", "crossed your mind"],
          reply: "To be honest, doctor, I think it is my heart. It feels far too serious to just be indigestion.",
          expression: "anxious"
        },
        {
          id: "ice_concerns",
          checklistId: "ice_concerns",
          tag: "ICE: Concerns",
          patterns: ["worried", "concern", "scared", "frightened", "anxious", "fear", "playing on your mind", "on your mind"],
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
          patterns: ["medical condition", "past medical", "pmh", "health problems", "high blood pressure", "diabetes", "cholesterol", "heart problems before", "operations", "surgery", "see your gp", "long term", "regularly", "medical problems", "medical problem", "health issues"],
          reply: "I have high blood pressure and slightly high cholesterol, both diagnosed about four years ago. No diabetes, no asthma, and no stomach ulcers or bleeding problems.",
          expression: "calm"
        },
        {
          id: "dhx_allergy",
          checklistId: "bg_dhx_allergy",
          tag: "Medications & Allergies",
          patterns: ["medication", "tablets", "drugs", "prescribed", "dhx", "allerg", "nkda", "react to any", "over the counter", "aspirin", "meds", "regular meds"],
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
          patterns: ["smoke", "cigarettes", "vape", "alcohol", "drink", "job", "work", "occupation", "live with", "home", "driving", "shx", "for a living", "do for work"],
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
          patterns: ["tell a nurse", "let us know", "pain gets worse", "worse", "feel faint", "safety net", "does that make sense", "any questions", "understand", "let a nurse know", "tell the nurse", "press your buzzer", "buzz us", "call us if"],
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
      filterCategory: "gp",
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
          patterns: ["brings you in", "how your breathing", "tell me more", "what has been happening", "how can i help", "how have things been", "how are things", "how's your breathing", "how is your breathing", "breathing been"],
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
          patterns: ["blue inhaler", "salbutamol", "reliever", "brown inhaler", "preventer", "beclometasone", "steroid inhaler", "how often", "adherence", "stopped", "using your inhalers", "inhalers"],
          reply: "I am using my blue salbutamol inhaler two or three times every single day now. To be honest, I stopped my brown preventer inhaler about three months ago because I felt fine over the summer and I was worried about taking steroids every day.",
          expression: "anxious"
        },
        {
          id: "triggers",
          checklistId: "hpc_triggers",
          tag: "Triggers",
          patterns: ["trigger", "pet", "cat", "dog", "dust", "pollen", "cold air", "mould", "hay fever", "eczema", "atopy", "cold weather", "sets it off", "set it off"],
          reply: "Actually, my flatmate and I adopted a cat about two months ago. Cold mornings seem to set it off too, and I get mild hay fever in spring.",
          expression: "calm"
        },
        {
          id: "rf_prev_adm",
          checklistId: "rf_admissions",
          tag: "Red flag: Prior admissions / ICU",
          patterns: ["hospital", "a&e", "admission", "admitted", "intensive care", "icu", "itu", "intubat", "oral steroids", "prednisolone", "attack", "steroid tablets", "steroids tablets", "needed steroids"],
          reply: "I went to A&E once about two years ago after a bad viral chest infection and had a short course of prednisolone tablets. Never intensive care, thankfully.",
          expression: "calm"
        },
        {
          id: "rf_other",
          checklistId: "rf_other",
          tag: "Red flag: Infection / Malignancy",
          patterns: ["fever", "temperature", "blood", "haemoptysis", "weight loss", "chest pain", "sputum", "phlegm", "calf", "coughing anything up", "coughing up", "cough anything up"],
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
        { id: "ice_ideas", domain: "ice", label: "Explores Ideas", detail: "Wonders if cold weather/cat flared asthma or blue inhaler stopped working." , examplePhrasing: "What do you think might be causing your asthma to flare up?" },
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
      filterCategory: "ae",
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
          patterns: ["vision", "double vision", "diplopia", "weakness", "numb", "speech", "slurred", "fit", "seizure", "blackout", "faint", "confused", "tingling", "pins and needles"],
          reply: "No double vision, no weakness or numbness in my face or arms, my speech is normal, and I did not pass out or have a fit.",
          expression: "pain"
        },
        {
          id: "rf_inf_trauma",
          checklistId: "rf_inf_trauma",
          tag: "Red flag: Fever / Rash / Trauma",
          patterns: ["fever", "temperature", "rash", "head injury", "hit your head", "trauma", "fall", "migraine before", "banged your head", "bang your head", "knocked your head", "bumped your head"],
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
      filterCategory: "anaesthetics",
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
          patterns: ["snore", "snoring", "sleep apnoea", "osa", "stop breathing", "daytime sleepiness", "tired during the day", "stop-bang", "stop bang", "sleepy during the day"],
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
          patterns: ["hoping", "expect", "like to know", "questions about the day", "wanted to ask", "anything specific"],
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
          patterns: ["medication", "tablets", "drugs", "dhx", "metformin", "ramipril", "blood thinner", "anticoagulant", "insulin", "medicines", "medicine"],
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
          patterns: ["fast", "nil by mouth", "6 hours", "six hours", "2 hours", "two hours", "clear fluid", "stop eating", "clear water", "sips of water", "drink water", "water up to", "have water", "sip water"],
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
        { id: "bg_shx", domain: "background", label: "Social history (smoking, alcohol, home support)", detail: "Ex-smoker (15 years), 6 units/week, lives with wife." , examplePhrasing: "Do you smoke, vape or drink alcohol, and who do you live with at home?" },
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
      filterCategory: "gp",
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
          patterns: ["regular", "irregular", "tap it out", "how fast", "how long", "start", "stop", "pattern", "tap out", "tap the rhythm"],
          reply: "It feels fast and all over the place, definitely irregular, like a bird fluttering. Sometimes it lasts a few hours and today it feels like it has been going all morning.",
          expression: "anxious"
        },
        {
          id: "thyroid_sx",
          checklistId: "hpc_thyroid",
          tag: "Thyrotoxic Symptoms",
          patterns: ["weight loss", "lost weight", "appetite", "eating", "hot", "heat", "sweat", "shaky", "tremor", "hands", "lost any weight", "lose any weight", "losing weight"],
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
    },

    /* =====================================================================
       STATION 6: SPINAL ANAESTHESIA CONSENT FOR ELECTIVE CAESAREAN SECTION
       ===================================================================== */
    {
      id: "spinal-consent-cs",
      filterCategory: "anaesthetics",
      title: "Spinal Anaesthesia Consent",
      subtitle: "Elective Caesarean Section (Obstetric Anaesthetics)",
      specialty: "Obstetric Anaesthetics",
      setting: "Pre-Op / Antenatal Clinic",
      difficulty: "Foundation / CT1 Anaesthetics",
      durationSec: 480,
      candidateRole: "Anaesthetic SHO / FY2 doctor in Pre-Op Clinic",
      patient: {
        name: "Mrs Amara Khan",
        firstName: "Amara",
        age: 31,
        dob: "09 August 1995",
        sex: "female",
        voicePitch: 1.04,
        avatar: {
          skin: "#C9936D",
          hair: "#1F1A18",
          hairStyle: "long-dark",
          shirt: "#6B4E8A",
          glasses: false,
          defaultExpression: "anxious"
        }
      },
      briefing: "You are seeing Mrs Amara Khan, a 31-year-old woman (38+4 weeks gestation, first baby, breech presentation) booked for an elective caesarean section tomorrow morning. Obtain informed consent for spinal anaesthesia, explain what it feels like, cover UK OAA / AoA material risks, benefits and alternatives, and address her anxieties.",
      openingLine: "Hello doctor. I am booked for my planned caesarean tomorrow because the baby is breech, and I am really nervous about having a spinal injection while I am awake.",
      observations: {
        rr: { val: "16 /min", abnormal: false },
        spo2: { val: "99% on air", abnormal: false },
        bp: { val: "118/72 mmHg", abnormal: false },
        hr: { val: "84 bpm", abnormal: false },
        temp: { val: "36.7 C", abnormal: false },
        acvpu: { val: "Alert", abnormal: false },
        news2: 0,
        news2Band: "Low (NEWS2 0)"
      },
      exams: [
        {
          id: "ex-airway",
          title: "Airway Assessment",
          subtitle: "Mallampati, jaw protrusion, neck movement and dentition",
          checklistId: "ex_airway",
          finding: "Mallampati class 2, good mouth opening (4.5 cm), thyromental distance 7 cm, full neck extension, own teeth intact. Important to assess in every obstetric patient in case conversion to general anaesthetic is needed.",
          abnormal: false
        },
        {
          id: "ex-back",
          title: "Lumbar Spine Inspection and Palpation",
          subtitle: "Anatomy, skin integrity and infection check",
          checklistId: "ex_back",
          finding: "Midline lumbar spinous processes clearly palpable at L3/L4 and L4/L5, no scoliosis, no local skin infection or tattoo over insertion site.",
          abnormal: false
        },
        {
          id: "ex-bloods",
          title: "Antenatal Bloods Review",
          subtitle: "Recent FBC, platelets and Group & Save",
          checklistId: "ex_bloods",
          finding: "Hb 116 g/L, platelets 224 x 10^9/L (well above safe threshold for neuraxial block), Group & Save valid (O Rhesus positive, antibody screen negative).",
          abnormal: false
        }
      ],
      quickPrompts: [
        { group: "Opening & ICE", items: [
          "Hello, I am the doctor from the anaesthetic team. Can you confirm your name and date of birth?",
          "What do you already know about spinal anaesthesia, and what worries you most about tomorrow?"
        ]},
        { group: "Procedure & Sensation", items: [
          "Let me explain how the spinal is done and what it feels like during the caesarean.",
          "You will feel pushing, pressure and tugging when the baby is delivered, but not sharp pain."
        ]},
        { group: "Benefits & Alternatives", items: [
          "Spinal anaesthesia lets you stay awake to meet your baby with your partner there, and avoids general anaesthetic risks.",
          "If a spinal does not work fully or you prefer not to be awake, a general anaesthetic is the main alternative."
        ]},
        { group: "OAA Material Risks", items: [
          "Common side effects include low blood pressure in about 1 in 5 women, shivering, itching and nausea, which we treat straight away.",
          "A severe post-dural puncture headache occurs in about 1 in 500 spinals, and temporary nerve damage in about 1 in 1,000 to 1 in 2,000.",
          "Permanent nerve damage is very rare at around 1 in 20,000 to 1 in 50,000, and severe harm like paralysis is about 1 in 100,000. Spinals do not cause long-term back pain."
        ]},
        { group: "Background & Pre-Op", items: [
          "Do you take any medications or blood thinners, or have any allergies or medical conditions?",
          "Have you had any previous anaesthetics, and do you understand the fasting rules and antacid tablets for tomorrow?"
        ]},
        { group: "Closing", items: [
          "Do you have any questions, and would you like an OAA written information leaflet to read with your partner?"
        ]}
      ],
      intents: [
        {
          id: "intro",
          checklistId: "open_id",
          tag: "Opening / ID",
          patterns: ["name and date of birth", "confirm your name", "date of birth", "my name is", "i am dr", "i'm dr", "anaesthetic", "hello", "good morning", "good afternoon"],
          reply: "Hello doctor. I am Amara Khan, born 9 August 1995. Thank you for coming to talk me through it.",
          expression: "anxious"
        },
        {
          id: "ice_explore",
          checklistId: "ice_worries",
          tag: "ICE / Anxieties",
          patterns: ["what do you already know", "what worries you", "worried about", "nervous about", "biggest fear", "concerns", "anxious", "scared"],
          reply: "Honestly, two things terrify me. First, being awake and feeling them cut me. Second, my friend said a needle in the spine can leave you paralysed or with permanent back pain.",
          expression: "anxious"
        },
        {
          id: "procedure_steps",
          checklistId: "hpc_procedure",
          tag: "How spinal works",
          patterns: ["how the spinal is done", "sitting up", "curl your back", "local anaesthetic", "cold spray", "thin needle", "lower back", "before we start", "check the block", "numb the skin", "some local", "freeze the skin"],
          reply: "Okay, so I sit on the edge of the bed, you numb the skin first, and you test the numbness carefully with cold spray before the surgeons start. That sounds much more controlled than I pictured.",
          expression: "calm"
        },
        {
          id: "sensation_tugging",
          checklistId: "hpc_sensation",
          tag: "Pressure vs pain",
          patterns: ["tugging", "pushing", "pulling", "rummaging", "sharp pain", "feel heavy", "warmth", "numb", "feel pressure", "feeling of pressure", "pressure but", "some pressure", "pressure sensation"],
          reply: "Knowing I might feel pushing and tugging but not sharp pain really helps. If I did feel anything sharp, would you stop straight away?",
          expression: "calm"
        },
        {
          id: "benefits_vs_ga",
          checklistId: "hpc_benefits",
          tag: "Benefits vs GA",
          patterns: ["benefits", "stay awake", "meet your baby", "partner", "skin to skin", "safer than general", "avoid general", "less drowsy", "airway", "pain relief after"],
          reply: "I really do want my husband beside me and to hear our baby cry straight away. Hearing it is also safer for both of us than going to sleep makes me feel better about it.",
          expression: "reassured"
        },
        {
          id: "alternatives_ga",
          checklistId: "plan_alternatives",
          tag: "Alternatives / GA conversion",
          patterns: ["alternative", "general anaesthetic", "put you to sleep", "asleep", "epidural", "does not work", "inadequate", "convert", "1 in 20", "1 in 50"],
          reply: "So if the spinal is not completely numb or I become very distressed, you can always top up pain relief or switch to a general anaesthetic. That is reassuring to know.",
          expression: "reassured"
        },
        {
          id: "common_risks",
          checklistId: "rf_common_risks",
          tag: "Common side effects",
          patterns: ["low blood pressure", "hypotension", "1 in 5", "shiver", "itch", "nausea", "sick", "dizzy", "catheter", "common side effect", "blood pressure can drop", "blood pressure may drop", "drop in blood pressure", "blood pressure drop", "one in five"],
          reply: "I am glad you told me about feeling dizzy or shivery beforehand so I do not panic in theatre. And you give medicine through the drip straight away for the blood pressure?",
          expression: "calm"
        },
        {
          id: "pdph_risk",
          checklistId: "rf_pdph",
          tag: "Post-dural puncture headache",
          patterns: ["headache", "post dural", "post-dural", "1 in 500", "1 in 100", "blood patch"],
          reply: "About 1 in 500 for a severe headache, and it can be treated if it happens. I appreciate you giving me the real numbers.",
          expression: "calm"
        },
        {
          id: "nerve_paralysis_back",
          checklistId: "rf_rare_nerve",
          tag: "Nerve damage & back pain",
          patterns: ["nerve damage", "paralys", "paraplegia", "1 in 1,000", "1 in 1000", "1 in 2,000", "1 in 20,000", "1 in 24,000", "1 in 50,000", "1 in 100,000", "back pain", "backache", "bruising", "infection", "haematoma", "meningitis"],
          reply: "1 in 20,000 to 50,000 for permanent nerve damage and around 1 in 100,000 for severe paralysis, and it does not cause long-term chronic back pain? That puts my friend's story into perspective.",
          expression: "reassured"
        },
        {
          id: "bg_meds_anticoag",
          checklistId: "bg_meds_allergies",
          tag: "Meds / Blood thinners / Allergies",
          patterns: ["medication", "blood thinner", "anticoagulant", "heparin", "clexane", "aspirin", "allerg", "medical condition", "health problem"],
          reply: "I am normally fit and well. I only take pregnancy vitamins and some Gaviscon for heartburn. No blood thinners and no allergies at all.",
          expression: "calm"
        },
        {
          id: "bg_prev_anaes_fast",
          checklistId: "bg_prev_fasting",
          tag: "Previous anaesthetics & Fasting",
          patterns: ["previous anaesthetic", "had an operation", "surgery before", "fast", "eat or drink", "nil by mouth", "omeprazole", "antacid", "reflux", "6 hours", "2 hours", "no food", "clear water", "sips of water", "anaesthetic before", "spinal or an epidural before", "epidural before", "spinal before", "had a spinal", "had an epidural"],
          reply: "I had my wisdom teeth out under general anaesthetic years ago with no problems. The midwife gave me omeprazole tablets for tonight and tomorrow morning, and said no food for 6 hours and only clear water up to 2 hours before.",
          expression: "calm"
        },
        {
          id: "plan_check_leaflet",
          checklistId: "plan_understand_leaflet",
          tag: "Check understanding & Leaflet",
          patterns: ["any questions", "make sense", "understand", "leaflet", "written information", "labour pains", "oaa", "happy to go ahead", "consent"],
          reply: "Yes, everything makes much more sense now. I would love the OAA leaflet to show my husband tonight, and I feel ready to go ahead with the spinal tomorrow. Thank you, doctor.",
          expression: "reassured"
        }
      ],
      fallbackReplies: [
        "Sorry doctor, I am a bit overwhelmed. Could you explain how that affects me or the baby tomorrow?",
        "Could you put that in plain terms for me? I mainly want to know what it will feel like and how safe it is."
      ],
      checklist: [
        { id: "open_id", domain: "opening", label: "Introduces self, role and confirms patient identity", detail: "Name, anaesthetic role and patient name + DOB." },
        { id: "ice_worries", domain: "ice", label: "Explores baseline understanding and specific fears (Montgomery)", detail: "Identifies her two material worries: feeling surgery while awake and paralysis/back pain." },
        { id: "hpc_procedure", domain: "hpc", label: "Explains spinal procedure and block testing", detail: "Sitting position, skin local anaesthetic, thin spinal needle in lower back, cold spray/touch check before knife-to-skin." },
        { id: "hpc_sensation", domain: "hpc", label: "Clarifies pressure/tugging vs sharp pain", detail: "Explains warmth/heaviness and normal pushing/tugging sensation, and that surgery stops if sharp pain occurs." },
        { id: "hpc_benefits", domain: "hpc", label: "Explains benefits of spinal over general anaesthetic", detail: "Awake to meet baby, partner present, less neonatal sedation, avoids obstetric GA airway/aspiration risks, intrathecal opioid analgesia." },
        { id: "rf_common_risks", domain: "red_flags", label: "Covers common side effects (OAA)", detail: "Hypotension (~1 in 5, treated promptly with IV vasopressor), shivering, itching, nausea/vomiting, urinary catheter." },
        { id: "rf_pdph", domain: "red_flags", label: "Quotes post-dural puncture headache risk", detail: "Uncommon: about 1 in 500 for spinal (1 in 100 to 1 in 500 across neuraxial blocks); treatable." },
        { id: "rf_rare_nerve", domain: "red_flags", label: "Quotes nerve damage / paralysis risks and dispels back-pain myth", detail: "Temporary nerve damage ~1 in 1,000 to 1 in 2,000; permanent ~1 in 20,000 to 1 in 50,000; severe harm/paraplegia ~1 in 100,000; no causal link to chronic backache." },
        { id: "bg_meds_allergies", domain: "background", label: "Screens PMH, medications, anticoagulants and allergies", detail: "Confirms no anticoagulants/antiplatelets, no allergies, no bleeding disorder." },
        { id: "bg_prev_fasting", domain: "background", label: "Checks previous anaesthetics, fasting and antacid prophylaxis", detail: "6 h food, 2 h clear fluids, omeprazole/antacid aspiration prophylaxis." },
        { id: "ex_airway", domain: "exam", label: "Performs focused airway assessment", detail: "Essential even for planned regional anaesthesia in case of emergency GA conversion." },
        { id: "ex_back", domain: "exam", label: "Inspects and palpates lumbar spine", detail: "Checks landmarks and excludes local skin infection." },
        { id: "ex_bloods", domain: "exam", label: "Reviews antenatal FBC, platelets and Group & Save", detail: "Confirms safe platelet count and valid Group & Save." },
        { id: "plan_alternatives", domain: "plan", label: "Explains alternatives and GA conversion contingency", detail: "General anaesthetic as alternative or backup if block is inadequate (~1 in 20 to 1 in 50)." },
        { id: "plan_understand_leaflet", domain: "plan", label: "Checks understanding, invites questions and offers OAA leaflet", detail: "Offers written OAA Labour Pains information and documents consent." }
      ],
      pearls: [
        "Montgomery v Lanarkshire (2015) & AoA Consent Guidance: disclose risks that are material to this specific patient, not just a generic list.",
        "OAA / Labour Pains figures for obstetric spinal anaesthesia: hypotension ~1 in 5; severe headache (PDPH) ~1 in 500; temporary nerve damage ~1 in 1,000 to 1 in 2,000; permanent nerve damage ~1 in 20,000 to 1 in 50,000; severe harm/paraplegia ~1 in 100,000.",
        "Always reassure patients that spinal anaesthesia causes temporary local bruising/tenderness for a few days, NOT long-term chronic back pain.",
        "Always assess the airway and confirm fasting/antacid prophylaxis even for an elective spinal, in case conversion to general anaesthetic is needed."
      ]
    },

    /* =====================================================================
       STATION 7: ACUTE CONFUSION / DELIRIUM - COLLATERAL HISTORY
       ===================================================================== */
    {
      id: "delirium-collateral",
      filterCategory: "ward",
      title: "Acute Confusion (Collateral History)",
      subtitle: "Suspected Hyperactive Delirium - NICE CG103",
      specialty: "Acute Medicine / Geriatrics",
      setting: "Medical Ward",
      difficulty: "Core UKMLA",
      durationSec: 480,
      candidateRole: "FY2 doctor on the Acute Medical Ward",
      patient: {
        name: "Mrs Claire Davies",
        firstName: "Claire",
        age: 54,
        dob: "22 April 1972",
        sex: "female",
        voicePitch: 1.02,
        avatar: {
          skin: "#F0D0B8",
          hair: "#6B4A35",
          hairStyle: "bob",
          shirt: "#2A6B6B",
          glasses: true,
          defaultExpression: "anxious"
        }
      },
      briefing: "You are the FY2 doctor on the medical ward. Mr Arthur Davies (81) was admitted overnight after becoming acutely confused and agitated. His daughter, Mrs Claire Davies (54), has just arrived on the ward and is very worried he has suddenly developed dementia. Take a focused collateral history, screen PINCH ME reversible causes (NICE CG103), review his ward obs and bedside checks, and explain your working diagnosis and plan.",
      openingLine: "Doctor, thank goodness you are here. I just saw Dad and he did not recognise the room, he thinks he is back at his old factory. Has he suddenly got dementia?",
      observations: {
        rr: { val: "20 /min", abnormal: false },
        spo2: { val: "96% on air", abnormal: false },
        bp: { val: "126/74 mmHg", abnormal: false },
        hr: { val: "96 bpm", abnormal: true },
        temp: { val: "37.9 C", abnormal: false },
        acvpu: { val: "Confusion (New)", abnormal: true },
        news2: 4,
        news2Band: "Low-medium (NEWS2 4, acute confusion)"
      },
      exams: [
        {
          id: "ex-4at",
          title: "4AT Delirium Screen",
          subtitle: "Alertness, AMT4, Attention and Acute Change",
          checklistId: "ex_4at",
          finding: "4AT score 8/12 (Alertness 0, AMT4 2 errors = 2, Attention unable to list months backwards = 2, Acute change/fluctuating course = 4). Score >= 4 strongly indicates delirium (NICE CG103).",
          abnormal: true
        },
        {
          id: "ex-exam-urine",
          title: "Focused Exam, Bladder Scan & MSU",
          subtitle: "Abdomen, chest, neurology and urine check",
          checklistId: "ex_exam",
          finding: "Dry mucous membranes, mild suprapubic tenderness, bladder scan 240 mL, loaded sigmoid colon. Chest clear, no focal neurological deficit, no head injury signs. MSU sent; blood glucose 6.4 mmol/L.",
          abnormal: true
        },
        {
          id: "ex-bloods",
          title: "Delirium Screen Bloods",
          subtitle: "FBC, U&Es, CRP, Calcium, LFTs, Glucose",
          checklistId: "ex_bloods",
          finding: "WCC 13.4 x 10^9/L, CRP 68 mg/L, Urea 10.8 mmol/L, Creatinine 128 micromol/L (baseline 88, AKI stage 1 / dehydration), Sodium 137 mmol/L, Corrected Calcium 2.34 mmol/L.",
          abnormal: true
        }
      ],
      quickPrompts: [
        { group: "Opening & Baseline", items: [
          "Hello, I am the FY2 doctor looking after your dad. Can I confirm your name and relationship to Arthur?",
          "When did this confusion start, and what is your dad normally like at home?"
        ]},
        { group: "PINCH ME Causes", items: [
          "Has he started any new medications recently, or changed any doses?",
          "Has he had any burning when passing urine, fever, cough, pain or constipation?",
          "Has he been eating and drinking normally over the last few days?"
        ]},
        { group: "Red Flags", items: [
          "Has he had any falls, bumped his head, or had any weakness, slurred speech or hallucinations?",
          "Does he drink alcohol regularly or smoke?"
        ]},
        { group: "ICE", items: [
          "You mentioned dementia earlier. What worries you most about what is happening right now?"
        ]},
        { group: "Background", items: [
          "What medical conditions does he have, does he wear glasses or hearing aids, and does he have any allergies?"
        ]},
        { group: "Explanation & Plan", items: [
          "This looks like acute delirium rather than sudden dementia, likely triggered by his new oxybutynin tablet, a urine infection, dehydration and constipation.",
          "We will stop the oxybutynin, treat the infection and dehydration, use calm reorientation with his glasses and family support, and monitor him closely."
        ]}
      ],
      intents: [
        {
          id: "intro",
          checklistId: "open_id",
          tag: "Opening / ID",
          patterns: ["your name", "confirm", "relationship", "my name is", "i am dr", "i'm dr", "fy2", "hello", "good morning", "good afternoon"],
          reply: "I am Claire Davies, Arthur's daughter. I live ten minutes away from him and came straight in when the ward called.",
          expression: "anxious"
        },
        {
          id: "onset_course",
          checklistId: "hpc_onset",
          tag: "Acute onset & fluctuation",
          patterns: ["when did", "how long", "sudden", "gradual", "started", "fluctuat", "come and go", "worse at night", "better at some times", "worse at others", "times of day", "good days and bad"],
          reply: "It came on completely out of the blue yesterday evening, about 24 hours ago. He was fine on Monday, then last night he got restless, muddled and tried to climb out of bed. This morning he had ten minutes where he knew me, then drifted off again.",
          expression: "anxious"
        },
        {
          id: "baseline_func",
          checklistId: "hpc_baseline",
          tag: "Baseline function & cognition",
          patterns: ["normally like", "baseline", "memory before", "live alone", "independent", "manage at home", "day to day", "dementia before", "crossword", "shopping and cooking", "manage her own", "manage his own", "memory okay", "memory ok", "memory been", "normally like at home"],
          reply: "Normally he is sharp as a tack! He lives independently in his bungalow, cooks for himself, manages his own bills and does the cryptic crossword every morning. He has never had memory problems before.",
          expression: "calm"
        },
        {
          id: "meds_oxybutynin",
          checklistId: "hpc_meds_pinch",
          tag: "New medication (Anticholinergic)",
          patterns: ["new medication", "changed any", "tablets", "drug history", "medications", "gp give", "oxybutynin", "anticholinergic", "started recently", "prescriptions", "chemist", "over the counter", "anything new", "started her on", "started him on", "new tablets"],
          reply: "Actually yes! Four days ago his GP started a new tablet called oxybutynin 5 mg twice a day because he was getting up to pee at night. Aside from that he only takes amlodipine 5 mg and atorvastatin 20 mg, and has no allergies.",
          expression: "anxious"
        },
        {
          id: "infection_constip_hydr",
          checklistId: "hpc_pinch_causes",
          tag: "Infection / Hydration / Bowels / Pain",
          patterns: ["urine", "pee", "burning", "dysuria", "infection", "fever", "cough", "chest", "constipat", "bowel", "poo", "drinking", "eating", "fluid", "dehydrat", "pain"],
          reply: "Now you ask, he mentioned stinging when passing urine three days ago and has barely drunk two cups of tea a day since then because he did not want to keep going to the toilet. He also said he had not opened his bowels for four days.",
          expression: "calm"
        },
        {
          id: "red_flags_neuro",
          checklistId: "rf_neuro_fall",
          tag: "Falls / Head injury / Stroke / Hallucinations",
          patterns: ["fall", "fallen", "bump", "head injury", "weakness", "slurred", "stroke", "seizure", "hallucinat", "seeing things"],
          reply: "No falls and no head injury that we know of, and no facial droop or arm weakness. Last night he did point at the curtain saying there were sparrows in the room, which scared me.",
          expression: "anxious"
        },
        {
          id: "alcohol_social",
          checklistId: "rf_alcohol",
          tag: "Alcohol / Withdrawal screen",
          patterns: ["alcohol", "drink", "whisky", "beer", "wine", "smoke", "smoking"],
          reply: "He barely touches alcohol, maybe half a pint of bitter at Sunday lunch once a month, and he gave up smoking thirty years ago.",
          expression: "calm"
        },
        {
          id: "ice_dementia",
          checklistId: "ice_concerns",
          tag: "ICE / Dementia fear",
          patterns: ["worries you most", "dementia", "scared", "frightened", "expecting", "hoping", "think is happening", "going on with", "think is going on", "what do you think"],
          reply: "My mum had Alzheimer's and it was heartbreaking. Seeing Dad like this overnight made me terrified he would never go back to his bungalow again.",
          expression: "anxious"
        },
        {
          id: "bg_pmh_sensory",
          checklistId: "bg_pmh_sensory",
          tag: "PMH & Sensory aids",
          patterns: ["medical condition", "past medical", "glasses", "hearing aid", "sight", "hearing", "allerg"],
          reply: "He just has high blood pressure and an enlarged prostate. He wears reading glasses and a right-sided hearing aid, which I brought in my handbag because the paramedics left them on his bedside table!",
          expression: "calm"
        },
        {
          id: "plan_explain_delirium",
          checklistId: "plan_delirium_dx",
          tag: "Explain Delirium vs Dementia",
          patterns: ["delirium", "acute confusion", "not dementia", "reversible", "temporary", "oxybutynin", "urine infection", "triggered by"],
          reply: "Oh, what a relief to hear it is delirium and not sudden dementia. I had no idea a bladder tablet and a urine infection could cause confusion like that.",
          expression: "reassured"
        },
        {
          id: "plan_mgmt_reorient",
          checklistId: "plan_mgmt_nonpharm",
          tag: "Treat causes & Non-pharm care",
          patterns: ["stop the oxybutynin", "hold", "antibiotic", "fluids", "laxative", "reorient", "glasses", "hearing aid", "calm", "quiet", "family", "days to weeks", "recovery", "safe"],
          reply: "I will put his glasses and hearing aid on right now and stay by his bed to keep him calm. Knowing recovery can take a few days to weeks once we treat the triggers helps me know what to expect. Thank you so much, doctor.",
          expression: "reassured"
        }
      ],
      fallbackReplies: [
        "I am sorry, I am just so worried about Dad. Could you ask that a different way?",
        "I can tell you anything about how he normally is at home or his tablets if that helps."
      ],
      checklist: [
        { id: "open_id", domain: "opening", label: "Introduces self, role and confirms relative's name and relationship", detail: "Checks identity and establishes calm rapport with Claire." },
        { id: "hpc_onset", domain: "hpc", label: "Establishes acute onset (24 h) and fluctuating course", detail: "Distinguishes acute fluctuating delirium from gradual progressive dementia." },
        { id: "hpc_baseline", domain: "hpc", label: "Establishes baseline cognition and functional independence", detail: "Lives independently, manages finances, daily cryptic crossword." },
        { id: "hpc_meds_pinch", domain: "hpc", label: "Identifies new high-risk anticholinergic medication", detail: "Oxybutynin 5 mg BD started 4 days ago (classic anticholinergic delirium trigger)." },
        { id: "hpc_pinch_causes", domain: "hpc", label: "Screens PINCH ME reversible causes (infection, hydration, bowels, pain)", detail: "Identifies dysuria, poor fluid intake and 4 days of constipation." },
        { id: "rf_neuro_fall", domain: "red_flags", label: "Screens falls, head injury, focal neurology and hallucinations", detail: "Excludes subdural/stroke red flags; notes visual hallucinations." },
        { id: "rf_alcohol", domain: "red_flags", label: "Screens alcohol intake and withdrawal risk", detail: "Confirms minimal alcohol intake." },
        { id: "ice_concerns", domain: "ice", label: "Explores and validates relative's fear of sudden dementia", detail: "Addresses her fear rooted in her mother's Alzheimer's disease." },
        { id: "bg_pmh_sensory", domain: "background", label: "Checks PMH, allergies and sensory aids (glasses / hearing aid)", detail: "Identifies missing glasses and hearing aid that worsen disorientation." },
        { id: "ex_4at", domain: "exam", label: "Reviews 4AT delirium screen", detail: "4AT score 8/12 confirms likely delirium (NICE CG103)." },
        { id: "ex_exam", domain: "exam", label: "Reviews focused exam, bladder scan, glucose and MSU", detail: "Checks for urinary retention, dehydration, constipation and hypoglycaemia." },
        { id: "ex_bloods", domain: "exam", label: "Reviews delirium screen bloods", detail: "Identifies raised WCC/CRP and pre-renal AKI stage 1." },
        { id: "plan_delirium_dx", domain: "plan", label: "Explains delirium clearly and contrasts with dementia", detail: "Explains reversible acute triggers (oxybutynin, UTI, dehydration, constipation)." },
        { id: "plan_mgmt_nonpharm", domain: "plan", label: "Outlines treatment, non-pharmacological care and recovery timeline", detail: "Stop oxybutynin, treat UTI/dehydration/constipation, restore glasses/hearing aid, family reorientation, avoid routine sedation (NICE CG103)." }
      ],
      pearls: [
        "NICE CG103: Use the 4AT rapid clinical test to screen for delirium; a score of 4 or above strongly indicates delirium.",
        "PINCH ME mnemonic for reversible triggers: Pain, Infection, Nutrition/dehydration, Constipation, Hypoxia/hydration, Medication (especially anticholinergics like oxybutynin, opioids, steroids, benzodiazepines), Environment.",
        "First-line management is treating underlying causes plus multicomponent non-pharmacological care: glasses, hearing aids, familiar family presence, clear lighting and reorientation. Reserve haloperidol only as last resort if distressed or at risk to self/others (and avoid in Parkinson's/Lewy body dementia)."
      ]
    },

    /* =====================================================================
       STATION 8: BREAKING BAD NEWS - NEW DIAGNOSIS OF HEART FAILURE (SPIKES)
       ===================================================================== */
    {
      id: "heart-failure-spikes",
      filterCategory: "ward",
      title: "Breaking Bad News: Heart Failure",
      subtitle: "Explaining HFrEF (SPIKES & NICE NG106)",
      specialty: "Cardiology",
      setting: "Ward / Clinic Follow-Up",
      difficulty: "Integrated UKMLA",
      durationSec: 480,
      candidateRole: "FY2 doctor in Cardiology / Medical Follow-Up Clinic",
      patient: {
        name: "Mr Graham Walsh",
        firstName: "Graham",
        age: 68,
        dob: "03 November 1958",
        sex: "male",
        voicePitch: 0.90,
        avatar: {
          skin: "#E8C3A9",
          hair: "#9A9FA6",
          hairStyle: "short-receding",
          shirt: "#3A5A78",
          glasses: true,
          defaultExpression: "anxious"
        }
      },
      briefing: "You are the FY2 doctor reviewing Mr Graham Walsh, a 68-year-old retired bus driver who had an echocardiogram last week after 3 months of worsening breathlessness and ankle swelling. The echo shows Heart Failure with Reduced Ejection Fraction (LVEF 32%). Break the diagnosis using the SPIKES framework, explain what heart failure means in plain language, and outline NICE NG106 treatment and safety-netting.",
      openingLine: "Morning doctor. Thanks for getting me back in quickly after my heart scan. To be honest, I have been on edge all week waiting to hear what it showed.",
      observations: {
        rr: { val: "18 /min", abnormal: false },
        spo2: { val: "96% on air", abnormal: false },
        bp: { val: "128/78 mmHg", abnormal: false },
        hr: { val: "86 bpm", abnormal: false },
        temp: { val: "36.6 C", abnormal: false },
        acvpu: { val: "Alert", abnormal: false },
        news2: 0,
        news2Band: "Low (NEWS2 0)"
      },
      exams: [
        {
          id: "ex-echo",
          title: "Transthoracic Echocardiogram Report",
          subtitle: "Left ventricular systolic function and valves",
          checklistId: "ex_echo",
          finding: "Dilated left ventricle with severe global hypokinesia; LVEF 32% (Heart Failure with Reduced Ejection Fraction, HFrEF). Mild functional mitral regurgitation; no critical aortic stenosis.",
          abnormal: true
        },
        {
          id: "ex-fluid",
          title: "Cardiovascular & Fluid Status Exam",
          subtitle: "JVP, lung bases and peripheral oedema",
          checklistId: "ex_fluid",
          finding: "JVP elevated +3 cm, fine bibasal inspiratory crackles, bilateral pitting ankle oedema to mid-shin. Heart sounds S1 and S2 normal, soft pansystolic murmur at apex.",
          abnormal: true
        },
        {
          id: "ex-bloods",
          title: "Baseline Bloods & NT-proBNP",
          subtitle: "NT-proBNP, U&Es, eGFR, potassium and FBC",
          checklistId: "ex_bloods",
          finding: "NT-proBNP 2,480 ng/L (markedly elevated), eGFR 64 mL/min/1.73m2, K+ 4.3 mmol/L, Hb 134 g/L, HbA1c 44 mmol/mol. Safe baseline to initiate NICE NG106 HFrEF therapy.",
          abnormal: true
        }
      ],
      quickPrompts: [
        { group: "SPIKES: Setting & Perception", items: [
          "Hello Mr Walsh, I am the FY2 doctor. Are you comfortable, and did you want anyone with you today?",
          "Before I share the scan result, what have you been told so far and what were you expecting?"
        ]},
        { group: "SPIKES: Invitation & Warning Shot", items: [
          "Would you like me to go through the scan results in full detail today?",
          "I am afraid the scan results are not completely normal. They show a condition called heart failure."
        ]},
        { group: "Knowledge & Empathy", items: [
          "I know the words heart failure sound frightening. It does not mean your heart is about to stop; it means the heart muscle is pumping less strongly than normal (ejection fraction 32%).",
          "Take your time. It is completely understandable to feel shocked. What is going through your mind right now?"
        ]},
        { group: "Symptoms & Background", items: [
          "How have your breathlessness, pillows at night and ankle swelling been over the last week?",
          "Are you currently taking any medications, and do you have any allergies or still smoke?"
        ]},
        { group: "Strategy: NICE NG106 Plan", items: [
          "We have four main prognostic medicines that help protect and strengthen the heart (ACE inhibitor or ARNI, beta-blocker, MRA and an SGLT2 inhibitor), plus a water tablet like furosemide to clear the fluid.",
          "We will also refer you to our Heart Failure Specialist Nurse and cardiac rehabilitation, and show you how to track your daily weight."
        ]},
        { group: "Safety-Netting & Summary", items: [
          "Please seek urgent help if you get sudden worsening breathlessness, chest pain, fainting, or gain more than 1.5 to 2 kg over two to three days.",
          "Does that make sense so far, and would you like written information to share with your wife?"
        ]}
      ],
      intents: [
        {
          id: "intro_setting",
          checklistId: "open_setting",
          tag: "SPIKES: Setting / ID",
          patterns: ["comfortable", "anyone with you", "wife", "name and date of birth", "confirm your name", "my name is", "i am dr", "i'm dr", "fy2", "hello", "good morning"],
          reply: "Hello doctor. I am Graham Walsh, 3 November 1958. I came on my own today as my wife is babysitting the grandkids, and I am fine to talk here.",
          expression: "anxious"
        },
        {
          id: "perception",
          checklistId: "hpc_perception",
          tag: "SPIKES: Perception",
          patterns: ["what have you been told", "what do you understand", "what were you expecting", "know so far", "thought might be", "told you so far", "your understanding", "doctors tell you", "did the doctors tell", "told you yet"],
          reply: "My GP said my blood test for the heart was high, so he arranged the ultrasound scan. I was hoping it was just getting older or a bit of fluid, to be honest.",
          expression: "anxious"
        },
        {
          id: "invitation",
          checklistId: "hpc_invitation",
          tag: "SPIKES: Invitation",
          patterns: ["how much detail", "would you like me to", "ready to hear", "go through the results", "tell you what it showed", "talk through the results", "go through the scan", "results in detail", "how much would you like to know", "how much do you want to know", "how much you would like to know"],
          reply: "Yes please, doctor. I would rather know the truth straight up so I know what I am dealing with.",
          expression: "anxious"
        },
        {
          id: "warning_shot_dx",
          checklistId: "hpc_warning_dx",
          tag: "SPIKES: Warning shot & Diagnosis",
          patterns: ["afraid", "not completely normal", "not the news", "bad news", "heart failure", "reduced ejection fraction", "32%", "32 percent"],
          reply: "Heart failure? Oh god... does that mean my heart is about to stop at any minute? I have got two grandchildren who just started school.",
          expression: "anxious"
        },
        {
          id: "plain_explanation",
          checklistId: "ice_plain_meaning",
          tag: "Plain-language meaning",
          patterns: ["does not mean your heart is about to stop", "not going to stop", "pumping less strongly", "weaker pump", "pump", "ejection fraction", "fluid backs up"],
          reply: "Right... so it means the pump is weaker than it should be, not that it is suddenly shutting down today. That is a huge weight off my chest, even though it is still a lot to take in.",
          expression: "calm"
        },
        {
          id: "empathy",
          checklistId: "ice_empathy",
          tag: "SPIKES: Empathy",
          patterns: ["understandable", "shock", "frightening", "scary", "take your time", "a lot to take in", "going through your mind", "sorry to give", "sorry to tell you", "take a moment", "sorry to have to tell", "sorry to have to say"],
          reply: "Thank you for being so kind about it, doctor. I just want to stay well enough to walk my granddaughter to school and stay independent.",
          expression: "reassured"
        },
        {
          id: "symptoms_check",
          checklistId: "hpc_symptoms",
          tag: "Current symptoms",
          patterns: ["breathless", "pillows", "orthopnoea", "ankle swelling", "swollen", "lying flat", "chest pain", "how have you been", "ankles been swelling", "ankles swelling", "ankles swell", "swelling up"],
          reply: "I get puffed out walking up one flight of stairs, I have been sleeping propped up on three pillows, and my ankles are puffy by evening. No chest pain or fainting though.",
          expression: "calm"
        },
        {
          id: "bg_meds_lifestyle",
          checklistId: "bg_meds_shx",
          tag: "Meds, Allergies & Lifestyle",
          patterns: ["medication", "tablets", "allerg", "smoke", "alcohol", "medical history", "past medical"],
          reply: "I take ramipril 2.5 mg for blood pressure and atorvastatin after a mild heart attack six years ago. No allergies. I stopped smoking after that heart attack and just have a couple of pints at the weekend.",
          expression: "calm"
        },
        {
          id: "plan_four_pillars",
          checklistId: "plan_pillars",
          tag: "NICE NG106 Four Pillars + Diuretic",
          patterns: ["four", "pillars", "ace inhibitor", "arni", "sacubitril", "beta blocker", "beta-blocker", "bisoprolol", "mra", "spironolactone", "eplerenone", "sglt2", "dapagliflozin", "empagliflozin", "water tablet", "diuretic", "furosemide"],
          reply: "Four medicines that actually help protect the heart muscle and help people live longer, plus a water tablet for the swelling? That gives me real hope.",
          expression: "reassured"
        },
        {
          id: "plan_rehab_selfcare",
          checklistId: "plan_rehab_weight",
          tag: "Cardiac rehab & Daily weight",
          patterns: ["cardiac rehab", "rehabilitation", "specialist nurse", "daily weight", "weigh yourself", "salt", "fluid", "exercise", "vaccin"],
          reply: "A specialist nurse to help adjust the tablets slowly and a rehab programme sounds brilliant. I have bathroom scales at home so I can weigh myself every morning.",
          expression: "reassured"
        },
        {
          id: "plan_safetynet_summary",
          checklistId: "rf_safetynet",
          tag: "Red-flag safety-netting & Summary",
          patterns: ["urgent", "999", "a&e", "worsening breathlessness", "chest pain", "faint", "weight gain", "2 kg", "written information", "leaflet", "questions", "make sense", "weight jumps", "breathing worsens", "breathing gets worse", "written info", "ankles swell", "weight goes up", "two kilos", "kilos", "weight increases"],
          reply: "So I call for help straight away if I get sudden worse breathlessness, chest pain, fainting, or put on 2 kilos of fluid in a few days. A leaflet to read with my wife tonight would be really helpful. Thank you, doctor.",
          expression: "reassured"
        }
      ],
      fallbackReplies: [
        "Sorry doctor, my head is spinning a little after hearing heart failure. Could you explain that bit again?",
        "What does that mean for my day-to-day life and the treatment I will need?"
      ],
      checklist: [
        { id: "open_setting", domain: "opening", label: "SPIKES Setting: introduces self, confirms ID, checks comfort and company", detail: "Creates a private, unhurried setting and checks if he wanted anyone with him." },
        { id: "hpc_perception", domain: "hpc", label: "SPIKES Perception: asks what he already knows and expects", detail: "Checks his understanding of the high NT-proBNP and scan before breaking news." },
        { id: "hpc_invitation", domain: "hpc", label: "SPIKES Invitation: checks how much detail he wants today", detail: "Confirms he wants clear, honest detail." },
        { id: "hpc_warning_dx", domain: "hpc", label: "SPIKES Knowledge: gives warning shot and states heart failure clearly", detail: "Gentle warning shot followed by clear diagnosis of HFrEF (LVEF 32%)." },
        { id: "ice_plain_meaning", domain: "ice", label: "Translates 'heart failure' into plain language", detail: "Clarifies it means a weaker pump, NOT that his heart is about to stop immediately." },
        { id: "ice_empathy", domain: "ice", label: "SPIKES Empathy: acknowledges shock and validates his fears", detail: "Responds warmly to his worry about his grandchildren and independence." },
        { id: "hpc_symptoms", domain: "hpc", label: "Checks current symptom burden (dyspnoea, orthopnoea, oedema)", detail: "Confirms NYHA class II-III symptoms and absence of acute chest pain/syncope." },
        { id: "bg_meds_shx", domain: "background", label: "Reviews current medications, allergies and smoking/alcohol", detail: "Notes prior MI, ramipril 2.5 mg, atorvastatin, NKDA, ex-smoker." },
        { id: "ex_echo", domain: "exam", label: "Reviews echocardiogram report", detail: "Confirms HFrEF with LVEF 32%." },
        { id: "ex_fluid", domain: "exam", label: "Reviews fluid status examination", detail: "Raised JVP, bibasal crackles and bilateral ankle oedema." },
        { id: "ex_bloods", domain: "exam", label: "Reviews NT-proBNP, renal function and potassium", detail: "Checks eGFR 64 and K+ 4.3 mmol/L prior to initiating/uptitrating therapy." },
        { id: "plan_pillars", domain: "plan", label: "Explains NICE NG106 four prognostic pillars plus loop diuretic", detail: "ACEi/ARNI, beta-blocker, MRA, SGLT2 inhibitor (for prognosis) + loop diuretic (for congestion)." },
        { id: "plan_rehab_weight", domain: "plan", label: "Covers Heart Failure Specialist Nurse, cardiac rehab and daily weights", detail: "Structured follow-up, gradual uptitration with U&E monitoring, rehab and self-monitoring." },
        { id: "rf_safetynet", domain: "red_flags", label: "Provides red-flag safety-netting and written summary", detail: "Sudden worsening dyspnoea, chest pain, syncope, or rapid weight gain >1.5 to 2 kg over 2 to 3 days." }
      ],
      pearls: [
        "SPIKES framework: Setting, Perception, Invitation, Knowledge (with a warning shot), Empathy, Strategy & Summary.",
        "Always demystify the term 'heart failure': many patients hear it as 'my heart is about to stop'. Explain clearly that it means reduced pumping strength.",
        "NICE NG106 for HFrEF (LVEF <= 40%): offer the four prognostic pillars (ACE inhibitor or ARNI, beta-blocker, MRA and SGLT2 inhibitor) plus a loop diuretic for fluid overload, alongside cardiac rehabilitation and specialist nurse follow-up."
      ]
    },

    /* =====================================================================
       STATION 9: POST-OPERATIVE CALF SWELLING & PLEURITIC CHEST PAIN (DVT/PE)
       ===================================================================== */
    {
      id: "postop-dvt-pe",
      filterCategory: "ward",
      title: "Post-Op Calf Swelling & Chest Pain",
      subtitle: "Suspected DVT and Pulmonary Embolism (NICE NG158)",
      specialty: "Surgery / Acute Medicine",
      setting: "Surgical Ward",
      difficulty: "Core UKMLA",
      durationSec: 480,
      candidateRole: "FY2 doctor on the Orthopaedic / Surgical Ward",
      patient: {
        name: "Mr Trevor Hughes",
        firstName: "Trevor",
        age: 59,
        dob: "15 February 1967",
        sex: "male",
        voicePitch: 0.92,
        avatar: {
          skin: "#E6C1A6",
          hair: "#5C514B",
          hairStyle: "short",
          shirt: "#2B5B84",
          glasses: false,
          defaultExpression: "pain"
        }
      },
      briefing: "You are the FY2 doctor on the surgical ward. Mr Trevor Hughes (59) is 9 days post right total knee replacement and has developed a swollen, painful right calf and new sharp chest pain since this morning. Take a focused history, screen VTE risk factors and PE red flags, review his observations and bedside checks, and explain your urgent management plan per NICE NG158.",
      openingLine: "Doctor, my right calf has blown up like a balloon over the last two days, and since breakfast I have had this sharp stabbing pain in the right side of my chest every time I breathe in.",
      observations: {
        rr: { val: "22 /min", abnormal: true },
        spo2: { val: "93% on air", abnormal: true },
        bp: { val: "118/72 mmHg", abnormal: false },
        hr: { val: "108 bpm", abnormal: true },
        temp: { val: "37.4 C", abnormal: false },
        acvpu: { val: "Alert", abnormal: false },
        news2: 5,
        news2Band: "Medium (NEWS2 5)"
      },
      exams: [
        {
          id: "ex-legs",
          title: "Lower Limb & Calf Assessment",
          subtitle: "Calf circumference, warmth, tenderness and surgical wound",
          checklistId: "ex_legs",
          finding: "Right calf is warm, tense and tender along the deep venous system, measuring 4 cm larger than the left calf (10 cm below tibial tuberosity). Right knee TKR wound is clean and dry with no active oozing or erythema.",
          abnormal: true
        },
        {
          id: "ex-chest",
          title: "Cardiorespiratory Exam",
          subtitle: "Breath sounds, JVP and heart sounds",
          checklistId: "ex_chest",
          finding: "Tachypnoeic at 22/min, SpO2 93% on air. Clear breath sounds bilaterally with splinting on deep inspiration over right base. Heart sounds normal, tachycardic at 108 bpm, JVP not elevated.",
          abnormal: true
        },
        {
          id: "ex-ecg",
          title: "12-Lead ECG & Wells Score",
          subtitle: "Rhythm, right-heart strain check and Wells PE probability",
          checklistId: "ex_ecg",
          finding: "Sinus tachycardia 108 bpm, no ST elevation. Two-level Wells PE score = 9.0 (clinical DVT signs 3 + PE most likely 3 + HR >100 1.5 + surgery within 4 weeks 1.5) -> PE likely (>4); do NOT use D-dimer to exclude.",
          abnormal: true
        }
      ],
      quickPrompts: [
        { group: "Opening & History", items: [
          "Hello Mr Hughes, I am the FY2 doctor. Can you confirm your name and date of birth?",
          "Tell me about your chest pain and your swollen right calf: when did each start and what makes the chest pain worse?"
        ]},
        { group: "VTE Risk & Prophylaxis", items: [
          "Have you been having your daily blood-thinning injections since your knee replacement, and how mobile have you been?"
        ]},
        { group: "PE Red Flags", items: [
          "Have you coughed up any blood, felt faint or dizzy, or felt severely short of breath?"
        ]},
        { group: "Bleeding Screen & Background", items: [
          "Have you had any unusual bleeding, stomach ulcers, kidney problems, or any allergies?",
          "What regular medications do you take, and have you or your family ever had blood clots before?"
        ]},
        { group: "ICE", items: [
          "What were you worried might be causing this?"
        ]},
        { group: "NICE NG158 Plan", items: [
          "Because of your recent knee surgery, swollen calf and sharp chest pain, I am concerned about a blood clot in your leg (DVT) that may have travelled to your lung (PE).",
          "We will give you oxygen to keep your levels safe, arrange an urgent CTPA lung scan, check your bloods and kidney function, and start urgent therapeutic anticoagulation after checking surgical bleeding risk with the orthopaedic team."
        ]}
      ],
      intents: [
        {
          id: "intro",
          checklistId: "open_id",
          tag: "Opening / ID",
          patterns: ["name and date of birth", "confirm your name", "date of birth", "my name is", "i am dr", "i'm dr", "fy2", "hello", "good morning", "good afternoon"],
          reply: "I am Trevor Hughes, born 15 February 1967. Please tell me what is going on, doctor.",
          expression: "pain"
        },
        {
          id: "chest_pain_pleuritic",
          checklistId: "hpc_chest",
          tag: "Pleuritic chest pain",
          patterns: ["chest pain", "sharp", "breathe in", "breathing", "pleuritic", "when did", "how bad", "worse when", "pain in your chest", "pain in the chest"],
          reply: "The chest pain started about three hours ago. It is a sharp, stabbing pain on the right side, about 7 out of 10 whenever I take a deep breath or cough, and I feel a bit short of breath.",
          expression: "pain"
        },
        {
          id: "calf_swelling",
          checklistId: "hpc_calf",
          tag: "Unilateral calf symptoms",
          patterns: ["calf", "leg", "swollen", "swelling", "tender", "red", "other leg", "warmth", "feels warm", "warm to", "warm and", "calf warm", "leg warm", "warm leg", "warm calf"],
          reply: "My right calf has been getting tighter, hotter and more swollen over the last 48 hours. The left leg looks completely normal.",
          expression: "pain"
        },
        {
          id: "vte_risk_prophylaxis",
          checklistId: "hpc_vte_risk",
          tag: "Surgery, Mobility & Prophylaxis",
          patterns: ["knee", "surgery", "operation", "injection", "enoxaparin", "clexane", "blood thinner", "prophylaxis", "mobile", "walking", "stocking"],
          reply: "I had my right total knee replacement nine days ago. To be honest, I stopped the daily tummy injections four days ago because I was bruising around my belly, and I have mostly been sitting in the armchair because my knee was stiff.",
          expression: "anxious"
        },
        {
          id: "pe_red_flags",
          checklistId: "rf_pe_flags",
          tag: "PE red flags",
          patterns: ["coughing up blood", "coughed up blood", "haemoptysis", "faint", "dizzy", "lightheaded", "syncope", "collapse", "short of breath", "breathless", "coughed up any blood", "cough up any blood", "coughing up any blood", "cough up blood"],
          reply: "I have not coughed up any blood and I have not fainted, though I felt slightly lightheaded walking to the bathroom this morning and I am definitely puffing more than usual.",
          expression: "breathless"
        },
        {
          id: "bleeding_screen",
          checklistId: "rf_bleeding",
          tag: "Bleeding & Renal screen",
          patterns: ["bleeding", "oozing", "wound", "ulcer", "bruising", "kidney", "renal", "stroke", "liver"],
          reply: "My knee scar is dry with no bleeding now. I have never had stomach ulcers, kidney disease or any major bleeding problems.",
          expression: "calm"
        },
        {
          id: "ice_worries",
          checklistId: "ice_concerns",
          tag: "ICE",
          patterns: ["worried", "think is causing", "concerns", "scared", "hoping"],
          reply: "I remember the nurse warning me about clots after knee surgery. I am terrified it has gone to my lungs and could kill me.",
          expression: "anxious"
        },
        {
          id: "bg_meds_fhx",
          checklistId: "bg_meds_fhx",
          tag: "PMH, Meds, Allergies & Clot Hx",
          patterns: ["medication", "tablets", "allerg", "past medical", "clot before", "family history", "cancer", "smoke", "clot in your leg", "clot in your lung", "had a clot", "previous clot", "get clots", "had clots", "clots before"],
          reply: "I take bendroflumethiazide for blood pressure and paracetamol for my knee. No allergies. No previous clots, no cancer, and I do not smoke.",
          expression: "calm"
        },
        {
          id: "plan_dx_wells_ctpa",
          checklistId: "plan_ctpa_wells",
          tag: "Explain DVT/PE & Urgent CTPA",
          patterns: ["clot", "deep vein thrombosis", "pulmonary embolism", "ctpa", "ct scan", "lung scan", "wells", "ultrasound"],
          reply: "So you think it is a clot in my leg that may have travelled to my lung, and you are ordering an urgent CT scan of my lungs right away?",
          expression: "anxious"
        },
        {
          id: "plan_anticoag_o2",
          checklistId: "plan_anticoag_o2",
          tag: "O2, Interim Anticoagulation & Escalation",
          patterns: ["oxygen", "anticoagul", "apixaban", "rivaroxaban", "heparin", "blood thinner", "bloods", "orthopaedic", "senior", "registrar", "pain relief", "analgesia"],
          reply: "Putting me on oxygen, checking my bloods, speaking with the orthopaedic senior about safe blood thinners right away and getting that scan done makes me feel in safe hands. Thank you, doctor.",
          expression: "reassured"
        }
      ],
      fallbackReplies: [
        "Ouch, it catches when I breathe in. Could you repeat that question for me, doctor?",
        "I am pretty worried about this chest pain. What do we need to do next?"
      ],
      checklist: [
        { id: "open_id", domain: "opening", label: "Introduces self, role and confirms patient identity", detail: "Name, role and confirms Trevor Hughes + DOB." },
        { id: "hpc_chest", domain: "hpc", label: "Characterises pleuritic chest pain and onset", detail: "Sharp right-sided pain worse on inspiration/cough, 3 hours onset." },
        { id: "hpc_calf", domain: "hpc", label: "Assesses unilateral calf swelling, warmth and tenderness", detail: "Right calf swollen/tender for 48 hours; left normal." },
        { id: "hpc_vte_risk", domain: "hpc", label: "Elicits VTE risk factors and missed prophylaxis", detail: "Major orthopaedic surgery (TKR 9 days ago), reduced mobility and stopped LMWH 4 days ago." },
        { id: "rf_pe_flags", domain: "red_flags", label: "Screens PE red flags (haemoptysis, syncope, severe dyspnoea)", detail: "Checks haemoptysis, presyncope/syncope and haemodynamic stability." },
        { id: "rf_bleeding", domain: "red_flags", label: "Screens bleeding risk and surgical wound haemostasis", detail: "Checks knee wound, GI ulcer/bleeding history and renal function before anticoagulation." },
        { id: "ice_concerns", domain: "ice", label: "Explores and addresses patient's fear of a fatal clot", detail: "Acknowledges fear calmly and explains urgent safe treatment." },
        { id: "bg_meds_fhx", domain: "background", label: "Checks PMH, medications, allergies, prior VTE and cancer", detail: "Takes bendroflumethiazide, paracetamol, NKDA, no prior VTE or cancer." },
        { id: "ex_legs", domain: "exam", label: "Examines calves and surgical wound", detail: "Right calf 4 cm larger, warm/tender; knee wound dry." },
        { id: "ex_chest", domain: "exam", label: "Performs cardiorespiratory exam", detail: "Tachypnoea 22/min, SpO2 93%, HR 108 bpm." },
        { id: "ex_ecg", domain: "exam", label: "Reviews 12-lead ECG and calculates Wells PE score", detail: "Sinus tachycardia; Wells PE score 9 (>4, PE likely -> CTPA, not D-dimer)." },
        { id: "plan_ctpa_wells", domain: "plan", label: "Explains suspected DVT/PE and arranges urgent CTPA", detail: "NICE NG158: Wells >4 requires immediate CTPA rather than D-dimer." },
        { id: "plan_anticoag_o2", domain: "plan", label: "Plans O2 therapy, bloods, interim anticoagulation and senior escalation", detail: "Titrate O2 to 94-98%, check FBC/U&Es/clotting, discuss interim therapeutic anticoagulation with orthopaedic senior." }
      ],
      pearls: [
        "NICE NG158: If the two-level Wells PE score is > 4 (PE likely), offer immediate CTPA. Do NOT rely on a D-dimer to exclude PE.",
        "If CTPA cannot be carried out immediately, offer interim therapeutic anticoagulation (apixaban/rivaroxaban or LMWH depending on renal function and bleeding risk) after checking baseline bloods and surgical haemostasis.",
        "In a recent post-operative patient (day 9 post-TKR), always liaise promptly with the senior surgical/orthopaedic team when starting therapeutic anticoagulation."
      ]
    },

    /* =====================================================================
       STATION 10: ACUTE LOWER ABDOMINAL PAIN & MISSED PERIOD (ECTOPIC)
       ===================================================================== */
    {
      id: "ectopic-pregnancy",
      filterCategory: "ae",
      title: "Lower Abdominal Pain & Missed Period",
      subtitle: "Suspected Ectopic Pregnancy (NICE NG126)",
      specialty: "Gynaecology / Emergency Medicine",
      setting: "A&E Majors",
      difficulty: "Core UKMLA",
      durationSec: 480,
      candidateRole: "FY2 doctor in A&E Majors",
      patient: {
        name: "Miss Priya Sharma",
        firstName: "Priya",
        age: 28,
        dob: "11 June 1998",
        sex: "female",
        voicePitch: 1.07,
        avatar: {
          skin: "#C68B63",
          hair: "#1A1514",
          hairStyle: "long-dark",
          shirt: "#B45309",
          glasses: false,
          defaultExpression: "pain"
        }
      },
      briefing: "You are the FY2 doctor in A&E Majors. Miss Priya Sharma (28) has presented with worsening right-sided lower abdominal pain and light vaginal spotting. Take a focused gynaecological and acute pain history, screen rupture red flags, perform the essential bedside test and focused exam, and explain your urgent management plan per NICE NG126.",
      openingLine: "Hi doctor. I have had a cramping pain in the lower right side of my tummy since yesterday evening, and over the last three hours it has got much sharper and I feel quite dizzy.",
      observations: {
        rr: { val: "20 /min", abnormal: false },
        spo2: { val: "99% on air", abnormal: false },
        bp: { val: "102/64 mmHg", abnormal: true },
        hr: { val: "114 bpm", abnormal: true },
        temp: { val: "36.8 C", abnormal: false },
        acvpu: { val: "Alert", abnormal: false },
        news2: 3,
        news2Band: "Low (NEWS2 3, urgent gynae red flag)"
      },
      exams: [
        {
          id: "ex-upt",
          title: "Urine Pregnancy Test (Urine beta-hCG)",
          subtitle: "Mandatory first-line bedside test in all women of reproductive age",
          checklistId: "ex_upt",
          finding: "Urine pregnancy test: POSITIVE.",
          abnormal: true
        },
        {
          id: "ex-abdo",
          title: "Abdominal Examination",
          subtitle: "Inspection, palpation, guarding and rebound",
          checklistId: "ex_abdo",
          finding: "Marked right iliac fossa tenderness with localised guarding and rebound tenderness. No palpable mass. Bowel sounds reduced. Patient looks pale and mildly clammy.",
          abnormal: true
        },
        {
          id: "ex-bloods",
          title: "Urgent Bloods & IV Access Plan",
          subtitle: "FBC, Group & Save, Rhesus status, Serum beta-hCG",
          checklistId: "ex_bloods",
          finding: "Two wide-bore IV cannulae sited. Urgent bloods sent: FBC (baseline Hb 104 g/L), Group & Save (2 units crossmatched if unstable), Rhesus group (for anti-D check), quantitative serum beta-hCG, U&Es and clotting.",
          abnormal: true
        }
      ],
      quickPrompts: [
        { group: "Opening & Pain", items: [
          "Hello, I am the FY2 doctor. Can you confirm your full name and date of birth?",
          "Tell me about the pain: where exactly is it, how severe is it, and does it go anywhere else?"
        ]},
        { group: "Gynae History", items: [
          "When was the first day of your last menstrual period, and could you possibly be pregnant?",
          "Have you had any vaginal bleeding or spotting, and what contraception do you use?"
        ]},
        { group: "Rupture Red Flags", items: [
          "Have you felt dizzy, faint or lightheaded when standing up, or had any pain in your shoulder tip?",
          "Have you had any fever, vomiting, diarrhoea or pain when passing urine?"
        ]},
        { group: "Ectopic Risk Factors", items: [
          "Have you ever had a previous pelvic infection, STI, ectopic pregnancy, coil or abdominal surgery?"
        ]},
        { group: "ICE & Background", items: [
          "What were you worried might be causing this pain?",
          "Do you take any regular medications or have any allergies or medical conditions?"
        ]},
        { group: "NICE NG126 Plan", items: [
          "Your pregnancy test is positive, and with your right-sided pain, dizziness and shoulder-tip pain we must treat this urgently as a possible ectopic pregnancy.",
          "I am calling the senior gynaecology registrar now, keeping you nil by mouth, putting in IV drips, taking urgent bloods including Group and Save, and giving you safe pain relief."
        ]}
      ],
      intents: [
        {
          id: "intro",
          checklistId: "open_id",
          tag: "Opening / ID",
          patterns: ["name and date of birth", "confirm your name", "date of birth", "my name is", "i am dr", "i'm dr", "fy2", "hello", "good morning", "good afternoon"],
          reply: "I am Priya Sharma, born 11 June 1998. Sorry, it really hurts when I move.",
          expression: "pain"
        },
        {
          id: "pain_socrates",
          checklistId: "hpc_pain",
          tag: "Pain SOCRATES",
          patterns: ["where is the pain", "where exactly", "how severe", "out of 10", "sharp", "cramping", "when did it start", "worse", "whereabouts", "when did the pain start", "when did it begin"],
          reply: "It is low down on the right side of my tummy. It started as a dull ache 18 hours ago, but over the last three hours it turned into a constant sharp 8 out of 10 pain.",
          expression: "pain"
        },
        {
          id: "lmp_pregnancy",
          checklistId: "hpc_lmp",
          tag: "LMP & Pregnancy possibility",
          patterns: ["last menstrual period", "last period", "missed period", "periods regular", "could you be pregnant", "pregnancy test", "sexually active", "contraception", "periods late", "period late", "late period", "periods usually regular", "periods normally regular", "chance you could be pregnant", "chance you are pregnant", "chance of being pregnant"],
          reply: "My periods are normally like clockwork every 28 days, and my last period was seven weeks ago. My partner and I stopped using condoms a couple of months ago, so I suppose I could be pregnant, though I have not done a test yet.",
          expression: "anxious"
        },
        {
          id: "vaginal_bleeding",
          checklistId: "hpc_bleeding",
          tag: "Vaginal spotting / bleeding",
          patterns: ["vaginal bleeding", "spotting", "discharge", "clots", "pads", "blood", "bleeding down below", "down below", "bleeding from down below"],
          reply: "I noticed dark brown spotting on the tissue since yesterday morning, much lighter than a normal period, with no big clots.",
          expression: "pain"
        },
        {
          id: "rupture_red_flags",
          checklistId: "rf_rupture",
          tag: "Rupture red flags (Dizzy & Shoulder-tip)",
          patterns: ["dizzy", "lightheaded", "faint", "standing up", "shoulder", "shoulder tip", "shoulder-tip", "collapse", "pale", "clammy", "passed out", "pass out"],
          reply: "Yes! When I stood up in the waiting room I felt really lightheaded like I might black out, and I have this weird dull ache right at the tip of my right shoulder.",
          expression: "pain"
        },
        {
          id: "gi_urinary_ddx",
          checklistId: "rf_ddx",
          tag: "GI / Urinary / Fever screen",
          patterns: ["fever", "temperature", "vomit", "nausea", "diarrhoea", "bowel", "urine", "burning", "passing urine", "pee", "wee", "sting", "stinging"],
          reply: "I feel a bit nauseous from the pain, no vomiting, no diarrhoea, no fever and no stinging when I pass urine.",
          expression: "pain"
        },
        {
          id: "ectopic_risk_factors",
          checklistId: "bg_ectopic_risks",
          tag: "Ectopic risk factors",
          patterns: ["pelvic infection", "pelvic inflammatory", "chlamydia", "sti", "ectopic before", "coil", "intrauterine", "surgery", "tubal", "ivf", "previous pregnanc", "smoke", "ectopic pregnancy before", "an ectopic pregnancy"],
          reply: "I have never been pregnant before and never had surgery or a coil. I did have a chlamydia infection with pelvic pain about three years ago that needed antibiotics. I do not smoke.",
          expression: "anxious"
        },
        {
          id: "ice_worries",
          checklistId: "ice_concerns",
          tag: "ICE",
          patterns: ["worried", "think is causing", "concerns", "scared", "hoping"],
          reply: "I thought maybe appendicitis, or if I am pregnant I am terrified I am losing the baby or something dangerous is happening.",
          expression: "anxious"
        },
        {
          id: "bg_meds_allergies",
          checklistId: "bg_meds_allergies",
          tag: "PMH, Meds & Allergies",
          patterns: ["medication", "tablets", "allerg", "medical condition", "past medical"],
          reply: "I am normally fit and well, take no regular medicines and have no allergies.",
          expression: "calm"
        },
        {
          id: "plan_ectopic_dx",
          checklistId: "plan_ectopic_dx",
          tag: "Explain suspected ectopic pregnancy",
          patterns: ["positive", "ectopic", "outside the womb", "fallopian tube", "bleeding inside", "rupture"],
          reply: "An ectopic pregnancy, where the pregnancy is growing in the tube and might be bleeding inside? Oh gosh... am I going to be okay?",
          expression: "anxious"
        },
        {
          id: "plan_urgent_gynae_resus",
          checklistId: "plan_gynae_resus",
          tag: "Urgent gynae referral, NBM, IV, G&S, analgesia",
          patterns: ["gynaecology", "gynae", "registrar", "senior", "nil by mouth", "fast", "drip", "cannula", "iv access", "group and save", "bloods", "rhesus", "anti-d", "pain relief", "analgesia", "surgery", "ultrasound"],
          reply: "Please do get the gynaecology team straight away, and some pain relief would really help. Thank you for explaining everything so clearly and taking this seriously.",
          expression: "reassured"
        }
      ],
      fallbackReplies: [
        "Sorry doctor, the pain caught me for a second. Could you ask that again?",
        "I am feeling quite dizzy lying here. Do you know what is causing this pain?"
      ],
      checklist: [
        { id: "open_id", domain: "opening", label: "Introduces self, role and confirms patient identity", detail: "Name, role and confirms Priya Sharma + DOB." },
        { id: "hpc_pain", domain: "hpc", label: "Takes focused pain history (SOCRATES)", detail: "Right iliac fossa pain, 18 h onset, acutely sharper 8/10 over last 3 h." },
        { id: "hpc_lmp", domain: "hpc", label: "Asks LMP, cycle regularity, contraception and pregnancy possibility", detail: "LMP 7 weeks ago (normally regular 28-day cycles), unprotected intercourse." },
        { id: "hpc_bleeding", domain: "hpc", label: "Asks about vaginal bleeding/spotting", detail: "Light dark brown spotting since yesterday." },
        { id: "rf_rupture", domain: "red_flags", label: "Screens rupture red flags (postural dizziness and shoulder-tip pain)", detail: "Presyncope on standing + right shoulder-tip pain (diaphragmatic irritation from haemoperitoneum)." },
        { id: "rf_ddx", domain: "red_flags", label: "Screens differential red flags (fever, GI, urinary)", detail: "Helps differentiate from appendicitis, PID or UTI." },
        { id: "ice_concerns", domain: "ice", label: "Explores patient's worries sensitively", detail: "Addresses fear of appendicitis vs pregnancy loss/danger." },
        { id: "bg_ectopic_risks", domain: "background", label: "Elicits ectopic pregnancy risk factors", detail: "Previous chlamydia/PID 3 years ago (also screens prior ectopic, tubal surgery, IUD, smoking)." },
        { id: "bg_meds_allergies", domain: "background", label: "Checks PMH, medications and allergies", detail: "Normally fit and well, no regular meds, NKDA." },
        { id: "ex_upt", domain: "exam", label: "Performs urgent urine pregnancy test (beta-hCG)", detail: "Positive urine beta-hCG: mandatory first-line test per NICE NG126." },
        { id: "ex_abdo", domain: "exam", label: "Performs focused abdominal examination", detail: "RIF tenderness with guarding and rebound (avoid repeated bimanual exams if rupture suspected)." },
        { id: "ex_bloods", domain: "exam", label: "Orders wide-bore IV access, FBC, Group & Save, Rh status and serum beta-hCG", detail: "Prepares for potential surgical emergency and checks Rhesus status for anti-D." },
        { id: "plan_ectopic_dx", domain: "plan", label: "Explains suspected ectopic pregnancy clearly and empathetically", detail: "Explains positive test and why right-sided pain + shoulder-tip pain + dizziness need urgent action." },
        { id: "plan_gynae_resus", domain: "plan", label: "Escalates urgently to senior gynaecology, keeps NBM and gives analgesia", detail: "Immediate senior gynae review (NICE NG126), NBM for theatre, IV access/fluids if hypotensive, analgesia." }
      ],
      pearls: [
        "NICE NG126: Always perform a urine pregnancy test in any woman of reproductive age presenting with abdominal pain, vaginal bleeding or syncope.",
        "Shoulder-tip pain + postural dizziness + tachycardia/hypotension + RIF guarding in early pregnancy = suspected ruptured ectopic pregnancy with haemoperitoneum until proven otherwise.",
        "Immediate actions: urgent senior gynaecology referral, keep NBM, 2x wide-bore IV access, FBC, Group & Save / crossmatch, Rhesus status (anti-D prophylaxis if RhD negative and surgical management per NICE NG126) and safe analgesia."
      ]
    },

    /* =====================================================================
       STATION 11: DIFFICULT AIRWAY & GA PRE-OP PLAN (PRE-OP CLINIC)
       ===================================================================== */
    {
      id: "difficult-airway-preop",
      filterCategory: "anaesthetics",
      title: "Difficult Airway & GA Pre-Op Plan",
      subtitle: "Anticipated Difficult Airway & Awake Tracheal Intubation (DAS / AoA)",
      specialty: "Anaesthetics",
      setting: "Pre-Op Clinic",
      difficulty: "CT1 / Finals",
      durationSec: 480,
      candidateRole: "CT1 Anaesthetics doctor in Pre-Op Clinic",
      patient: {
        name: "Mr David Okafor",
        firstName: "David",
        age: 54,
        dob: "22 August 1972",
        sex: "male",
        voicePitch: 0.88,
        avatar: {
          skin: "#7A4B2E",
          hair: "#1A1716",
          hairStyle: "short-receding",
          shirt: "#184A63",
          glasses: true,
          defaultExpression: "anxious"
        }
      },
      briefing: "You are the anaesthetics resident in Pre-Operative Assessment Clinic. Mr David Okafor (54, BMI 36) is booked for an elective laparoscopic inguinal hernia repair under general anaesthesia next week. He has brought a Difficult Airway Alert card from a previous appendicectomy. Take a focused anaesthetic and airway history, review his airway exam and alert card, explain the safest airway plan (awake tracheal intubation versus videolaryngoscopy), cover risks and fasting rules, and address his concerns.",
      openingLine: "Hello doctor. I brought this red airway alert card from my appendix operation three years ago. The anaesthetist back then told me never to lose it, and honestly I am quite nervous about being put to sleep again.",
      observations: {
        rr: { val: "15 /min", abnormal: false },
        spo2: { val: "97% on air", abnormal: false },
        bp: { val: "136/84 mmHg", abnormal: false },
        hr: { val: "74 bpm", abnormal: false },
        temp: { val: "36.6 C", abnormal: false },
        acvpu: { val: "Alert", abnormal: false },
        news2: 0,
        news2Band: "Low (BMI 36, high-risk airway)"
      },
      exams: [
        {
          id: "ex-alert-card",
          title: "Difficult Airway Alert Card Review",
          subtitle: "DAS Airway Alert documentation from prior appendicectomy",
          checklistId: "ex_alert_card",
          finding: "DAS Airway Alert Card (3 years ago, laparoscopic appendicectomy): 'Difficult direct laryngoscopy: Cormack-Lehane grade 3 view, two attempts, intubated with bougie and size 7.5 ETT. Two-handed mask ventilation with Guedel airway required. Recommend awake tracheal intubation or senior videolaryngoscopy for future GA.'",
          abnormal: true
        },
        {
          id: "ex-airway",
          title: "Focused Bedside Airway Examination",
          subtitle: "Mallampati, TMD, mouth opening, neck extension, dentition",
          checklistId: "ex_airway",
          finding: "BMI 36 kg/m2, collar size 46 cm. Modified Mallampati class 4 (only hard palate visible). Inter-incisor mouth opening 3.0 cm. Thyromental distance 5.5 cm (< 6 cm). Limited cervical spine extension due to neck stiffness. Upper lip bite test class 2. Own teeth intact, no loose teeth or crowns.",
          abnormal: true
        },
        {
          id: "ex-stopbang",
          title: "OSA Screen (STOP-BANG) & Baseline Investigations",
          subtitle: "Sleep apnoea risk stratification and pre-op checks",
          checklistId: "ex_stopbang",
          finding: "STOP-BANG score 8/8 (High risk for OSA: Snoring, Tiredness, Observed apnoeas, High BP, BMI > 35, Age > 50, Neck > 40 cm, Male). Baseline ECG: normal sinus rhythm. HbA1c 44 mmol/mol, U&Es and FBC normal.",
          abnormal: true
        }
      ],
      quickPrompts: [
        { group: "Opening & Alert Card", items: [
          "Hello, I am the anaesthetics doctor. Can you confirm your full name and date of birth?",
          "Tell me about your previous operation and what happened with your airway and the alert card."
        ]},
        { group: "OSA, Reflux & Teeth", items: [
          "Do you snore loudly, stop breathing in your sleep or feel very sleepy during the day?",
          "Do you get any acid reflux, heartburn, neck stiffness or have any loose teeth or crowns?"
        ]},
        { group: "Background & Concerns", items: [
          "What medical conditions do you have, what medications do you take, and do you have any allergies?",
          "What are you most worried about with the anaesthetic?"
        ]},
        { group: "Airway Plan & Topicalisation", items: [
          "Because of your alert card and airway exam, the safest plan is awake tracheal intubation using a thin flexible camera, with videolaryngoscopy and senior support ready as backup.",
          "We spray strong local anaesthetic numbing spray into your throat and give gentle calming sedation while you keep breathing oxygen comfortably on your own, so you will not choke."
        ]},
        { group: "Risks & Fasting", items: [
          "Common side effects are a sore throat, hoarse voice or coughing during the spray; rarer risks include tooth damage, failed intubation or very rarely an emergency airway in the front of the neck.",
          "For fasting, please have no food or milky drinks for 6 hours before surgery, and clear water only up to 2 hours before."
        ]}
      ],
      intents: [
        {
          id: "intro",
          checklistId: "open_id",
          tag: "Opening / ID",
          patterns: ["name and date of birth", "confirm your name", "date of birth", "my name is", "i am dr", "i'm dr", "anaesthet", "hello", "good morning", "good afternoon"],
          reply: "I am David Okafor, born 22 August 1972. Thank you for taking the time to go through this with me.",
          expression: "anxious"
        },
        {
          id: "prev_airway_hx",
          checklistId: "hpc_airway_hx",
          tag: "Previous anaesthetic & alert card",
          patterns: ["alert card", "previous operation", "appendix", "appendicectomy", "what happened", "last anaesthetic", "difficult intubation", "breathing tube before", "cormack", "bougie", "breathing tube last", "trouble with your breathing tube", "tube last time", "problems with the tube"],
          reply: "Three years ago I had my appendix out. Afterwards the anaesthetist came to see me and said it was quite tricky to get the breathing tube in because my throat was tight and hard to see, so they needed a special guide rod called a bougie and gave me this red card.",
          expression: "anxious"
        },
        {
          id: "osa_symptoms",
          checklistId: "rf_osa",
          tag: "OSA & airway risk screen",
          patterns: ["snore", "snoring", "sleep apnoea", "apnoea", "stop breathing", "daytime sleep", "tired during the day", "cpap", "sleep study", "stop-bang", "stop bang"],
          reply: "My wife says I snore like a freight train and sometimes stop breathing for a few seconds before gasping. I do feel drowsy in the afternoons, though I have never had a formal sleep study or CPAP machine.",
          expression: "calm"
        },
        {
          id: "reflux_neck_teeth",
          checklistId: "rf_reflux_teeth",
          tag: "Reflux, neck mobility & dentition",
          patterns: ["reflux", "heartburn", "indigestion", "acid", "neck", "stiff", "loose teeth", "dental", "dentures", "crowns", "caps", "mouth opening", "open your mouth", "mouth wide"],
          reply: "I get mild heartburn if I eat late at night, so I take omeprazole occasionally. My neck has been stiff for years from an old rugby injury, and all my teeth are my own with no loose ones or dentures.",
          expression: "calm"
        },
        {
          id: "bg_pmh_meds",
          checklistId: "bg_pmh_meds",
          tag: "PMH, medications, allergies & social",
          patterns: ["medical condition", "past medical", "medication", "tablets", "allerg", "smoke", "alcohol", "weight", "blood pressure", "diabetes"],
          reply: "I have high blood pressure treated with amlodipine 5 mg once a day, and occasional omeprazole. No diabetes or heart disease, and no allergies. I stopped smoking ten years ago and drink a couple of pints at the weekend.",
          expression: "calm"
        },
        {
          id: "ice_choking",
          checklistId: "ice_concerns",
          tag: "ICE (Fear of choking while awake)",
          patterns: ["worried", "concerns", "scared", "nervous", "fear", "choking", "choke", "expectations", "hoping", "questions"],
          reply: "Someone at work mentioned they might put a tube down my throat while I am still awake! I am terrified I am going to feel like I am choking or gagging and panic.",
          expression: "anxious"
        },
        {
          id: "plan_ati_vl",
          checklistId: "plan_ati_vl",
          tag: "Explain ATI vs videolaryngoscopy plan",
          patterns: ["awake tracheal intubation", "awake intubation", "fibreoptic", "fiberoptic", "flexible camera", "camera", "videolaryngoscop", "video laryngoscop", "backup plan", "plan b", "safest", "breathing on your own", "before putting you to sleep"],
          reply: "Right, so placing the tube gently with a tiny camera before putting me off to sleep means I keep breathing safely for myself the whole time, and you have a video camera and senior team ready too. That actually makes a lot of sense.",
          expression: "reassured"
        },
        {
          id: "plan_topical_sedation",
          checklistId: "plan_topical_sedation",
          tag: "Topicalisation, mild sedation & choking reassurance",
          patterns: ["numbing spray", "local anaesthetic", "lidocaine", "topical", "sedation", "calming", "relax", "gag reflex", "not choke", "won't choke", "will not choke", "oxygen", "pause", "stop", "numb the back", "throat with a spray", "numbing", "spray your throat", "spray the back"],
          reply: "Oh, hearing that the numbing spray switches off the gag reflex and that I can have gentle calming medicine while breathing oxygen makes me feel so much less frightened. Thank you for explaining it so calmly.",
          expression: "reassured"
        },
        {
          id: "plan_risks",
          checklistId: "plan_risks",
          tag: "Airway risks (sore throat, dental, failed intubation / eFONA)",
          patterns: ["risk", "sore throat", "hoarse", "cough", "bleed", "tooth", "dental", "damage", "failed intubation", "front of the neck", "front of neck", "efona", "emergency airway", "tracheostomy"],
          reply: "A sore throat or hoarse voice I can easily cope with, and I appreciate you being honest about the rare risks like tooth damage or needing an emergency airway in the neck so I know you have every backup planned.",
          expression: "calm"
        },
        {
          id: "plan_fasting",
          checklistId: "plan_fasting",
          tag: "Fasting rules & day-of-surgery prep",
          patterns: ["fast", "fasting", "nil by mouth", "6 hours", "six hours", "2 hours", "two hours", "clear fluid", "clear water", "eat", "drink", "amlodipine", "morning of surgery"],
          reply: "Six hours for food and milky drinks, and clear water up to two hours before. Should I still take my amlodipine with a sip of water on the morning? Got it, thank you doctor.",
          expression: "reassured"
        }
      ],
      fallbackReplies: [
        "Sorry doctor, I did not quite follow that. Could you explain how that affects my anaesthetic?",
        "I am mainly worried about how you will keep my breathing safe without me feeling like I am choking."
      ],
      checklist: [
        { id: "open_id", domain: "opening", label: "Introduces self, role and confirms patient identity", detail: "Name, anaesthetics role, confirms David Okafor + DOB." },
        { id: "hpc_airway_hx", domain: "hpc", label: "Takes focused previous anaesthetic and difficult airway history", detail: "Elicits prior appendicectomy, Cormack-Lehane grade 3 view, bougie needed, DAS alert card." },
        { id: "rf_osa", domain: "red_flags", label: "Screens obstructive sleep apnoea (OSA) symptoms", detail: "Loud snoring, witnessed apnoeas, daytime somnolence (STOP-BANG 8/8 high risk)." },
        { id: "rf_reflux_teeth", domain: "red_flags", label: "Checks aspiration risk (reflux), neck mobility and dentition", detail: "Mild GORD, stiff cervical spine, intact own teeth." },
        { id: "ice_concerns", domain: "ice", label: "Explores patient's specific fear of choking while awake", detail: "Identifies and validates fear of gagging/choking during awake intubation." },
        { id: "bg_pmh_meds", domain: "background", label: "Checks PMH, medications, allergies and smoking/alcohol", detail: "Hypertension on amlodipine 5 mg, PRN omeprazole, NKDA, ex-smoker." },
        { id: "ex_alert_card", domain: "exam", label: "Reviews the Difficult Airway Alert Card details", detail: "Notes Grade 3 view, 2 attempts, bougie, 2-handed mask ventilation with Guedel airway." },
        { id: "ex_airway", domain: "exam", label: "Performs structured bedside airway examination", detail: "Mallampati 4, TMD 5.5 cm, mouth opening 3.0 cm, restricted neck extension, BMI 36." },
        { id: "ex_stopbang", domain: "exam", label: "Reviews OSA risk (STOP-BANG) and baseline pre-op checks", detail: "STOP-BANG 8/8 (high OSA risk affects post-op opioid and monitoring plan)." },
        { id: "plan_ati_vl", domain: "plan", label: "Explains awake tracheal intubation (ATI) vs videolaryngoscopy plan clearly", detail: "Per DAS ATI (2020): explains why ATI maintains spontaneous breathing until tube confirmed, with senior VL backup." },
        { id: "plan_topical_sedation", domain: "plan", label: "Explains airway topicalisation, cautious sedation and reassures against choking", detail: "Local anaesthetic spray (lidocaine max 9 mg/kg lean body weight), oxygen, minimal sedation, abolishes gag reflex." },
        { id: "plan_risks", domain: "plan", label: "Discusses common and rare airway risks honestly", detail: "Sore throat, hoarseness, coughing; rarer dental injury, failed intubation and very rare eFONA." },
        { id: "plan_fasting", domain: "plan", label: "Gives clear UK pre-operative fasting instructions", detail: "AoA fasting: 6 h food/milk, 2 h clear fluids (plus routine amlodipine with sip of water)." }
      ],
      pearls: [
        "DAS Awake Tracheal Intubation (ATI) Guidelines (2020): Consider ATI whenever both difficult intubation and difficult oxygenation (mask ventilation / SGA) or high aspiration risk are anticipated. Supplemental oxygen (ideally HFNO) should be delivered throughout.",
        "Airway topicalisation: Lidocaine is first-line, with a maximum dose of 9 mg/kg of LEAN body weight (critical in obesity, e.g. BMI 36, to avoid local anaesthetic systemic toxicity).",
        "If conscious sedation is used during ATI (e.g. remifentanil TCI or dexmedetomidine), DAS recommends a dedicated second anaesthetist to monitor sedation and never over-sedate a patient with suspected OSA.",
        "Two-point tube confirmation (visualisation of tracheal rings/carina + continuous waveform capnography) is mandatory BEFORE inducing general anaesthesia."
      ]
    },

    /* =====================================================================
       STATION 12: ACUTE BACK PAIN & CAUDA EQUINA RED FLAGS (A&E MAJORS)
       ===================================================================== */
    {
      id: "cauda-equina",
      filterCategory: "ae",
      title: "Acute Back Pain & Cauda Equina Red Flags",
      subtitle: "Suspected Cauda Equina Syndrome (GIRFT 2023 / NICE NG59)",
      specialty: "Neurosurgery / Emergency Medicine",
      setting: "A&E Majors",
      difficulty: "Core UKMLA",
      durationSec: 480,
      candidateRole: "FY2 doctor in A&E Majors",
      patient: {
        name: "Mr Mark Henderson",
        firstName: "Mark",
        age: 46,
        dob: "03 November 1980",
        sex: "male",
        voicePitch: 0.91,
        avatar: {
          skin: "#E6BC9A",
          hair: "#4A3525",
          hairStyle: "short",
          shirt: "#B45309",
          glasses: false,
          defaultExpression: "pain"
        }
      },
      briefing: "You are the FY2 doctor in A&E Majors. Mr Mark Henderson, a 46-year-old builder, has attended with severe lower back pain radiating into both legs for the last 24 hours. Take a focused history screening all Cauda Equina Syndrome (CES) red flags, perform the focused neurological exam and essential bedside scan, and explain your urgent management plan per the GIRFT National CES Pathway and NICE NG59.",
      openingLine: "Doctor, my lower back went yesterday afternoon lifting a bag of cement, and now I have shooting pain down both legs and I feel really strange down below.",
      observations: {
        rr: { val: "18 /min", abnormal: false },
        spo2: { val: "98% on air", abnormal: false },
        bp: { val: "148/88 mmHg", abnormal: false },
        hr: { val: "92 bpm", abnormal: true },
        temp: { val: "36.7 C", abnormal: false },
        acvpu: { val: "Alert", abnormal: false },
        news2: 1,
        news2Band: "Low (NEWS2 1, spinal surgical emergency)"
      },
      exams: [
        {
          id: "ex-ll-neuro",
          title: "Lower-Limb Neurological Examination",
          subtitle: "Myotomes L2-S1, dermatomes, reflexes and straight leg raise",
          checklistId: "ex_ll_neuro",
          finding: "Bilateral L5/S1 weakness: ankle dorsiflexion 3/5 left, 4/5 right; plantarflexion 4/5 bilaterally. Reduced light touch and pinprick over lateral calf and sole of both feet (L5/S1). Bilateral ankle jerks absent. Straight leg raise reproduces bilateral radicular pain at 30 degrees.",
          abnormal: true
        },
        {
          id: "ex-saddle-dre",
          title: "Perianal / Saddle Sensation & DRE (with Chaperone)",
          subtitle: "S2-S4 light touch/pinprick and anal sphincter tone",
          checklistId: "ex_saddle_dre",
          finding: "Chaperone present, consent gained. Reduced pinprick and light touch sensation across the perianal and perineal saddle region (S2 to S4). DRE shows reduced resting and voluntary anal sphincter tone. (Note: per GIRFT 2023, a normal DRE never excludes CES.)",
          abnormal: true
        },
        {
          id: "ex-bladder-scan",
          title: "Post-Void Bladder Ultrasound Scan",
          subtitle: "Pre- and post-void residual urine volume (GIRFT threshold > 200 mL)",
          checklistId: "ex_bladder_scan",
          finding: "Patient attempted to void and passed only 40 mL with straining. Post-void residual (PVR) volume on bedside bladder scan: 420 mL (markedly elevated, > 200 mL threshold, confirming painless urinary retention).",
          abnormal: true
        }
      ],
      quickPrompts: [
        { group: "Opening & Pain", items: [
          "Hello, I am the FY2 doctor. Can you confirm your full name and date of birth?",
          "Tell me about your back pain: when did it start, where does it go, and how bad is it?"
        ]},
        { group: "CES Red Flags", items: [
          "Have you noticed any numbness around your bottom, groin or when wiping after going to the toilet?",
          "Have you had any trouble passing urine, feeling your bladder fill, or any leaking or dribbling of urine?",
          "Have you had any loss of bowel control, accidental soiling, or weakness or stumbling in your legs?"
        ]},
        { group: "Other Red Flags & Background", items: [
          "Have you had any fever, unexplained weight loss, night sweats, history of cancer or recent spinal injections?",
          "What medical conditions do you have, what tablets do you take, and do you have any allergies?"
        ]},
        { group: "ICE", items: [
          "What were you worried might be going on with your back?"
        ]},
        { group: "GIRFT / NICE NG59 Plan", items: [
          "Your symptoms and bladder scan point to suspected Cauda Equina Syndrome, where the nerves at the base of the spine are being compressed and need emergency assessment.",
          "I am arranging an emergency MRI scan of your spine right away, calling the neurosurgery team now, keeping you nil by mouth in case of emergency surgery, and giving you pain relief."
        ]}
      ],
      intents: [
        {
          id: "intro",
          checklistId: "open_id",
          tag: "Opening / ID",
          patterns: ["name and date of birth", "confirm your name", "date of birth", "my name is", "i am dr", "i'm dr", "fy2", "hello", "good morning", "good afternoon"],
          reply: "I am Mark Henderson, born 3 November 1980. Sorry, I can barely sit still with this pain.",
          expression: "pain"
        },
        {
          id: "pain_bilat_sciatica",
          checklistId: "hpc_pain",
          tag: "Back pain & bilateral sciatica",
          patterns: ["where is the pain", "back pain", "when did it start", "both legs", "radiat", "shooting", "sciatica", "how severe", "out of 10", "lifting", "shoot down", "shoots down", "shooting down", "go down your legs", "going down your legs"],
          reply: "It started 24 hours ago after lifting heavy cement bags on site. It is a constant 9 out of 10 pain in my lower back shooting right down the backs of both thighs and calves into my feet.",
          expression: "pain"
        },
        {
          id: "rf_saddle",
          checklistId: "rf_saddle",
          tag: "Saddle / perineal anaesthesia",
          patterns: ["saddle", "numb", "wiping", "toilet paper", "bottom", "perine", "groin", "genital", "down below", "sit on"],
          reply: "Yes, that is the weird bit! When I went to the toilet this morning I could not feel the toilet paper wiping my bottom at all, and my groin feels totally numb.",
          expression: "anxious"
        },
        {
          id: "rf_bladder",
          checklistId: "rf_bladder",
          tag: "Bladder dysfunction / retention",
          patterns: ["urine", "bladder", "passing water", "pee", "wee", "dribbl", "leaking", "incontinen", "retention", "empty your bladder", "stream", "not emptying", "emptying properly", "empty properly", "emptying your bladder"],
          reply: "Since last night I have struggled to start passing urine. I do not really feel when my bladder is full, and an hour ago a bit just dribbled out into my trousers without me realising.",
          expression: "anxious"
        },
        {
          id: "rf_bowel_motor",
          checklistId: "rf_bowel_motor",
          tag: "Bowel control, sexual function & leg weakness",
          patterns: ["bowel", "faec", "fecal", "stool", "soil", "poo", "weakness", "legs", "foot drop", "stumble", "trip", "walk", "erection", "sexual"],
          reply: "I have not soiled myself, though I cannot feel properly when passing wind. My legs feel really heavy and my left foot kept catching on the floor when I walked in.",
          expression: "pain"
        },
        {
          id: "rf_malignancy_infection",
          checklistId: "rf_other_spine",
          tag: "Malignancy / infection / trauma screen",
          patterns: ["cancer", "malignancy", "weight loss", "fever", "temperature", "night sweat", "infection", "iv drug", "steroid", "injection", "trauma", "fall"],
          reply: "No fever, no weight loss, no history of cancer, no steroids and no spinal injections. Just the heavy lifting yesterday.",
          expression: "calm"
        },
        {
          id: "ice_worries",
          checklistId: "ice_concerns",
          tag: "ICE",
          patterns: ["worried", "concerns", "think is causing", "scared", "paralys", "work", "hoping"],
          reply: "I thought it was just a slipped disc at first, but with the numbness and leaking urine I am terrified I am going to end up paralysed and unable to work.",
          expression: "anxious"
        },
        {
          id: "bg_pmh_meds",
          checklistId: "bg_pmh_meds",
          tag: "PMH, meds, allergies & social",
          patterns: ["medical condition", "past medical", "medication", "tablets", "allerg", "smoke", "alcohol", "job", "live with"],
          reply: "I am normally fit and well, just take ibuprofen now and then for aches. No allergies. I work as a self-employed builder and live with my partner. I smoke about five cigarettes a day.",
          expression: "calm"
        },
        {
          id: "plan_ces_dx",
          checklistId: "plan_ces_dx",
          tag: "Explain suspected Cauda Equina Syndrome",
          patterns: ["cauda equina", "nerve", "compress", "squashed", "emergency", "spinal cord", "base of the spine", "permanent"],
          reply: "Cauda Equina Syndrome... so the nerves controlling my bladder and legs are being squashed right now? Please do whatever needs to be done quickly.",
          expression: "anxious"
        },
        {
          id: "plan_mri_neurosurg",
          checklistId: "plan_mri_neurosurg",
          tag: "Emergency MRI, neurosurgery referral, NBM & analgesia",
          patterns: ["mri", "scan", "neurosurg", "spinal team", "orthopaedic", "surgical", "nil by mouth", "fast", "catheter", "pain relief", "analgesia", "decompression", "operation", "theatre"],
          reply: "Thank you doctor. I will stay nil by mouth and wait for the emergency MRI and the spinal surgeons. Having proper pain relief right now would be a huge help.",
          expression: "reassured"
        }
      ],
      fallbackReplies: [
        "Sorry doctor, the pain in my legs is distracting me. Could you ask that again?",
        "This numbness down below is really scaring me. Do I need an emergency scan?"
      ],
      checklist: [
        { id: "open_id", domain: "opening", label: "Introduces self, role and confirms patient identity", detail: "Name, role and confirms Mark Henderson + DOB." },
        { id: "hpc_pain", domain: "hpc", label: "Takes focused back and bilateral radicular pain history", detail: "24 h onset after heavy lifting, severe 9/10 low back pain with bilateral sciatica." },
        { id: "rf_saddle", domain: "red_flags", label: "Screens saddle / perineal anaesthesia", detail: "Loss of sensation when wiping after toilet and numb groin (S2 to S4)." },
        { id: "rf_bladder", domain: "red_flags", label: "Screens urinary retention / painless overflow incontinence", detail: "Difficulty initiating voiding, loss of bladder fullness sensation, painless dribbling." },
        { id: "rf_bowel_motor", domain: "red_flags", label: "Screens faecal incontinence, sexual dysfunction and progressive leg weakness", detail: "Reduced flatus sensation and bilateral leg weakness with left foot catching." },
        { id: "rf_other_spine", domain: "red_flags", label: "Screens malignancy, infection and fracture red flags", detail: "No fever, weight loss, cancer history, IVDU or major trauma." },
        { id: "ice_concerns", domain: "ice", label: "Explores patient's fears empathetically", detail: "Addresses fear of permanent paralysis and losing livelihood as a builder." },
        { id: "bg_pmh_meds", domain: "background", label: "Checks PMH, medications, allergies and social context", detail: "Fit and well, PRN ibuprofen, NKDA, builder, lives with partner." },
        { id: "ex_ll_neuro", domain: "exam", label: "Performs focused lower-limb neurological examination", detail: "Bilateral L5/S1 weakness, absent ankle jerks, positive bilateral SLR at 30 degrees." },
        { id: "ex_saddle_dre", domain: "exam", label: "Assesses perianal sensation / DRE with chaperone and consent", detail: "Reduced S2 to S4 sensation and reduced anal tone (knowing normal DRE never excludes CES)." },
        { id: "ex_bladder_scan", domain: "exam", label: "Performs post-void bladder ultrasound scan", detail: "Post-void residual 420 mL (> 200 mL GIRFT threshold confirming urinary retention)." },
        { id: "plan_ces_dx", domain: "plan", label: "Explains suspected Cauda Equina Syndrome clearly as an emergency", detail: "Plain-English explanation of nerve root compression requiring urgent action to protect bladder and legs." },
        { id: "plan_mri_neurosurg", domain: "plan", label: "Arranges emergency MRI spine, immediate neurosurgical referral, NBM and analgesia", detail: "GIRFT 2023 / NICE NG59: emergency MRI at presenting hospital (do not wait until morning), neurosurgery/spinal referral, NBM, IV access, analgesia, catheter if in retention." }
      ],
      pearls: [
        "GIRFT National Suspected Cauda Equina Syndrome Pathway (2023): Suspected acute CES requires an EMERGENCY MRI at the presenting hospital (ideally within 4 hours); never wait until the next morning.",
        "Post-void bladder scan: A post-void residual (PVR) > 200 mL strongly supports CES with retention, while a PVR < 200 mL does NOT exclude CES if clinical red flags are present.",
        "Digital rectal examination (DRE) has low sensitivity for CES: a normal DRE never rules out Cauda Equina Syndrome and must not delay emergency MRI.",
        "Prepare for potential emergency decompression (NCEPOD emergency): keep NBM, site IV access, send FBC/U&Es/clotting/Group & Save, give adequate analgesia and document exact time of symptom onset."
      ]
    },

    /* =====================================================================
       STATION 13: PAEDIATRIC FEVER & NON-BLANCHING RASH (A&E PAEDS)
       ===================================================================== */
    {
      id: "paeds-fever-rash",
      filterCategory: "ae",
      title: "Paediatric Fever & Non-Blanching Rash",
      subtitle: "Worried Parent: Suspected Meningococcal Sepsis (NICE NG143 / NG240)",
      specialty: "Paediatrics / Emergency Medicine",
      setting: "A&E Paeds",
      difficulty: "Core UKMLA",
      durationSec: 480,
      candidateRole: "FY2 doctor in Paediatric A&E",
      patient: {
        name: "Mrs Meera Patel (Mother of Leo, 3y)",
        firstName: "Meera",
        age: 33,
        dob: "19 May 1993",
        sex: "female",
        voicePitch: 1.08,
        avatar: {
          skin: "#C9926E",
          hair: "#1F1918",
          hairStyle: "shoulder",
          shirt: "#9E2A6B",
          glasses: false,
          defaultExpression: "anxious"
        }
      },
      briefing: "You are the FY2 doctor in Paediatric A&E. Mrs Meera Patel (33) has rushed in with her 3-year-old son Leo (weight 15 kg), who has had a high fever today, became very drowsy and floppy two hours ago, and has just developed purple spots on his tummy. Communicate empathetically with a terrified parent, take a rapid focused paediatric history (NICE NG143 traffic-light red flags, fluids, immunisations, contacts), review Leo's observations and exam, and explain your immediate life-saving management plan per NICE NG240.",
      openingLine: "Doctor, please help him! Leo is burning up, he has gone completely floppy and sleepy, and I just found these purple spots on his tummy that will not fade when I press a glass on them. Is it meningitis?",
      observations: {
        rr: { val: "42 /min", abnormal: true },
        spo2: { val: "95% on air", abnormal: true },
        bp: { val: "82/48 mmHg", abnormal: true },
        hr: { val: "162 bpm", abnormal: true },
        temp: { val: "39.2 C", abnormal: true },
        acvpu: { val: "Voice (drowsy/floppy)", abnormal: true },
        news2: 0,
        news2Band: "PEWS High Risk (NICE NG143 Red)"
      },
      exams: [
        {
          id: "ex-paeds-rash",
          title: "Skin, Rash & Perfusion Assessment",
          subtitle: "Tumbler test, capillary refill time and peripheries",
          checklistId: "ex_paeds_rash",
          finding: "Multiple 2 to 4 mm petechiae and early purpuric spots over trunk and thighs that DO NOT blanch under a clear glass (positive tumbler test). Peripheries cold and mottled; central capillary refill time 4 seconds (prolonged, >= 3 s).",
          abnormal: true
        },
        {
          id: "ex-paeds-neuro",
          title: "Paediatric ABCDE & Neurological Check",
          subtitle: "Airway, breathing, tone, responsiveness, meningism",
          checklistId: "ex_paeds_neuro",
          finding: "Airway patent; tachypnoeic (RR 42/min), clear chest. Lethargic and hypotonic ('floppy'), rouses briefly to voice with a weak whimpering cry, then drifts back to sleep. Mild neck stiffness and photophobia. Weight 15 kg.",
          abnormal: true
        },
        {
          id: "ex-paeds-bloods",
          title: "Bedside Blood Glucose & Urgent Bloods Plan",
          subtitle: "Immediate capillary glucose, cultures, gas/lactate, meningococcal PCR",
          checklistId: "ex_paeds_bloods",
          finding: "Bedside capillary blood glucose: 4.8 mmol/L (re-check closely). Urgent IV/IO access sited; bloods taken for blood cultures, venous blood gas (lactate 4.1 mmol/L), FBC, U&Es, CRP, clotting and EDTA whole blood for meningococcal PCR. Lumbar puncture DEFERRED (contraindicated in shock/reduced consciousness/purpura).",
          abnormal: true
        }
      ],
      quickPrompts: [
        { group: "Opening & Empathy", items: [
          "Hello, I am the doctor in Paediatric A&E. I can see how frightening this is and you did the exact right thing bringing Leo straight in. Can you confirm your name and Leo's date of birth?",
          "Tell me when Leo's fever started and how he has been over the last few hours."
        ]},
        { group: "NICE NG143 Red Flags", items: [
          "When did you notice the rash, and did it fade under a glass? Has he had cold hands and feet or mottled skin?",
          "Has he been drinking fluids or having wet nappies, and has he had any vomiting, seizures, leg pain or light sensitivity?"
        ]},
        { group: "Immunisations & Contacts", items: [
          "Is Leo up to date with all his routine childhood immunisations, and has anyone at home or nursery been unwell?",
          "Does Leo have any medical conditions, regular medicines or allergies?"
        ]},
        { group: "ICE", items: [
          "I know you asked about meningitis; what is worrying you most right now?"
        ]},
        { group: "Immediate NICE NG240 Plan", items: [
          "With Leo's high fever, drowsiness and non-blanching rash, we must treat this immediately as suspected meningococcal infection without waiting for test results.",
          "I am calling the senior paediatric resuscitation team right now, giving Leo oxygen, putting in an IV drip for urgent blood tests including blood cultures, gas and glucose, and giving urgent IV ceftriaxone antibiotics straight away without delaying for a lumbar puncture."
        ]}
      ],
      intents: [
        {
          id: "intro_empathy",
          checklistId: "open_id",
          tag: "Opening, ID & Empathy",
          patterns: ["name and", "confirm your name", "date of birth", "my name is", "i am dr", "i'm dr", "right thing", "frightening", "scary", "hello", "good morning", "good afternoon"],
          reply: "I am Meera Patel, and Leo's date of birth is 14 April 2023. Thank you, I am just so terrified for him.",
          expression: "anxious"
        },
        {
          id: "hpc_timeline",
          checklistId: "hpc_timeline",
          tag: "Fever & drowsiness timeline",
          patterns: ["when did", "fever start", "how long", "drowsy", "floppy", "sleepy", "how has he been", "timeline", "started"],
          reply: "He was completely fine yesterday. He woke up hot and miserable at 8 am with a temperature of 39.2, I gave him paracetamol, and about two hours ago he went really drowsy and floppy and stopped responding normally.",
          expression: "anxious"
        },
        {
          id: "rf_rash_perfusion",
          checklistId: "rf_rash_perfusion",
          tag: "Non-blanching rash & perfusion",
          patterns: ["rash", "spots", "tumbler", "fade", "blanch", "cold hands", "cold feet", "mottled", "pale", "colour", "color", "glass test", "under a glass", "glass against", "glass on", "press a glass", "pressed a glass", "pressing a glass", "a glass on", "a glass over", "a glass to", "hands and feet been cold", "hands and feet cold", "hands or feet cold", "hands and feet are cold"],
          reply: "I spotted three or four dark purple spots on his tummy half an hour ago and there are more already. They stayed dark under a drinking glass, and his hands and feet feel freezing cold and blotchy.",
          expression: "anxious"
        },
        {
          id: "rf_fluids_neuro",
          checklistId: "rf_fluids_neuro",
          tag: "Hydration, wet nappies & meningism",
          patterns: ["drink", "fluid", "wet napp", "nappies", "urine", "vomit", "fit", "seizure", "leg pain", "limb pain", "neck", "light", "photophobia", "cry"],
          reply: "He has not had a drink since breakfast and his last wet nappy was over six hours ago. He vomited once, cried when I turned the bedroom light on and complained his legs hurt earlier. No fits or shaking.",
          expression: "anxious"
        },
        {
          id: "bg_immunisations_contacts",
          checklistId: "bg_immunisations",
          tag: "Immunisations & sick contacts",
          patterns: ["immunis", "vaccin", "jabs", "menb", "nursery", "school", "contact", "anyone else", "unwell", "travel"],
          reply: "He has had all his UK routine jabs on time, including his meningitis B jabs. He goes to nursery three days a week, and I do not know of anyone else ill there, though my husband and I are at home with him.",
          expression: "calm"
        },
        {
          id: "bg_pmh_allergies",
          checklistId: "bg_pmh_allergies",
          tag: "PMH, birth history, meds & allergies",
          patterns: ["medical condition", "past medical", "born", "birth", "medication", "calpol", "paracetamol", "ibuprofen", "allerg"],
          reply: "He was born at term with no health problems, takes no regular medicines and has no allergies. I only gave him one dose of paracetamol this morning.",
          expression: "calm"
        },
        {
          id: "ice_worries",
          checklistId: "ice_concerns",
          tag: "ICE (Parent's fear)",
          patterns: ["worried", "concerns", "scared", "meningitis", "questions", "what are you thinking"],
          reply: "I am terrified it is meningitis or sepsis and that we have left it too late. Is he going to be okay? Can I stay right next to him?",
          expression: "anxious"
        },
        {
          id: "plan_meningococcal_dx",
          checklistId: "plan_meningococcal_dx",
          tag: "Explain suspected meningococcal sepsis honestly",
          patterns: ["meningococcal", "meningitis", "sepsis", "serious infection", "bloodstream", "treat immediately", "straight away", "without waiting"],
          reply: "Okay... thank you for being honest with me. Yes, please treat him straight away and do whatever he needs.",
          expression: "anxious"
        },
        {
          id: "plan_escalate_abx",
          checklistId: "plan_escalate_abx",
          tag: "Senior paeds escalation, IV/IO, bloods & urgent IV ceftriaxone",
          patterns: ["senior", "paediatric", "pediatric", "resus", "registrar", "consultant", "ceftriaxone", "antibiotic", "iv access", "drip", "cannula", "intraosseous", "blood culture", "blood gas", "glucose", "fluid bolus", "oxygen", "lumbar puncture", "spinal tap", "not delay", "public health", "ukhsa"],
          reply: "I am so relieved the senior team and IV antibiotics are starting right now. Thank you for letting me stay by his side and explaining everything step by step.",
          expression: "reassured"
        }
      ],
      fallbackReplies: [
        "Please doctor, Leo looks so pale and sleepy. What are you going to do for him right now?",
        "I am sorry, I am just panicking. Can you tell me what is happening next for Leo?"
      ],
      checklist: [
        { id: "open_id", domain: "opening", label: "Introduces self, validates frightened parent and confirms ID", detail: "Calm, empathetic opening, praises bringing Leo straight in, confirms Meera Patel and Leo's DOB." },
        { id: "hpc_timeline", domain: "hpc", label: "Establishes rapid timeline of fever and drowsiness", detail: "Fever 39.2 C since 8 am, acutely drowsy and floppy for 2 hours." },
        { id: "rf_rash_perfusion", domain: "red_flags", label: "Screens NICE NG143 red flags: non-blanching rash and cold/mottled peripheries", detail: "Spreading purple non-blanching spots (tumbler test positive) and cold mottled extremities." },
        { id: "rf_fluids_neuro", domain: "red_flags", label: "Screens hydration (wet nappies), meningism, limb pain and seizures", detail: "No wet nappy > 6 h, vomiting, photophobia, early leg pain (classic meningococcal red flag), no seizures." },
        { id: "ice_concerns", domain: "ice", label: "Addresses mother's fear directly and reassures she can stay with Leo", detail: "Acknowledges fear of meningitis/sepsis and keeps parent informed at bedside." },
        { id: "bg_immunisations", domain: "background", label: "Checks immunisation status and nursery/household contacts", detail: "Up-to-date UK schedule (note: vaccines do not cover all strains); nursery/household contacts for UKHSA prophylaxis." },
        { id: "bg_pmh_allergies", domain: "background", label: "Checks PMH, medications given and allergies (critical before antibiotics)", detail: "Born at term, no allergies (safe for ceftriaxone), paracetamol given this morning." },
        { id: "ex_paeds_rash", domain: "exam", label: "Assesses non-blanching petechial/purpuric rash and CRT", detail: "Positive tumbler test, cold mottled peripheries, CRT 4 s (NICE NG143 Red)." },
        { id: "ex_paeds_neuro", domain: "exam", label: "Performs rapid paediatric ABCDE and neurological assessment", detail: "RR 42, HR 162, BP 82/48, drowsy/floppy (V on AVPU), mild neck stiffness, weight 15 kg." },
        { id: "ex_paeds_bloods", domain: "exam", label: "Checks bedside glucose and orders cultures, blood gas/lactate and meningococcal PCR", detail: "Glucose 4.8 mmol/L, lactate 4.1 mmol/L, blood cultures + EDTA meningococcal PCR; defers LP." },
        { id: "plan_meningococcal_dx", domain: "plan", label: "Explains suspected meningococcal disease honestly and calmly", detail: "Clear explanation without jargon that this is treated immediately as suspected meningococcal infection." },
        { id: "plan_escalate_abx", domain: "plan", label: "Escalates immediately to senior paeds, gives O2, IV/IO access and urgent IV ceftriaxone without delaying for LP", detail: "NICE NG240 (2024): immediate senior paeds/resus team, IV ceftriaxone 80 mg/kg (1.2 g for 15 kg) within 1 hour, fluid resuscitation, no LP delay, notify UKHSA." }
      ],
      pearls: [
        "NICE NG240 (Meningitis and meningococcal disease, March 2024): Give empirical IV ceftriaxone (BNFC 80 mg/kg once daily, max 4 g) as soon as possible and within 1 hour of arrival. NEVER delay antibiotics to perform a lumbar puncture.",
        "Lumbar puncture is CONTRAINDICATED in suspected meningococcal septicaemia with shock, extensive/spreading purpura, coagulopathy or reduced consciousness.",
        "NICE NG143 Traffic Light Red features present here: non-blanching rash, drowsy/floppy (does not stay awake), weak cry, pale/mottled/cold peripheries, CRT >= 3 s, tachycardia and tachypnoea.",
        "Send whole blood (EDTA) for meningococcal PCR alongside blood cultures, venous blood gas (lactate) and bedside glucose, and notify UKHSA (Health Protection Team) for household/nursery contact prophylaxis."
      ]
    },

    /* =====================================================================
       STATION 14: RESPECT & DNACPR DISCUSSION (MEDICAL WARD)
       ===================================================================== */
    {
      id: "respect-dnacpr",
      filterCategory: "ward",
      title: "ReSPECT & DNACPR Discussion",
      subtitle: "Shared Advance Care Planning in Severe COPD (RCUK ReSPECT / GMC)",
      specialty: "Respiratory / Acute Medicine",
      setting: "Medical Ward",
      difficulty: "Core UKMLA",
      durationSec: 480,
      candidateRole: "FY2 doctor on the Respiratory Ward",
      patient: {
        name: "Mr Bernard Taylor",
        firstName: "Bernard",
        age: 79,
        dob: "08 February 1947",
        sex: "male",
        voicePitch: 0.85,
        avatar: {
          skin: "#E8C3A8",
          hair: "#C5CBD3",
          hairStyle: "short-receding",
          shirt: "#3B556E",
          glasses: true,
          defaultExpression: "calm"
        }
      },
      briefing: "You are the FY2 doctor on the medical ward. Mr Bernard Taylor (79) has been admitted for his fourth infective exacerbation of COPD this year (FEV1 26% predicted, home long-term oxygen therapy, breathless walking 5 metres). He is clinically stable on ward treatment and has full mental capacity. He asked the nurse if a doctor could talk to him about 'what happens if my heart stops'. Hold a compassionate, honest ReSPECT and DNACPR conversation per GMC and RCUK ReSPECT guidance.",
      openingLine: "Come in, doctor. Thank you for sitting down with me. This is my fourth time in hospital this year, and I wanted to ask honestly about what happens if my heart or breathing stops.",
      observations: {
        rr: { val: "22 /min", abnormal: true },
        spo2: { val: "90% on 2 L O2", abnormal: false },
        bp: { val: "126/74 mmHg", abnormal: false },
        hr: { val: "84 bpm", abnormal: false },
        temp: { val: "36.8 C", abnormal: false },
        acvpu: { val: "Alert (full capacity)", abnormal: false },
        news2: 4,
        news2Band: "Low (NEWS2 4, Scale 2, target 88-92%)"
      },
      exams: [
        {
          id: "ex-capacity",
          title: "Mental Capacity & Communication Check",
          subtitle: "Mental Capacity Act 2005 four-stage functional test",
          checklistId: "ex_capacity",
          finding: "Mr Taylor clearly understands his severe COPD diagnosis, retains information during the discussion, weighs up the burdens and benefits of CPR versus comfort-focused care, and communicates his wishes consistently. Full mental capacity confirmed.",
          abnormal: false
        },
        {
          id: "ex-records",
          title: "Clinical Summary & Functional Baseline",
          subtitle: "Spirometry, admissions, LTOT and Clinical Frailty Scale",
          checklistId: "ex_records",
          finding: "Severe COPD (FEV1 26% predicted, GOLD 4), home LTOT 16 h/day, 4 hospital admissions in 12 months. Exercise tolerance 5 metres on the flat; housebound; Clinical Frailty Scale (CFS) 6 (moderately frail). Responding well to current ward antibiotics, prednisolone and nebulisers.",
          abnormal: true
        }
      ],
      quickPrompts: [
        { group: "Opening & Understanding", items: [
          "Hello Mr Taylor, I am the ward doctor. Thank you for bringing this up. Would you like your family here or are you comfortable talking together now?",
          "First, could you tell me how you feel your breathing and health have been over the past year?"
        ]},
        { group: "Values & Priorities", items: [
          "When you think about the future, what matters most to you in terms of your comfort, independence and quality of life?"
        ]},
        { group: "Explaining CPR Honestly", items: [
          "CPR involves pressing very hard on the chest, electric shocks and putting a breathing tube in for intensive care. With severe COPD, the chance of surviving CPR and getting back to a good quality of life is very low, and it can cause real harm.",
          "Because of that, our medical recommendation would be not to attempt CPR if your heart stops, so that you could have a peaceful, dignified death when that time comes."
        ]},
        { group: "Crucial Reassurance (Active Care)", items: [
          "I want to be completely clear: a DNACPR decision does NOT mean we stop treating you. You will still get full active ward care including antibiotics, oxygen, steroids, nebulisers, non-invasive ventilation if helpful, and full comfort care."
        ]},
        { group: "ReSPECT Plan & Family", items: [
          "We record your wishes and ceiling of care on a ReSPECT form that stays with you and is reviewed regularly. How do you feel about that plan?",
          "With your permission, would you like me to speak with your daughter Susan so she knows your wishes too, and leave you a leaflet to read?"
        ]}
      ],
      intents: [
        {
          id: "intro_privacy",
          checklistId: "open_id",
          tag: "Opening, privacy & comfort",
          patterns: ["name and date of birth", "confirm your name", "date of birth", "my name is", "i am dr", "i'm dr", "ward doctor", "comfortable", "privacy", "bring this up", "hello", "good morning", "good afternoon"],
          reply: "I am Bernard Taylor, born 8 February 1947. Yes, I am quite comfortable talking just the two of us right now, thank you for making time.",
          expression: "calm"
        },
        {
          id: "understanding_copd",
          checklistId: "hpc_understanding",
          tag: "Check understanding of severe COPD",
          patterns: ["how you feel", "past year", "understanding", "lungs", "copd", "breathing", "admissions", "getting worse", "four times", "feeling in yourself", "how have you been feeling", "how have things been"],
          reply: "I know my lungs are badly worn out. Walking five yards to the kettle leaves me gasping even with my home oxygen, and every chest infection knocks me back further.",
          expression: "calm"
        },
        {
          id: "values_priorities",
          checklistId: "ice_values",
          tag: "Explore values & what matters most",
          patterns: ["matters most", "important to you", "priorities", "quality of life", "values", "wishes", "independence", "dignity", "comfort", "afraid", "worried"],
          reply: "What matters most to me is being comfortable, staying dignified and spending good time at home with my daughter Susan and my grandchildren. I really do not want to end up wired up to machines in intensive care.",
          expression: "calm"
        },
        {
          id: "explain_cpr",
          checklistId: "plan_cpr_honest",
          tag: "Plain-English explanation of CPR & low likelihood of success",
          patterns: ["chest compression", "press", "hard on the chest", "electric shock", "breathing tube", "ventilator", "intensive care", "icu", "very low", "unlikely", "chance", "broken ribs", "harm", "cpr involves", "what cpr", "break ribs", "pushing on the chest", "rarely works", "cpr", "heart stopped", "heart were to stop", "heart stops", "restart it", "restart your heart"],
          reply: "I am glad you explained that plainly. Pushing hard on my ribs and being put on a breathing machine in intensive care when my lungs are already this fragile sounds awful, especially if it is very unlikely to bring me back properly.",
          expression: "calm"
        },
        {
          id: "reassure_active_care",
          checklistId: "plan_active_care",
          tag: "Reassure DNACPR does NOT stop active ward treatment",
          patterns: ["does not mean", "doesn't mean", "not stop", "still treat", "still get", "active treatment", "antibiotic", "oxygen", "steroid", "nebuliser", "niv", "non-invasive", "comfort care", "symptom", "pain relief", "ward care", "not giving up"],
          reply: "Oh, thank goodness you said that! My biggest worry was that signing one of those forms meant the nurses and doctors would stop giving me antibiotics or oxygen when I get an infection. Knowing you will still treat me properly is a huge relief.",
          expression: "reassured"
        },
        {
          id: "respect_ceiling",
          checklistId: "plan_respect_form",
          tag: "ReSPECT form, ceiling of care & regular review",
          patterns: ["respect", "dnacpr", "dnr", "ceiling of care", "ward-based", "ward based", "document", "form", "travels with you", "gp", "reviewed", "change your mind", "recommendation"],
          reply: "Putting that on a ReSPECT form so everyone knows I want full ward treatment for infections and good symptom relief, but not CPR or intensive care ventilation, feels completely right to me.",
          expression: "reassured"
        },
        {
          id: "involve_family",
          checklistId: "plan_family_followup",
          tag: "Involve family (with consent) & written info",
          patterns: ["family", "daughter", "susan", "next of kin", "relatives", "update", "speak with", "leaflet", "written", "copy", "questions"],
          reply: "Yes please, I would love you to explain it to my daughter Susan when she visits this evening, and a copy of the ReSPECT form and leaflet would really help us both. Thank you for being so kind and honest.",
          expression: "reassured"
        },
        {
          id: "bg_social_support",
          checklistId: "bg_social",
          tag: "Background & home support",
          patterns: ["live", "at home", "carers", "help at home", "support", "medication", "allerg"],
          reply: "I live in a bungalow on my own since my wife passed away, and my daughter Susan pops in every day to help with shopping. I have my home oxygen concentrator, inhalers and no allergies.",
          expression: "calm"
        }
      ],
      fallbackReplies: [
        "Could you say that again a little more simply, doctor? I want to make sure I understand properly.",
        "My main worry is whether a Do Not Resuscitate form means you stop treating my chest infections too."
      ],
      checklist: [
        { id: "open_id", domain: "opening", label: "Introduces self, ensures privacy and checks readiness to talk", detail: "Warm, unhurried opening; confirms Bernard Taylor + DOB and checks comfort." },
        { id: "hpc_understanding", domain: "hpc", label: "Explores patient's understanding of his severe COPD trajectory", detail: "Elicits awareness of 4 admissions this year, LTOT and 5 m exercise tolerance." },
        { id: "ice_values", domain: "ice", label: "Explores patient's values, fears and what matters most to him", detail: "Comfort, dignity, time at home with family; does not want invasive ICU ventilation." },
        { id: "bg_social", domain: "background", label: "Checks home circumstances and support network", detail: "Lives alone in bungalow, daily support from daughter Susan, home LTOT." , examplePhrasing: "How are you managing at home day to day, and do you have family or carers helping?" },
        { id: "ex_capacity", domain: "exam", label: "Confirms full mental capacity for advance care planning", detail: "Understands, retains, weighs and communicates wishes clearly (MCA 2005)." },
        { id: "ex_records", domain: "exam", label: "Reviews clinical baseline (FEV1 26%, LTOT, CFS 6, ward response)", detail: "Grounds clinical recommendation in objective severe frailty/GOLD 4 COPD." },
        { id: "plan_cpr_honest", domain: "plan", label: "Explains plainly what CPR involves and its very low chance of meaningful survival", detail: "Honest, jargon-free explanation of compressions, shocks, ventilation and burdens/harms." },
        { id: "plan_active_care", domain: "plan", label: "Explicitly reassures that DNACPR does NOT stop active ward treatment or comfort care", detail: "Crucial UK OSCE mark: confirms ongoing antibiotics, O2, steroids, nebulisers, ward NIV if appropriate, and symptom relief." },
        { id: "plan_respect_form", domain: "plan", label: "Agrees and documents ceiling of care on ReSPECT form (with regular review)", detail: "RCUK ReSPECT: ward-based active care + comfort, not for CPR / invasive ICU; travels with patient." },
        { id: "plan_family_followup", domain: "plan", label: "Offers to involve family (with consent) and provide written ReSPECT copy/leaflet", detail: "Offers to update daughter Susan with Bernard's permission and give written info." }
      ],
      pearls: [
        "RCUK ReSPECT & GMC Treatment and care towards the end of life: A DNACPR recommendation applies ONLY to cardiopulmonary arrest. Always state explicitly that active ward treatment (antibiotics, oxygen, fluids, steroids, ward-based NIV if appropriate) and comfort care continue in full.",
        "Where a patient has mental capacity, you have a legal and ethical duty (Tracey judgment / GMC) to inform and involve them in DNACPR discussions unless doing so would cause genuine physical or psychological harm.",
        "ReSPECT records personalised emergency care recommendations (both what IS wanted, such as active ward treatment and comfort, and what is NOT, such as CPR or invasive ICU ventilation) and is reviewed as clinical status changes."
      ]
    },

    /* =====================================================================
       STATION 15: MEDICATION ERROR & DUTY OF CANDOUR (MEDICAL WARD)
       ===================================================================== */
    {
      id: "duty-of-candour",
      filterCategory: "ward",
      title: "Medication Error & Duty of Candour",
      subtitle: "Double Antihypertensive Dose on the Ward (GMC Duty of Candour)",
      specialty: "Clinical Governance / Acute Medicine",
      setting: "Medical Ward",
      difficulty: "Core UKMLA",
      durationSec: 480,
      candidateRole: "FY2 doctor on the Medical Ward",
      patient: {
        name: "Mrs Brenda Clarke",
        firstName: "Brenda",
        age: 64,
        dob: "27 September 1962",
        sex: "female",
        voicePitch: 1.0,
        avatar: {
          skin: "#E8C0A2",
          hair: "#8D7B6E",
          hairStyle: "bob",
          shirt: "#2B6A5A",
          glasses: true,
          defaultExpression: "anxious"
        }
      },
      briefing: "You are the FY2 doctor on the medical ward. Mrs Brenda Clarke (64), admitted with community-acquired pneumonia, was accidentally given a double morning dose of her blood pressure tablets (ramipril 10 mg instead of 5 mg, and amlodipine 10 mg instead of 5 mg) two hours ago due to a duplicate entry on the electronic prescribing chart. Speak with Mrs Clarke promptly and honestly per GMC Duty of Candour: explain what happened without blaming colleagues, apologise sincerely, assess her clinical safety and observations, outline the monitoring/management plan, explain the Datix incident report and written follow-up, and address her concerns.",
      openingLine: "Hello doctor. I was just about to ring the bell because I felt quite light-headed when I stood up to go to the loo a few minutes ago. Is everything alright?",
      observations: {
        rr: { val: "17 /min", abnormal: false },
        spo2: { val: "96% on air", abnormal: false },
        bp: { val: "98/58 mmHg", abnormal: true },
        hr: { val: "86 bpm", abnormal: false },
        temp: { val: "37.1 C", abnormal: false },
        acvpu: { val: "Alert", abnormal: false },
        news2: 2,
        news2Band: "Low (NEWS2 2, symptomatic postural drop)"
      },
      exams: [
        {
          id: "ex-postural-bp",
          title: "Lying & Standing Blood Pressure Check",
          subtitle: "Assess orthostatic hypotension and current symptoms",
          checklistId: "ex_postural_bp",
          finding: "Lying BP 102/62 mmHg (asymptomatic lying flat). Standing BP 86/50 mmHg after 1 minute (postural drop of 16 mmHg systolic with mild light-headedness; returned to bed safely). HR 86 bpm regular. No chest pain or focal neurology.",
          abnormal: true
        },
        {
          id: "ex-drug-chart",
          title: "Electronic Prescribing Chart & Safety Action",
          subtitle: "Verify duplicate prescription, stop error and plan renal check",
          checklistId: "ex_drug_chart",
          finding: "Duplicate morning prescription confirmed: ramipril 10 mg (usual 5 mg) and amlodipine 10 mg (usual 5 mg) administered 2 hours ago. Duplicate entry cancelled immediately; tomorrow's antihypertensive doses held pending BP review. U&Es (creatinine/potassium) ordered for next morning to check renal function after ramipril + hypotension.",
          abnormal: true
        }
      ],
      quickPrompts: [
        { group: "Opening & Immediate Safety", items: [
          "Hello Mrs Clarke, I am the ward doctor. Can you confirm your full name and date of birth, and please stay sitting or lying comfortably while I check how you are feeling right now?",
          "Are you having any chest pain, shortness of breath, blurred vision, or did you fall when you stood up?"
        ]},
        { group: "Honest Explanation & Apology", items: [
          "I have come straight over to be completely honest with you: by mistake, you were given a double morning dose of your two blood pressure tablets, ramipril and amlodipine, two hours ago.",
          "I am truly sorry that this mistake happened to you on our ward. It should not have happened, and we take full responsibility as a team."
        ]},
        { group: "Clinical Safety Plan", items: [
          "Because of the extra blood pressure tablets, your blood pressure is a little lower than usual, which is why you felt light-headed standing up. Please stay resting in bed and ring the buzzer before standing.",
          "We have fixed your drug chart, will hold your next blood pressure doses, check your observations closely, give you extra fluids if needed, and check your kidney blood test."
        ]},
        { group: "Datix, Follow-Up & Concerns", items: [
          "We will log a formal Datix patient safety incident report so the team investigates how the duplicate entry happened and stops it happening to anyone else.",
          "We will also give you a written summary of what happened, update your family if you would like, and let you know how to contact PALS if you wish to raise any concerns. What questions do you have?"
        ]}
      ],
      intents: [
        {
          id: "intro",
          checklistId: "open_id",
          tag: "Opening & ID",
          patterns: ["name and date of birth", "confirm your name", "date of birth", "my name is", "i am dr", "i'm dr", "ward doctor", "hello", "good morning", "good afternoon"],
          reply: "I am Brenda Clarke, born 27 September 1962. I am lying back on the bed now and feel okay lying flat.",
          expression: "anxious"
        },
        {
          id: "check_symptoms",
          checklistId: "rf_symptoms",
          tag: "Immediate clinical safety & symptom check",
          patterns: ["how are you feeling", "chest pain", "short of breath", "breathless", "dizzy", "light-headed", "lightheaded", "fall", "faint", "blurred", "headache", "symptoms"],
          reply: "I feel fine lying flat, no chest pain, no breathlessness and I did not fall. It was just a dizzy light-headed wave when I stood up quickly.",
          expression: "calm"
        },
        {
          id: "honest_explanation",
          checklistId: "plan_honest_explain",
          tag: "Prompt, honest, jargon-free explanation",
          patterns: ["double", "twice", "two doses", "mistake", "error", "accidentally", "ramipril", "amlodipine", "blood pressure tablets", "duplicate", "what happened"],
          reply: "A double dose of both my blood pressure tablets?! Oh dear... well, at least that explains why I felt so dizzy standing up. How on earth did that happen?",
          expression: "anxious"
        },
        {
          id: "sincere_apology",
          checklistId: "plan_apology",
          tag: "Sincere apology without blaming colleagues",
          patterns: ["apolog", "should not have happened", "shouldn't have happened", "responsibility", "as a team", "our fault", "let you down", "really sorry", "i am sorry", "so sorry", "truly sorry", "very sorry", "sorry this", "sorry about", "sorry we", "sorry for", "sorry that", "sorry it"],
          reply: "Thank you for saying sorry straight away and coming to tell me yourself instead of brushing it under the carpet. I really appreciate you being straight with me.",
          expression: "reassured"
        },
        {
          id: "clinical_plan",
          checklistId: "plan_clinical_safety",
          tag: "Clinical safety plan (rest, hold doses, obs, fluids, U&Es)",
          patterns: ["stay in bed", "buzzer", "call bell", "ask for help", "hold", "withhold", "skip", "monitor", "blood pressure", "fluids", "drip", "drink", "kidney", "u&e", "blood test", "fixed your chart", "drug chart", "check your observations closely", "monitor your observations", "observations closely", "regular observations", "keep an eye on you", "keep a close eye"],
          reply: "That is reassuring to hear. I will definitely stay in bed and buzz the nurses before getting up, and drink plenty of water while you keep an eye on my blood pressure.",
          expression: "reassured"
        },
        {
          id: "datix_prevention",
          checklistId: "plan_datix",
          tag: "Datix incident report & preventing recurrence",
          patterns: ["datix", "incident report", "safety report", "investigat", "prevent", "stop it happening", "anyone else", "learn from", "system"],
          reply: "I am glad it is being formally reported so the prescribing system gets checked and it does not happen to another patient.",
          expression: "reassured"
        },
        {
          id: "written_pals_family",
          checklistId: "plan_written_pals",
          tag: "Written follow-up, family & PALS",
          patterns: ["written", "letter", "summary", "duty of candour", "pals", "complaint", "raise concerns", "family", "husband", "son", "daughter", "inform", "in writing", "put this in writing"],
          reply: "Yes please, a written summary would be helpful, and could you let my husband know when he visits at two? I do not want to make a formal complaint because you have handled it so honestly.",
          expression: "reassured"
        },
        {
          id: "ice_concerns",
          checklistId: "ice_concerns",
          tag: "Check questions & concerns",
          patterns: ["questions", "worried", "concerns", "anything else", "how do you feel", "harm", "damage"],
          reply: "I was just worried it might damage my heart or kidneys, or keep me in hospital longer. Knowing my blood pressure is safe lying down and you are checking my kidneys tomorrow makes me feel much better.",
          expression: "reassured"
        }
      ],
      fallbackReplies: [
        "Sorry doctor, I am a bit shaken by hearing about a medication mix-up. Could you explain that again?",
        "Am I going to be safe, and how will you make sure this does not happen again?"
      ],
      checklist: [
        { id: "open_id", domain: "opening", label: "Introduces self, role and confirms patient identity", detail: "Calm, respectful opening; confirms Brenda Clarke + DOB." },
        { id: "rf_symptoms", domain: "red_flags", label: "Checks immediate clinical safety and red-flag symptoms first", detail: "Screens dizziness, chest pain, breathlessness, syncope or falls; ensures patient stays safely resting." },
        { id: "ice_concerns", domain: "ice", label: "Checks patient's questions and concerns empathetically", detail: "Addresses worry about organ damage or prolonged hospital stay." },
        { id: "ex_postural_bp", domain: "exam", label: "Reviews lying and standing blood pressure and observations", detail: "Lying BP 102/62, standing BP 86/50 (symptomatic postural drop), HR 86, alert." },
        { id: "ex_drug_chart", domain: "exam", label: "Verifies drug chart error, cancels duplicate entry and plans renal bloods", detail: "Confirms ramipril 10 mg + amlodipine 10 mg given, cancels duplicate, orders U&Es." },
        { id: "plan_honest_explain", domain: "plan", label: "Gives prompt, honest, jargon-free explanation of what happened", detail: "Clearly explains double morning dose of ramipril and amlodipine without hiding facts." },
        { id: "plan_apology", domain: "plan", label: "Offers a sincere apology without blaming individual colleagues", detail: "GMC Duty of Candour: genuine personal/team apology (an apology is NOT an admission of legal liability)." },
        { id: "plan_clinical_safety", domain: "plan", label: "Explains immediate safety plan (rest/buzzer, hold doses, obs, fluids, renal check)", detail: "Prevents falls, holds next antihypertensive doses, increases BP monitoring, considers IV/oral fluids, checks U&Es." },
        { id: "plan_datix", domain: "plan", label: "Explains Datix / patient safety incident report to prevent recurrence", detail: "Explains system investigation to stop the duplicate prescribing error happening again." },
        { id: "plan_written_pals", domain: "plan", label: "Offers written follow-up, family update (with consent) and PALS details", detail: "Statutory Duty of Candour best practice: written summary, offers to inform husband, explains PALS." }
      ],
      pearls: [
        "GMC Professional Duty of Candour: Be open and honest with patients promptly when something goes wrong. Saying 'I am sorry' is the right thing to do and is NOT an admission of legal liability (Compensation Act 2006).",
        "Never blame an individual nurse, pharmacist or doctor; explain the facts objectively and take collective team responsibility.",
        "Clinical safety comes first: assess ABCDE, check lying/standing BP, advise bed rest with call bell to prevent falls, cancel the duplicate prescription, hold subsequent doses, monitor observations closely, give fluids if needed and check U&Es (ACE inhibitor + hypotension risks AKI).",
        "Always submit a local patient safety incident report (e.g. Datix / Learn from Patient Safety Events), document the conversation clearly in the notes, offer written follow-up and inform the patient how to contact PALS."
      ]
    }
  ];

  global.OSCE_CASES = {
    DOMAINS: DOMAINS,
    STATIONS: STATIONS
  };
})(window);
