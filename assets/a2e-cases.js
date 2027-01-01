/* The Physio Lab: A to E (ABCDE) Scenarios Case Bank (13 UK Acute-Care Cases).
   Clinical frameworks: RCUK ABCDE, RCP NEWS2 (2017), NICE NG51 (2024), BTS/SIGN & NICE NG245,
   BTS Emergency Oxygen (2017), NICE NG115, RCUK 2021 Anaphylaxis, JBDS-IP 2023 DKA, NICE CG187, NICE CG141 / BSG, TOXBASE, UKKA 2023, ATLS 10th ed / BTS 2023, NICE NG217, AoA QRH 3-6 / NAP4, BNF.
   Under senior clinician review. Teaching simulation only, not clinical guidance. */
(function () {
  "use strict";

  var STD_TABS = [
    { id: "A", letter: "A", name: "Airway" },
    { id: "B", letter: "B", name: "Breathing" },
    { id: "C", letter: "C", name: "Circulation" },
    { id: "D", letter: "D", name: "Disability" },
    { id: "E", letter: "E", name: "Exposure" },
    { id: "ESC", letter: "Esc", name: "Escalate" }
  ];

  window.A2E_CASES = [
    /* =========================================================================
       CASE 1: RED-FLAG SEPSIS (UROSEPSIS)
       ========================================================================= */
    {
      id: "urosepsis",
      number: 1,
      system: "Sepsis",
      title: "Red-Flag Sepsis (Urosepsis)",
      setting: "Acute Medical Ward · FY2 on-call",
      level: "FY1 / FY2 / Finals",
      estTime: "5 to 7 min",
      summary: "74-year-old man, 6 hours after a urinary catheter change, now rigoring, newly confused and hypotensive.",
      handover: "You are the FY2 on call. Nurse handover: Mr Arthur Bennett, 74, had a difficult urinary catheter change 6 hours ago. Over the last hour he has started shaking with rigors, become newly confused and looks clammy. He has no known drug allergies recorded on the front of his chart, though you should confirm on his drug chart.",
      initialObs: {
        rr: 26,
        spo2: 93,
        spo2Scale: 1,
        onOxygen: false,
        o2Label: "Room air",
        sbp: 84,
        dbp: 50,
        hr: 122,
        rhythm: "sinus-tachy",
        crt: 4,
        acvpu: "C",
        gcs: "14 (E4 V4 M6)",
        temp: 39.1,
        urineMlHr: 12
      },
      tabs: STD_TABS,
      deterioration: {
        afterSec: 120,
        check: function (st) { return !st.flags.abxGiven && !st.flags.fluidGiven; },
        apply: function (st) {
          st.obs.sbp = Math.max(72, st.obs.sbp - 8);
          st.obs.dbp = Math.max(40, st.obs.dbp - 6);
          st.obs.hr = Math.min(138, st.obs.hr + 8);
          return "Septic shock progressing: BP has fallen to " + st.obs.sbp + "/" + st.obs.dbp + " mmHg and HR risen to " + st.obs.hr + "/min. Give IV crystalloid and IV broad-spectrum antibiotics urgently.";
        }
      },
      sbar: {
        target: "Medical Registrar / Critical Care Outreach",
        situation: "74-year-old man (Mr Bennett) on Acute Medical Ward with suspected urosepsis and septic shock 6 hours post-catheter change.",
        background: "Indwelling catheter changed 6 hours ago; acute onset rigors, new confusion and fever.",
        gaps: [
          { flag: "lactateReady", label: "Lactate / VBG not yet checked" },
          { flag: "culturesTaken", label: "Blood cultures not yet taken" },
          { flag: "abxGiven", label: "IV antibiotics not yet given" },
          { flag: "fluidGiven", label: "IV fluid bolus not yet given" },
          { flag: "glucoseChecked", label: "Capillary blood glucose not yet checked" }
        ],
        checklist: [
          "State current NEWS2 score, hypotension (BP) and new confusion (Red-Flag Sepsis)",
          "Report Sepsis Six progress (O2, blood cultures, IV antibiotics, fluid bolus, lactate, urine output)",
          "Request urgent registrar review and Critical Care Outreach / ICU input if hypotension persists"
        ],
        response: "Medical Registrar: Good clear SBAR. Continue titrated O2 (94 to 98%), give a second 500 mL balanced crystalloid bolus if BP remains under 90 systolic after reassessment, and I am coming to review now with Critical Care Outreach on standby for vasopressors if MAP stays below 65 mmHg."
      },
      actions: [
        {
          id: "assess_airway", tab: "A", group: "assess", essential: true,
          label: "Assess airway patency",
          sub: "Talk to patient, look and listen for obstruction",
          keywords: ["a", "airway", "talk", "patent", "stridor", "speak"],
          run: function () {
            return {
              tone: "info", title: "Airway patent",
              text: "Mr Bennett speaks in short, muddled sentences ('Where am I? I am freezing'). No stridor, gurgling, secretions or facial swelling. Airway is patent."
            };
          }
        },
        {
          id: "full_obs", tab: "A", group: "assess", essential: false,
          label: "Attach monitor and record full baseline obs",
          sub: "RR, SpO2, BP, HR, Temp and ACVPU",
          keywords: ["obs", "observations", "vitals", "news", "news2", "monitor", "baseline"],
          run: function (st, ctx) {
            ctx.measureAll(st);
            var n = ctx.computeNEWS2(st.obs, st.measured);
            return {
              tone: "crit", title: "Baseline observations (NEWS2 " + n.total + " · " + n.bandLabel + ")",
              text: "Monitor attached. RR " + st.obs.rr + "/min, SpO2 " + st.obs.spo2 + "% (" + st.obs.o2Label + "), BP " + st.obs.sbp + "/" + st.obs.dbp + " mmHg (MAP " + ctx.calcMAP(st.obs.sbp, st.obs.dbp) + "), HR " + st.obs.hr + "/min, ACVPU " + st.obs.acvpu + ", Temp " + st.obs.temp.toFixed(1) + " °C."
            };
          }
        },
        {
          id: "assess_breathing", tab: "B", group: "assess", essential: true,
          label: "Assess breathing (RR, SpO2, chest exam)",
          sub: "Count RR, check SpO2, trachea and auscultation",
          keywords: ["b", "breathing", "rr", "resp", "spo2", "sats", "chest", "auscultate", "lungs"],
          run: function (st) {
            st.measured.rr = true; st.measured.spo2 = true;
            return {
              tone: st.obs.spo2 < 94 ? "crit" : "info", title: "Breathing assessment",
              text: "RR " + st.obs.rr + "/min, SpO2 " + st.obs.spo2 + "% on " + st.obs.o2Label + ". Trachea central, equal expansion, vesicular breath sounds throughout, no wheeze or basal crepitations."
            };
          }
        },
        {
          id: "o2_nrb", tab: "B", group: "treat", essential: true,
          label: "Start oxygen therapy (target SpO2 94 to 98%)",
          sub: "15 L/min non-rebreathe initially, then titrate to 94 to 98%",
          keywords: ["o2", "oxygen", "nrb", "non-rebreathe", "15", "mask", "hypoxia"],
          run: function (st) {
            st.obs.onOxygen = true; st.obs.o2Label = "15 L/min NRB";
            st.obs.spo2 = 97; if (st.obs.rr > 24) st.obs.rr = 24;
            st.measured.spo2 = true; st.measured.rr = true;
            st.activeChips.o2 = "O2 (target 94 to 98%)";
            st.flags.o2Given = true;
            return {
              tone: "good", title: "Oxygen started (SpO2 now 97%)",
              text: "High-flow oxygen applied via non-rebreathe mask; SpO2 rises to 97%. Plan to titrate down to maintain 94 to 98% (NEWS2 Scale 1) once stabilised."
            };
          }
        },
        {
          id: "assess_circ", tab: "C", group: "assess", essential: true,
          label: "Assess circulation (BP, HR, CRT, JVP)",
          sub: "Check pulse, blood pressure, capillary refill and perfusion",
          keywords: ["c", "circulation", "bp", "hr", "pulse", "crt", "capillary", "jvp", "shock"],
          run: function (st, ctx) {
            st.measured.sbp = true; st.measured.hr = true;
            return {
              tone: st.obs.sbp <= 90 ? "crit" : "info", title: "Circulation assessment",
              text: "BP " + st.obs.sbp + "/" + st.obs.dbp + " mmHg (MAP " + ctx.calcMAP(st.obs.sbp, st.obs.dbp) + " mmHg), HR " + st.obs.hr + "/min regular, warm flushed peripheries but central CRT " + st.obs.crt + " s, JVP not raised. Consistent with distributive (septic) shock."
            };
          }
        },
        {
          id: "iv_bloods_cultures", tab: "C", group: "investigate", essential: true,
          label: "Gain IV access, take blood cultures and sepsis bloods",
          sub: "Large-bore IV cannula, 2 sets blood cultures, FBC, U&E, CRP, coag",
          keywords: ["iv", "cannula", "access", "bloods", "cultures", "sepsis six", "fbc", "ue"],
          run: function (st, ctx) {
            st.flags.ivAccess = true; st.flags.culturesTaken = true;
            st.activeChips.iv = "16G IV access";
            ctx.scheduleTest(st, {
              id: "sepsis_bloods", name: "FBC, U&E, CRP & Coag", delaySec: 10, clinLabel: "15 min",
              summary: "WCC 19.4 (neutrophils 17.8), CRP 218, Cr 164 (baseline 92, AKI stage 1), INR 1.3.",
              rows: [
                { k: "WCC", v: "19.4 x10^9/L", flag: "HIGH" },
                { k: "CRP", v: "218 mg/L", flag: "HIGH" },
                { k: "Creatinine", v: "164 micromol/L (baseline 92)", flag: "HIGH" },
                { k: "Platelets", v: "142 x10^9/L", flag: "LOW" },
                { k: "Blood cultures", v: "2 sets incubating (taken pre-antibiotics)", flag: "PENDING" }
              ]
            });
            return {
              tone: "good", title: "IV access gained & blood cultures sent",
              text: "16G cannula sited. Two sets of peripheral blood cultures taken using aseptic technique BEFORE antibiotics. FBC, U&E, LFT, CRP and clotting sent."
            };
          }
        },
        {
          id: "vbg_lactate", tab: "C", group: "investigate", essential: true,
          label: "Send VBG / ABG for serum lactate",
          sub: "Point-of-care gas for lactate, pH, base excess and electrolytes",
          keywords: ["vbg", "abg", "gas", "lactate", "acidosis", "blood gas"],
          run: function (st, ctx) {
            ctx.scheduleTest(st, {
              id: "urosepsis_vbg", name: "Venous Blood Gas & Lactate", delaySec: 6, clinLabel: "3 min",
              onReady: function (s) { s.flags.lactateReady = true; },
              summary: "pH 7.31, Lactate 4.6 mmol/L (elevated), BE -6.2 mmol/L, K+ 4.4 mmol/L.",
              rows: [
                { k: "pH", v: "7.31 (7.35 to 7.45)", flag: "LOW" },
                { k: "Lactate", v: "4.6 mmol/L (<2.0)", flag: "HIGH" },
                { k: "Base excess", v: "-6.2 mmol/L", flag: "LOW" },
                { k: "HCO3-", v: "18.5 mmol/L", flag: "LOW" },
                { k: "K+", v: "4.4 mmol/L", flag: "NORMAL" }
              ]
            });
            return {
              tone: "info", title: "VBG sent to point-of-care analyser",
              text: "Sample running on ward blood gas analyser (ready shortly)."
            };
          }
        },
        {
          id: "iv_abx", tab: "C", group: "treat", essential: true,
          label: "Give IV broad-spectrum antibiotics (local urosepsis policy)",
          sub: "Confirm allergy status, give within 1 hour of red-flag sepsis",
          keywords: ["antibiotics", "abx", "piperacillin", "tazobactam", "tazocin", "gentamicin", "co-amoxiclav", "sepsis"],
          run: function (st) {
            st.flags.abxGiven = true;
            st.activeChips.abx = "IV broad-spectrum Abx";
            var warn = !st.flags.culturesTaken ? " Note: ideally take blood cultures before antibiotics if this does not delay administration." : "";
            return {
              tone: st.flags.culturesTaken ? "good" : "warn",
              title: "IV broad-spectrum antibiotics administered",
              text: "Allergy status checked on drug chart (NKDA). First dose of IV broad-spectrum antibiotics per local trust urosepsis protocol started within the 1-hour NICE NG51 target." + warn
            };
          }
        },
        {
          id: "iv_fluid_bolus", tab: "C", group: "treat", essential: true,
          label: "Give 500 mL balanced crystalloid IV bolus (<15 min)",
          sub: "Stat bolus for sepsis-induced hypotension, then reassess",
          keywords: ["fluid", "fluids", "bolus", "500", "hartmann", "crystalloid", "saline", "resuscitation"],
          run: function (st, ctx) {
            st.flags.fluidGiven = true;
            st.obs.sbp = Math.min(104, st.obs.sbp + 14);
            st.obs.dbp = Math.min(64, st.obs.dbp + 8);
            st.obs.hr = Math.max(104, st.obs.hr - 12);
            st.obs.crt = 3;
            st.measured.sbp = true; st.measured.hr = true;
            st.activeChips.fluids = "500 mL crystalloid given";
            return {
              tone: "good", title: "500 mL crystalloid bolus given (BP " + st.obs.sbp + "/" + st.obs.dbp + ")",
              text: "500 mL Hartmann's infused over 10 minutes. BP improves to " + st.obs.sbp + "/" + st.obs.dbp + " mmHg (MAP " + ctx.calcMAP(st.obs.sbp, st.obs.dbp) + "), HR " + st.obs.hr + "/min. Chest remains clear; reassess perfusion and consider a further 500 mL bolus if needed."
            };
          }
        },
        {
          id: "harm_wait_cultures", tab: "C", group: "treat", essential: false, harmful: true,
          label: "Hold IV antibiotics until blood culture sensitivities return",
          sub: "Wait for microbiology results before prescribing antimicrobials",
          keywords: ["hold", "wait", "delay", "sensitivities", "microbiology"],
          run: function (st, ctx) {
            st.obs.sbp = Math.max(70, st.obs.sbp - 10);
            st.obs.dbp = Math.max(40, st.obs.dbp - 6);
            st.obs.hr = Math.min(138, st.obs.hr + 10);
            st.measured.sbp = true; st.measured.hr = true;
            ctx.triggerHarm(st, "Delayed IV antibiotics in red-flag sepsis: waiting for culture results causes worsening septic shock (NICE NG51 requires IV antibiotics within 1 hour).");
            return {
              tone: "harm", title: "Clinical harm: septic shock worsening",
              text: "Holding antibiotics while waiting for microbiology results is unsafe in red-flag sepsis. BP drops to " + st.obs.sbp + "/" + st.obs.dbp + " mmHg and HR rises to " + st.obs.hr + "/min. Give empirical IV broad-spectrum antibiotics immediately!"
            };
          }
        },
        {
          id: "assess_disability", tab: "D", group: "assess", essential: true,
          label: "Assess Disability (ACVPU, GCS, pupils, blood glucose)",
          sub: "Do not ever forget glucose in new confusion",
          keywords: ["d", "disability", "gcs", "acvpu", "glucose", "bm", "pupils", "confusion"],
          run: function (st) {
            st.measured.acvpu = true;
            st.flags.glucoseChecked = true;
            return {
              tone: "info", title: "Disability & capillary glucose",
              text: "ACVPU: C (new confusion), GCS 14 (E4 V4 M6). Pupils 3 mm equal and reactive. Capillary blood glucose: 6.2 mmol/L (excludes hypoglycaemia)."
            };
          }
        },
        {
          id: "assess_exposure", tab: "E", group: "assess", essential: true,
          label: "Exposure: check Temp, catheter, urine output & abdomen",
          sub: "Inspect catheter tubing, bag, suprapubic tenderness and skin",
          keywords: ["e", "exposure", "temp", "temperature", "catheter", "urine", "output", "abdomen", "rash"],
          run: function (st) {
            st.measured.temp = true;
            st.flags.catheterChecked = true;
            st.activeChips.uo = "Hourly urine output";
            return {
              tone: "warn", title: "Exposure & catheter inspection",
              text: "Temp " + st.obs.temp.toFixed(1) + " °C. Mild suprapubic tenderness, no rash. Catheter bag contains only 12 mL of dark, cloudy, offensive urine over the last hour. Tubing checked (patent, not kinked). Urine culture sent and strict hourly urine output monitoring started."
            };
          }
        },
        {
          id: "repeat_obs", tab: "E", group: "assess", essential: false,
          label: "Reassess A to E and repeat full observations",
          sub: "Evaluate response to oxygen and fluid resuscitation",
          keywords: ["reassess", "repeat", "obs", "review", "check"],
          run: function (st, ctx) {
            ctx.measureAll(st);
            if (st.flags.o2Given && st.flags.fluidGiven && st.flags.abxGiven) {
              st.obs.rr = Math.min(st.obs.rr, 22);
              st.obs.temp = 38.6;
            }
            var n = ctx.computeNEWS2(st.obs, st.measured);
            return {
              tone: n.total <= 6 ? "good" : "warn",
              title: "Reassessment complete (NEWS2 " + n.total + " · " + n.bandLabel + ")",
              text: "RR " + st.obs.rr + "/min, SpO2 " + st.obs.spo2 + "% (" + st.obs.o2Label + "), BP " + st.obs.sbp + "/" + st.obs.dbp + " mmHg, HR " + st.obs.hr + "/min, Temp " + st.obs.temp.toFixed(1) + " °C."
            };
          }
        },
        {
          id: "escalate_reg", tab: "ESC", group: "escalate", essential: true, isSbar: true,
          label: "Escalate via SBAR to Medical Registrar / Outreach",
          sub: "Structured SBAR handover for red-flag sepsis",
          keywords: ["escalate", "sbar", "registrar", "senior", "icu", "outreach", "call", "help"],
          run: function (st) {
            st.flags.escalated = true;
            return {
              tone: "good", title: "SBAR handover delivered",
              text: "Escalated to Medical Registrar and Critical Care Outreach."
            };
          }
        }
      ],
      debrief: {
        takeaways: [
          "Recognise Red-Flag Sepsis immediately (NEWS2 >= 7, hypotension SBP <= 90 mmHg, new confusion, RR >= 25).",
          "Deliver the Sepsis Six within 1 hour: O2 (target 94 to 98%), 2 sets of blood cultures, IV broad-spectrum antibiotics per local policy, 500 mL balanced crystalloid bolus, serum lactate and strict hourly urine output.",
          "Always check capillary blood glucose in any acutely confused patient (DEFG: Do not Ever Forget Glucose).",
          "Escalate early to the Medical Registrar and Critical Care Outreach if hypotension or hyperlactataemia persists."
        ],
        references: [
          "NICE NG51 (updated 2024) / NG253: Suspected sepsis in people aged 16 or over: recognition, assessment and early management",
          "Royal College of Physicians (2017): National Early Warning Score (NEWS) 2",
          "UK Sepsis Trust: Adult Sepsis Screening and Action Tool"
        ]
      }
    },

    /* =========================================================================
       CASE 2: ACUTE LIFE-THREATENING ASTHMA
       ========================================================================= */
    {
      id: "acute-asthma",
      number: 2,
      system: "Respiratory",
      title: "Acute Life-Threatening Asthma",
      setting: "ED Majors · FY2",
      level: "FY1 / FY2 / Finals",
      estTime: "5 to 8 min",
      summary: "26-year-old woman with asthma, unable to speak in full sentences, silent chest, SpO2 90% and rising PaCO2.",
      handover: "You are the FY2 in ED Majors. Triage nurse calls you urgently to bay 4: Miss Priya Nair, 26, known brittle asthma, brought in by ambulance after 12 hours of worsening wheeze despite frequent salbutamol inhaler use. She is sitting forward, exhausted, unable to complete sentences, and her initial PEFR was 140 L/min (predicted 450 L/min).",
      initialObs: {
        rr: 32,
        spo2: 90,
        spo2Scale: 1,
        onOxygen: false,
        o2Label: "Room air",
        sbp: 118,
        dbp: 74,
        hr: 134,
        rhythm: "sinus-tachy",
        crt: 2,
        acvpu: "A",
        gcs: "15 (E4 V5 M6)",
        temp: 36.9,
        pefr: 140
      },
      tabs: STD_TABS,
      deterioration: {
        afterSec: 110,
        check: function (st) { return !st.flags.nebsGiven || !st.flags.o2Given; },
        apply: function (st) {
          st.obs.spo2 = Math.max(84, st.obs.spo2 - 4);
          st.obs.rr = Math.min(36, st.obs.rr + 4);
          st.obs.hr = Math.min(144, st.obs.hr + 6);
          return "Exhaustion worsening: SpO2 has dropped to " + st.obs.spo2 + "% and RR is " + st.obs.rr + "/min. Give high-flow O2 and oxygen-driven bronchodilators urgently.";
        }
      },
      sbar: {
        target: "ED Consultant / ICU & Anaesthetics",
        situation: "26-year-old woman (Miss Nair) in ED Majors with life-threatening acute asthma: silent chest, SpO2 90% on arrival, PEFR <33% predicted and exhaustion.",
        background: "Known brittle asthma; 12 h deterioration unresponsive to home salbutamol.",
        gaps: [
          { flag: "o2Given", label: "High-flow O2 not yet started" },
          { flag: "nebsGiven", label: "Back-to-back salbutamol + ipratropium nebulisers not yet given" },
          { flag: "steroidGiven", label: "Systemic corticosteroid not yet given" },
          { flag: "abgReady", label: "ABG (to check PaCO2) not yet reviewed" },
          { flag: "mgGiven", label: "IV magnesium sulphate not yet discussed/given" }
        ],
        checklist: [
          "Highlight life-threatening features: silent chest, SpO2 <92%, PEFR <33% predicted, normal/rising PaCO2",
          "Confirm O2, back-to-back salbutamol + ipratropium nebulisers, IV hydrocortisone and IV MgSO4 2 g",
          "Request immediate senior ED and ICU/Anaesthetics presence for potential intubation"
        ],
        response: "ICU Registrar: On my way immediately with the airway trolley. A normal or rising PaCO2 in acute severe asthma is a major red flag for tiring and peri-arrest. Keep back-to-back O2-driven salbutamol running, finish the 2 g IV magnesium over 20 minutes, and avoid any sedation."
      },
      actions: [
        {
          id: "assess_airway", tab: "A", group: "assess", essential: true,
          label: "Assess airway patency and speech",
          sub: "Check if she can speak in sentences, look for stridor or exhaustion",
          keywords: ["a", "airway", "speech", "talk", "sentences", "patent"],
          run: function () {
            return {
              tone: "crit", title: "Airway patent but single-word speech",
              text: "Airway is patent with no stridor or swelling, but Miss Nair can only gasp 1 to 2 words at a time and is using accessory muscles heavily."
            };
          }
        },
        {
          id: "full_obs", tab: "A", group: "assess", essential: false,
          label: "Attach continuous monitoring and record baseline obs",
          sub: "Continuous SpO2, 3-lead ECG, NIBP and RR",
          keywords: ["obs", "monitor", "vitals", "news2", "baseline"],
          run: function (st, ctx) {
            ctx.measureAll(st);
            var n = ctx.computeNEWS2(st.obs, st.measured);
            return {
              tone: "crit", title: "Baseline observations (NEWS2 " + n.total + " · " + n.bandLabel + ")",
              text: "RR " + st.obs.rr + "/min, SpO2 " + st.obs.spo2 + "% (" + st.obs.o2Label + "), BP " + st.obs.sbp + "/" + st.obs.dbp + " mmHg, HR " + st.obs.hr + "/min, ACVPU " + st.obs.acvpu + ", Temp " + st.obs.temp.toFixed(1) + " °C."
            };
          }
        },
        {
          id: "assess_breathing", tab: "B", group: "assess", essential: true,
          label: "Assess breathing (RR, SpO2, chest auscultation, PEFR)",
          sub: "Check air entry, trachea and work of breathing",
          keywords: ["b", "breathing", "chest", "auscultate", "wheeze", "silent", "pefr", "lungs"],
          run: function (st) {
            st.measured.rr = true; st.measured.spo2 = true;
            return {
              tone: "crit", title: "Life-threatening sign: silent chest",
              text: "RR " + st.obs.rr + "/min, SpO2 " + st.obs.spo2 + "% on " + st.obs.o2Label + ". Trachea central. Markedly reduced air entry bilaterally with a near-silent chest (life-threatening feature). PEFR 140 L/min (31% predicted)."
            };
          }
        },
        {
          id: "o2_nrb", tab: "B", group: "treat", essential: true,
          label: "Give high-flow O2 (15 L/min NRB, target 94 to 98%)",
          sub: "Immediate oxygen for SpO2 <92% in acute asthma",
          keywords: ["o2", "oxygen", "nrb", "15", "high flow", "mask"],
          run: function (st) {
            st.obs.onOxygen = true; st.obs.o2Label = "15 L/min NRB";
            st.obs.spo2 = 95;
            st.measured.spo2 = true;
            st.flags.o2Given = true;
            st.activeChips.o2 = "15 L/min O2 (target 94 to 98%)";
            return {
              tone: "good", title: "High-flow O2 started (SpO2 95%)",
              text: "15 L/min O2 commenced via non-rebreathe mask (switching to O2-driven nebuliser mask when bronchodilators start). SpO2 rises to 95%."
            };
          }
        },
        {
          id: "nebs_salb_ipra", tab: "B", group: "treat", essential: true,
          label: "Give O2-driven salbutamol 5 mg + ipratropium 500 micrograms neb",
          sub: "Back-to-back oxygen-driven nebulisers (BTS/SIGN)",
          keywords: ["salbutamol", "ipratropium", "nebuliser", "neb", "bronchodilator", "back to back"],
          run: function (st) {
            st.flags.nebsGiven = true;
            st.obs.onOxygen = true;
            st.obs.o2Label = "O2-driven neb (6 to 8 L/min)";
            st.obs.spo2 = Math.max(st.obs.spo2, 95);
            st.obs.rr = Math.max(24, st.obs.rr - 4);
            st.measured.rr = true; st.measured.spo2 = true;
            st.activeChips.nebs = "Salbutamol 5 mg + Ipratropium 500 micrograms neb";
            return {
              tone: "good", title: "O2-driven bronchodilators started",
              text: "Salbutamol 5 mg plus ipratropium bromide 500 micrograms driven by oxygen. Faint expiratory wheeze is now audible as air entry begins to improve (paradoxically a good sign compared with a silent chest)."
            };
          }
        },
        {
          id: "abg_asthma", tab: "B", group: "investigate", essential: true,
          label: "Perform ABG (life-threatening asthma / SpO2 <92%)",
          sub: "Check PaCO2, pH, PaO2 and lactate",
          keywords: ["abg", "blood gas", "paco2", "co2", "gas"],
          run: function (st, ctx) {
            ctx.scheduleTest(st, {
              id: "asthma_abg", name: "Arterial Blood Gas (ABG)", delaySec: 7, clinLabel: "4 min",
              onReady: function (s) { s.flags.abgReady = true; },
              summary: "pH 7.34, PaCO2 5.9 kPa (NORMAL/RISING in tachypnoea = EXHAUSTION!), PaO2 8.4 kPa, Lactate 2.8.",
              rows: [
                { k: "pH", v: "7.34 (7.35 to 7.45)", flag: "LOW" },
                { k: "PaCO2", v: "5.9 kPa (4.7 to 6.0) [Red flag in acute asthma!]", flag: "HIGH" },
                { k: "PaO2", v: "8.4 kPa (on O2)", flag: "LOW" },
                { k: "HCO3-", v: "23 mmol/L", flag: "NORMAL" },
                { k: "Lactate", v: "2.8 mmol/L", flag: "HIGH" }
              ]
            });
            return {
              tone: "info", title: "Radial ABG taken",
              text: "ABG sample running on blood gas analyser (indicated because initial SpO2 <92% and life-threatening features present)."
            };
          }
        },
        {
          id: "cxr_asthma", tab: "B", group: "investigate", essential: false,
          label: "Request portable CXR (do not delay treatment)",
          sub: "Exclude pneumothorax or consolidation",
          keywords: ["cxr", "chest x-ray", "xray", "pneumothorax"],
          run: function (st, ctx) {
            ctx.scheduleTest(st, {
              id: "asthma_cxr", name: "Portable Chest X-Ray", delaySec: 12, clinLabel: "15 min",
              summary: "Hyperinflated lung fields. No pneumothorax, no pneumomediastinum, no lobar consolidation.",
              rows: [
                { k: "Lungs", v: "Hyperinflated bilaterally", flag: "INFO" },
                { k: "Pleura", v: "No pneumothorax", flag: "NORMAL" }
              ]
            });
            return { tone: "info", title: "Portable CXR requested", text: "Radiographer notified. Treatment continues uninterrupted." };
          }
        },
        {
          id: "iv_steroid", tab: "C", group: "treat", essential: true,
          label: "Give IV hydrocortisone 100 mg (or PO prednisolone 40 to 50 mg)",
          sub: "Early systemic corticosteroid; IV preferred here as exhausted/unable to swallow safely",
          keywords: ["steroid", "hydrocortisone", "prednisolone", "corticosteroid", "100"],
          run: function (st) {
            st.flags.steroidGiven = true;
            st.flags.ivAccess = true;
            st.activeChips.steroid = "IV hydrocortisone 100 mg";
            return {
              tone: "good", title: "IV hydrocortisone 100 mg given",
              text: "IV cannula sited, bloods (FBC, U&E, K+) sent, and hydrocortisone 100 mg IV administered immediately."
            };
          }
        },
        {
          id: "iv_magnesium", tab: "C", group: "treat", essential: true,
          label: "Give IV magnesium sulphate 2 g over 20 minutes",
          sub: "Single IV dose for life-threatening asthma (senior discussion)",
          keywords: ["magnesium", "mgso4", "mg", "2g", "sulphate", "sulfate"],
          run: function (st) {
            st.flags.mgGiven = true;
            st.obs.rr = Math.max(22, st.obs.rr - 4);
            st.obs.hr = Math.max(114, st.obs.hr - 10);
            st.obs.spo2 = Math.min(97, st.obs.spo2 + 2);
            st.measured.rr = true; st.measured.hr = true; st.measured.spo2 = true;
            st.activeChips.mg = "IV MgSO4 2 g over 20 min";
            return {
              tone: "good", title: "IV magnesium sulphate 2 g infusing",
              text: "Single dose of 2 g IV magnesium sulphate started over 20 minutes. Work of breathing begins to ease; RR " + st.obs.rr + "/min, SpO2 " + st.obs.spo2 + "%."
            };
          }
        },
        {
          id: "harm_sedation", tab: "D", group: "treat", essential: false, harmful: true,
          label: "Give IV lorazepam 1 mg to calm agitation",
          sub: "Anxiolytic for distress and tachypnoea",
          keywords: ["lorazepam", "sedation", "sedate", "benzodiazepine", "midazolam", "calm", "anxiety"],
          run: function (st, ctx) {
            st.obs.rr = 14;
            st.obs.spo2 = 82;
            st.obs.acvpu = "V";
            st.measured.rr = true; st.measured.spo2 = true; st.measured.acvpu = true;
            ctx.triggerHarm(st, "Sedation given in acute life-threatening asthma: benzodiazepines depress respiratory drive and risk sudden respiratory arrest.");
            return {
              tone: "harm", title: "Clinical harm: acute respiratory depression!",
              text: "Sedatives are strictly contraindicated in acute asthma! Respiratory drive collapses: RR drops to 14/min, SpO2 falls to 82% and Miss Nair becomes drowsy (ACVPU: V). Call ICU/Anaesthetics immediately!"
            };
          }
        },
        {
          id: "harm_betablocker", tab: "C", group: "treat", essential: false, harmful: true,
          label: "Give IV metoprolol to slow sinus tachycardia (HR 134)",
          sub: "Beta-blocker for tachycardia",
          keywords: ["metoprolol", "bisoprolol", "beta blocker", "beta-blocker", "rate control"],
          run: function (st, ctx) {
            st.obs.spo2 = Math.max(82, st.obs.spo2 - 6);
            st.obs.rr = Math.min(36, st.obs.rr + 4);
            st.measured.spo2 = true; st.measured.rr = true;
            ctx.triggerHarm(st, "Beta-blocker given in acute asthma: precipitates severe bronchospasm and opposes salbutamol.");
            return {
              tone: "harm", title: "Clinical harm: severe bronchospasm triggered!",
              text: "Beta-blockers are contraindicated in asthma! Air entry worsens acutely and SpO2 drops to " + st.obs.spo2 + "%. The tachycardia is physiological (hypoxia + salbutamol)."
            };
          }
        },
        {
          id: "assess_disability", tab: "D", group: "assess", essential: true,
          label: "Assess Disability (ACVPU, exhaustion, glucose)",
          sub: "Check conscious level for CO2 narcosis or hypoxia",
          keywords: ["d", "disability", "acvpu", "gcs", "glucose", "exhaustion"],
          run: function (st) {
            st.measured.acvpu = true;
            return {
              tone: st.obs.acvpu !== "A" ? "crit" : "info", title: "Disability assessment",
              text: "ACVPU: " + st.obs.acvpu + ". Alert but visibly tiring. Capillary glucose 7.1 mmol/L. Monitor conscious level closely for signs of hypercapnic exhaustion."
            };
          }
        },
        {
          id: "assess_exposure", tab: "E", group: "assess", essential: false,
          label: "Exposure: check Temp, trigger history & drug chart",
          sub: "Ask about viral trigger, previous ICU admissions and allergies",
          keywords: ["e", "exposure", "temp", "history", "icu", "allergies", "trigger"],
          run: function (st) {
            st.measured.temp = true;
            return {
              tone: "warn", title: "High-risk asthma history",
              text: "Temp " + st.obs.temp.toFixed(1) + " °C. No urticaria (rules out anaphylaxis). Partner arrives and mentions she had an ICU admission for asthma 2 years ago and has had a viral URTI for 3 days. NKDA."
            };
          }
        },
        {
          id: "escalate_icu", tab: "ESC", group: "escalate", essential: true, isSbar: true,
          label: "Escalate via SBAR to ED Senior & ICU / Anaesthetics",
          sub: "Urgent senior airway and critical care support",
          keywords: ["escalate", "sbar", "icu", "anaesthetics", "senior", "consultant", "call"],
          run: function (st) {
            st.flags.escalated = true;
            return { tone: "good", title: "SBAR handover delivered", text: "Escalated to ED Senior and ICU/Anaesthetics." };
          }
        }
      ],
      debrief: {
        takeaways: [
          "Life-threatening asthma features (BTS/SIGN & NICE NG245): PEFR <33% predicted, SpO2 <92%, silent chest, cyanosis, feeble respiratory effort, exhaustion, altered consciousness or a normal/rising PaCO2.",
          "Immediate management: high-flow O2 (target 94 to 98%), back-to-back O2-driven salbutamol 5 mg + ipratropium 500 micrograms nebulisers, systemic steroids (IV hydrocortisone 100 mg or PO prednisolone 40 to 50 mg) and single-dose IV magnesium sulphate 2 g over 20 min.",
          "Never give sedatives (risk of respiratory arrest) or beta-blockers (precipitate severe bronchospasm) in acute asthma.",
          "Involve ICU and Anaesthetics early whenever PaCO2 is normal/rising or the patient is tiring."
        ],
        references: [
          "BTS / SIGN & NICE NG245 (2024): Asthma: diagnosis, monitoring and chronic asthma management (acute asthma management)",
          "BTS Emergency Oxygen Guideline (2017)",
          "BNF: Acute severe and life-threatening asthma"
        ]
      }
    },

    /* =========================================================================
       CASE 3: HYPERCAPNIC COPD EXACERBATION (NEWS2 SCALE 2)
       ========================================================================= */
    {
      id: "copd-scale2",
      number: 3,
      system: "Respiratory",
      title: "Hypercapnic COPD Exacerbation (Scale 2)",
      setting: "Acute Medical Unit · FY1 / FY2",
      level: "FY1 / FY2 / Finals",
      estTime: "6 to 8 min",
      summary: "68-year-old man with severe COPD and previous Type 2 respiratory failure. SpO2 84% on air, acidotic on ABG (pH 7.28, PaCO2 8.9 kPa).",
      handover: "You are the FY2 on AMU. Nurse handover: Mr Graham Holt, 68, admitted with an infective exacerbation of severe COPD. He carries a British Thoracic Society Oxygen Alert Card (previous NIV for Type 2 respiratory failure, target SpO2 88 to 92%). He is increasingly breathless with purulent sputum and SpO2 is 84% on room air.",
      initialObs: {
        rr: 28,
        spo2: 84,
        spo2Scale: 2,
        onOxygen: false,
        o2Label: "Room air",
        sbp: 138,
        dbp: 82,
        hr: 110,
        rhythm: "sinus-tachy",
        crt: 2,
        acvpu: "A",
        gcs: "15 (E4 V5 M6)",
        temp: 37.6
      },
      tabs: STD_TABS,
      deterioration: {
        afterSec: 120,
        check: function (st) { return !st.flags.controlledO2 && !st.flags.harmHighO2; },
        apply: function (st) {
          st.obs.spo2 = Math.max(80, st.obs.spo2 - 3);
          st.obs.rr = Math.min(32, st.obs.rr + 2);
          return "Persistent hypoxia: SpO2 has fallen to " + st.obs.spo2 + "%. Start controlled oxygen (24% or 28% Venturi mask, target 88 to 92%) immediately.";
        }
      },
      sbar: {
        target: "Respiratory Registrar / NIV Team",
        situation: "68-year-old man (Mr Holt) on AMU with decompensated hypercapnic COPD exacerbation (pH 7.28, PaCO2 8.9 kPa) needing NIV assessment.",
        background: "Severe COPD with prior Type 2 RF and BTS Oxygen Alert Card (target SpO2 88 to 92%, NEWS2 Scale 2).",
        gaps: [
          { flag: "controlledO2", label: "Controlled Venturi O2 (88 to 92%) not yet active" },
          { flag: "abgReady", label: "Baseline ABG not yet reviewed" },
          { flag: "nebsGiven", label: "Bronchodilator nebulisers not yet given" },
          { flag: "steroidGiven", label: "Prednisolone / hydrocortisone not yet given" },
          { flag: "cxrOrdered", label: "CXR (to exclude pneumothorax before NIV) not yet requested" }
        ],
        checklist: [
          "State NEWS2 Scale 2 score and controlled O2 target (88 to 92%)",
          "Report ABG showing acute-on-chronic respiratory acidosis (pH 7.28, PaCO2 8.9 kPa, HCO3- 31)",
          "Confirm optimal medical therapy started and request urgent NIV (BiPAP) initiation + ceiling-of-care plan"
        ],
        response: "Respiratory Registrar: Excellent work using Scale 2 and controlled Venturi oxygen. Because pH is 7.28 with PaCO2 8.9 kPa despite optimal medical therapy, he meets criteria for acute NIV (BiPAP) once pneumothorax is excluded on CXR. I am coming to set up BiPAP and confirm his ceiling of care."
      },
      actions: [
        {
          id: "assess_airway", tab: "A", group: "assess", essential: true,
          label: "Assess airway patency",
          sub: "Speak with patient, check secretions and airway protection",
          keywords: ["a", "airway", "talk", "patent", "secretions"],
          run: function (st) {
            return {
              tone: st.obs.acvpu !== "A" ? "crit" : "info",
              title: st.obs.acvpu !== "A" ? "Airway at risk: patient drowsy" : "Airway patent",
              text: st.obs.acvpu !== "A"
                ? "Mr Holt is drowsy (ACVPU: " + st.obs.acvpu + ") from hypercapnia. Airway currently patent with head-tilt, but needs urgent O2 titration down to 88 to 92% and senior review."
                : "Airway is patent. Speaking in short phrases with pursed-lip breathing. Productive cough with thick green sputum."
            };
          }
        },
        {
          id: "full_obs", tab: "A", group: "assess", essential: false,
          label: "Attach monitor and record baseline obs (NEWS2 Scale 2)",
          sub: "Confirm Scale 2 applies for hypercapnic respiratory failure",
          keywords: ["obs", "monitor", "news2", "scale 2", "vitals", "baseline"],
          run: function (st, ctx) {
            ctx.measureAll(st);
            var n = ctx.computeNEWS2(st.obs, st.measured);
            return {
              tone: "warn", title: "Baseline observations (NEWS2 Scale 2: " + n.total + " · " + n.bandLabel + ")",
              text: "NEWS2 Scale 2 active (target SpO2 88 to 92%). RR " + st.obs.rr + "/min, SpO2 " + st.obs.spo2 + "% (" + st.obs.o2Label + "), BP " + st.obs.sbp + "/" + st.obs.dbp + " mmHg, HR " + st.obs.hr + "/min, ACVPU " + st.obs.acvpu + ", Temp " + st.obs.temp.toFixed(1) + " °C."
            };
          }
        },
        {
          id: "assess_breathing", tab: "B", group: "assess", essential: true,
          label: "Assess breathing (RR, SpO2, chest exam)",
          sub: "Check expansion, percussion, wheeze and hyperinflation",
          keywords: ["b", "breathing", "chest", "auscultate", "wheeze", "lungs", "spo2"],
          run: function (st) {
            st.measured.rr = true; st.measured.spo2 = true;
            return {
              tone: "crit", title: "Breathing assessment",
              text: "RR " + st.obs.rr + "/min, SpO2 " + st.obs.spo2 + "% on " + st.obs.o2Label + ". Barrel chest, hyperresonant percussion, prolonged expiratory phase with widespread polyphonic wheeze and coarse crackles. No tracheal deviation."
            };
          }
        },
        {
          id: "o2_venturi", tab: "B", group: "treat", essential: true,
          label: "Start controlled O2 via 24% or 28% Venturi mask (target 88 to 92%)",
          sub: "BTS Emergency Oxygen guidance for hypercapnic COPD",
          keywords: ["venturi", "24%", "28%", "controlled", "oxygen", "o2", "88", "92", "scale 2"],
          run: function (st) {
            st.obs.onOxygen = true;
            st.obs.o2Label = "28% Venturi (4 L/min)";
            st.obs.spo2 = 90;
            st.obs.rr = Math.min(st.obs.rr, 25);
            if (st.obs.acvpu === "V") st.obs.acvpu = "A";
            st.measured.spo2 = true; st.measured.rr = true; st.measured.acvpu = true;
            st.flags.controlledO2 = true;
            st.activeChips.o2 = "28% Venturi (target 88 to 92%)";
            return {
              tone: "good", title: "Controlled Venturi O2 started (SpO2 90%)",
              text: "28% Venturi mask (4 L/min) applied. SpO2 settles smoothly at 90% (inside the 88 to 92% target range, scoring 0 for SpO2 on NEWS2 Scale 2). Conscious level remains alert."
            };
          }
        },
        {
          id: "harm_o2_nrb", tab: "B", group: "treat", essential: false, harmful: true,
          label: "Start 15 L/min non-rebreathe oxygen mask",
          sub: "High-flow oxygen for SpO2 84%",
          keywords: ["15", "nrb", "non-rebreathe", "high flow", "100%"],
          run: function (st, ctx) {
            st.obs.onOxygen = true;
            st.obs.o2Label = "15 L/min NRB (EXCESS O2)";
            st.obs.spo2 = 97;
            st.obs.rr = 20;
            st.obs.acvpu = "V";
            st.measured.spo2 = true; st.measured.rr = true; st.measured.acvpu = true;
            st.flags.harmHighO2 = true;
            st.flags.controlledO2 = false;
            st.activeChips.o2 = "15 L/min NRB (hyperoxia!)";
            ctx.triggerHarm(st, "Excessive oxygen (15 L/min NRB) in hypercapnic COPD: pushed SpO2 to 97% (NEWS2 Scale 2 hyperoxia penalty +3), worsened V/Q mismatch and Haldane effect, raising PaCO2 and causing drowsiness (ACVPU: V).");
            return {
              tone: "harm", title: "Clinical harm: hypercapnic narcosis!",
              text: "SpO2 shoots up to 97% (+3 penalty on NEWS2 Scale 2!). Loss of hypoxic pulmonary vasoconstriction and the Haldane effect worsen hypercapnia: Mr Holt becomes drowsy (ACVPU: V) and a repeat gas would show PaCO2 climbing to 11.2 kPa (pH 7.18). Switch immediately to a 24% or 28% Venturi mask (never abruptly remove O2 completely, as rebound hypoxia can be fatal)."
            };
          }
        },
        {
          id: "nebs_copd", tab: "B", group: "treat", essential: true,
          label: "Give air-driven salbutamol 5 mg + ipratropium 500 micrograms neb",
          sub: "Compressed-air nebuliser with nasal O2 (or O2-driven max 6 min)",
          keywords: ["salbutamol", "ipratropium", "nebuliser", "neb", "air-driven", "bronchodilator"],
          run: function (st) {
            st.flags.nebsGiven = true;
            st.obs.rr = Math.max(22, st.obs.rr - 2);
            st.measured.rr = true;
            st.activeChips.nebs = "Air-driven Salb + Ipra neb";
            return {
              tone: "good", title: "Air-driven bronchodilator nebuliser given",
              text: "Salbutamol 5 mg and ipratropium 500 micrograms given via compressed air (maintaining controlled O2 via nasal cannulae to keep SpO2 88 to 92%). Wheeze eases slightly."
            };
          }
        },
        {
          id: "abg_copd", tab: "B", group: "investigate", essential: true,
          label: "Perform ABG (check pH, PaCO2, HCO3- for NIV criteria)",
          sub: "Essential in acute COPD exacerbation with hypoxia or hypercapnia risk",
          keywords: ["abg", "blood gas", "paco2", "ph", "niv", "gas"],
          run: function (st, ctx) {
            ctx.scheduleTest(st, {
              id: "copd_abg", name: "Arterial Blood Gas (ABG)", delaySec: 6, clinLabel: "4 min",
              onReady: function (s) { s.flags.abgReady = true; },
              summary: "pH 7.28, PaCO2 8.9 kPa, PaO2 6.8 kPa, HCO3- 31 mmol/L (decompensated Type 2 RF -> NIV criteria).",
              rows: [
                { k: "pH", v: "7.28 (7.35 to 7.45)", flag: "LOW" },
                { k: "PaCO2", v: "8.9 kPa (4.7 to 6.0)", flag: "HIGH" },
                { k: "PaO2", v: "6.8 kPa", flag: "LOW" },
                { k: "HCO3-", v: "31 mmol/L (chronic compensation)", flag: "HIGH" },
                { k: "Lactate", v: "1.4 mmol/L", flag: "NORMAL" }
              ]
            });
            return { tone: "info", title: "ABG sample running", text: "Radial ABG sent to point-of-care analyser. Plan to repeat ABG 30 to 60 minutes after starting controlled O2 and bronchodilators." };
          }
        },
        {
          id: "cxr_copd", tab: "B", group: "investigate", essential: true,
          label: "Request portable CXR (exclude pneumothorax / pneumonia)",
          sub: "Required before starting NIV (BiPAP)",
          keywords: ["cxr", "chest x-ray", "xray", "pneumothorax", "consolidation"],
          run: function (st, ctx) {
            st.flags.cxrOrdered = true;
            ctx.scheduleTest(st, {
              id: "copd_cxr", name: "Portable Chest X-Ray", delaySec: 10, clinLabel: "12 min",
              summary: "Hyperinflated lungs, flattened hemidiaphragms. No pneumothorax, no focal consolidation.",
              rows: [
                { k: "Lungs", v: "Hyperinflated, flattened diaphragms", flag: "INFO" },
                { k: "Pleura", v: "No pneumothorax (safe for NIV)", flag: "NORMAL" }
              ]
            });
            return { tone: "info", title: "Portable CXR ordered", text: "CXR requested to exclude pneumothorax before NIV." };
          }
        },
        {
          id: "steroid_abx_copd", tab: "C", group: "treat", essential: true,
          label: "Give oral prednisolone 30 mg + antibiotics (purulent sputum)",
          sub: "NICE NG115: 30 mg PO prednisolone for 5 days + local COPD antibiotic",
          keywords: ["prednisolone", "steroid", "hydrocortisone", "antibiotics", "doxycycline", "amoxicillin", "sputum"],
          run: function (st) {
            st.flags.steroidGiven = true;
            st.activeChips.steroid = "PO prednisolone 30 mg + Abx";
            return {
              tone: "good", title: "Steroid and antibiotic prescribed & given",
              text: "Oral prednisolone 30 mg given (or IV hydrocortisone 100 mg if unable to swallow). Oral antibiotic per local COPD infective exacerbation policy started for purulent green sputum."
            };
          }
        },
        {
          id: "assess_circ", tab: "C", group: "assess", essential: false,
          label: "Assess circulation, IV access & routine bloods",
          sub: "Check BP, HR, signs of cor pulmonale, FBC, U&E, CRP, ECG",
          keywords: ["c", "circulation", "bp", "hr", "iv", "bloods", "ecg"],
          run: function (st, ctx) {
            st.measured.sbp = true; st.measured.hr = true;
            return {
              tone: "info", title: "Circulation assessment",
              text: "BP " + st.obs.sbp + "/" + st.obs.dbp + " mmHg (MAP " + ctx.calcMAP(st.obs.sbp, st.obs.dbp) + "), HR " + st.obs.hr + "/min. Mild bilateral ankle oedema, JVP +3 cm. IV cannula sited and routine bloods sent."
            };
          }
        },
        {
          id: "assess_disability", tab: "D", group: "assess", essential: true,
          label: "Assess Disability (ACVPU, CO2 flap, glucose)",
          sub: "Check for asterixis (CO2 retention flap) and conscious level",
          keywords: ["d", "disability", "acvpu", "flap", "asterixis", "co2", "glucose"],
          run: function (st) {
            st.measured.acvpu = true;
            return {
              tone: st.obs.acvpu !== "A" ? "crit" : "warn", title: "Disability & hypercapnia signs",
              text: "ACVPU: " + st.obs.acvpu + ". Bounding radial pulse and mild coarse flapping tremor (asterixis) consistent with hypercapnia. Capillary glucose 6.8 mmol/L."
            };
          }
        },
        {
          id: "assess_exposure", tab: "E", group: "assess", essential: false,
          label: "Exposure: check Temp, Oxygen Alert Card & ceiling of care",
          sub: "Review baseline exercise tolerance and escalation plan",
          keywords: ["e", "exposure", "temp", "alert card", "ceiling", "respect", "dnacpr"],
          run: function (st) {
            st.measured.temp = true;
            return {
              tone: "info", title: "Exposure & escalation notes",
              text: "Temp " + st.obs.temp.toFixed(1) + " °C. BTS Oxygen Alert Card confirms target 88 to 92%. Previous clinic letter notes he is independent indoors and for ward-based NIV (BiPAP); senior review needed to confirm ceiling of care."
            };
          }
        },
        {
          id: "escalate_niv", tab: "ESC", group: "escalate", essential: true, isSbar: true,
          label: "Escalate via SBAR to Respiratory Registrar / NIV Team",
          sub: "Decompensated Type 2 RF (pH 7.28, PaCO2 8.9 kPa) for BiPAP",
          keywords: ["escalate", "sbar", "niv", "bipap", "respiratory", "registrar", "call"],
          run: function (st) {
            st.flags.escalated = true;
            return { tone: "good", title: "SBAR handover delivered", text: "Escalated to Respiratory Registrar / NIV team." };
          }
        }
      ],
      debrief: {
        takeaways: [
          "Use NEWS2 Scale 2 for patients with confirmed hypercapnic respiratory failure (target SpO2 88 to 92%): oxygen saturations >= 93% while on supplemental O2 incur extra NEWS2 points (+1 to +3).",
          "Give controlled oxygen via a 24% or 28% Venturi mask. High-flow 15 L/min NRB oxygen worsens hypercapnia via V/Q mismatch and the Haldane effect, risking CO2 narcosis.",
          "If over-oxygenation occurs, step down to a 24% or 28% Venturi mask rather than removing oxygen abruptly (which causes dangerous rebound hypoxia).",
          "Drive nebulisers with compressed air (with nasal O2 alongside) or limit O2-driven nebulisers to 6 minutes.",
          "Acute-on-chronic respiratory acidosis (pH < 7.35, PaCO2 > 6.5 kPa) persisting after optimal medical therapy is an indication for acute NIV (BiPAP) once pneumothorax is excluded on CXR."
        ],
        references: [
          "BTS Guideline for Oxygen Use in Adults in Healthcare and Emergency Settings (2017)",
          "NICE NG115: Chronic obstructive pulmonary disease in over 16s",
          "RCP NEWS2 (2017): Scale 2 SpO2 scoring chart",
          "BTS / ICS Guideline for the Ventilatory Management of Acute Hypercapnic Respiratory Failure"
        ]
      }
    },

    /* =========================================================================
       CASE 4: ANAPHYLAXIS
       ========================================================================= */
    {
      id: "anaphylaxis",
      number: 4,
      system: "Allergy",
      title: "Anaphylaxis (Post-IV Antibiotic)",
      setting: "Surgical Ward · FY1 / FY2",
      level: "FY1 / FY2 / Finals",
      estTime: "4 to 6 min",
      summary: "32-year-old man, 5 minutes after starting IV co-amoxiclav, develops stridor, wheeze, widespread urticaria and BP 78/45 mmHg.",
      handover: "You are the FY2 covering the surgical ward. A nurse runs into the doctors' office: Mr Liam O'Connor, 32, admitted with appendicitis, was started on IV co-amoxiclav 5 minutes ago. He suddenly feels dizzy, has itchy red hives over his chest, swollen lips and noisy breathing.",
      initialObs: {
        rr: 28,
        spo2: 91,
        spo2Scale: 1,
        onOxygen: false,
        o2Label: "Room air",
        sbp: 78,
        dbp: 45,
        hr: 136,
        rhythm: "sinus-tachy",
        crt: 4,
        acvpu: "A",
        gcs: "15 (E4 V5 M6)",
        temp: 36.8
      },
      tabs: STD_TABS,
      deterioration: {
        afterSec: 90,
        check: function (st) { return !st.flags.imAdrenalineGiven; },
        apply: function (st) {
          st.obs.sbp = Math.max(64, st.obs.sbp - 10);
          st.obs.dbp = Math.max(36, st.obs.dbp - 6);
          st.obs.spo2 = Math.max(85, st.obs.spo2 - 4);
          return "Anaphylactic shock deepening: BP " + st.obs.sbp + "/" + st.obs.dbp + " mmHg, SpO2 " + st.obs.spo2 + "%. Give IM adrenaline 500 micrograms (0.5 mL of 1:1000) IMMEDIATELY!";
        }
      },
      sbar: {
        target: "2222 Emergency Team / Anaesthetics & ICU",
        situation: "32-year-old man (Mr O'Connor) on Surgical Ward with severe anaphylaxis to IV co-amoxiclav: stridor, bronchospasm and shock (BP 78/45).",
        background: "Admitted with appendicitis; reaction began 5 minutes into IV co-amoxiclav infusion.",
        gaps: [
          { flag: "triggerStopped", label: "IV co-amoxiclav infusion not yet stopped" },
          { flag: "imAdrenalineGiven", label: "IM adrenaline 500 micrograms NOT YET GIVEN" },
          { flag: "o2Given", label: "15 L/min O2 not yet started" },
          { flag: "fluidGiven", label: "IV crystalloid bolus not yet started" }
        ],
        checklist: [
          "Declare anaphylaxis with airway involvement (stridor + lip swelling) and shock",
          "Confirm IV trigger stopped, time of IM adrenaline 500 micrograms dose(s), positioning, O2 and IV fluid bolus",
          "Request immediate Anaesthetics presence for potential rapid airway oedema"
        ],
        response: "Anaesthetics Registrar (arriving via 2222): Fantastic, IM adrenaline was given promptly and the infusion is off. Keep him on 15 L/min O2, repeat IM adrenaline 500 micrograms at 5 minutes if stridor or hypotension persists, finish the crystalloid bolus and I am assessing his airway now."
      },
      actions: [
        {
          id: "stop_trigger", tab: "A", group: "treat", essential: true,
          label: "Stop IV co-amoxiclav infusion immediately",
          sub: "Remove trigger and disconnect giving set (leave cannula in situ)",
          keywords: ["stop", "trigger", "co-amoxiclav", "infusion", "antibiotic", "disconnect"],
          run: function (st) {
            st.flags.triggerStopped = true;
            st.activeChips.trigger = "Trigger stopped";
            return {
              tone: "good", title: "Trigger stopped immediately",
              text: "IV co-amoxiclav infusion switched off and giving set disconnected; dead space aspirated and discarded (never flush residual allergen into the vein), or a fresh large-bore cannula sited for resuscitation fluids."
            };
          }
        },
        {
          id: "assess_airway", tab: "A", group: "assess", essential: true,
          label: "Assess airway (stridor, hoarseness, lip/tongue swelling)",
          sub: "Immediate red-flag airway assessment",
          keywords: ["a", "airway", "stridor", "swelling", "lips", "tongue", "hoarse"],
          run: function (st) {
            return {
              tone: st.flags.imAdrenalineGiven ? "warn" : "crit",
              title: st.flags.imAdrenalineGiven ? "Stridor easing slightly" : "Airway threat: inspiratory stridor & lip swelling",
              text: st.flags.imAdrenalineGiven
                ? "Following IM adrenaline, inspiratory stridor is noticeably quieter and he feels less tight in his throat, though lip oedema remains. Needs urgent Anaesthetics airway review."
                : "Audible inspiratory stridor, hoarse voice and noticeable lip swelling! Immediate IM adrenaline and 2222 / Anaesthetics call required."
            };
          }
        },
        {
          id: "im_adrenaline", tab: "C", group: "treat", essential: true,
          label: "Give IM adrenaline 500 micrograms (0.5 mL of 1:1000)",
          sub: "Anterolateral mid-thigh IMMEDIATELY (RCUK 2021 first-line)",
          keywords: ["adrenaline", "epinephrine", "im", "500", "1:1000", "thigh", "anaphylaxis"],
          run: function (st, ctx) {
            st.flags.imAdrenalineGiven = true;
            st.obs.sbp = Math.min(108, st.obs.sbp + 24);
            st.obs.dbp = Math.min(68, st.obs.dbp + 16);
            st.obs.spo2 = Math.min(96, st.obs.spo2 + 3);
            st.obs.rr = Math.max(20, st.obs.rr - 5);
            st.obs.hr = Math.max(114, st.obs.hr - 14);
            st.measured.sbp = true; st.measured.hr = true; st.measured.spo2 = true; st.measured.rr = true;
            st.activeChips.adren = "IM Adrenaline 500 micrograms given";
            return {
              tone: "good", title: "IM adrenaline 500 micrograms given (BP " + st.obs.sbp + "/" + st.obs.dbp + ")",
              text: "0.5 mL of 1:1000 adrenaline injected IM into anterolateral mid-thigh. Within minutes stridor eases, wheeze softens and BP rises to " + st.obs.sbp + "/" + st.obs.dbp + " mmHg (MAP " + ctx.calcMAP(st.obs.sbp, st.obs.dbp) + "). Note the exact time: repeat every 5 minutes if A, B or C problems persist."
            };
          }
        },
        {
          id: "harm_iv_adrenaline", tab: "C", group: "treat", essential: false, harmful: true,
          label: "Give IV adrenaline 1 mg bolus (1:10,000)",
          sub: "Cardiac arrest dose IV adrenaline",
          keywords: ["iv adrenaline", "1mg", "1:10000", "bolus", "cardiac arrest"],
          run: function (st, ctx) {
            st.obs.hr = 172;
            st.obs.sbp = 212;
            st.obs.dbp = 118;
            st.measured.hr = true; st.measured.sbp = true;
            ctx.triggerHarm(st, "IV adrenaline bolus (1 mg) given to a patient with a pulse in anaphylaxis: causes severe hypertension, myocardial ischaemia and life-threatening arrhythmias (RCUK 2021 restricts IV adrenaline to experienced specialists as a titrated infusion).");
            return {
              tone: "harm", title: "Clinical harm: severe tachyarrhythmia & hypertensive surge!",
              text: "NEVER give cardiac-arrest IV adrenaline boluses to a patient with a pulse! Monitor flashes HR 172/min with ventricular ectopics and BP 212/118 mmHg. First-line adrenaline in anaphylaxis is ALWAYS 500 micrograms IM (0.5 mL of 1:1000)."
            };
          }
        },
        {
          id: "harm_antihistamine_first", tab: "C", group: "treat", essential: false, harmful: true,
          label: "Give IV chlorphenamine + hydrocortisone before adrenaline",
          sub: "Antihistamine and steroid as initial treatment",
          keywords: ["chlorphenamine", "piriton", "antihistamine", "hydrocortisone", "steroid"],
          run: function (st, ctx) {
            if (!st.flags.imAdrenalineGiven) {
              st.obs.sbp = Math.max(66, st.obs.sbp - 10);
              st.obs.dbp = Math.max(38, st.obs.dbp - 6);
              st.obs.spo2 = Math.max(86, st.obs.spo2 - 3);
              st.measured.sbp = true; st.measured.spo2 = true;
              ctx.triggerHarm(st, "Delayed IM adrenaline to give antihistamine/steroid first: RCUK 2021 states neither antihistamines nor routine steroids treat acute A/B/C compromise and must NEVER delay IM adrenaline.");
              return {
                tone: "harm", title: "Clinical harm: IM adrenaline delayed!",
                text: "While drawing up antihistamine and steroid, BP falls to " + st.obs.sbp + "/" + st.obs.dbp + " mmHg and stridor worsens! RCUK 2021 removed routine steroids and states antihistamines are third-line for cutaneous symptoms only. Give IM adrenaline 500 micrograms NOW."
              };
            }
            return {
              tone: "info", title: "Note on RCUK 2021 guidance",
              text: "Because IM adrenaline has already been given, note that RCUK 2021 no longer recommends routine steroids for anaphylaxis and advises non-sedating oral antihistamines only after stabilisation for skin symptoms."
            };
          }
        },
        {
          id: "o2_nrb", tab: "B", group: "treat", essential: true,
          label: "Give high-flow O2 (15 L/min non-rebreathe mask)",
          sub: "Immediate high-concentration oxygen",
          keywords: ["o2", "oxygen", "nrb", "15", "high flow", "mask"],
          run: function (st) {
            st.obs.onOxygen = true; st.obs.o2Label = "15 L/min NRB";
            st.obs.spo2 = Math.min(98, Math.max(st.obs.spo2 + 5, 95));
            st.measured.spo2 = true; st.flags.o2Given = true;
            st.activeChips.o2 = "15 L/min NRB O2";
            return {
              tone: "good", title: "15 L/min O2 started (SpO2 " + st.obs.spo2 + "%)",
              text: "High-flow oxygen applied via non-rebreathe mask; SpO2 improves to " + st.obs.spo2 + "%."
            };
          }
        },
        {
          id: "assess_breathing", tab: "B", group: "assess", essential: true,
          label: "Assess breathing (RR, SpO2, auscultate for wheeze)",
          sub: "Check bronchospasm and oxygen saturations",
          keywords: ["b", "breathing", "wheeze", "chest", "auscultate", "spo2"],
          run: function (st) {
            st.measured.rr = true; st.measured.spo2 = true;
            return {
              tone: st.obs.spo2 < 94 ? "crit" : "warn", title: "Breathing assessment",
              text: "RR " + st.obs.rr + "/min, SpO2 " + st.obs.spo2 + "% on " + st.obs.o2Label + ". Widespread bilateral expiratory wheeze with increased work of breathing."
            };
          }
        },
        {
          id: "position_flat", tab: "C", group: "treat", essential: true,
          label: "Position flat with legs raised (avoid sudden standing)",
          sub: "Restores venous return in anaphylactic shock (semi-recumbent if severe dyspnoea)",
          keywords: ["position", "flat", "lie", "legs", "supine", "posture"],
          run: function (st) {
            st.flags.positioned = true;
            st.obs.sbp = Math.min(118, st.obs.sbp + 6);
            st.measured.sbp = true;
            st.activeChips.pos = "Supine, legs raised";
            return {
              tone: "good", title: "Patient positioned safely",
              text: "Laid flat with legs elevated to support venous return (do not sit or stand him up suddenly, which can precipitate empty-ventricle cardiac arrest). BP ticks up to " + st.obs.sbp + "/" + st.obs.dbp + " mmHg."
            };
          }
        },
        {
          id: "iv_fluid_bolus", tab: "C", group: "treat", essential: true,
          label: "Give 500 to 1000 mL crystalloid IV bolus",
          sub: "Rapid fluid challenge for distributive shock",
          keywords: ["fluid", "bolus", "crystalloid", "500", "1000", "saline", "hartmann"],
          run: function (st, ctx) {
            st.flags.fluidGiven = true;
            st.obs.sbp = Math.min(116, st.obs.sbp + 12);
            st.obs.dbp = Math.min(72, st.obs.dbp + 8);
            st.obs.hr = Math.max(102, st.obs.hr - 10);
            st.obs.crt = 2;
            st.measured.sbp = true; st.measured.hr = true;
            st.activeChips.fluids = "500 to 1000 mL crystalloid";
            return {
              tone: "good", title: "IV crystalloid bolus running (BP " + st.obs.sbp + "/" + st.obs.dbp + ")",
              text: "Rapid 500 to 1000 mL balanced crystalloid bolus started. BP rises to " + st.obs.sbp + "/" + st.obs.dbp + " mmHg (MAP " + ctx.calcMAP(st.obs.sbp, st.obs.dbp) + "), CRT improves to 2 s."
            };
          }
        },
        {
          id: "assess_disability", tab: "D", group: "assess", essential: false,
          label: "Assess Disability (ACVPU, dizziness, glucose)",
          sub: "Check cerebral perfusion",
          keywords: ["d", "disability", "acvpu", "gcs", "dizzy", "glucose"],
          run: function (st) {
            st.measured.acvpu = true;
            return { tone: "info", title: "Disability assessment", text: "ACVPU: A, anxious and light-headed (improving as BP rises). Capillary glucose 5.6 mmol/L." };
          }
        },
        {
          id: "assess_exposure", tab: "E", group: "assess", essential: true,
          label: "Exposure: examine skin & plan mast cell tryptase",
          sub: "Check urticaria/angioedema and timed tryptase (do not delay resus)",
          keywords: ["e", "exposure", "skin", "urticaria", "rash", "hives", "tryptase", "temp"],
          run: function (st) {
            st.measured.temp = true;
            st.flags.tryptasePlanned = true;
            return {
              tone: "info", title: "Exposure & mast cell tryptase",
              text: "Temp " + st.obs.temp.toFixed(1) + " °C. Widespread raised erythematous urticarial wheals across trunk and arms. Mast cell tryptase blood sample taken once resuscitation underway (plus planned 1 to 2 h and >24 h baseline samples). Penicillin allergy documented clearly."
            };
          }
        },
        {
          id: "escalate_2222", tab: "ESC", group: "escalate", essential: true, isSbar: true,
          label: "Put out 2222 call & SBAR to Anaesthetics / ICU",
          sub: "Immediate airway and peri-arrest backup",
          keywords: ["2222", "escalate", "sbar", "anaesthetics", "icu", "crash", "call", "help"],
          run: function (st) {
            st.flags.escalated = true;
            return { tone: "good", title: "2222 & SBAR handover delivered", text: "2222 team and Anaesthetics alerted." };
          }
        }
      ],
      debrief: {
        takeaways: [
          "RCUK 2021 Anaphylaxis first-line priorities: remove trigger, call for help (2222), give IM adrenaline 500 micrograms (0.5 mL of 1:1000) into anterolateral mid-thigh IMMEDIATELY, position flat with legs raised, give 15 L/min O2 and 500 to 1000 mL crystalloid bolus.",
          "Repeat IM adrenaline 500 micrograms every 5 minutes if A, B or C features persist.",
          "Never give IV adrenaline boluses outside cardiac arrest; IV adrenaline in refractory anaphylaxis is a specialist low-dose titrated infusion only.",
          "RCUK 2021 no longer recommends routine steroids, and antihistamines are third-line for skin symptoms only after stabilisation.",
          "Take timed mast cell tryptase (as soon as feasible without delaying resuscitation, at 1 to 2 h, and baseline >24 h) and document allergy."
        ],
        references: [
          "Resuscitation Council UK (2021): Emergency treatment of anaphylaxis: Guidelines for healthcare providers",
          "NICE CG134: Anaphylaxis: assessment and referral after emergency treatment",
          "BNF: Anaphylaxis emergency treatment"
        ]
      }
    },

    /* =========================================================================
       CASE 5: DIABETIC KETOACIDOSIS (DKA)
       ========================================================================= */
    {
      id: "dka",
      number: 5,
      system: "Metabolic",
      title: "Diabetic Ketoacidosis (DKA)",
      setting: "ED / Acute Medical Unit · FY1 / FY2",
      level: "FY1 / FY2 / Finals",
      estTime: "6 to 8 min",
      summary: "22-year-old woman with T1DM, 24 hours of vomiting and missed insulin. Kussmaul breathing, glucose 28.4, ketones 5.8, VBG pH 7.12, K+ 4.1.",
      handover: "You are the FY2 on AMU. Nurse handover: Miss Hannah Brooks, 22, known Type 1 diabetes, presented with 24 hours of vomiting and abdominal pain after missing her insulin doses. She is breathing deeply and rapidly, looks dehydrated and has dry mucous membranes.",
      initialObs: {
        rr: 30,
        spo2: 98,
        spo2Scale: 1,
        onOxygen: false,
        o2Label: "Room air",
        sbp: 92,
        dbp: 58,
        hr: 124,
        rhythm: "sinus-tachy",
        crt: 3,
        acvpu: "A",
        gcs: "15 (E4 V5 M6)",
        temp: 37.2
      },
      tabs: STD_TABS,
      deterioration: {
        afterSec: 120,
        check: function (st) { return !st.flags.fluidGiven; },
        apply: function (st) {
          st.obs.sbp = Math.max(82, st.obs.sbp - 8);
          st.obs.hr = Math.min(136, st.obs.hr + 8);
          return "Hypovolaemia worsening: BP " + st.obs.sbp + "/" + st.obs.dbp + " mmHg, HR " + st.obs.hr + "/min. Start 0.9% NaCl fluid resuscitation urgently.";
        }
      },
      sbar: {
        target: "Medical Registrar / Diabetes Team / HDU",
        situation: "22-year-old woman (Miss Brooks) with confirmed DKA (glucose 28.4 mmol/L, ketones 5.8 mmol/L, VBG pH 7.12, HCO3- 9.0 mmol/L).",
        background: "Type 1 diabetes, 24 h vomiting and missed insulin. Initial BP 92/58, HR 124, K+ 4.1 mmol/L.",
        gaps: [
          { flag: "glucKetChecked", label: "Capillary glucose & ketones not yet checked" },
          { flag: "vbgReady", label: "VBG (pH, HCO3-, K+) not yet reviewed" },
          { flag: "fluidGiven", label: "0.9% NaCl 1 L over 1 h not yet started" },
          { flag: "friiiStarted", label: "Fixed-rate IV insulin infusion (0.1 units/kg/h) not yet started" },
          { flag: "kclPlanned", label: "Potassium replacement (40 mmol/L KCl in subsequent bags) not yet prescribed" }
        ],
        checklist: [
          "Confirm DKA diagnostic triad (glucose >11, ketones >=3.0, pH <7.3 / HCO3- <15) and note severity (pH 7.12, ketones 5.8)",
          "Confirm 0.9% NaCl 1 L over 1 h, FRIII 0.1 units/kg/h (K+ 4.1 checked), KCl 40 mmol/L plan and basal insulin continued",
          "Discuss HDU criteria, hourly glucose/ketones monitoring and trigger screen (including pregnancy test)"
        ],
        response: "Medical Registrar: Spot-on JBDS-IP 2023 management. Because pH is 7.12 and ketones are 5.8, keep close hourly monitoring on ketones (target fall >= 0.5 mmol/L/h), add 10% glucose at 125 mL/h alongside 0.9% NaCl once glucose falls below 14 mmol/L, and let's review her VBG at 1 hour."
      },
      actions: [
        {
          id: "assess_airway", tab: "A", group: "assess", essential: false,
          label: "Assess airway patency",
          sub: "Check airway and note breath odour",
          keywords: ["a", "airway", "patent", "ketones", "breath"],
          run: function () {
            return { tone: "info", title: "Airway patent", text: "Airway patent, speaking in full sentences. Sweet ketotic smell on breath." };
          }
        },
        {
          id: "full_obs", tab: "A", group: "assess", essential: false,
          label: "Attach monitor and record full baseline obs",
          sub: "RR, SpO2, BP, HR, Temp and ACVPU",
          keywords: ["obs", "monitor", "vitals", "news2", "baseline"],
          run: function (st, ctx) {
            ctx.measureAll(st);
            var n = ctx.computeNEWS2(st.obs, st.measured);
            return {
              tone: "crit", title: "Baseline observations (NEWS2 " + n.total + " · " + n.bandLabel + ")",
              text: "RR " + st.obs.rr + "/min, SpO2 " + st.obs.spo2 + "% (" + st.obs.o2Label + "), BP " + st.obs.sbp + "/" + st.obs.dbp + " mmHg, HR " + st.obs.hr + "/min, ACVPU " + st.obs.acvpu + ", Temp " + st.obs.temp.toFixed(1) + " °C."
            };
          }
        },
        {
          id: "assess_breathing", tab: "B", group: "assess", essential: true,
          label: "Assess breathing (Kussmaul respiration, SpO2, chest)",
          sub: "Check whether tachypnoea is respiratory compensation for acidosis",
          keywords: ["b", "breathing", "kussmaul", "chest", "spo2", "lungs"],
          run: function (st) {
            st.measured.rr = true; st.measured.spo2 = true;
            return {
              tone: "warn", title: "Kussmaul breathing (clear chest)",
              text: "Deep, rapid Kussmaul respiration at RR " + st.obs.rr + "/min, SpO2 " + st.obs.spo2 + "% on room air. Chest completely clear bilaterally. No supplemental O2 required as SpO2 is 98%."
            };
          }
        },
        {
          id: "vbg_dka", tab: "C", group: "investigate", essential: true,
          label: "Gain IV access & send VBG (pH, HCO3-, K+) + bloods",
          sub: "Check potassium BEFORE starting insulin (JBDS-IP 2023)",
          keywords: ["vbg", "gas", "potassium", "k+", "ph", "bicarbonate", "iv", "bloods"],
          run: function (st, ctx) {
            st.flags.ivAccess = true;
            st.activeChips.iv = "IV access + VBG sent";
            ctx.scheduleTest(st, {
              id: "dka_vbg", name: "Venous Blood Gas (VBG) & U&E", delaySec: 6, clinLabel: "3 min",
              onReady: function (s) { s.flags.vbgReady = true; },
              summary: "pH 7.12, HCO3- 9.0 mmol/L, K+ 4.1 mmol/L, Na+ 132 mmol/L, Lactate 2.1 mmol/L.",
              rows: [
                { k: "pH", v: "7.12 (7.35 to 7.45)", flag: "LOW" },
                { k: "HCO3-", v: "9.0 mmol/L (22 to 26)", flag: "LOW" },
                { k: "K+", v: "4.1 mmol/L (safe to start FRIII; add KCl 40 mmol/L in bags 2+)", flag: "NORMAL" },
                { k: "Na+", v: "132 mmol/L", flag: "LOW" },
                { k: "Anion gap", v: "26 mmol/L (high anion gap metabolic acidosis)", flag: "HIGH" }
              ]
            });
            return {
              tone: "info", title: "IV access sited & VBG running",
              text: "Two peripheral cannulae sited. VBG running on analyser (confirming pH, HCO3- and potassium before starting insulin). Lab FBC, U&E, CRP, venous glucose sent."
            };
          }
        },
        {
          id: "fluid_nacl", tab: "C", group: "treat", essential: true,
          label: "Start 0.9% NaCl 1 L IV over 1 hour (first bag)",
          sub: "JBDS-IP 2023 fluid resuscitation when SBP >= 90 mmHg (no KCl in first bag)",
          keywords: ["fluid", "saline", "nacl", "0.9%", "1l", "litre", "resuscitation"],
          run: function (st, ctx) {
            st.flags.fluidGiven = true;
            st.obs.sbp = Math.min(112, st.obs.sbp + 14);
            st.obs.dbp = Math.min(68, st.obs.dbp + 8);
            st.obs.hr = Math.max(106, st.obs.hr - 14);
            st.obs.crt = 2;
            st.measured.sbp = true; st.measured.hr = true;
            st.activeChips.fluids = "0.9% NaCl 1 L over 1 h";
            return {
              tone: "good", title: "0.9% NaCl 1 L over 1 h started (BP " + st.obs.sbp + "/" + st.obs.dbp + ")",
              text: "First litre of 0.9% NaCl commenced over 1 hour (if SBP had been <90 mmHg, a 500 mL bolus over 10 to 15 min would be given first). BP improves to " + st.obs.sbp + "/" + st.obs.dbp + " mmHg (MAP " + ctx.calcMAP(st.obs.sbp, st.obs.dbp) + "), HR " + st.obs.hr + "/min."
            };
          }
        },
        {
          id: "friii_insulin", tab: "C", group: "treat", essential: true,
          label: "Start fixed-rate IV insulin infusion (FRIII) 0.1 units/kg/h",
          sub: "After fluids started & K+ checked (weight 60 kg -> 6.0 units/h; NO stat bolus)",
          keywords: ["insulin", "friii", "fixed rate", "0.1", "infusion", "actrapid"],
          run: function (st) {
            st.flags.friiiStarted = true;
            st.obs.rr = Math.max(22, st.obs.rr - 4);
            st.measured.rr = true;
            st.activeChips.insulin = "FRIII 0.1 units/kg/h";
            if (!st.flags.vbgReady) {
              return {
                tone: "warn", title: "FRIII started (caution: K+ not yet confirmed!)",
                text: "Fixed-rate IV insulin started at 6.0 units/h (0.1 units/kg/h). Always check serum potassium on VBG before starting insulin, as insulin drives K+ intracellularly and can trigger severe hypokalaemia if K+ <3.5 mmol/L."
              };
            }
            return {
              tone: "good", title: "FRIII started at 0.1 units/kg/h (6.0 units/h)",
              text: "K+ confirmed 4.1 mmol/L. Fixed-rate IV insulin infusion started at 0.1 units/kg/h (6.0 units/h for 60 kg). Continue her usual long-acting basal insulin (e.g. glargine/degludec) alongside."
            };
          }
        },
        {
          id: "kcl_basal_plan", tab: "C", group: "treat", essential: true,
          label: "Prescribe KCl 40 mmol/L in subsequent bags + continue basal insulin + 10% glucose plan",
          sub: "JBDS-IP 2023: KCl 40 mmol/L if K+ 3.5 to 5.5; add 10% glucose when BM <14",
          keywords: ["potassium", "kcl", "40", "basal", "glargine", "10% glucose", "monitoring", "hourly"],
          run: function (st) {
            st.flags.kclPlanned = true;
            st.activeChips.kcl = "KCl 40 mmol/L + hourly BM/ketones";
            return {
              tone: "good", title: "Potassium, basal insulin & monitoring prescribed",
              text: "0.9% NaCl with KCl 40 mmol/L prescribed for bags 2 onwards (since K+ 4.1 is in the 3.5 to 5.5 mmol/L range). Usual long-acting basal insulin continued. Hourly capillary glucose and ketones ordered, with 10% glucose 125 mL/h ready to run alongside (and consider reducing FRIII to 0.05 units/kg/h per JBDS-IP 2023) once glucose falls below 14.0 mmol/L."
            };
          }
        },
        {
          id: "harm_insulin_bolus", tab: "C", group: "treat", essential: false, harmful: true,
          label: "Give 10 units IV soluble insulin stat bolus",
          sub: "Loading IV bolus before starting infusion",
          keywords: ["bolus", "stat", "10 units", "loading"],
          run: function (st, ctx) {
            ctx.triggerHarm(st, "IV stat insulin bolus given in DKA: JBDS-IP 2023 explicitly advises against stat IV insulin boluses due to rapid potassium shifts, hypoglycaemia and cerebral oedema risk.");
            return {
              tone: "harm", title: "Clinical harm: stat IV insulin bolus not recommended",
              text: "JBDS-IP 2023 UK DKA guidelines explicitly state NOT to give a stat IV insulin bolus! Start a fixed-rate IV insulin infusion (0.1 units/kg/h) once fluid resuscitation is underway and K+ is known."
            };
          }
        },
        {
          id: "harm_bicarb", tab: "C", group: "treat", essential: false, harmful: true,
          label: "Give IV sodium bicarbonate 8.4% to correct pH 7.12",
          sub: "Alkali therapy for metabolic acidosis",
          keywords: ["bicarbonate", "bicarb", "sodium bicarbonate", "nahco3", "alkali"],
          run: function (st, ctx) {
            ctx.triggerHarm(st, "Routine IV sodium bicarbonate given in DKA: JBDS-IP 2023 advises against routine bicarbonate (worsens intracellular acidosis, hypokalaemia and delays ketone clearance).");
            return {
              tone: "harm", title: "Clinical harm: routine IV bicarbonate contraindicated",
              text: "JBDS-IP 2023 advises against routine IV sodium bicarbonate in DKA. Fluid and fixed-rate insulin clear ketoacids and restore pH safely; bicarbonate worsens hypokalaemia and paradoxical intracellular acidosis."
            };
          }
        },
        {
          id: "check_gluc_ketones", tab: "D", group: "assess", essential: true,
          label: "Check Disability, capillary glucose & capillary ketones",
          sub: "ACVPU, bedside glucose and blood ketone meter",
          keywords: ["d", "disability", "glucose", "bm", "ketones", "acvpu", "dka"],
          run: function (st) {
            st.measured.acvpu = true;
            st.flags.glucKetChecked = true;
            return {
              tone: "crit", title: "Hyperglycaemia & severe ketonaemia",
              text: "ACVPU: A (alert, lethargic). Capillary glucose: 28.4 mmol/L. Capillary blood ketones: 5.8 mmol/L (>= 3.0 mmol/L confirms significant ketonaemia; >= 6.0 is a severe DKA criterion)."
            };
          }
        },
        {
          id: "assess_exposure", tab: "E", group: "assess", essential: true,
          label: "Exposure: check Temp, abdomen, pregnancy test & trigger",
          sub: "Identify precipitating cause (infection, missed insulin, pregnancy)",
          keywords: ["e", "exposure", "temp", "abdomen", "pregnancy", "trigger", "urine", "infection"],
          run: function (st) {
            st.measured.temp = true;
            return {
              tone: "info", title: "Exposure & precipitant screen",
              text: "Temp " + st.obs.temp.toFixed(1) + " °C. Mild generalised abdominal tenderness without peritonism (common in DKA). Urine dip: 4+ glucose, 4+ ketones, nil nitrites/leucocytes. Urine pregnancy test: negative. Trigger identified as gastroenteritis with missed insulin doses."
            };
          }
        },
        {
          id: "escalate_dka", tab: "ESC", group: "escalate", essential: true, isSbar: true,
          label: "Escalate via SBAR to Medical Registrar / Diabetes Team",
          sub: "Handover confirmed DKA and assess HDU criteria",
          keywords: ["escalate", "sbar", "registrar", "diabetes", "hdu", "icu", "call"],
          run: function (st) {
            st.flags.escalated = true;
            return { tone: "good", title: "SBAR handover delivered", text: "Escalated to Medical Registrar and Diabetes specialist team." };
          }
        }
      ],
      debrief: {
        takeaways: [
          "UK DKA diagnostic criteria (JBDS-IP 2023): ketones >= 3.0 mmol/L (or >2+ urine), glucose > 11.0 mmol/L (or known diabetes), and venous pH < 7.3 or HCO3- < 15.0 mmol/L.",
          "Fluid resuscitation comes first: 0.9% NaCl 1 L over 1 h when SBP >= 90 mmHg (or 500 mL bolus over 10 to 15 min if SBP < 90 mmHg).",
          "Check potassium before starting fixed-rate IV insulin (FRIII 0.1 units/kg/h; NO stat bolus). Add KCl 40 mmol/L to subsequent bags when K+ is 3.5 to 5.5 mmol/L.",
          "Continue usual long-acting basal insulin, monitor capillary glucose and ketones hourly (target ketone fall >= 0.5 mmol/L/h), and add 10% glucose at 125 mL/h alongside when glucose < 14.0 mmol/L.",
          "Avoid routine IV sodium bicarbonate and always search for a trigger (infection, missed insulin, pregnancy)."
        ],
        references: [
          "JBDS-IP (2023): The Management of Diabetic Ketoacidosis in Adults (revised edition)",
          "NICE NG17: Type 1 diabetes in adults: diagnosis and management",
          "BNF: Diabetic ketoacidosis"
        ]
      }
    },

    /* =========================================================================
       CASE 6: ACUTE CARDIOGENIC PULMONARY OEDEMA
       ========================================================================= */
    {
      id: "pulmonary-oedema",
      number: 6,
      system: "Cardiac",
      title: "Acute Cardiogenic Pulmonary Oedema",
      setting: "Cardiology / Medical Ward · FY2 on-call",
      level: "FY1 / FY2 / Finals",
      estTime: "5 to 7 min",
      summary: "76-year-old woman with known HFrEF wakes acutely breathless with pink frothy sputum, bilateral upper-zone crepitations, SpO2 86% and BP 188/104.",
      handover: "You are the FY2 on night shift. Ward nurse calls you urgently: Mrs Evelyn Carter, 76, known heart failure with reduced ejection fraction (EF 30%), woke 20 minutes ago gasping for breath and coughing pink frothy sputum. She is clammy, sitting on the edge of the bed and very distressed.",
      initialObs: {
        rr: 32,
        spo2: 86,
        spo2Scale: 1,
        onOxygen: false,
        o2Label: "Room air",
        sbp: 188,
        dbp: 104,
        hr: 116,
        rhythm: "sinus-tachy",
        crt: 3,
        acvpu: "A",
        gcs: "15 (E4 V5 M6)",
        temp: 36.6
      },
      tabs: STD_TABS,
      deterioration: {
        afterSec: 110,
        check: function (st) { return !st.flags.o2Given && !st.flags.furosemideGiven; },
        apply: function (st) {
          st.obs.spo2 = Math.max(78, st.obs.spo2 - 5);
          st.obs.rr = Math.min(36, st.obs.rr + 4);
          return "Pulmonary oedema worsening: SpO2 has fallen to " + st.obs.spo2 + "% and RR is " + st.obs.rr + "/min. Sit upright, give high-flow O2, IV furosemide and GTN urgently.";
        }
      },
      sbar: {
        target: "Cardiology / Medical Registrar & ICU (for CPAP)",
        situation: "76-year-old woman (Mrs Carter) on Medical Ward with acute cardiogenic pulmonary oedema (SpO2 86% on air, BP 188/104, pink frothy sputum).",
        background: "Known HFrEF (EF 30%); woke acutely dyspnoeic 20 minutes ago.",
        gaps: [
          { flag: "satUpright", label: "Patient not yet sat upright" },
          { flag: "o2Given", label: "High-flow O2 not yet started" },
          { flag: "furosemideGiven", label: "IV furosemide not yet given" },
          { flag: "gtnGiven", label: "GTN (vasodilator) not yet started" },
          { flag: "ecgReady", label: "12-lead ECG (to exclude ACS/arrhythmia) not yet reviewed" }
        ],
        checklist: [
          "State severe hypoxia (SpO2 86% on air), hypertension (BP 188/104) and widespread crepitations",
          "Confirm upright positioning, high-flow O2, IV furosemide, GTN vasodilator and 12-lead ECG result",
          "Request urgent registrar review and early CPAP / NIV if respiratory distress persists"
        ],
        response: "Cardiology Registrar: Clear, focused resuscitation. Sitting her upright with O2, IV furosemide and GTN is exactly right given her SBP of 188 mmHg. I am bringing the CPAP machine now in case hypoxia or work of breathing persists, and we will monitor her troponin and hourly urine output."
      },
      actions: [
        {
          id: "sit_upright", tab: "A", group: "treat", essential: true,
          label: "Sit patient upright immediately (legs over bed edge)",
          sub: "Reduces venous return (preload) and eases diaphragmatic work",
          keywords: ["sit", "upright", "position", "posture", "orthopnoea", "preload"],
          run: function (st) {
            st.flags.satUpright = true;
            st.obs.spo2 = Math.min(98, st.obs.spo2 + 2);
            st.measured.spo2 = true;
            st.activeChips.pos = "Sat upright";
            return {
              tone: "good", title: "Patient sat upright",
              text: "Mrs Carter is supported upright with pillows. Airway is patent (coughing pink frothy sputum, no stridor). SpO2 nudges up to " + st.obs.spo2 + "% as venous return eases."
            };
          }
        },
        {
          id: "full_obs", tab: "A", group: "assess", essential: false,
          label: "Attach monitor and record full baseline obs",
          sub: "Continuous SpO2, 3-lead ECG, NIBP, RR and Temp",
          keywords: ["obs", "monitor", "vitals", "news2", "baseline"],
          run: function (st, ctx) {
            ctx.measureAll(st);
            var n = ctx.computeNEWS2(st.obs, st.measured);
            return {
              tone: "crit", title: "Baseline observations (NEWS2 " + n.total + " · " + n.bandLabel + ")",
              text: "RR " + st.obs.rr + "/min, SpO2 " + st.obs.spo2 + "% (" + st.obs.o2Label + "), BP " + st.obs.sbp + "/" + st.obs.dbp + " mmHg (MAP " + ctx.calcMAP(st.obs.sbp, st.obs.dbp) + "), HR " + st.obs.hr + "/min, ACVPU " + st.obs.acvpu + ", Temp " + st.obs.temp.toFixed(1) + " °C."
            };
          }
        },
        {
          id: "assess_breathing", tab: "B", group: "assess", essential: true,
          label: "Assess breathing (RR, SpO2, chest auscultation)",
          sub: "Listen for bilateral crepitations and check respiratory distress",
          keywords: ["b", "breathing", "chest", "auscultate", "crepitations", "crackles", "lungs", "sputum"],
          run: function (st) {
            st.measured.rr = true; st.measured.spo2 = true;
            return {
              tone: "crit", title: "Widespread pulmonary oedema",
              text: "RR " + st.obs.rr + "/min, SpO2 " + st.obs.spo2 + "% on " + st.obs.o2Label + ". Coarse inspiratory crepitations extending bilaterally to the upper zones, with audible wet cough and pink frothy sputum."
            };
          }
        },
        {
          id: "o2_nrb", tab: "B", group: "treat", essential: true,
          label: "Start high-flow O2 (15 L/min NRB, target 94 to 98%)",
          sub: "Correct acute hypoxia; prepare for CPAP if persistent",
          keywords: ["o2", "oxygen", "nrb", "15", "high flow", "cpap", "mask"],
          run: function (st) {
            st.obs.onOxygen = true; st.obs.o2Label = "15 L/min NRB";
            st.obs.spo2 = Math.min(96, Math.max(st.obs.spo2 + 7, 94));
            st.measured.spo2 = true; st.flags.o2Given = true;
            st.activeChips.o2 = "15 L/min NRB O2";
            return {
              tone: "good", title: "High-flow O2 started (SpO2 " + st.obs.spo2 + "%)",
              text: "15 L/min non-rebreathe oxygen started; SpO2 climbs to " + st.obs.spo2 + "%. Keep CPAP on standby if hypoxia or respiratory fatigue persists."
            };
          }
        },
        {
          id: "cxr_abg_apo", tab: "B", group: "investigate", essential: true,
          label: "Request portable CXR & take ABG / bloods",
          sub: "Confirm pulmonary oedema, check gas exchange, U&E and troponin",
          keywords: ["cxr", "chest x-ray", "xray", "abg", "gas", "troponin", "bnp", "bloods"],
          run: function (st, ctx) {
            ctx.scheduleTest(st, {
              id: "apo_cxr_abg", name: "Portable CXR & ABG", delaySec: 8, clinLabel: "10 min",
              summary: "CXR: alveolar bat-wing shadowing, upper lobe diversion, cardiomegaly. ABG: pH 7.36, PaO2 8.2 kPa, PaCO2 4.6 kPa, Lactate 2.4.",
              rows: [
                { k: "CXR", v: "Bilateral alveolar bat-wing shadowing, Kerley B lines, cardiomegaly", flag: "HIGH" },
                { k: "ABG pH", v: "7.36 (7.35 to 7.45)", flag: "NORMAL" },
                { k: "ABG PaO2", v: "8.2 kPa (Type 1 RF)", flag: "LOW" },
                { k: "ABG PaCO2", v: "4.6 kPa", flag: "NORMAL" },
                { k: "Lactate", v: "2.4 mmol/L", flag: "HIGH" }
              ]
            });
            return { tone: "info", title: "Portable CXR & ABG ordered", text: "Radiographer en route; ABG and troponin/U&E/NT-proBNP sent." };
          }
        },
        {
          id: "assess_circ", tab: "C", group: "assess", essential: true,
          label: "Assess circulation (BP, HR, JVP, peripheral oedema)",
          sub: "Confirm hypertensive pulmonary oedema (SBP >110 safe for GTN)",
          keywords: ["c", "circulation", "bp", "hr", "jvp", "oedema", "heart"],
          run: function (st, ctx) {
            st.measured.sbp = true; st.measured.hr = true;
            return {
              tone: "warn", title: "Circulation assessment (volume overloaded)",
              text: "BP " + st.obs.sbp + "/" + st.obs.dbp + " mmHg (MAP " + ctx.calcMAP(st.obs.sbp, st.obs.dbp) + "), HR " + st.obs.hr + "/min regular. JVP elevated to +7 cm, pitting oedema to mid-shins, third heart sound (S3) audible. Cool, clammy peripheries."
            };
          }
        },
        {
          id: "iv_furosemide", tab: "C", group: "treat", essential: true,
          label: "Give IV furosemide 40 to 80 mg slow IV bolus",
          sub: "NICE CG187: IV loop diuretic (higher dose if already on oral diuretics)",
          keywords: ["furosemide", "diuretic", "loop", "40", "80", "iv", "frusemide"],
          run: function (st) {
            st.flags.furosemideGiven = true;
            st.flags.ivAccess = true;
            st.obs.rr = Math.max(24, st.obs.rr - 4);
            st.obs.spo2 = Math.min(97, st.obs.spo2 + 2);
            st.measured.rr = true; st.measured.spo2 = true;
            st.activeChips.diuretic = "IV furosemide 40 to 80 mg";
            return {
              tone: "good", title: "IV furosemide administered",
              text: "IV cannula sited and furosemide 80 mg given slowly IV (she takes 40 mg oral furosemide daily). Venodilation and diuresis begin; monitor strict urine output and renal function."
            };
          }
        },
        {
          id: "gtn_vasodilator", tab: "C", group: "treat", essential: true,
          label: "Give GTN (2 puffs sublingual, then IV GTN infusion)",
          sub: "NICE CG187: not routine, but indicated here for severe hypertension (BP 188/104 mmHg)",
          keywords: ["gtn", "nitrate", "glyceryl", "trinitrate", "vasodilator", "infusion", "spray"],
          run: function (st, ctx) {
            st.flags.gtnGiven = true;
            st.obs.sbp = Math.max(134, st.obs.sbp - 36);
            st.obs.dbp = Math.max(78, st.obs.dbp - 18);
            st.obs.hr = Math.max(96, st.obs.hr - 12);
            st.obs.rr = Math.max(22, st.obs.rr - 4);
            st.obs.spo2 = Math.min(97, st.obs.spo2 + 2);
            st.measured.sbp = true; st.measured.hr = true; st.measured.rr = true; st.measured.spo2 = true;
            st.activeChips.gtn = "IV GTN infusion (titrated)";
            return {
              tone: "good", title: "GTN started (BP " + st.obs.sbp + "/" + st.obs.dbp + ", SpO2 " + st.obs.spo2 + "%)",
              text: "2 puffs sublingual GTN given while setting up a titrated IV GTN infusion (monitoring BP closely to keep SBP > 90 to 100 mmHg). Afterload and preload drop rapidly; dyspnoea eases markedly (RR " + st.obs.rr + "/min)."
            };
          }
        },
        {
          id: "ecg_12lead", tab: "C", group: "investigate", essential: true,
          label: "Record 12-lead ECG (exclude ACS or acute arrhythmia)",
          sub: "Identify myocardial ischaemia or fast AF triggering oedema",
          keywords: ["ecg", "12-lead", "12 lead", "acs", "mi", "af", "arrhythmia"],
          run: function (st, ctx) {
            ctx.scheduleTest(st, {
              id: "apo_ecg", name: "12-Lead ECG", delaySec: 5, clinLabel: "2 min",
              onReady: function (s) { s.flags.ecgReady = true; },
              summary: "Sinus tachycardia 116 bpm, LV hypertrophy with strain pattern. No new ST elevation, no fast AF.",
              rows: [
                { k: "Rhythm", v: "Sinus tachycardia (116/min)", flag: "HIGH" },
                { k: "ST segments", v: "LVH with strain; no acute STEMI", flag: "INFO" }
              ]
            });
            return { tone: "info", title: "12-lead ECG being recorded", text: "Bedside 12-lead ECG running to exclude ACS or tachyarrhythmia." };
          }
        },
        {
          id: "harm_fluid_bolus", tab: "C", group: "treat", essential: false, harmful: true,
          label: "Give 500 mL IV crystalloid fluid bolus",
          sub: "Fluid challenge for tachycardia",
          keywords: ["fluid", "bolus", "500", "saline", "hartmann", "crystalloid"],
          run: function (st, ctx) {
            st.obs.spo2 = Math.max(78, st.obs.spo2 - 7);
            st.obs.rr = Math.min(36, st.obs.rr + 4);
            st.obs.sbp = Math.min(204, st.obs.sbp + 12);
            st.measured.spo2 = true; st.measured.rr = true; st.measured.sbp = true;
            ctx.triggerHarm(st, "IV fluid bolus given in acute cardiogenic pulmonary oedema: increases left ventricular filling pressure, worsening alveolar flooding and severe hypoxia.");
            return {
              tone: "harm", title: "Clinical harm: worsening flash pulmonary oedema!",
              text: "Giving an IV fluid bolus to a fluid-overloaded patient with acute pulmonary oedema floods the alveoli further! SpO2 plunges to " + st.obs.spo2 + "% and RR climbs to " + st.obs.rr + "/min. Stop fluids immediately, sit upright, give O2, IV furosemide and GTN!"
            };
          }
        },
        {
          id: "assess_disability", tab: "D", group: "assess", essential: false,
          label: "Assess Disability (ACVPU, agitation, glucose)",
          sub: "Ensure no hypoxic confusion or hypoglycaemia",
          keywords: ["d", "disability", "acvpu", "gcs", "glucose"],
          run: function (st) {
            st.measured.acvpu = true;
            return { tone: "info", title: "Disability assessment", text: "ACVPU: A, frightened and breathless but orientated. Capillary glucose 7.4 mmol/L." };
          }
        },
        {
          id: "assess_exposure", tab: "E", group: "assess", essential: false,
          label: "Exposure: check Temp, fluid chart & drug chart",
          sub: "Look for missed diuretics, excess IV fluids or NSAIDs",
          keywords: ["e", "exposure", "temp", "fluid chart", "drugs", "trigger", "nsaid"],
          run: function (st) {
            st.measured.temp = true;
            return {
              tone: "info", title: "Exposure & precipitant review",
              text: "Temp " + st.obs.temp.toFixed(1) + " °C. Fluid balance chart shows she accidentally received 2 L of maintenance IV 0.9% NaCl over the past 18 hours while her oral furosemide was held! Clear iatrogenic precipitant identified."
            };
          }
        },
        {
          id: "escalate_cardio", tab: "ESC", group: "escalate", essential: true, isSbar: true,
          label: "Escalate via SBAR to Cardiology / Medical Registrar & ICU (CPAP)",
          sub: "Early senior review and non-invasive ventilation (CPAP)",
          keywords: ["escalate", "sbar", "cardiology", "registrar", "cpap", "niv", "icu", "call"],
          run: function (st) {
            st.flags.escalated = true;
            return { tone: "good", title: "SBAR handover delivered", text: "Escalated to Cardiology Registrar and ICU for CPAP standby." };
          }
        }
      ],
      debrief: {
        takeaways: [
          "Immediate acute pulmonary oedema priorities (NICE CG187): sit upright, high-flow O2 (target 94 to 98%), and IV loop diuretic (furosemide 40 to 80 mg). NICE CG187 does not recommend routine nitrates in all acute heart failure, but considers IV nitrates in specific circumstances such as severe hypertension (here BP 188/104 mmHg), concomitant ischaemia, or significant regurgitant valve disease, with close BP monitoring.",
          "Record a 12-lead ECG early to exclude acute coronary syndrome or arrhythmia (such as fast AF) as the trigger.",
          "NEVER give an IV fluid bolus in acute cardiogenic pulmonary oedema: it acutely increases preload and worsens alveolar flooding.",
          "Escalate early for CPAP (non-invasive ventilation) if severe dyspnoea, hypoxia or acidaemia persists, and avoid routine opiates (NICE CG187)."
        ],
        references: [
          "NICE CG187: Acute heart failure: diagnosis and management",
          "ESC Acute Heart Failure Guidelines",
          "RCP NEWS2 (2017) & BNF"
        ]
      }
    },
    /* =====================================================================
       CASE 7: ACUTE UPPER GI BLEED WITH HYPOVOLAEMIC SHOCK
       ===================================================================== */
    {
      id: "ugib-shock",
      number: 7,
      title: "Acute Upper GI Bleed (Hypovolaemic Shock)",
      system: "GI / Surgery",
      difficulty: "High Acuity",
      setting: "ED Resus · FY2",
      estTime: "10 min",
      summary: "Haematemesis and melaena in alcohol-related cirrhosis with hypotension and tachycardia. Airway protection, 2x large-bore IV access, MHP, terlipressin + antibiotics and urgent endoscopy.",
      handover: "You are the FY2 in ED Resus. Ambulance handover: Mr David Gallagher, 58, known alcohol-related cirrhosis (Child-Pugh B) and oesophageal varices, had two large vomits of bright-red blood and dark melaena at home. He looks pale, sweaty and anxious, with a rapid pulse and low BP.",
      initialObs: {
        rr: 24, spo2: 94, spo2Scale: 1, onOxygen: false, o2Label: "Room air",
        sbp: 82, dbp: 48, hr: 128, rhythm: "sinus-tachy", crt: 4,
        acvpu: "A", gcs: "15 (E4 V5 M6)", temp: 36.4
      },
      tabs: STD_TABS,
      sbar: {
        target: "Gastroenterology Registrar (on-call GI bleed) & ICU / Anaesthetics",
        situation: "Mr David Gallagher, 58, in ED Resus with severe acute upper GI bleeding (suspected variceal haemorrhage) and hypovolaemic shock.",
        background: "Known alcohol-related cirrhosis (Child-Pugh B) and oesophageal varices. Two large episodes of bright-red haematemesis plus melaena.",
        checklist: [
          "State current BP, HR, MAP, GCS and NEWS2 score",
          "Confirm 2x large-bore IV access, Major Haemorrhage Protocol activation and transfusion status",
          "Confirm IV terlipressin and IV broad-spectrum antibiotics started for suspected variceal bleed",
          "Request urgent OGD immediately after resuscitation (NICE CG141) and anaesthetic airway standby"
        ],
        gaps: [
          { flag: "ivAccess", label: "2x large-bore IV access & crossmatch" },
          { flag: "mhpActivated", label: "Major Haemorrhage Protocol / blood transfusion" },
          { flag: "terlipressinAbx", label: "IV terlipressin + IV antibiotics (variceal bleed)" }
        ],
        response: "Gastroenterology Registrar: 'Well done activating MHP and starting terlipressin plus antibiotics immediately. Keep transfusing cautiously to avoid over-transfusion (target Hb 70 to 80 g/L once stable). We are mobilising the emergency endoscopy team now and Anaesthetics are on the way for airway assessment.'"
      },
      actions: [
        {
          id: "assess_airway", tab: "A", group: "assess", essential: true,
          label: "Assess airway & prepare suction / aspiration protection",
          sub: "Active haematemesis carries high aspiration risk if GCS falls",
          keywords: ["airway", "suction", "aspiration", "haematemesis", "patent"],
          guideline: "RCUK ABCDE & NICE CG141",
          rationale: "Patients with torrential haematemesis can rapidly lose airway protection; have wide-bore Yankauer suction ready and escalate to anaesthetics early if GCS drops.",
          run: function (st) {
            st.flags.airwayChecked = true;
            return {
              tone: "info", title: "Airway patent (high aspiration risk)",
              text: "Speaking in short anxious sentences with blood staining around the mouth. Wide-bore Yankauer suction placed immediately to hand and airway trolley brought to the bedside."
            };
          }
        },
        {
          id: "full_obs", tab: "A", group: "assess", essential: false,
          label: "Attach continuous monitoring and record baseline obs",
          sub: "3-lead ECG, NIBP every 5 min, SpO2, Temp",
          keywords: ["obs", "monitor", "vitals", "news2", "ecg"],
          guideline: "RCP NEWS2 (2017)",
          rationale: "Frequent automated observations allow immediate detection of worsening haemorrhagic shock.",
          run: function (st, ctx) {
            ctx.measureAll(st);
            var n = ctx.computeNEWS2(st.obs, st.measured);
            return {
              tone: "info", title: "Baseline observations (NEWS2 " + n.total + ")",
              text: "Continuous ECG, SpO2 and 5-minute NIBP attached. Initial NEWS2 is " + n.total + " (" + n.bandLabel + ")."
            };
          }
        },
        {
          id: "assess_breathing", tab: "B", group: "assess", essential: true,
          label: "Assess breathing (RR, SpO2, chest auscultation)",
          sub: "Check for tachypnoea or aspiration",
          keywords: ["breathing", "chest", "lungs", "spo2", "rr", "auscultate"],
          guideline: "BTS Emergency Oxygen (2017)",
          rationale: "Assess for hypoxia or aspiration pneumonitis early and titrate oxygen if SpO2 drops below 94%.",
          run: function (st) {
            st.flags.breathingChecked = true;
            st.measured.rr = true; st.measured.spo2 = true;
            return {
              tone: "info", title: "Breathing assessment",
              text: "RR " + st.obs.rr + "/min, SpO2 " + st.obs.spo2 + "% on " + st.obs.o2Label + ". Chest clear bilaterally with no aspiration crackles. Tachypnoea reflects haemorrhagic shock and metabolic acidosis."
            };
          }
        },
        {
          id: "o2_titrated", tab: "B", group: "treat", essential: true,
          label: "Give supplemental O2 (target SpO2 94 to 98%)",
          sub: "Support oxygen delivery in acute haemorrhagic shock",
          keywords: ["oxygen", "o2", "nrb", "mask", "hypoxia"],
          guideline: "BTS Emergency Oxygen (2017)",
          rationale: "In acute shock with reduced haemoglobin oxygen-carrying capacity, maintaining SpO2 94 to 98% maximises arterial oxygen content.",
          run: function (st) {
            st.flags.o2Given = true;
            st.obs.onOxygen = true;
            st.obs.o2Label = "15 L/min NRB (titrate)";
            st.obs.spo2 = 98;
            st.measured.spo2 = true;
            st.activeChips.o2 = "O2 (target 94 to 98%)";
            return {
              tone: "good", title: "Oxygen therapy started (SpO2 98%)",
              text: "High-flow oxygen started in shock to support oxygen delivery while resuscitating; titrate to target SpO2 94 to 98% once stabilised."
            };
          }
        },
        {
          id: "iv_access_crossmatch", tab: "C", group: "investigate", essential: true,
          label: "Gain 2x large-bore IV access (16G/14G), bloods, VBG & Crossmatch",
          sub: "FBC, U&Es, LFTs, clotting, fibrinogen, Group & Save + Crossmatch",
          keywords: ["iv", "cannula", "large bore", "crossmatch", "group and save", "bloods", "vbg", "lactate"],
          guideline: "NICE CG141 & BSG UGIB Consensus",
          rationale: "Two wide-bore cannulae enable rapid blood product delivery; urgent VBG/lactate and crossmatch guide resuscitation and coagulopathy correction.",
          run: function (st, ctx) {
            st.flags.ivAccess = true;
            st.flags.bloodsSent = true;
            st.activeChips.iv = "2x 16G IV + Crossmatch";
            ctx.scheduleTest(st, {
              id: "ugib_vbg",
              name: "VBG & Urgent Lab Bloods",
              delaySec: 12,
              summary: "Hb 68 g/L, Lactate 4.8 mmol/L, Urea 16.4 mmol/L, INR 1.7, Platelets 72 x10^9/L",
              rows: [
                { k: "Haemoglobin (VBG/FBC)", v: "68 g/L (low; acute drop)", abnormal: true },
                { k: "Serum Lactate", v: "4.8 mmol/L (tissue hypoperfusion)", abnormal: true },
                { k: "Urea / Creatinine", v: "16.4 mmol/L / 108 micromol/L (raised urea from digested blood)", abnormal: true },
                { k: "INR / Fibrinogen", v: "1.7 / 1.4 g/L", abnormal: true },
                { k: "Platelets", v: "72 x10^9/L (cirrhosis / hypersplenism)", abnormal: true },
                { k: "Crossmatch", v: "Group O RhD negative available now; 4 units crossmatched", abnormal: false }
              ],
              onReady: function (s) { s.flags.vbgReady = true; }
            });
            return {
              tone: "good", title: "2x 16G IV cannulae sited & urgent bloods sent",
              text: "Two 16G cannulae sited in both antecubital fossae. FBC, U&Es, LFTs, clotting, fibrinogen, VBG/lactate and urgent crossmatch sent."
            };
          }
        },
        {
          id: "cautious_crystalloid", tab: "C", group: "treat", essential: true,
          label: "Give cautious 250 to 500 mL balanced crystalloid while awaiting blood",
          sub: "Avoid aggressive crystalloid overload; switch to blood products early",
          keywords: ["fluid", "crystalloid", "hartmann", "bolus", "250", "500"],
          guideline: "NICE CG141 & BSG UGIB Consensus",
          rationale: "Small bridging crystalloid boluses support perfusion while awaiting blood, without causing dilutional coagulopathy or raising portal pressure.",
          run: function (st) {
            st.flags.fluidStarted = true;
            st.obs.sbp = Math.min(92, st.obs.sbp + 8);
            st.obs.dbp = Math.min(56, st.obs.dbp + 5);
            st.obs.hr = Math.max(118, st.obs.hr - 6);
            st.measured.sbp = true; st.measured.hr = true;
            st.activeChips.fluids = "Cautious crystalloid bridge";
            return {
              tone: "good", title: "Cautious 250 mL balanced crystalloid given (BP " + st.obs.sbp + "/" + st.obs.dbp + ")",
              text: "Bridging balanced crystalloid infused while emergency blood arrives. Avoid large crystalloid volumes that dilute clotting factors and raise portal venous pressure."
            };
          }
        },
        {
          id: "mhp_transfusion", tab: "C", group: "treat", essential: true,
          label: "Activate Major Haemorrhage Protocol (MHP) & balanced transfusion",
          sub: "NICE CG141: balanced blood products; restrictive Hb target 70 to 80 g/L once stable",
          keywords: ["mhp", "major haemorrhage", "blood", "transfusion", "red cells", "ffp", "platelets"],
          guideline: "NICE CG141 (1.2.1 to 1.2.5) & BSG",
          rationale: "Unstable massive upper GI bleeding requires immediate MHP activation with blood, platelets and clotting factors per local protocol, while avoiding over-transfusion.",
          run: function (st) {
            st.flags.mhpActivated = true;
            st.obs.sbp = Math.min(106, st.obs.sbp + 16);
            st.obs.dbp = Math.min(64, st.obs.dbp + 10);
            st.obs.hr = Math.max(102, st.obs.hr - 16);
            st.obs.crt = 2;
            st.obs.rr = Math.max(18, st.obs.rr - 4);
            st.measured.sbp = true; st.measured.hr = true; st.measured.rr = true;
            st.activeChips.mhp = "MHP active (balanced RBC/FFP)";
            return {
              tone: "good", title: "Major Haemorrhage Protocol activated (BP " + st.obs.sbp + "/" + st.obs.dbp + ")",
              text: "Blood bank alerted via 2222 MHP. Emergency O-negative/crossmatched red cells started with clotting support as guided by labs. Remember NICE CG141: avoid over-transfusion (restrictive Hb target 70 to 80 g/L once stable unless ischaemic heart disease)."
            };
          }
        },
        {
          id: "terlipressin_abx", tab: "C", group: "treat", essential: true,
          label: "Give IV terlipressin + IV broad-spectrum antibiotics (suspected varices)",
          sub: "NICE CG141: terlipressin 2 mg IV stat + IV antibiotics at presentation",
          keywords: ["terlipressin", "antibiotics", "varices", "variceal", "cirrhosis", "ceftriaxone", "tazocin"],
          guideline: "NICE CG141 (1.5.1 & 1.5.2) & BSG",
          rationale: "In suspected variceal bleeding, terlipressin reduces portal venous pressure and prophylactic IV antibiotics reduce rebleeding, infection and mortality.",
          run: function (st) {
            st.flags.terlipressinAbx = true;
            st.activeChips.varices = "IV Terlipressin + IV Abx";
            return {
              tone: "good", title: "IV terlipressin & IV antibiotics started",
              text: "Terlipressin 2 mg IV stat given (splanchnic vasoconstrictor lowering portal pressure; check ECG/ischaemia history) plus IV broad-spectrum antibiotics per local cirrhosis policy. Note: NICE CG141 advises NOT giving routine pre-endoscopy PPIs."
            };
          }
        },
        {
          id: "harm_crystalloid_overload", tab: "C", group: "treat", essential: false, harmful: true,
          label: "Give rapid 3 L IV 0.9% NaCl crystalloid bolus",
          sub: "Aggressive saline resuscitation before blood products",
          keywords: ["3 l", "saline", "overload", "aggressive"],
          guideline: "NICE CG141 & BSG UGIB Consensus",
          rationale: "Massive crystalloid boluses cause dilutional coagulopathy, hypothermia, and surge portal pressure, worsening variceal haemorrhage.",
          run: function (st, ctx) {
            st.obs.sbp = Math.max(70, st.obs.sbp - 10);
            st.obs.hr = Math.min(144, st.obs.hr + 10);
            st.measured.sbp = true; st.measured.hr = true;
            ctx.triggerHarm(st, "Aggressive 3 L crystalloid overload in variceal GI bleed: causes dilutional coagulopathy and raises portal pressure, triggering torrential rebleeding.");
            return {
              tone: "harm", title: "Clinical harm: dilutional coagulopathy & rebleeding",
              text: "Rapid 3 L saline surges portal pressure and dilutes clotting factors! Mr Gallagher has another large haematemesis and BP drops to " + st.obs.sbp + "/" + st.obs.dbp + " mmHg. Use MHP blood products and cautious resuscitation."
            };
          }
        },
        {
          id: "harm_overtransfuse", tab: "C", group: "treat", essential: false, harmful: true,
          label: "Transfuse aggressively to target Hb > 110 g/L",
          sub: "Liberal transfusion strategy in portal hypertension",
          keywords: ["overtransfuse", "110", "liberal"],
          guideline: "NICE CG141 (1.2.2) & BSG",
          rationale: "Over-transfusion increases portal venous pressure and significantly increases rebleeding and mortality in variceal haemorrhage.",
          run: function (st, ctx) {
            ctx.triggerHarm(st, "Over-transfusion target (>110 g/L) in variceal upper GI bleed: NICE CG141 warns over-transfusion is as damaging as under-transfusion and increases variceal rebleeding.");
            return {
              tone: "harm", title: "Clinical harm: over-transfusion risk",
              text: "Targeting Hb > 110 g/L raises portal venous pressure and risks rebleeding from oesophageal varices. Aim for a restrictive target of 70 to 80 g/L once haemodynamically stable (unless acute coronary syndrome)."
            };
          }
        },
        {
          id: "assess_disability", tab: "D", group: "assess", essential: true,
          label: "Assess Disability (ACVPU, GCS, encephalopathy flap, blood glucose)",
          sub: "Check for hepatic encephalopathy and hypoglycaemia in cirrhosis",
          keywords: ["disability", "gcs", "avpu", "glucose", "encephalopathy", "flap", "pupils"],
          guideline: "RCUK ABCDE & BSG Cirrhosis Care Bundle",
          rationale: "GI bleeding precipitates hepatic encephalopathy and cirrhotic patients have depleted hepatic glycogen stores, risking hypoglycaemia.",
          run: function (st) {
            st.flags.disabilityChecked = true;
            st.measured.acvpu = true;
            return {
              tone: "info", title: "Disability & capillary glucose",
              text: "ACVPU: Alert (GCS 15: E4 V5 M6), anxious, no asterixis (hepatic flap) currently. Pupils 3 mm equal and reactive. Capillary blood glucose 4.9 mmol/L. Monitor closely for encephalopathy."
            };
          }
        },
        {
          id: "assess_exposure", tab: "E", group: "assess", essential: true,
          label: "Exposure: abdominal exam, liver stigmata, drugs & anticoagulants",
          sub: "Check Temp, ascites, PR/melaena history, hold anticoagulants/NSAIDs",
          keywords: ["exposure", "abdomen", "ascites", "melaena", "anticoagulant", "warfarin", "doac", "temp"],
          guideline: "NICE CG141",
          rationale: "Confirming stigmata of chronic liver disease supports variceal therapy, and identifying anticoagulants or antiplatelets allows prompt reversal/holding.",
          run: function (st) {
            st.flags.exposureChecked = true;
            st.measured.temp = true;
            return {
              tone: "info", title: "Exposure & medication review",
              text: "Temp " + st.obs.temp.toFixed(1) + " °C. Spider naevi on upper chest, palmar erythema, mild shifting dullness (ascites), soft non-peritonitic abdomen. Not taking anticoagulants or NSAIDs; propranolol held due to hypotension."
            };
          }
        },
        {
          id: "escalate_gastro", tab: "ESC", group: "escalate", essential: true, isSbar: true,
          label: "Escalate via SBAR to Gastroenterology (urgent OGD) & ICU / Anaesthetics",
          sub: "NICE CG141: urgent endoscopy immediately after resuscitation for unstable severe UGIB",
          keywords: ["escalate", "sbar", "gastro", "endoscopy", "ogd", "icu", "anaesthetics"],
          guideline: "NICE CG141 (1.3.1)",
          rationale: "Unstable severe upper GI bleeding requires definitive endoscopic haemostasis (e.g. variceal band ligation) immediately after resuscitation, with anaesthetic airway cover.",
          run: function (st) {
            st.flags.escalated = true;
            return { tone: "good", title: "SBAR handover delivered", text: "Escalated to on-call Gastroenterology Registrar for immediate post-resuscitation endoscopy and ICU/Anaesthetics for airway standby." };
          }
        }
      ],
      debrief: {
        takeaways: [
          "Prioritise airway protection (suction ready, early anaesthetic involvement if GCS falls) and 2x large-bore IV access (16G/14G) with urgent crossmatch and VBG/lactate.",
          "Activate the Major Haemorrhage Protocol early in unstable massive upper GI bleeding, but avoid over-transfusion (restrictive Hb target 70 to 80 g/L once stable unless ischaemic heart disease) and avoid aggressive crystalloid overload.",
          "For suspected variceal bleeding, NICE CG141 recommends IV terlipressin AND IV broad-spectrum antibiotics at presentation before endoscopy.",
          "Do NOT routinely give pre-endoscopy PPIs (NICE CG141), and arrange urgent endoscopy immediately after resuscitation for unstable severe bleeding."
        ],
        references: [
          "NICE CG141: Acute upper gastrointestinal bleeding in over 16s: management",
          "British Society of Gastroenterology (BSG): Acute Upper Gastrointestinal Bleeding Care Bundle",
          "RCP NEWS2 (2017) & BNF"
        ]
      }
    },

    /* =====================================================================
       CASE 8: ACUTE OPIOID TOXICITY / REDUCED GCS
       ===================================================================== */
    {
      id: "opioid-toxicity",
      number: 8,
      title: "Acute Opioid Toxicity (Reduced GCS)",
      system: "Toxicology",
      difficulty: "High Acuity",
      setting: "Surgical Ward · FY2 on-call",
      estTime: "10 min",
      summary: "Post-operative patient with CKD found unrousable, snoring, pinpoint pupils and RR 6/min. Airway manoeuvres + adjunct, high-flow O2 / BVM readiness, glucose check, titrated IV naloxone and re-sedation monitoring.",
      handover: "You are the FY2 covering the surgical ward at night. Staff nurse calls you urgently to bay 2: Mrs Margaret Shaw, 68, day 1 post-laparotomy for bowel obstruction, has an IV morphine PCA and was also given oral oxycodone 2 hours ago. She has CKD stage 3b (eGFR 38). She is now unrousable to voice, snoring loudly and breathing very slowly.",
      initialObs: {
        rr: 6, spo2: 86, spo2Scale: 1, onOxygen: false, o2Label: "Room air",
        sbp: 102, dbp: 62, hr: 58, rhythm: "sinus", crt: 2,
        acvpu: "P", gcs: "8 (E2 V2 M4)", temp: 36.5
      },
      tabs: STD_TABS,
      sbar: {
        target: "Anaesthetics / ICU Registrar & Surgical Registrar",
        situation: "Mrs Margaret Shaw, 68, day 1 post-laparotomy, with acute iatrogenic opioid toxicity (RR 6/min, SpO2 86%, GCS 8, pinpoint pupils).",
        background: "IV morphine PCA plus oral oxycodone given 2 hours ago; CKD stage 3b (eGFR 38) causing active morphine metabolite accumulation.",
        checklist: [
          "State initial RR, SpO2, GCS, pinpoint pupils and NEWS2 score",
          "Confirm airway opened with adjunct, opioid PCA stopped, and high-flow O2 / BVM readiness",
          "Confirm capillary blood glucose checked (hypoglycaemia excluded) and titrated IV naloxone given",
          "Request senior review and continuous monitoring / HDU care for re-sedation risk"
        ],
        gaps: [
          { flag: "airwaySecured", label: "Airway manoeuvre, adjunct & stop opioid PCA" },
          { flag: "o2Given", label: "High-flow O2 / BVM readiness" },
          { flag: "glucoseChecked", label: "Capillary blood glucose checked" },
          { flag: "naloxoneGiven", label: "Titrated IV naloxone administered" }
        ],
        response: "Anaesthetic Registrar: 'Great catch opening the airway, stopping the PCA, checking glucose and titrating naloxone. Because naloxone wears off in 30 to 60 minutes while morphine metabolites persist in CKD, keep her on continuous SpO2 and RR monitoring and prepare for repeat doses or a naloxone infusion if she re-sedates. I am coming to review her now.'"
      },
      actions: [
        {
          id: "open_airway_stop_pca", tab: "A", group: "treat", essential: true,
          label: "Open airway (head-tilt/jaw thrust), insert adjunct (NPA) & stop opioid PCA",
          sub: "Snoring = partial tongue obstruction; stop all opioid delivery immediately",
          keywords: ["airway", "jaw thrust", "npa", "opa", "adjunct", "snoring", "pca", "stop", "morphine"],
          guideline: "RCUK ABCDE Guidelines",
          rationale: "Snoring indicates partial upper airway obstruction; simple airway manoeuvres and a nasopharyngeal airway restore patency immediately while stopping the PCA prevents further toxicity.",
          run: function (st) {
            st.flags.airwaySecured = true;
            st.obs.spo2 = Math.min(91, st.obs.spo2 + 4);
            st.measured.spo2 = true;
            st.activeChips.airway = "NPA sited · PCA stopped";
            return {
              tone: "good", title: "Airway cleared with NPA & morphine PCA disconnected",
              text: "Jaw thrust clears snoring immediately. Lubricated 6 mm nasopharyngeal airway (NPA) inserted (well tolerated at GCS 8). IV morphine PCA clamped and disconnected from cannula."
            };
          }
        },
        {
          id: "full_obs", tab: "A", group: "assess", essential: false,
          label: "Attach continuous monitoring and record baseline obs",
          sub: "Continuous SpO2, RR, 3-lead ECG, NIBP, Temp",
          keywords: ["obs", "monitor", "vitals", "news2"],
          guideline: "RCP NEWS2 (2017)",
          rationale: "Continuous pulse oximetry and respiratory rate monitoring are mandatory in opioid respiratory depression.",
          run: function (st, ctx) {
            ctx.measureAll(st);
            var n = ctx.computeNEWS2(st.obs, st.measured);
            return {
              tone: "info", title: "Baseline observations (NEWS2 " + n.total + ")",
              text: "Continuous monitoring attached. NEWS2 is " + n.total + " (" + n.bandLabel + "), driven by bradypnoea (RR " + st.obs.rr + "), hypoxia and reduced consciousness."
            };
          }
        },
        {
          id: "o2_bvm_ready", tab: "B", group: "treat", essential: true,
          label: "Give high-flow O2 (15 L/min NRB) & prepare BVM ventilation",
          sub: "Assist ventilation with BVM if RR remains <= 8 or apnoea occurs",
          keywords: ["oxygen", "o2", "nrb", "bvm", "bag valve mask", "ventilate", "breathing"],
          guideline: "RCUK ABCDE & BTS Emergency Oxygen (2017)",
          rationale: "Severe bradypnoea causes life-threatening hypoxia and hypercapnia; apply 15 L/min O2 immediately and be ready to assist ventilation with a bag-valve-mask.",
          run: function (st) {
            st.flags.o2Given = true;
            st.obs.onOxygen = true;
            st.obs.o2Label = "15 L/min NRB (+ BVM ready)";
            st.obs.spo2 = Math.min(97, st.obs.spo2 + 8);
            st.measured.spo2 = true; st.measured.rr = true;
            st.activeChips.o2 = "15 L/min NRB · BVM ready";
            return {
              tone: "good", title: "High-flow O2 started (SpO2 " + st.obs.spo2 + "%)",
              text: "15 L/min non-rebreathe mask applied and bag-valve-mask connected to wall O2 at the bedside. SpO2 rises to " + st.obs.spo2 + "%, but RR remains critically slow (" + st.obs.rr + "/min) so urgent opioid reversal is still needed."
            };
          }
        },
        {
          id: "abg_opioid", tab: "B", group: "investigate", essential: true,
          label: "Perform ABG (check hypercapnia & respiratory acidosis)",
          sub: "Quantifies CO2 retention from opioid hypoventilation",
          keywords: ["abg", "blood gas", "co2", "paco2", "acidosis", "hypercapnia"],
          guideline: "BTS Emergency Oxygen (2017) & TOXBASE",
          rationale: "Pulse oximetry can look reassuring on high-flow O2 even during severe hypercapnic respiratory failure; an ABG confirms PaCO2 and pH.",
          run: function (st, ctx) {
            st.flags.abgSent = true;
            ctx.scheduleTest(st, {
              id: "opioid_abg",
              name: "Arterial Blood Gas (ABG)",
              delaySec: 12,
              summary: "pH 7.21, PaCO2 8.6 kPa (severe acute respiratory acidosis), HCO3- 25 mmol/L",
              rows: [
                { k: "pH", v: "7.21 (acute respiratory acidosis)", abnormal: true },
                { k: "PaCO2", v: "8.6 kPa (severe hypercapnia)", abnormal: true },
                { k: "PaO2", v: "11.8 kPa (on O2)", abnormal: false },
                { k: "HCO3- / Base Excess", v: "25 mmol/L / -1.2 mmol/L (uncompensated)", abnormal: false },
                { k: "Lactate", v: "1.5 mmol/L", abnormal: false }
              ],
              onReady: function (s) { s.flags.abgReady = true; }
            });
            return {
              tone: "info", title: "Radial ABG taken",
              text: "Arterial sample sent to point-of-care analyser to assess CO2 retention and respiratory acidosis (result in ~12 s)."
            };
          }
        },
        {
          id: "assess_circ", tab: "C", group: "assess", essential: true,
          label: "Assess circulation & confirm IV cannula patency",
          sub: "Check BP, HR, ECG and flush IV line (IM route if no IV access)",
          keywords: ["circulation", "bp", "hr", "iv", "cannula", "flush"],
          guideline: "RCUK ABCDE & BNF",
          rationale: "Confirming a patent IV cannula enables rapid titrated IV naloxone (if no IV access, naloxone 400 micrograms can be given IM).",
          run: function (st) {
            st.flags.ivAccess = true;
            st.measured.sbp = true; st.measured.hr = true;
            st.activeChips.iv = "Patent 18G IV cannula";
            return {
              tone: "info", title: "Circulation & IV access confirmed",
              text: "BP " + st.obs.sbp + "/" + st.obs.dbp + " mmHg, HR " + st.obs.hr + "/min sinus rhythm, CRT 2 s. Existing 18G cannula on left forearm flushes cleanly (dedicated line, separate from clamped PCA)."
            };
          }
        },
        {
          id: "assess_disability_glucose", tab: "D", group: "assess", essential: true,
          label: "Assess Disability (GCS, pinpoint pupils & capillary blood glucose)",
          sub: "DEFG: never miss hypoglycaemia in reduced GCS",
          keywords: ["disability", "gcs", "pupils", "pinpoint", "miosis", "glucose", "bm"],
          guideline: "RCUK ABCDE",
          rationale: "Reduced GCS always requires an immediate capillary blood glucose check alongside pupillary and GCS examination.",
          run: function (st) {
            st.flags.glucoseChecked = true;
            st.measured.acvpu = true;
            return {
              tone: "info", title: "Disability: GCS 8, pinpoint pupils, BM 5.8 mmol/L",
              text: "ACVPU: P (GCS 8: E2 V2 M4). Bilateral 1 mm pinpoint pupils (classic opioid toxidrome). Capillary blood glucose 5.8 mmol/L (hypoglycaemia excluded)."
            };
          }
        },
        {
          id: "iv_naloxone", tab: "D", group: "treat", essential: true,
          label: "Give titrated IV naloxone (400 micrograms incremental; 100 to 200 micrograms in post-op pain)",
          sub: "BNF / TOXBASE: titrate to restore RR >= 12/min; IM if no IV access",
          keywords: ["naloxone", "narcan", "400", "micrograms", "reversal", "antidote", "opioid"],
          guideline: "BNF & TOXBASE (Opioid Overdose)",
          rationale: "BNF acute opioid overdose regimen is 400 micrograms IV (then 800 micrograms up to 2 doses at 1-minute intervals, then 2 mg if needed); in post-operative patients requiring analgesia, cautious 100 to 200 micrograms IV titration (up to 400 micrograms) reverses respiratory depression without triggering severe acute pain or agitation.",
          run: function (st) {
            st.flags.naloxoneGiven = true;
            st.obs.rr = 14;
            st.obs.spo2 = st.obs.onOxygen ? 98 : 95;
            st.obs.hr = 76;
            st.obs.sbp = 116;
            st.obs.dbp = 70;
            st.obs.acvpu = "A";
            st.obs.gcs = "15 (E4 V5 M6)";
            st.measured.rr = true; st.measured.spo2 = true; st.measured.acvpu = true; st.measured.hr = true; st.measured.sbp = true;
            st.activeChips.naloxone = "IV Naloxone titrated (monitor re-sedation)";
            return {
              tone: "good", title: "IV naloxone titrated: RR now 14/min, GCS 15",
              text: "Titrated IV naloxone given (starting 100 to 200 micrograms increments up to 400 micrograms, or 400 micrograms IV stat in life-threatening overdose per BNF). Within 2 minutes RR rises to 14/min, SpO2 " + st.obs.spo2 + "% and she opens her eyes and answers clearly (GCS 15). Watch closely for re-sedation as naloxone lasts only 30 to 90 minutes!"
            };
          }
        },
        {
          id: "harm_flumazenil", tab: "D", group: "treat", essential: false, harmful: true,
          label: "Give IV flumazenil 500 micrograms empirically",
          sub: "Benzodiazepine antagonist for reduced GCS",
          keywords: ["flumazenil", "benzodiazepine", "antidote"],
          guideline: "BNF & TOXBASE",
          rationale: "Flumazenil has no role in opioid toxicity and risks intractable seizures and arrhythmias, especially in mixed overdose or chronic benzodiazepine users.",
          run: function (st, ctx) {
            ctx.triggerHarm(st, "Empirical IV flumazenil given: no effect on opioid toxicity and carries serious risk of seizures and arrhythmias (TOXBASE / BNF).");
            return {
              tone: "harm", title: "Clinical harm: inappropriate flumazenil",
              text: "Flumazenil does not reverse opioids and can precipitate life-threatening seizures or arrhythmias. Use titrated IV naloxone for opioid toxicity."
            };
          }
        },
        {
          id: "harm_stop_monitoring", tab: "E", group: "treat", essential: false, harmful: true,
          label: "Return to 4-hourly routine ward obs once awake after single naloxone dose",
          sub: "Stop continuous monitoring after initial response",
          keywords: ["routine", "4 hourly", "unattended", "discharge", "stop monitoring"],
          guideline: "BNF & TOXBASE",
          rationale: "Naloxone has a shorter half-life (30 to 90 min) than morphine/oxycodone (especially in CKD), so stopping close monitoring risks fatal re-sedation.",
          run: function (st, ctx) {
            ctx.triggerHarm(st, "Stopped close monitoring after single naloxone dose: naloxone wears off in 30 to 60 min while morphine metabolites persist in CKD, risking fatal re-sedation.");
            return {
              tone: "harm", title: "Clinical harm: high risk of fatal re-sedation!",
              text: "Naloxone's duration of action (30 to 90 minutes) is much shorter than morphine and oxycodone, especially with CKD stage 3b! Keep continuous SpO2/RR monitoring and consider a naloxone infusion."
            };
          }
        },
        {
          id: "assess_exposure_drugs", tab: "E", group: "assess", essential: true,
          label: "Exposure: check drug chart, opioid patches, renal function & Temp",
          sub: "Look for fentanyl/buprenorphine patches and CKD metabolite accumulation",
          keywords: ["exposure", "drug chart", "patch", "fentanyl", "ckd", "renal", "temp"],
          guideline: "BNF & UK Clinical Pharmacy Guidance",
          rationale: "Morphine-6-glucuronide accumulates in CKD; always inspect skin for transdermal opioid patches and review all prescribed sedatives.",
          run: function (st) {
            st.flags.exposureChecked = true;
            st.measured.temp = true;
            return {
              tone: "info", title: "Exposure & drug chart review",
              text: "Temp " + st.obs.temp.toFixed(1) + " °C. Laparotomy wound clean and dry. No transdermal fentanyl/buprenorphine patches on chest or back. Drug chart confirms duplicate opioids (IV morphine PCA + oral oxycodone 10 mg) in CKD stage 3b (eGFR 38)."
            };
          }
        },
        {
          id: "escalate_anaes", tab: "ESC", group: "escalate", essential: true, isSbar: true,
          label: "Escalate via SBAR to Anaesthetics / ICU & Surgical Registrar + plan re-sedation monitoring",
          sub: "Continuous obs, repeat naloxone / infusion plan, incident & analgesia review",
          keywords: ["escalate", "sbar", "anaesthetics", "icu", "surgical", "re-sedation", "infusion"],
          guideline: "BNF, TOXBASE & RCUK ABCDE",
          rationale: "Patients needing naloxone for severe opioid respiratory depression require senior review, continuous monitoring for re-sedation, and safe renal-adjusted analgesia.",
          run: function (st) {
            st.flags.escalated = true;
            return { tone: "good", title: "SBAR handover delivered", text: "Escalated to Anaesthetics and Surgical Registrar. Continuous monitoring and re-sedation plan (repeat naloxone or infusion if RR falls) agreed." };
          }
        }
      ],
      debrief: {
        takeaways: [
          "Open the airway immediately (head-tilt/jaw thrust + NPA/OPA), consider left lateral recovery position if spontaneously breathing, disconnect opioid infusions/PCA, and apply 15 L/min O2 with BVM ready.",
          "Always check capillary blood glucose in every patient with reduced GCS (DEFG) and send an ABG to quantify hypercapnic respiratory acidosis.",
          "Give titrated IV naloxone (BNF acute overdose: 400 micrograms IV, then 800 micrograms up to 2 doses at 1-min intervals; in post-op/pain patients titrate 100 to 200 micrograms IV increments to restore RR >= 12/min without acute severe pain; IM if no IV access).",
          "Never leave the patient on routine 4-hourly obs after a single naloxone dose: naloxone lasts 30 to 90 min, far shorter than morphine/oxycodone (especially in CKD where morphine-6-glucuronide accumulates)."
        ],
        references: [
          "BNF: Naloxone hydrochloride (emergency treatment of acute opioid overdose)",
          "TOXBASE (NPIS): Opioid toxicity management",
          "Resuscitation Council UK: ABCDE Approach & RCP NEWS2 (2017)"
        ]
      }
    },
    /* =====================================================================
       CASE 9: SEVERE HYPERKALAEMIA WITH ECG CHANGES
       ===================================================================== */
    {
      id: "hyperkalaemia-ecg",
      number: 9,
      title: "Severe Hyperkalaemia with ECG Changes",
      system: "Renal / Metabolic",
      difficulty: "High Acuity",
      setting: "Acute Medical Unit · FY2 on-call",
      estTime: "10 min",
      summary: "72-year-old man with CKD4/AKI on ramipril and spironolactone; K+ 7.1 mmol/L on VBG, tall tented T waves and widening QRS on 12-lead ECG, bradycardic and weak.",
      handover: "You are the FY2 on AMU. Staff nurse calls you to review Mr Kenneth Walsh, 72, admitted 2 hours ago with reduced oral intake and worsening leg weakness. He has CKD stage 4 (baseline eGFR 24) and heart failure, taking ramipril 5 mg OD and spironolactone 25 mg OD. He looks pale and weak with a slow pulse of 44/min. No known drug allergies.",
      initialObs: {
        rr: 20, spo2: 96, spo2Scale: 1, onOxygen: false, o2Label: "Room air",
        sbp: 102, dbp: 58, hr: 44, rhythm: "sinus-brady", crt: 3,
        acvpu: "A", gcs: "15 (E4 V5 M6)", temp: 36.4, urineMlHr: 8
      },
      tabs: STD_TABS,
      deterioration: {
        afterSec: 120,
        check: function (st) { return !st.flags.calciumGiven; },
        apply: function (st) {
          st.obs.hr = Math.max(34, st.obs.hr - 8);
          st.obs.sbp = Math.max(84, st.obs.sbp - 14);
          st.obs.dbp = Math.max(46, st.obs.dbp - 10);
          return "Myocardial toxicity progressing: QRS widening further, HR fallen to " + st.obs.hr + "/min and BP " + st.obs.sbp + "/" + st.obs.dbp + " mmHg. Give IV calcium gluconate 10% 30 mL immediately!";
        }
      },
      sbar: {
        target: "Medical Registrar / Renal Team & Critical Care",
        situation: "Mr Kenneth Walsh, 72, on AMU with life-threatening hyperkalaemia (VBG K+ 7.1 mmol/L) and acute ECG toxicity (tall tented T waves, widened QRS 150 ms, HR 44/min).",
        background: "CKD stage 4 with acute-on-chronic AKI (eGFR 11, oliguric), taking ramipril and spironolactone.",
        checklist: [
          "State VBG K+ (7.1 mmol/L), 12-lead ECG toxicity (tented T waves, wide QRS) and HR/BP/NEWS2",
          "Confirm IV calcium gluconate 10% 30 mL (or calcium chloride 10% 10 mL) given for membrane stabilisation",
          "Confirm IV insulin-glucose (10 units soluble insulin in 25 g glucose) + 6-hour BM monitoring and nebulised salbutamol given",
          "Confirm ramipril/spironolactone held and request urgent senior/renal review for K+ binder or haemodialysis"
        ],
        gaps: [
          { flag: "ecgDone", label: "Continuous 3-lead & urgent 12-lead ECG" },
          { flag: "vbgSent", label: "IV access & VBG / U&Es sent" },
          { flag: "calciumGiven", label: "IV calcium (30 mL 10% gluconate or 10 mL 10% chloride)" },
          { flag: "insulinGlucoseGiven", label: "IV insulin-glucose + 6-hour BM monitoring" },
          { flag: "salbutamolGiven", label: "Nebulised salbutamol 10 to 20 mg" },
          { flag: "offendersStopped", label: "Stop ramipril & spironolactone" }
        ],
        response: "Medical Registrar: 'Well done giving the full 30 mL 10% calcium gluconate immediately and starting insulin-glucose with 6-hour blood glucose monitoring plus nebulised salbutamol. Keep him on continuous ECG monitoring, repeat the 12-lead ECG and VBG, and I am alerting Renal now in case he needs sodium zirconium cyclosilicate or urgent haemodialysis.'"
      },
      actions: [
        {
          id: "assess_airway_hyperk", tab: "A", group: "assess", essential: true,
          label: "Assess Airway (patency & speech)",
          sub: "Confirm self-maintained airway",
          keywords: ["airway", "speech", "patent"],
          guideline: "RCUK ABCDE",
          rationale: "Always confirm a patent airway first before progressing through B and C.",
          run: function (st) {
            st.flags.airwayChecked = true;
            return {
              tone: "info", title: "Airway patent (speaking in full sentences)",
              text: "Airway clear and self-maintained; speaking in full sentences though fatigued."
            };
          }
        },
        {
          id: "assess_breathing_hyperk", tab: "B", group: "assess", essential: true,
          label: "Assess Breathing (RR, SpO2 & chest auscultation)",
          sub: "BTS Emergency Oxygen: no supplemental O2 needed if SpO2 94 to 98%",
          keywords: ["breathing", "spo2", "rr", "chest", "oxygen"],
          guideline: "BTS Emergency Oxygen (2017) & RCUK ABCDE",
          rationale: "Checking RR, SpO2 and chest excludes pulmonary oedema in oliguric AKI/CKD4 and confirms target SpO2 94 to 98%.",
          run: function (st) {
            st.flags.abChecked = true;
            st.measured.rr = true; st.measured.spo2 = true;
            return {
              tone: "info", title: "Breathing clear (RR 20/min, SpO2 96% on room air)",
              text: "Chest clear bilaterally with no basal crackles, RR " + st.obs.rr + "/min, SpO2 " + st.obs.spo2 + "% on room air (target 94 to 98%; no routine O2 required)."
            };
          }
        },
        {
          id: "ecg_hyperk", tab: "C", group: "investigate", essential: true,
          label: "Attach continuous 3-lead ECG monitor & perform urgent 12-lead ECG",
          sub: "Mandatory in all suspected/confirmed K+ >= 6.0 mmol/L (UKKA 2023)",
          keywords: ["ecg", "12 lead", "monitor", "tented", "qrs", "bradycardia"],
          guideline: "UKKA (2023) Acute Hyperkalaemia",
          rationale: "ECG changes (peaked T waves, prolonged PR, flattened P waves, widened QRS) signal imminent ventricular fibrillation or asystole and mandate immediate IV calcium.",
          run: function (st, ctx) {
            st.flags.ecgDone = true;
            st.measured.hr = true; st.measured.sbp = true;
            st.activeChips.ecg = "Continuous 3-lead ECG";
            ctx.scheduleTest(st, {
              id: "hyperk_ecg1",
              name: "12-Lead ECG (Initial)",
              delaySec: 6,
              summary: "Sinus bradycardia 44/min, tall tented T waves V2 to V5, PR 240 ms, widened QRS 150 ms",
              rows: [
                { k: "Rate / Rhythm", v: "44/min, slow sinus / junctional escape beats", abnormal: true },
                { k: "P wave / PR interval", v: "Flattened P waves, PR prolonged at 240 ms", abnormal: true },
                { k: "QRS duration", v: "150 ms (widening: high risk of sine-wave / VF)", abnormal: true },
                { k: "T waves", v: "Tall, narrow, tented T waves across V2 to V5", abnormal: true }
              ],
              onReady: function (s) { s.flags.ecgReady = true; }
            });
            return {
              tone: "warn", title: "3-lead monitor attached; 12-lead ECG shows acute hyperkalaemic toxicity!",
              text: "Monitor shows slow wide-complex rhythm at " + st.obs.hr + "/min. Urgent 12-lead ECG printing now (result in ~6 s): tall tented T waves and widening QRS."
            };
          }
        },
        {
          id: "iv_vbg_bloods", tab: "C", group: "investigate", essential: true,
          label: "Site large-bore IV cannula & send VBG, U&Es, FBC, bone profile",
          sub: "Rapid point-of-care VBG confirms K+ without waiting for lab",
          keywords: ["iv", "cannula", "vbg", "blood gas", "u&e", "potassium", "bloods"],
          guideline: "UKKA (2023) Acute Hyperkalaemia",
          rationale: "A point-of-care VBG confirms severe hyperkalaemia within minutes so life-saving therapy is never delayed for formal laboratory U&Es.",
          run: function (st, ctx) {
            st.flags.ivAccess = true;
            st.flags.vbgSent = true;
            st.activeChips.iv = "Patent 18G IV cannula";
            ctx.scheduleTest(st, {
              id: "hyperk_vbg1",
              name: "Venous Blood Gas (VBG) & Point-of-Care K+",
              delaySec: 8,
              summary: "K+ 7.1 mmol/L (severe hyperkalaemia), pH 7.28, HCO3- 18 mmol/L, glucose 6.4 mmol/L",
              rows: [
                { k: "Potassium (K+)", v: "7.1 mmol/L (Severe >= 6.5 mmol/L)", abnormal: true },
                { k: "pH", v: "7.28 (metabolic acidosis)", abnormal: true },
                { k: "HCO3- / Base Excess", v: "18 mmol/L / -7.4 mmol/L", abnormal: true },
                { k: "Creatinine / eGFR (urgent lab)", v: "412 micromol/L / eGFR 11 (AKI on CKD4)", abnormal: true },
                { k: "Glucose (VBG)", v: "6.4 mmol/L", abnormal: false }
              ],
              onReady: function (s) { s.flags.vbgReady = true; }
            });
            return {
              tone: "info", title: "18G IV cannula sited; VBG & urgent U&Es sent",
              text: "Secure 18G IV cannula placed in large antecubital vein (important if IV calcium is required). VBG running on point-of-care analyser (result in ~8 s)."
            };
          }
        },
        {
          id: "iv_calcium", tab: "C", group: "treat", essential: true,
          label: "Give IV calcium gluconate 10% 30 mL over 10 min (or calcium chloride 10% 10 mL over 5 min)",
          sub: "UKKA 2023 / MHRA NatPSA: stabilises cardiac membrane (does not lower K+)",
          keywords: ["calcium", "gluconate", "chloride", "30 ml", "membrane", "stabilise"],
          guideline: "UKKA (2023) & MHRA Drug Safety Update (2023)",
          rationale: "UKKA 2023 and the 2023 MHRA National Patient Safety Alert specify 30 mL of 10% calcium gluconate (6.8 mmol Ca2+) IV over 5 to 10 min, or 10 mL of 10% calcium chloride (6.8 mmol Ca2+) over 5 min via a secure large vein/central line, to antagonise cardiac membrane excitability. It does not reduce serum K+; repeat ECG at 5 to 10 min.",
          run: function (st) {
            st.flags.calciumGiven = true;
            st.obs.hr = 58;
            st.obs.sbp = Math.max(st.obs.sbp, 110);
            st.obs.dbp = Math.max(st.obs.dbp, 64);
            st.obs.rhythm = "sinus";
            st.measured.hr = true; st.measured.sbp = true;
            st.activeChips.calcium = "IV Calcium gluconate 10% 30 mL";
            return {
              tone: "good", title: "IV calcium gluconate 10% 30 mL given: QRS narrowing, HR 58/min",
              text: "30 mL of 10% calcium gluconate (6.8 mmol Ca2+) infused over 10 minutes via large patent vein (equivalent to 10 mL of 10% calcium chloride). Cardiac membrane stabilised within 3 minutes: QRS narrowing and HR improved to 58/min. Remember: calcium does NOT lower K+, so shift K+ intracellularly now!"
            };
          }
        },
        {
          id: "iv_insulin_glucose", tab: "C", group: "treat", essential: true,
          label: "Give IV soluble insulin 10 units in 25 g glucose + mandatory 6-hour BM monitoring",
          sub: "UKKA 2023: 250 mL 10% glucose (or 50 mL 50%) over 15 to 30 min; high hypoglycaemia risk in CKD",
          keywords: ["insulin", "glucose", "dextrose", "actrapid", "shift", "6 hour", "hypoglycaemia"],
          guideline: "UKKA (2023) Acute Hyperkalaemia",
          rationale: "IV soluble insulin (10 units, or 5 units in low body weight / high hypoglycaemia-risk renal patients per local protocol) with 25 g glucose drives K+ into cells within 15 min for 2 to 4 hours. Because insulin clearance is reduced in CKD/AKI, capillary blood glucose MUST be monitored for at least 6 hours.",
          run: function (st) {
            st.flags.insulinGlucoseGiven = true;
            st.activeChips.insulin = "IV Insulin 10 u + 25 g Glucose (6 h BMs)";
            return {
              tone: "good", title: "IV insulin-glucose started & 6-hour BM chart prescribed",
              text: "10 units IV soluble insulin (Actrapid) given with 25 g glucose (250 mL 10% glucose over 15 to 30 min). Because baseline glucose is < 7.0 mmol/L (6.3 mmol/L), UKKA 2023 also recommends a pre-emptive 10% glucose infusion (50 mL/h for 5 hours) alongside mandatory capillary blood glucose monitoring at 15, 30, 60, 90, 120, 180, 240, 300 and 360 minutes."
            };
          }
        },
        {
          id: "neb_salbutamol", tab: "C", group: "treat", essential: true,
          label: "Give nebulised salbutamol 10 to 20 mg",
          sub: "UKKA 2023: additive intracellular K+ shift alongside insulin-glucose",
          keywords: ["salbutamol", "nebuliser", "neb", "10 mg", "20 mg", "beta agonist"],
          guideline: "UKKA (2023) Acute Hyperkalaemia",
          rationale: "Nebulised salbutamol 10 to 20 mg stimulates Na+/K+-ATPase to lower serum K+ by ~0.5 to 1.0 mmol/L as an adjunct to insulin-glucose (use 10 mg cautiously if ischaemic heart disease or tachyarrhythmia).",
          run: function (st) {
            st.flags.salbutamolGiven = true;
            st.obs.hr = Math.min(76, st.obs.hr + 12);
            st.measured.hr = true;
            st.activeChips.salb = "Neb Salbutamol 10 mg";
            return {
              tone: "good", title: "Nebulised salbutamol 10 mg started",
              text: "Nebulised salbutamol 10 mg commenced (UKKA 2023 range 10 to 20 mg; starting 10 mg given cardiac history). Expected additive K+ reduction over 30 minutes; HR gently rises to " + st.obs.hr + "/min."
            };
          }
        },
        {
          id: "harm_insulin_no_glucose", tab: "C", group: "treat", essential: false, harmful: true,
          label: "Give IV soluble insulin 10 units WITHOUT glucose",
          sub: "Skip glucose infusion to lower K+ faster",
          keywords: ["insulin alone", "without glucose", "no dextrose"],
          guideline: "UKKA (2023) Acute Hyperkalaemia",
          rationale: "Giving IV insulin without 25 g glucose (when baseline BM < 7 mmol/L or even normoglycaemic) precipitates severe, potentially fatal hypoglycaemia, especially in CKD where renal insulin clearance is impaired.",
          run: function (st, ctx) {
            ctx.triggerHarm(st, "IV insulin given without glucose in a normoglycaemic CKD patient: precipitated severe iatrogenic hypoglycaemia (BM dropped to 2.1 mmol/L)!");
            st.obs.acvpu = "C";
            st.obs.gcs = "13 (E3 V4 M6)";
            return {
              tone: "harm", title: "Clinical harm: severe iatrogenic hypoglycaemia!",
              text: "Never give IV insulin without 25 g glucose for hyperkalaemia in a normoglycaemic patient! In CKD/AKI, insulin clearance is prolonged and hypoglycaemia can be profound and delayed."
            };
          }
        },
        {
          id: "harm_delay_calcium", tab: "C", group: "treat", essential: false, harmful: true,
          label: "Wait for formal laboratory serum K+ before giving IV calcium",
          sub: "Hold cardiac membrane protection until lab confirms VBG",
          keywords: ["wait", "delay", "lab", "formal", "hold calcium"],
          guideline: "UKKA (2023) Acute Hyperkalaemia",
          rationale: "When a 12-lead ECG shows acute hyperkalaemic toxicity (tented T waves, widening QRS), waiting for formal lab K+ risks sudden ventricular fibrillation or asystole.",
          run: function (st, ctx) {
            ctx.triggerHarm(st, "Delayed IV calcium while waiting for formal lab K+ despite widening QRS on 12-lead ECG: severe bradycardia and peri-arrest instability developed!");
            st.obs.hr = Math.max(32, st.obs.hr - 10);
            st.obs.sbp = Math.max(78, st.obs.sbp - 16);
            return {
              tone: "harm", title: "Clinical harm: delayed IV calcium with widening QRS!",
              text: "With a widened QRS and VBG K+ 7.1 mmol/L, waiting 45 minutes for lab confirmation risks imminent cardiac arrest. Give IV calcium gluconate 10% 30 mL immediately!"
            };
          }
        },
        {
          id: "assess_disability_bm", tab: "D", group: "assess", essential: true,
          label: "Assess Disability (GCS, muscle weakness & baseline capillary blood glucose)",
          sub: "Baseline BM is mandatory before IV insulin-glucose",
          keywords: ["disability", "glucose", "bm", "gcs", "weakness", "neuro"],
          guideline: "RCUK ABCDE & UKKA (2023)",
          rationale: "Hyperkalaemia causes ascending flaccid weakness; checking baseline capillary blood glucose is mandatory before giving insulin-glucose and guides 6-hour monitoring.",
          run: function (st) {
            st.flags.glucoseChecked = true;
            st.measured.acvpu = true;
            return {
              tone: "info", title: "Disability: Alert (GCS 15), baseline BM 6.3 mmol/L",
              text: "GCS 15 (E4 V5 M6), pupils equal and reactive. Proximal lower-limb weakness (4/5 bilaterally) consistent with severe hyperkalaemia. Baseline capillary blood glucose 6.3 mmol/L (confirms 25 g glucose MUST be given with insulin)."
            };
          }
        },
        {
          id: "stop_offenders_exposure", tab: "E", group: "treat", essential: true,
          label: "Review drug chart & fluid balance: stop ramipril & spironolactone, bladder scan",
          sub: "Remove K+-raising drugs & check for post-renal obstruction",
          keywords: ["stop", "ramipril", "spironolactone", "drug chart", "nephrotoxin", "bladder", "exposure"],
          guideline: "UKKA (2023) & NICE NG148 (AKI)",
          rationale: "Stopping ACE inhibitors, K+-sparing diuretics, NSAIDs and K+-containing fluids prevents ongoing K+ rise; a bladder scan excludes urinary retention as a reversible cause of AKI.",
          run: function (st) {
            st.flags.offendersStopped = true;
            st.measured.temp = true;
            st.activeChips.drugs = "Ramipril & Spironolactone held";
            return {
              tone: "good", title: "Ramipril & spironolactone stopped; bladder scan 90 mL",
              text: "Ramipril and spironolactone crossed off/held on drug chart; no K+-containing IV fluids prescribed. Temp 36.4 °C, mild bilateral ankle oedema. Bladder scan 90 mL (no urinary retention; oliguric AKI on CKD4)."
            };
          }
        },
        {
          id: "repeat_ecg_vbg", tab: "E", group: "investigate", essential: true,
          label: "Repeat 12-lead ECG & VBG/BM to confirm response",
          sub: "Verify QRS narrowing, K+ fall and normoglycaemia",
          keywords: ["repeat", "ecg", "vbg", "reassess", "response"],
          guideline: "UKKA (2023) Acute Hyperkalaemia",
          rationale: "Repeat 12-lead ECG 5 to 10 min after calcium (repeat calcium if ECG toxicity persists) and repeat VBG + BM to confirm K+ is falling safely without hypoglycaemia.",
          run: function (st, ctx) {
            st.flags.reassessed = true;
            ctx.scheduleTest(st, {
              id: "hyperk_vbg2",
              name: "Repeat 12-Lead ECG & VBG",
              delaySec: 10,
              summary: st.flags.calciumGiven && st.flags.insulinGlucoseGiven
                ? "QRS narrowed to 104 ms, HR 64/min; K+ fallen to 6.1 mmol/L; BM 5.5 mmol/L"
                : "Persistent tall T waves & wide QRS; K+ remains critically elevated until calcium and insulin-glucose are given",
              rows: [
                { k: "Repeat 12-lead ECG", v: st.flags.calciumGiven ? "QRS 104 ms (narrowed), T waves less peaked" : "QRS 156 ms (still dangerously wide!)", abnormal: !st.flags.calciumGiven },
                { k: "Repeat VBG K+", v: st.flags.insulinGlucoseGiven ? "6.1 mmol/L (falling)" : "7.1 mmol/L (unchanged)", abnormal: true },
                { k: "Capillary Glucose", v: "5.5 mmol/L (continue 6-hour monitoring)", abnormal: false }
              ],
              onReady: function (s) { s.flags.repeatReady = true; }
            });
            return {
              tone: "info", title: "Repeat 12-lead ECG & VBG ordered",
              text: "Reassessing cardiac conduction, serum K+ trajectory and capillary blood glucose (result in ~10 s)."
            };
          }
        },
        {
          id: "escalate_hyperk", tab: "ESC", group: "escalate", essential: true, isSbar: true,
          label: "Escalate via SBAR to Medical Registrar & Renal / Critical Care",
          sub: "Definitive K+ removal: oral K+ binder (SZC) or urgent haemodialysis",
          keywords: ["escalate", "sbar", "renal", "registrar", "dialysis", "szc", "lokelma"],
          guideline: "UKKA (2023) Acute Hyperkalaemia",
          rationale: "Calcium, insulin-glucose and salbutamol are temporary measures; oliguric AKI on CKD4 requires early renal/senior input for oral K+ binders (e.g. sodium zirconium cyclosilicate) or urgent haemodialysis.",
          run: function (st, ctx) {
            st.flags.escalated = true;
            ctx.openSbar();
            return {
              tone: "good", title: "SBAR escalation opened for Medical Registrar & Renal",
              text: "Review the SBAR checklist and hand over K+ 7.1 mmol/L, ECG changes, treatments given and need for definitive K+ removal."
            };
          }
        }
      ],
      debrief: {
        takeaways: [
          "UKKA 2023 & MHRA 2023 NatPSA: for hyperkalaemia with ECG changes, give IV calcium gluconate 10% 30 mL (6.8 mmol Ca2+) over 10 min, OR calcium chloride 10% 10 mL (6.8 mmol Ca2+) over 5 min via a secure large vein/central line. Never underdose with the outdated 10 mL calcium gluconate dose.",
          "Calcium protects the myocardium immediately (repeat ECG at 5 to 10 min) but does NOT lower serum K+.",
          "Shift K+ intracellularly with IV soluble insulin 10 units in 25 g glucose (consider 5 units in low body weight / high hypoglycaemia-risk CKD patients per local protocol) PLUS nebulised salbutamol 10 to 20 mg, and prescribe mandatory capillary blood glucose monitoring for at least 6 hours.",
          "Stop all K+-raising drugs (ACEi/ARB, spironolactone, NSAIDs, trimethoprim) and escalate early to Renal / Critical Care for definitive K+ elimination (sodium zirconium cyclosilicate / patiromer or urgent haemodialysis)."
        ],
        references: [
          "UK Kidney Association (UKKA): Clinical Practice Guideline - Treatment of Acute Hyperkalaemia in Adults (2023)",
          "MHRA Drug Safety Update / NatPSA (June 2023): Calcium gluconate 30 mL vs calcium chloride 10 mL in severe hyperkalaemia",
          "NICE NG148: Acute kidney injury & Resuscitation Council UK ABCDE Approach"
        ]
      }
    },

    /* =====================================================================
       CASE 10: TENSION PNEUMOTHORAX
       ===================================================================== */
    {
      id: "tension-pneumothorax",
      number: 10,
      title: "Tension Pneumothorax (Obstructive Shock)",
      system: "Thoracic / Trauma",
      difficulty: "Critical",
      setting: "Surgical / Trauma Ward · FY2 on-call",
      estTime: "10 min",
      summary: "34-year-old man after blunt chest trauma and right subclavian central line; sudden severe dyspnoea, SpO2 84%, BP 78/48, HR 136, distended neck veins, absent right breath sounds and tracheal deviation to left.",
      handover: "You are the FY2 on call. Emergency buzzer goes off on the surgical ward: Mr Callum Reid, 34, admitted after a cycling fall with right-sided rib bruising, had a right subclavian central venous line inserted 20 minutes ago. He suddenly developed severe shortness of breath, chest pain and dizziness. No known drug allergies.",
      initialObs: {
        rr: 34, spo2: 84, spo2Scale: 1, onOxygen: false, o2Label: "Room air",
        sbp: 78, dbp: 48, hr: 136, rhythm: "sinus-tachy", crt: 4,
        acvpu: "C", gcs: "14 (E4 V4 M6, agitated)", temp: 36.6
      },
      tabs: STD_TABS,
      deterioration: {
        afterSec: 120,
        check: function (st) { return !st.flags.decompressed; },
        apply: function (st) {
          st.obs.spo2 = Math.max(74, st.obs.spo2 - 8);
          st.obs.sbp = Math.max(62, st.obs.sbp - 14);
          st.obs.dbp = Math.max(36, st.obs.dbp - 10);
          st.obs.hr = Math.min(152, st.obs.hr + 12);
          st.obs.acvpu = "V";
          return "Peri-arrest obstructive shock! SpO2 " + st.obs.spo2 + "%, BP " + st.obs.sbp + "/" + st.obs.dbp + " mmHg. Perform immediate right-sided needle decompression or finger thoracostomy NOW!";
        }
      },
      sbar: {
        target: "2222 Emergency Team / Surgical Registrar & Critical Care",
        situation: "Mr Callum Reid, 34, on Surgical Ward with right-sided tension pneumothorax and obstructive shock 20 minutes post right subclavian CVC / blunt chest trauma.",
        background: "Sudden severe dyspnoea, SpO2 84%, BP 78/48, HR 136, distended neck veins, absent right breath sounds, right hyper-resonance and left tracheal deviation.",
        checklist: [
          "State clinical diagnosis of right tension pneumothorax and initial/post-decompression obs",
          "Confirm high-flow 15 L/min O2 started and immediate needle decompression / finger thoracostomy performed without waiting for CXR",
          "Confirm formal intercostal chest drain insertion underway with underwater seal and post-procedure CXR",
          "Request urgent surgical/critical care attendance and HDU monitoring"
        ],
        gaps: [
          { flag: "o2Given", label: "High-flow 15 L/min O2 non-rebreather" },
          { flag: "chestExamDone", label: "Focused chest & trachea exam (clinical diagnosis)" },
          { flag: "decompressed", label: "Immediate needle decompression / finger thoracostomy" },
          { flag: "drainInserted", label: "Formal intercostal chest drain + post-drain CXR" }
        ],
        response: "Surgical Registrar: 'Outstanding clinical diagnosis and immediate decompression without wasting time on a chest X-ray. Keep him on high-flow oxygen, attach the formal chest drain to an underwater seal, and our team is arriving right now to verify the drain and review the subclavian line.'"
      },
      actions: [
        {
          id: "assess_airway_trachea", tab: "A", group: "assess", essential: true,
          label: "Assess Airway & Neck (patency, trachea & neck veins)",
          sub: "Look for tracheal deviation and raised JVP",
          keywords: ["airway", "trachea", "neck", "jvp", "veins", "deviated"],
          guideline: "ATLS 10th ed & RCUK ABCDE",
          rationale: "Rapid airway and neck assessment reveals left tracheal deviation and distended neck veins from raised intrathoracic pressure compressing venous return.",
          run: function (st) {
            st.flags.airwayChecked = true;
            return {
              tone: "warn", title: "Airway patent; trachea deviated to LEFT & distended neck veins!",
              text: "Speaking in gasping single words, airway patent. Neck veins are visibly engorged and the trachea is deviated away from the right hemithorax toward the left."
            };
          }
        },
        {
          id: "high_flow_o2_ptx", tab: "B", group: "treat", essential: true,
          label: "Apply high-flow 15 L/min O2 via non-rebreather mask",
          sub: "BTS Emergency Oxygen: critical hypoxia (SpO2 84%)",
          keywords: ["oxygen", "o2", "15 l", "non-rebreathe", "mask"],
          guideline: "BTS Emergency Oxygen (2017) & ATLS 10th ed",
          rationale: "All critically hypoxic patients with suspected tension pneumothorax require immediate 15 L/min oxygen via a reservoir mask while preparing decompression.",
          run: function (st) {
            st.flags.o2Given = true;
            st.obs.onOxygen = true;
            st.obs.o2Label = "15 L/min Non-rebreathe";
            st.obs.spo2 = Math.min(89, st.obs.spo2 + 4);
            st.measured.spo2 = true;
            st.activeChips.o2 = "15 L/min O2 NRB";
            return {
              tone: "good", title: "15 L/min O2 started (SpO2 " + st.obs.spo2 + "%)",
              text: "High-flow 15 L/min O2 applied via non-rebreather mask. SpO2 rises slightly to " + st.obs.spo2 + "%, but severe respiratory distress and shock persist until the chest is decompressed."
            };
          }
        },
        {
          id: "exam_chest_ptx", tab: "B", group: "assess", essential: true,
          label: "Examine chest (expansion, percussion & auscultation)",
          sub: "Tension pneumothorax is a CLINICAL diagnosis",
          keywords: ["chest", "auscultate", "percuss", "hyper-resonance", "breath sounds", "exam"],
          guideline: "ATLS 10th ed & BTS Pleural Disease (2023)",
          rationale: "Absent breath sounds and hyper-resonance on the right with hypoxia and shock confirm tension pneumothorax clinically without waiting for imaging.",
          run: function (st) {
            st.flags.chestExamDone = true;
            st.measured.rr = true; st.measured.spo2 = true;
            return {
              tone: "warn", title: "Clinical diagnosis: RIGHT tension pneumothorax!",
              text: "Right hemithorax shows reduced expansion, absent breath sounds and loud hyper-resonance to percussion. Left chest has good air entry. Do NOT wait for a CXR: decompress immediately!"
            };
          }
        },
        {
          id: "needle_decompression", tab: "B", group: "treat", essential: true,
          label: "Perform immediate right needle decompression (4th/5th ICS mid-axillary line, or 2nd ICS MCL) / finger thoracostomy",
          sub: "ATLS 10th ed: 4th/5th ICS anterior-to-mid-axillary line (or 2nd ICS MCL); decompress BEFORE any CXR",
          keywords: ["needle", "decompress", "thoracostomy", "4th", "5th", "2nd", "ics", "cannula", "safe triangle"],
          guideline: "ATLS 10th ed & BTS Pleural Disease (2023)",
          rationale: "Immediate pleural decompression relieves mediastinal shift and restores venous return. ATLS 10th edition recommends the 4th or 5th intercostal space just anterior to the mid-axillary line in adults (lower failure rate than 2nd ICS MCL, though 2nd ICS MCL remains an accepted alternative) or finger thoracostomy if trained.",
          run: function (st) {
            st.flags.decompressed = true;
            st.obs.spo2 = st.obs.onOxygen ? 96 : 92;
            st.obs.rr = 22;
            st.obs.sbp = 108;
            st.obs.dbp = 68;
            st.obs.hr = 102;
            st.obs.crt = 2;
            st.obs.acvpu = "A";
            st.obs.gcs = "15 (E4 V5 M6)";
            st.measured.spo2 = true; st.measured.rr = true; st.measured.sbp = true; st.measured.hr = true;
            st.activeChips.decomp = "Right chest decompressed";
            return {
              tone: "good", title: "Audible hiss of air! Dramatic haemodynamic & respiratory recovery",
              text: "Large-bore decompression cannula inserted into right 5th ICS anterior-to-mid-axillary line (above upper border of rib) with an immediate loud hiss of escaping air. BP surges to 108/68 mmHg, HR drops to 102/min, SpO2 rises to " + st.obs.spo2 + "% and dyspnoea eases dramatically. Now arrange a definitive intercostal chest drain!"
            };
          }
        },
        {
          id: "formal_chest_drain", tab: "B", group: "treat", essential: true,
          label: "Insert formal right intercostal chest drain (underwater seal) & order post-procedure CXR",
          sub: "BTS 2023: needle decompression is temporary; definitive chest drain + CXR after",
          keywords: ["chest drain", "intercostal", "seldinger", "underwater", "cxr", "x-ray"],
          guideline: "BTS Pleural Disease Guideline (2023)",
          rationale: "Needle decompression converts a tension pneumothorax into a simple pneumothorax and can kink or dislodge; a formal intercostal drain connected to an underwater seal is mandatory, followed by CXR to confirm lung re-expansion and drain position.",
          run: function (st, ctx) {
            if (!st.flags.decompressed) {
              return {
                tone: "warn", title: "Decompress the tension FIRST!",
                text: "Setting up a formal chest drain takes minutes that a shocked tension pneumothorax patient does not have. Perform immediate needle decompression or finger thoracostomy first!"
              };
            }
            st.flags.drainInserted = true;
            st.obs.spo2 = st.obs.onOxygen ? 98 : 95;
            st.obs.rr = 18;
            st.obs.hr = 92;
            st.activeChips.drain = "Right Chest Drain (UWS)";
            ctx.scheduleTest(st, {
              id: "ptx_cxr_post",
              name: "Post-Drain Portable Chest X-Ray",
              delaySec: 12,
              summary: "Right intercostal chest drain well positioned; right lung re-expanded; mediastinum central",
              rows: [
                { k: "Right Lung", v: "Re-expanded with tiny residual apical rim", abnormal: false },
                { k: "Mediastinum / Trachea", v: "Returned to midline", abnormal: false },
                { k: "Chest Drain", v: "Tip directed apically in right pleural space, bubbling & swinging", abnormal: false },
                { k: "Right Subclavian CVC", v: "Tip in SVC; note iatrogenic/traumatic pleural breach", abnormal: true }
              ],
              onReady: function (s) { s.flags.cxrReady = true; }
            });
            return {
              tone: "good", title: "Formal right chest drain sited & connected to underwater seal",
              text: "Right intercostal chest drain inserted in the safe triangle under local anaesthetic, sutured and connected to underwater seal (bubbling and swinging cleanly). Post-procedure CXR ordered (result in ~12 s)."
            };
          }
        },
        {
          id: "harm_wait_cxr", tab: "B", group: "investigate", essential: false, harmful: true,
          label: "Wait for a portable Chest X-Ray before decompressing the chest",
          sub: "Confirm pneumothorax radiologically first",
          keywords: ["wait cxr", "x-ray first", "portable cxr", "delay"],
          guideline: "ATLS 10th ed & BTS Pleural Disease (2023)",
          rationale: "Tension pneumothorax is a clinical diagnosis. Waiting for a portable CXR causes fatal delay and progression to obstructive cardiac arrest.",
          run: function (st, ctx) {
            ctx.triggerHarm(st, "Delayed decompression to wait for a portable CXR in clinically obvious tension pneumothorax: patient deteriorated into peri-arrest obstructive shock!");
            st.obs.spo2 = Math.max(72, st.obs.spo2 - 10);
            st.obs.sbp = Math.max(60, st.obs.sbp - 16);
            st.obs.hr = Math.min(154, st.obs.hr + 14);
            return {
              tone: "harm", title: "Clinical harm: never delay decompression for a CXR!",
              text: "While waiting for radiography, intrathoracic pressure rose further: SpO2 plunged to " + st.obs.spo2 + "% and BP crashed to " + st.obs.sbp + "/" + st.obs.dbp + " mmHg. Decompress clinically NOW!"
            };
          }
        },
        {
          id: "circ_iv_monitor", tab: "C", group: "treat", essential: true,
          label: "Assess Circulation, ensure large-bore IV access & continuous ECG/BP monitoring",
          sub: "Confirm obstructive shock improves with decompression; check for bleeding",
          keywords: ["circulation", "iv", "cannula", "bp", "ecg", "fluids"],
          guideline: "ATLS 10th ed & RCUK ABCDE",
          rationale: "Continuous monitoring confirms rapid haemodynamic recovery after decompression; if hypotension persists after decompression, evaluate for haemothorax or other shock causes.",
          run: function (st) {
            st.flags.ivAccess = true;
            st.measured.sbp = true; st.measured.hr = true;
            st.activeChips.iv = "Large-bore 16G IV + ECG monitor";
            return {
              tone: "info", title: "16G peripheral IV sited & continuous monitor attached",
              text: "BP " + st.obs.sbp + "/" + st.obs.dbp + " mmHg, HR " + st.obs.hr + "/min, CRT " + st.obs.crt + " s. Patent 16G left antecubital cannula sited (separate from right subclavian line) and baseline bloods/group & save taken."
            };
          }
        },
        {
          id: "vbg_gs_ptx", tab: "C", group: "investigate", essential: false,
          label: "Send VBG/ABG, FBC & Group and Save once decompressed",
          sub: "Baseline lactate, Hb and crossmatch in blunt chest trauma",
          keywords: ["vbg", "abg", "bloods", "group and save", "lactate", "hb"],
          guideline: "ATLS 10th ed",
          rationale: "Once life-saving decompression is complete, baseline bloods and VBG quantify shock severity and exclude occult haemothorax bleeding.",
          run: function (st, ctx) {
            ctx.scheduleTest(st, {
              id: "ptx_vbg",
              name: "Venous Blood Gas & Baseline Bloods",
              delaySec: 10,
              summary: "pH 7.34, lactate 2.9 mmol/L (clearing post-decompression), Hb 138 g/L, Group & Save sent",
              rows: [
                { k: "pH / Lactate", v: "pH 7.34 / Lactate 2.9 mmol/L", abnormal: true },
                { k: "Haemoglobin (Hb)", v: "138 g/L (no major haemothorax)", abnormal: false },
                { k: "Group & Save", v: "Sample received by blood bank", abnormal: false }
              ]
            });
            return {
              tone: "info", title: "VBG, FBC & Group and Save sent",
              text: "Point-of-care VBG and trauma baseline bloods sent (result in ~10 s)."
            };
          }
        },
        {
          id: "harm_fluids_only", tab: "C", group: "treat", essential: false, harmful: true,
          label: "Give rapid 2 L IV crystalloid boluses without decompressing the chest",
          sub: "Treat hypotension with aggressive fluids alone",
          keywords: ["2 l", "fluid bolus", "crystalloid alone"],
          guideline: "ATLS 10th ed",
          rationale: "Hypotension in tension pneumothorax is obstructive shock from vena cava compression; fluids alone cannot restore venous return until intrathoracic pressure is relieved.",
          run: function (st, ctx) {
            ctx.triggerHarm(st, "Attempted to treat obstructive shock from tension pneumothorax with 2 L IV fluids without pleural decompression.");
            return {
              tone: "harm", title: "Clinical harm: fluids cannot fix obstructive shock!",
              text: "Mediastinal compression of the venae cavae blocks venous return regardless of IV fluid volume. Relieve the intrathoracic pressure immediately!"
            };
          }
        },
        {
          id: "assess_disability_ptx", tab: "D", group: "assess", essential: true,
          label: "Assess Disability (GCS, pupils & capillary blood glucose)",
          sub: "Hypoxic agitation should resolve once decompressed",
          keywords: ["disability", "gcs", "pupils", "glucose", "bm"],
          guideline: "RCUK ABCDE",
          rationale: "Agitation and confusion are early signs of cerebral hypoxia and shock; checking capillary glucose excludes concurrent hypoglycaemia.",
          run: function (st) {
            st.flags.glucoseChecked = true;
            st.measured.acvpu = true;
            return {
              tone: "info", title: "Disability: " + st.obs.gcs + ", BM 6.1 mmol/L",
              text: "Pupils 3 mm equal and reactive, capillary blood glucose 6.1 mmol/L. " + (st.flags.decompressed ? "Agitation has settled markedly following decompression (GCS 15)." : "Very anxious and agitated from severe hypoxia (GCS 14).")
            };
          }
        },
        {
          id: "exposure_trauma_ptx", tab: "E", group: "assess", essential: true,
          label: "Exposure: inspect right chest wall, subclavian line site & secondary survey",
          sub: "Check surgical emphysema, rib bruising and exclude other injuries",
          keywords: ["exposure", "emphysema", "ribs", "subclavian", "bruising", "temp"],
          guideline: "ATLS 10th ed & RCUK ABCDE",
          rationale: "Inspecting the chest wall identifies surgical emphysema, flail segments, open wounds or line-site complications, while keeping the patient warm.",
          run: function (st) {
            st.flags.exposureDone = true;
            st.measured.temp = true;
            return {
              tone: "info", title: "Exposure: right subclavian surgical emphysema & rib bruising",
              text: "Temp 36.6 °C. Palpable subcutaneous emphysema around right subclavian CVC dressing; bruising over right 5th to 7th lateral ribs (no flail segment or open chest wound). Abdomen soft and non-tender."
            };
          }
        },
        {
          id: "escalate_ptx", tab: "ESC", group: "escalate", essential: true, isSbar: true,
          label: "Put out 2222 emergency call / SBAR to Surgical Registrar & Critical Care",
          sub: "Immediate senior support for definitive drain & HDU monitoring",
          keywords: ["escalate", "2222", "sbar", "surgical", "trauma", "icu"],
          guideline: "ATLS 10th ed & BTS (2023)",
          rationale: "Tension pneumothorax is a life-threatening emergency requiring immediate senior surgical/trauma and critical care support alongside bedside decompression.",
          run: function (st, ctx) {
            st.flags.escalated = true;
            ctx.openSbar();
            return {
              tone: "good", title: "2222 / SBAR escalation opened",
              text: "Hand over clinical tension pneumothorax, decompression performed, obs recovery and definitive chest drain plan."
            };
          }
        }
      ],
      debrief: {
        takeaways: [
          "Tension pneumothorax is a CLINICAL diagnosis (severe dyspnoea, hypoxia, obstructive shock, distended neck veins, absent ipsilateral breath sounds, hyper-resonance, contralateral tracheal deviation). NEVER delay decompression for a chest X-ray.",
          "Decompress immediately with large-bore needle thoracocentesis at the 4th or 5th intercostal space anterior-to-mid-axillary line (ATLS 10th ed preferred adult site; 2nd ICS mid-clavicular line is an accepted alternative) or finger thoracostomy if trained.",
          "Needle decompression is only a temporary bridge: follow immediately with a formal intercostal chest drain connected to an underwater seal, then obtain a post-procedure CXR to confirm lung re-expansion and drain position.",
          "Always check for iatrogenic (central line) and traumatic (rib fracture / haemothorax) causes and escalate immediately via 2222."
        ],
        references: [
          "ATLS 10th Edition (ACS): Thoracic Trauma & Needle Decompression (4th/5th ICS mid-axillary line)",
          "British Thoracic Society (BTS): Guideline for Pleural Disease (2023)",
          "Resuscitation Council UK: ABCDE Approach & BTS Emergency Oxygen (2017)"
        ]
      }
    },

    /* =====================================================================
       CASE 11: CONVULSIVE STATUS EPILEPTICUS
       ===================================================================== */
    {
      id: "status-epilepticus",
      number: 11,
      title: "Convulsive Status Epilepticus",
      system: "Neurology",
      difficulty: "Critical",
      setting: "Emergency Department Resus · FY2 on-call",
      estTime: "10 min",
      summary: "29-year-old woman in A&E actively seizing (generalised tonic-clonic) for 7 minutes; cyanosed lips, frothy secretions, jaw clenched.",
      handover: "You are the FY2 in A&E Resus. Paramedics wheel in Miss Sophie Patel, 29, who has been having a continuous generalised tonic-clonic seizure for 7 minutes with no recovery between jerks. Her lips look dusky, she has frothy saliva at the mouth and her jaw is tightly clenched. No benzodiazepines have been given yet.",
      initialObs: {
        rr: 24, spo2: 87, spo2Scale: 1, onOxygen: false, o2Label: "Room air",
        sbp: 152, dbp: 94, hr: 134, rhythm: "sinus-tachy", crt: 2,
        acvpu: "U", gcs: "3 (active GTC seizure)", temp: 37.6
      },
      tabs: STD_TABS,
      deterioration: {
        afterSec: 120,
        check: function (st) { return !st.flags.benzoGiven; },
        apply: function (st) {
          st.obs.spo2 = Math.max(78, st.obs.spo2 - 7);
          st.obs.hr = Math.min(148, st.obs.hr + 12);
          return "Prolonged status epilepticus (>9 min): SpO2 fallen to " + st.obs.spo2 + "% and HR " + st.obs.hr + "/min. Give first-line IV lorazepam 4 mg (or buccal midazolam 10 mg) urgently!";
        }
      },
      sbar: {
        target: "A&E Senior / Anaesthetics & ICU Registrar",
        situation: "Miss Sophie Patel, 29, in A&E Resus with convulsive status epilepticus (generalised tonic-clonic seizure ongoing >7 minutes).",
        background: "Known epilepsy on lamotrigine (missed doses during viral gastroenteritis); woman of childbearing potential.",
        checklist: [
          "State seizure duration, airway protection (recovery position, suction, NPA) and SpO2/obs",
          "Confirm capillary blood glucose checked immediately (hypoglycaemia excluded) and VBG/electrolytes/pregnancy test sent",
          "Confirm first-line IV lorazepam 4 mg given (and repeat dose if needed) plus second-line IV levetiracetam 60 mg/kg (avoiding sodium valproate)",
          "Request early Anaesthetics / ICU presence in case of refractory status epilepticus requiring RSI"
        ],
        gaps: [
          { flag: "airwayProtected", label: "Airway protection (recovery position, suction, NPA)" },
          { flag: "o2Given", label: "High-flow 15 L/min O2" },
          { flag: "glucoseChecked", label: "Immediate capillary blood glucose check" },
          { flag: "benzoGiven", label: "First-line IV lorazepam 4 mg (or buccal midazolam 10 mg)" },
          { flag: "secondLineGiven", label: "Second-line IV levetiracetam 60 mg/kg (max 4.5 g)" }
        ],
        response: "Anaesthetic Registrar: 'Great systematic management: airway protected without forcing an OPA, glucose checked immediately, IV lorazepam given promptly and levetiracetam chosen over sodium valproate in a woman of childbearing potential. I am right here in Resus to help monitor her post-ictal airway.'"
      },
      actions: [
        {
          id: "protect_airway_seizure", tab: "A", group: "treat", essential: true,
          label: "Protect airway: left lateral recovery position, gentle suction & NPA (never force between teeth)",
          sub: "Pad bed rails, clear frothy secretions, never force an OPA into clenched jaws",
          keywords: ["airway", "recovery", "suction", "npa", "lateral", "protect", "clenched"],
          guideline: "NICE NG217 & RCUK ABCDE",
          rationale: "Rolling the seizing patient into the left lateral recovery position with gentle suction and a nasopharyngeal airway (if needed) prevents aspiration and tongue obstruction without causing dental or airway trauma.",
          run: function (st) {
            st.flags.airwayProtected = true;
            st.obs.spo2 = Math.min(91, st.obs.spo2 + 3);
            st.measured.spo2 = true;
            st.activeChips.airway = "Recovery pos · Suction + NPA";
            return {
              tone: "good", title: "Airway protected safely (recovery position, suction & NPA)",
              text: "Patient rolled into left lateral recovery position with head cushioned. Frothy secretions suctioned gently from the buccal cavity and a lubricated 6 mm NPA sited cleanly without touching the clenched teeth."
            };
          }
        },
        {
          id: "harm_force_opa", tab: "A", group: "treat", essential: false, harmful: true,
          label: "Force a Guedel oropharyngeal airway (OPA) between clenched teeth",
          sub: "Pry jaw open during active tonic-clonic phase",
          keywords: ["opa", "guedel", "force", "pry", "teeth", "bite"],
          guideline: "RCUK ABCDE & NICE NG217",
          rationale: "Forcing an OPA or bite block between clenched teeth during an active tonic-clonic seizure causes dental fractures, airway bleeding, aspiration and laryngospasm.",
          run: function (st, ctx) {
            ctx.triggerHarm(st, "Forced an OPA into clenched jaws during an active seizure: caused dental trauma and blood in the upper airway!");
            st.obs.spo2 = Math.max(80, st.obs.spo2 - 5);
            return {
              tone: "harm", title: "Clinical harm: dental trauma & airway bleeding!",
              text: "Never force anything between clenched teeth during a seizure! Use the left lateral recovery position, external suction and a nasopharyngeal airway (NPA) instead."
            };
          }
        },
        {
          id: "high_flow_o2_seizure", tab: "B", group: "treat", essential: true,
          label: "Apply high-flow 15 L/min O2 via non-rebreather mask",
          sub: "Prevent hypoxic brain injury during prolonged convulsion",
          keywords: ["oxygen", "o2", "15 l", "non-rebreathe", "mask", "cyanosis"],
          guideline: "NICE NG217 & BTS Emergency Oxygen (2017)",
          rationale: "Status epilepticus massively increases cerebral oxygen demand while impairing ventilation; high-flow 15 L/min oxygen protects against hypoxic injury.",
          run: function (st) {
            st.flags.o2Given = true;
            st.obs.onOxygen = true;
            st.obs.o2Label = "15 L/min Non-rebreathe";
            st.obs.spo2 = Math.min(95, st.obs.spo2 + 7);
            st.measured.spo2 = true; st.measured.rr = true;
            st.activeChips.o2 = "15 L/min O2 NRB";
            return {
              tone: "good", title: "15 L/min O2 started (SpO2 " + st.obs.spo2 + "%)",
              text: "High-flow 15 L/min O2 applied via non-rebreather mask; lip cyanosis easing and SpO2 rising to " + st.obs.spo2 + "%."
            };
          }
        },
        {
          id: "circ_monitor_seizure", tab: "C", group: "treat", essential: true,
          label: "Assess Circulation & attach continuous ECG / NIBP monitoring",
          sub: "Check pulse, BP, perfusion and continuous 3-lead ECG",
          keywords: ["iv", "cannula", "monitor", "ecg", "bp", "circulation"],
          guideline: "NICE NG217 & RCUK ABCDE",
          rationale: "Rapid IV access allows first-line IV lorazepam 4 mg and second-line IV levetiracetam; continuous ECG/BP monitoring tracks sympathetic surge and drug effects.",
          run: function (st) {
            st.flags.ivAccess = true;
            st.measured.hr = true; st.measured.sbp = true;
            st.activeChips.iv = "18G IV cannula + ECG monitor";
            return {
              tone: "info", title: "Continuous 3-lead ECG & NIBP monitor attached",
              text: "Continuous 3-lead ECG and NIBP running (HR " + st.obs.hr + "/min sinus tachycardia, BP " + st.obs.sbp + "/" + st.obs.dbp + " mmHg, CRT 2 s). Now gain secure IV access and send baseline bloods."
            };
          }
        },
        {
          id: "iv_bloods_seizure", tab: "C", group: "investigate", essential: true,
          label: "Site 18G IV cannula & send VBG, U&Es, Ca2+/Mg2+, pregnancy test",
          sub: "Check electrolytes, acidosis & pregnancy status in woman of childbearing potential",
          keywords: ["iv", "cannula", "vbg", "electrolytes", "sodium", "calcium", "pregnancy", "hcg"],
          guideline: "NICE NG217 (Epilepsies)",
          rationale: "IV access enables rapid IV lorazepam and second-line antiseizure therapy; bloods exclude hyponatraemia/hypocalcaemia and check pregnancy status (vital before choosing second-line drugs).",
          run: function (st, ctx) {
            st.flags.ivAccess = true;
            st.measured.hr = true; st.measured.sbp = true;
            st.activeChips.iv = "18G IV cannula + ECG monitor";
            ctx.scheduleTest(st, {
              id: "seizure_vbg",
              name: "VBG, Electrolytes & Pregnancy Test",
              delaySec: 10,
              summary: "pH 7.24, lactate 6.4 mmol/L (seizure lactic acidosis), Na+ 138, Ca2+ 2.32, Mg2+ 0.84, beta-hCG negative",
              rows: [
                { k: "pH / Lactate (VBG)", v: "pH 7.24, Lactate 6.4 mmol/L (expected in GTC seizure)", abnormal: true },
                { k: "Sodium (Na+)", v: "138 mmol/L", abnormal: false },
                { k: "Corrected Ca2+ / Mg2+", v: "2.32 mmol/L / 0.84 mmol/L", abnormal: false },
                { k: "Urine / Serum beta-hCG", v: "Negative (still avoid valproate per MHRA!)", abnormal: false }
              ],
              onReady: function (s) { s.flags.vbgReady = true; }
            });
            return {
              tone: "info", title: "18G IV cannula sited; VBG, electrolytes & beta-hCG sent",
              text: "Secure 18G IV cannula sited between jerks. Continuous ECG and BP monitoring attached (HR " + st.obs.hr + "/min, BP " + st.obs.sbp + "/" + st.obs.dbp + " mmHg). Results in ~10 s."
            };
          }
        },
        {
          id: "check_bm_seizure", tab: "D", group: "assess", essential: true,
          label: "Check immediate capillary blood glucose (exclude hypoglycaemia)",
          sub: "Mandatory in EVERY seizing patient (give IV 10% glucose if < 4.0 mmol/L)",
          keywords: ["glucose", "bm", "hypoglycaemia", "sugar", "blood glucose"],
          guideline: "NICE NG217 & RCUK ABCDE",
          rationale: "Hypoglycaemia is a rapidly reversible cause of status epilepticus that will NOT respond to benzodiazepines alone; check capillary glucose immediately.",
          run: function (st) {
            st.flags.glucoseChecked = true;
            st.measured.acvpu = true;
            return {
              tone: "good", title: "Capillary blood glucose 5.6 mmol/L (hypoglycaemia excluded)",
              text: "Immediate bedside BM is 5.6 mmol/L, excluding hypoglycaemia. (If BM < 4.0 mmol/L, give 150 to 200 mL IV 10% glucose immediately.)"
            };
          }
        },
        {
          id: "iv_lorazepam", tab: "D", group: "treat", essential: true,
          label: "Give first-line IV lorazepam 4 mg slow IV (repeat once after 5 to 10 min if still seizing)",
          sub: "NICE NG217 / BNF: IV lorazepam 4 mg (or buccal midazolam 10 mg if no IV access)",
          keywords: ["lorazepam", "4 mg", "benzodiazepine", "midazolam", "buccal", "first line"],
          guideline: "NICE NG217 & BNF (Status Epilepticus)",
          rationale: "NICE NG217 recommends IV lorazepam 4 mg as first-line hospital treatment for adult convulsive status epilepticus (repeated once after 5 to 10 minutes if seizure continues), or buccal midazolam 10 mg if IV access is not immediately available.",
          run: function (st) {
            st.flags.benzoGiven = true;
            st.obs.hr = 118;
            st.obs.sbp = 138;
            st.obs.dbp = 84;
            st.activeChips.benzo = "IV Lorazepam 4 mg given";
            return {
              tone: "good", title: "IV lorazepam 4 mg given: jerks slowing, prepare 2nd-line ASM",
              text: "IV lorazepam 4 mg administered slowly into large vein (if no IV access, give buccal midazolam 10 mg). Convulsions briefly lessen then resume after 5 minutes despite repeat lorazepam 4 mg: proceed to second-line IV antiseizure medication!"
            };
          }
        },
        {
          id: "iv_levetiracetam", tab: "D", group: "treat", essential: true,
          label: "Give second-line IV levetiracetam 60 mg/kg (max 4.5 g) over 10 min",
          sub: "NICE NG217: preferred over sodium valproate in women of childbearing potential (MHRA)",
          keywords: ["levetiracetam", "keppra", "60 mg/kg", "4.5 g", "second line", "phenytoin"],
          guideline: "NICE NG217 & MHRA Valproate Safety",
          rationale: "NICE NG217 recommends IV levetiracetam 60 mg/kg (max 4.5 g), IV phenytoin 20 mg/kg (max 2 g) or IV sodium valproate 40 mg/kg (max 3 g) as second-line therapy; in women of childbearing potential, avoid sodium valproate per MHRA/NICE NG217.",
          run: function (st) {
            st.flags.secondLineGiven = true;
            st.obs.hr = 98;
            st.obs.rr = 16;
            st.obs.spo2 = st.obs.onOxygen ? 98 : 95;
            st.obs.sbp = 124;
            st.obs.dbp = 76;
            st.obs.acvpu = "V";
            st.obs.gcs = "10 (E3 V2 M5, post-ictal)";
            st.measured.hr = true; st.measured.rr = true; st.measured.spo2 = true; st.measured.sbp = true; st.measured.acvpu = true;
            st.activeChips.asm = "IV Levetiracetam 60 mg/kg";
            return {
              tone: "good", title: "Seizure terminated! Patient now post-ictal (SpO2 " + st.obs.spo2 + "%, HR 98/min)",
              text: "IV levetiracetam 60 mg/kg (3.6 g for 60 kg, max 4.5 g) infused over 10 minutes. Tonic-clonic activity ceases completely; patient is breathing regularly in the recovery position (post-ictal GCS 10). Keep continuous SpO2 and airway monitoring!"
            };
          }
        },
        {
          id: "harm_valproate_wocbp", tab: "D", group: "treat", essential: false, harmful: true,
          label: "Give IV sodium valproate 40 mg/kg first-choice in a 29-year-old woman",
          sub: "Select valproate over levetiracetam/phenytoin in childbearing potential",
          keywords: ["valproate", "epilim", "40 mg/kg", "pregnancy", "teratogenic"],
          guideline: "NICE NG217 & MHRA Valproate Guidance",
          rationale: "Under MHRA and NICE NG217 guidance, sodium valproate must be avoided in women of childbearing potential (unless no other effective/tolerated treatment exists) due to high teratogenicity and neurodevelopmental harm.",
          run: function (st, ctx) {
            ctx.triggerHarm(st, "Selected IV sodium valproate as first-choice second-line drug in a 29-year-old woman of childbearing potential despite safer NICE NG217 alternatives (levetiracetam or phenytoin).");
            return {
              tone: "harm", title: "Clinical harm: avoid sodium valproate in childbearing potential!",
              text: "MHRA and NICE NG217 strongly warn against sodium valproate in women of childbearing potential when effective alternatives exist. Use IV levetiracetam 60 mg/kg (max 4.5 g) or IV phenytoin 20 mg/kg (max 2 g) instead."
            };
          }
        },
        {
          id: "exposure_seizure", tab: "E", group: "assess", essential: true,
          label: "Exposure: check temp, rash/meningism, injuries & collateral history",
          sub: "Look for sepsis/meningitis, head injury and medical alert jewellery",
          keywords: ["exposure", "temp", "rash", "meningitis", "bracelet", "history", "lamotrigine"],
          guideline: "NICE NG217 & RCUK ABCDE",
          rationale: "A full exposure check identifies precipitants (fever/meningitis, head trauma, missed antiseizure medication) and secondary seizure injuries.",
          run: function (st) {
            st.flags.exposureDone = true;
            st.measured.temp = true;
            return {
              tone: "info", title: "Exposure: epilepsy bracelet, lateral tongue bite, no rash",
              text: "Temp 37.6 °C, no non-blanching rash, no scalp haematoma. Lateral tongue bite noted. Wristband confirms epilepsy (lamotrigine); partner reports 3 days of vomiting and missed tablets."
            };
          }
        },
        {
          id: "escalate_seizure", tab: "ESC", group: "escalate", essential: true, isSbar: true,
          label: "Escalate early via SBAR to Senior A&E & Anaesthetics / ICU",
          sub: "Prepare for refractory status epilepticus (general anaesthesia / RSI)",
          keywords: ["escalate", "sbar", "anaesthetics", "icu", "refractory", "rsi"],
          guideline: "NICE NG217 (Epilepsies)",
          rationale: "Early Anaesthetics and ICU involvement is essential in status epilepticus so rapid sequence induction (RSI) and ICU care can start without delay if second-line therapy fails.",
          run: function (st, ctx) {
            st.flags.escalated = true;
            ctx.openSbar();
            return {
              tone: "good", title: "SBAR escalation opened for Senior A&E & Anaesthetics / ICU",
              text: "Hand over seizure duration, airway protection, BM excluded, lorazepam + levetiracetam given and post-ictal monitoring plan."
            };
          }
        }
      ],
      debrief: {
        takeaways: [
          "Protect the airway safely: left lateral recovery position, gentle suction and an NPA if needed. NEVER force an OPA or anything else between clenched teeth during a seizure.",
          "Apply high-flow 15 L/min O2 and check capillary blood glucose immediately in every seizing patient (treat BM < 4.0 mmol/L with IV 10% glucose 150 to 200 mL).",
          "NICE NG217 first-line: IV lorazepam 4 mg slow IV (repeat once after 5 to 10 min if still seizing), or buccal midazolam 10 mg if no IV access.",
          "NICE NG217 second-line: IV levetiracetam 60 mg/kg (max 4.5 g) or IV phenytoin 20 mg/kg (max 2 g) over sodium valproate in women of childbearing potential (MHRA teratogenicity warning), with early Anaesthetics/ICU escalation for refractory status."
        ],
        references: [
          "NICE NG217: Epilepsies in children, young people and adults - Treating status epilepticus",
          "BNF: Status epilepticus treatment summary & MHRA Valproate safety measures",
          "Resuscitation Council UK: ABCDE Approach & RCP NEWS2 (2017)"
        ]
      }
    },

    /* =====================================================================
       CASE 12: POST-OPERATIVE LARYNGOSPASM IN RECOVERY
       ===================================================================== */
    {
      id: "postop-laryngospasm",
      number: 12,
      title: "Post-Operative Laryngospasm in Recovery",
      system: "Anaesthetics",
      difficulty: "Critical",
      setting: "PACU (Theatre Recovery) · FY2 / CT1",
      estTime: "10 min",
      summary: "26-year-old man in PACU 4 minutes after extubation following tonsillectomy; high-pitched inspiratory stridor progressing to silent paradoxical chest-abdomen see-saw movement, SpO2 dropping from 94% to 78%.",
      handover: "You are called urgently to Bay 1 in Theatre Recovery (PACU): Mr Oliver Grant, 26, was extubated 4 minutes ago after an elective tonsillectomy. He developed loud high-pitched inspiratory stridor which has now gone ominously quiet, with vigorous paradoxical see-saw chest-abdomen movement. His SpO2 has plummeted from 94% to 78% on a 4 L/min Hudson mask. Patent 18G IV cannula in his left hand. No known drug allergies.",
      initialObs: {
        rr: 30, spo2: 78, spo2Scale: 1, onOxygen: true, o2Label: "4 L/min Hudson mask",
        sbp: 146, dbp: 88, hr: 128, rhythm: "sinus-tachy", crt: 2,
        acvpu: "V", gcs: "11 (E3 V2 M6, agitated)", temp: 36.7
      },
      tabs: STD_TABS,
      deterioration: {
        afterSec: 120,
        check: function (st) { return !st.flags.cpapLarson && !st.flags.propofolGiven && !st.flags.suxGiven; },
        apply: function (st) {
          st.obs.spo2 = Math.max(66, st.obs.spo2 - 12);
          st.obs.hr = 46;
          st.obs.rhythm = "sinus-brady";
          st.obs.acvpu = "U";
          return "Severe hypoxic bradycardia (SpO2 " + st.obs.spo2 + "%, HR 46/min): imminent hypoxic cardiac arrest! Apply 100% O2 CPAP + Larson's jaw thrust and give IV propofol / suxamethonium IMMEDIATELY!";
        }
      },
      sbar: {
        target: "Senior Anaesthetist / Airway Emergency Team & ENT Surgeon",
        situation: "Mr Oliver Grant, 26, in PACU Bay 1 with complete post-extubation laryngospasm 4 minutes after tonsillectomy (SpO2 dropped to 78%, paradoxical see-saw breathing).",
        background: "Elective tonsillectomy; brief inspiratory stridor progressed to silent complete upper airway obstruction.",
        checklist: [
          "Confirm immediate emergency call for senior anaesthetist and airway/crash trolley",
          "Confirm 100% O2 via tight-fitting face mask with CPAP (Waters/Mapleson C) + vigorous jaw thrust with Larson's manoeuvre",
          "Confirm gentle visual suction of oropharyngeal blood/secretions, IV propofol (0.25 to 0.5 mg/kg) and IV suxamethonium if refractory",
          "Confirm bilateral air entry + capnography restored, monitor for negative-pressure pulmonary oedema (NPPE) and ENT check for tonsillar bleeding"
        ],
        gaps: [
          { flag: "helpCalled", label: "Immediate call for senior anaesthetist & crash trolley" },
          { flag: "cpapLarson", label: "100% O2 tight-mask CPAP + jaw thrust (Larson's manoeuvre)" },
          { flag: "suctionDone", label: "Gentle visual oropharyngeal suction" },
          { flag: "propofolGiven", label: "Deepen anaesthesia with IV propofol (0.25 to 0.5 mg/kg)" },
          { flag: "suxGiven", label: "IV suxamethonium + BVM ventilation for refractory hypoxia" }
        ],
        response: "Consultant Anaesthetist: 'Excellent recognition and textbook QRH 3-6 rescue: calling for help immediately, tight-mask 100% O2 CPAP with Larson's manoeuvre, clearing secretions gently and stepping promptly to IV propofol and suxamethonium. Keep him on 100% O2 with capnography, watch closely for negative-pressure pulmonary oedema and ask ENT to inspect the tonsillar fossa.'"
      },
      actions: [
        {
          id: "call_anaesthetist_now", tab: "A", group: "escalate", essential: true,
          label: "Call IMMEDIATELY for senior anaesthetist, airway emergency help & crash trolley",
          sub: "AoA QRH 3-6: complete laryngospasm is an airway emergency; never manage alone",
          keywords: ["call", "help", "anaesthetist", "crash", "buzzer", "emergency"],
          guideline: "AoA QRH 3-6 (Laryngospasm) & NAP4",
          rationale: "Complete post-extubation laryngospasm can progress to hypoxic cardiac arrest within 1 to 2 minutes; summon the senior anaesthetist and difficult airway trolley immediately while starting rescue.",
          run: function (st) {
            st.flags.helpCalled = true;
            st.activeChips.help = "Senior Anaesthetist summoned";
            return {
              tone: "good", title: "Emergency buzzer pulled: Senior Anaesthetist & airway trolley en route",
              text: "PACU emergency bell activated. Senior anaesthetist, ODP and difficult airway/resuscitation trolley are running to Bay 1 (arriving in seconds)."
            };
          }
        },
        {
          id: "cpap_larson_jawthrust", tab: "A", group: "treat", essential: true,
          label: "Apply 100% O2 via tight-fitting face mask with CPAP (Waters/Mapleson C) + vigorous jaw thrust with Larson's manoeuvre",
          sub: "AoA QRH 3-6: firm inward pressure at laryngospasm notch behind earlobes + positive airway pressure",
          keywords: ["cpap", "100%", "waters", "mapleson", "jaw thrust", "larson", "notch", "mask"],
          guideline: "AoA QRH 3-6 (Laryngospasm & Stridor)",
          rationale: "A tight-fitting face mask delivering 100% O2 with CPAP (Waters/Mapleson C circuit) combined with vigorous two-handed jaw thrust and Larson's manoeuvre (pressure behind the earlobes between mastoid process and mandibular ramus) opens the supraglottis and helps break laryngospasm.",
          run: function (st) {
            st.flags.cpapLarson = true;
            st.obs.onOxygen = true;
            st.obs.o2Label = "100% O2 CPAP (Waters circuit)";
            st.obs.spo2 = Math.min(86, st.obs.spo2 + 6);
            st.measured.spo2 = true; st.measured.rr = true;
            st.activeChips.o2 = "100% O2 CPAP + Larson's";
            return {
              tone: "good", title: "100% O2 CPAP & Larson's jaw thrust applied (SpO2 " + st.obs.spo2 + "%)",
              text: "Tight-fitting face mask connected to Waters (Mapleson C) circuit at 15 L/min 100% O2 with APL valve partially closed for gentle CPAP. Vigorous jaw thrust + bilateral pressure at Larson's point applied. Small wisps of air entry return (SpO2 " + st.obs.spo2 + "%), but high-pitched stridor and severe obstruction persist!"
            };
          }
        },
        {
          id: "gentle_visual_suction", tab: "A", group: "treat", essential: true,
          label: "Perform gentle oropharyngeal suction under direct vision (remove blood/secretions)",
          sub: "Remove glottic trigger (blood/saliva) without blind deep pharyngeal irritation",
          keywords: ["suction", "secretions", "blood", "clot", "oropharynx", "clear"],
          guideline: "AoA QRH 3-6 (Laryngospasm & Stridor)",
          rationale: "Post-tonsillectomy blood or secretions irritating the vocal cords trigger laryngospasm; gentle suction under vision clears the stimulus without provoking further reflex closure.",
          run: function (st) {
            st.flags.suctionDone = true;
            return {
              tone: "good", title: "Blood-stained secretions cleared gently under direct vision",
              text: "Small blood-stained mucous clot gently suctioned from the oropharynx with a Yankauer under vision (avoiding blind deep stimulation of the larynx)."
            };
          }
        },
        {
          id: "iv_propofol_deepen", tab: "A", group: "treat", essential: true,
          label: "Deepen anaesthesia with IV propofol (0.25 to 0.5 mg/kg, e.g. 20 to 40 mg)",
          sub: "AoA QRH 3-6: abolishes reflex glottic closure during light anaesthesia",
          keywords: ["propofol", "deepen", "0.25", "0.5", "anaesthesia", "iv"],
          guideline: "AoA QRH 3-6 (Laryngospasm & Stridor)",
          rationale: "Small boluses of IV propofol (0.25 to 0.5 mg/kg) deepen anaesthesia through the excitatory plane and break reflex laryngospasm in many patients; be ready to support ventilation and escalate immediately to suxamethonium if hypoxia persists.",
          run: function (st) {
            st.flags.propofolGiven = true;
            st.obs.spo2 = Math.min(89, st.obs.spo2 + 4);
            st.measured.spo2 = true;
            st.activeChips.propofol = "IV Propofol 30 mg";
            return {
              tone: "good", title: "IV propofol 30 mg given: partial easing, but SpO2 still " + st.obs.spo2 + "%",
              text: "IV propofol 30 mg (~0.4 mg/kg) given with continued 100% O2 CPAP. Tight glottic spasm remains refractory with persistent hypoxia (" + st.obs.spo2 + "%): escalate immediately to IV suxamethonium!"
            };
          }
        },
        {
          id: "iv_suxamethonium", tab: "A", group: "treat", essential: true,
          label: "Give IV suxamethonium (0.5 to 1 mg/kg, or 0.1 to 0.2 mg/kg low-dose per senior) + BVM ventilation",
          sub: "AoA QRH 3-6: definitive rescue for refractory laryngospasm / severe hypoxia",
          keywords: ["suxamethonium", "succinylcholine", "sux", "bvm", "ventilate", "paralyse"],
          guideline: "AoA QRH 3-6 (Laryngospasm & Stridor)",
          rationale: "When laryngospasm is refractory to CPAP, jaw thrust and propofol, IV suxamethonium (0.5 to 1 mg/kg for full relaxation and intubation readiness, or low-dose 0.1 to 0.2 mg/kg per senior anaesthetist; IM 4 mg/kg if no IV) reliably relaxes the vocal cords within 45 seconds so BVM ventilation with 100% O2 restores oxygenation.",
          run: function (st) {
            st.flags.suxGiven = true;
            st.obs.spo2 = 99;
            st.obs.rr = 14;
            st.obs.hr = 88;
            st.obs.rhythm = "sinus";
            st.obs.sbp = 122;
            st.obs.dbp = 74;
            st.obs.acvpu = "V";
            st.obs.gcs = "12 (recovering safely)";
            st.measured.spo2 = true; st.measured.rr = true; st.measured.hr = true; st.measured.sbp = true;
            st.activeChips.sux = "IV Suxamethonium + BVM 100% O2";
            return {
              tone: "good", title: "Vocal cords relaxed! Easy BVM ventilation & SpO2 rapidly 99%",
              text: "IV suxamethonium administered with senior anaesthetist at head of bed. Within 45 seconds the glottis opens completely: smooth two-handed BVM ventilation with 100% O2, square-wave capnography restored and SpO2 rebounds rapidly to 99%, HR settles to 88/min."
            };
          }
        },
        {
          id: "harm_nebuliser_obstructed", tab: "A", group: "treat", essential: false, harmful: true,
          label: "Give nebulised salbutamol or adrenaline while completely obstructed",
          sub: "Treat silent see-saw obstruction with a nebuliser",
          keywords: ["nebuliser", "salbutamol", "adrenaline neb", "bronchodilator"],
          guideline: "AoA QRH 3-6 (Laryngospasm & Stridor)",
          rationale: "A nebuliser cannot pass tightly closed vocal cords in complete laryngospasm and wastes vital seconds while SpO2 plunges toward hypoxic cardiac arrest.",
          run: function (st, ctx) {
            ctx.triggerHarm(st, "Delayed airway rescue to set up a nebuliser during complete laryngospasm: SpO2 plunged dangerously!");
            st.obs.spo2 = Math.max(68, st.obs.spo2 - 8);
            return {
              tone: "harm", title: "Clinical harm: nebulisers do NOT reach closed vocal cords!",
              text: "With silent see-saw paradoxical movement, the glottis is completely shut. Never waste seconds on nebulisers: apply 100% O2 CPAP + Larson's jaw thrust and escalate to IV propofol / suxamethonium!"
            };
          }
        },
        {
          id: "harm_force_intubation", tab: "A", group: "treat", essential: false, harmful: true,
          label: "Attempt forceful tracheal intubation without neuromuscular blockade",
          sub: "Push endotracheal tube through tightly closed vocal cords",
          keywords: ["force intubate", "intubation", "without sux", "push tube"],
          guideline: "AoA QRH 3-6 & NAP4",
          rationale: "Forcing an endotracheal tube against tightly adducted vocal cords without neuromuscular blockade causes severe laryngeal trauma, bleeding, oedema and worsening hypoxia.",
          run: function (st, ctx) {
            ctx.triggerHarm(st, "Attempted forceful tracheal intubation against closed vocal cords without suxamethonium: caused glottic trauma and worsened hypoxia!");
            st.obs.spo2 = Math.max(68, st.obs.spo2 - 8);
            return {
              tone: "harm", title: "Clinical harm: glottic trauma from forceful intubation!",
              text: "Never force a tube through closed vocal cords in laryngospasm. Give IV suxamethonium first to relax the glottis, oxygenate by BVM and intubate cleanly if still required."
            };
          }
        },
        {
          id: "check_breathing_nppe", tab: "B", group: "assess", essential: true,
          label: "Confirm bilateral air entry, waveform capnography (EtCO2) & screen for NPPE",
          sub: "Watch for negative-pressure pulmonary oedema after forceful inspiration against closed glottis",
          keywords: ["capnography", "etco2", "nppe", "pulmonary oedema", "auscultate", "chest"],
          guideline: "AoA QRH 3-6 & NAP4",
          rationale: "Young muscular adults generating huge negative intrathoracic pressure against a closed glottis can develop post-obstructive negative-pressure pulmonary oedema (pink frothy sputum, crackles, persistent hypoxia).",
          run: function (st) {
            st.flags.nppeChecked = true;
            st.measured.rr = true; st.measured.spo2 = true;
            return {
              tone: "info", title: "Bilateral air entry & square-wave EtCO2 confirmed; screen for NPPE",
              text: "Equal bilateral air entry restored; waveform capnography shows clean square-wave EtCO2 5.4 kPa. Mild transient basal crackles only, no pink frothy sputum yet: continue close SpO2 monitoring in PACU for delayed negative-pressure pulmonary oedema (NPPE)."
            };
          }
        },
        {
          id: "cxr_abg_nppe", tab: "B", group: "investigate", essential: false,
          label: "Order portable CXR & ABG if persistent hypoxia / suspected NPPE",
          sub: "Confirm clear lung fields or detect post-obstructive pulmonary oedema",
          keywords: ["cxr", "x-ray", "abg", "nppe", "pulmonary oedema"],
          guideline: "AoA QRH 3-6 & NAP4",
          rationale: "If oxygenation fails to normalise or crackles/pink frothy sputum appear after severe laryngospasm, a portable CXR and ABG diagnose negative-pressure pulmonary oedema.",
          run: function (st, ctx) {
            ctx.scheduleTest(st, {
              id: "laryngo_cxr",
              name: "PACU Portable Chest X-Ray (NPPE Screen)",
              delaySec: 12,
              summary: "Clear lung fields with mild transient perihilar haziness only; no overt pulmonary oedema",
              rows: [
                { k: "Lung Fields", v: "Well expanded; mild transient perihilar haziness (continue PACU SpO2 monitoring)", abnormal: false },
                { k: "Pneumothorax / Aspiration", v: "None seen", abnormal: false }
              ]
            });
            return {
              tone: "info", title: "Portable PACU CXR ordered to screen for NPPE",
              text: "Portable CXR requested in PACU to exclude negative-pressure pulmonary oedema (result in ~12 s)."
            };
          }
        },
        {
          id: "check_circ_iv_atropine", tab: "C", group: "assess", essential: true,
          label: "Confirm patent IV cannula, continuous ECG/BP & atropine readiness",
          sub: "Hypoxia can trigger sudden vagal bradycardia (prepare atropine 500 to 600 micrograms)",
          keywords: ["circulation", "iv", "cannula", "ecg", "atropine", "bradycardia"],
          guideline: "AoA QRH 3-6 & RCUK ABCDE",
          rationale: "A patent IV cannula is essential for immediate propofol and suxamethonium; severe hypoxia (and suxamethonium) can precipitate bradycardia requiring IV atropine.",
          run: function (st) {
            st.flags.ivAccess = true;
            st.measured.hr = true; st.measured.sbp = true;
            st.activeChips.iv = "Patent 18G IV + ECG monitor";
            return {
              tone: "info", title: "18G IV cannula patent; ECG & NIBP running",
              text: "Left hand 18G IV cannula flushes freely. Continuous 3-lead ECG and 1-minute NIBP running (HR " + st.obs.hr + "/min, BP " + st.obs.sbp + "/" + st.obs.dbp + " mmHg). Atropine 600 micrograms drawn up on airway trolley."
            };
          }
        },
        {
          id: "check_disability_pacu", tab: "D", group: "assess", essential: true,
          label: "Reassess GCS, airway reflexes & capillary blood glucose once oxygenated",
          sub: "Confirm smooth emergence & intact protective reflexes before PACU step-down",
          keywords: ["disability", "gcs", "reflexes", "glucose", "bm", "awake"],
          guideline: "RCUK ABCDE & AoA Recovery Guidelines",
          rationale: "Once oxygenation is restored and suxamethonium wears off, confirm full consciousness, return of spontaneous ventilation and normoglycaemia.",
          run: function (st) {
            st.flags.glucoseChecked = true;
            st.measured.acvpu = true;
            return {
              tone: "info", title: "Disability: " + st.obs.gcs + ", BM 5.4 mmol/L",
              text: "Pupils equal and reactive, capillary blood glucose 5.4 mmol/L. Spontaneous breathing and protective cough reflexes returning smoothly."
            };
          }
        },
        {
          id: "exposure_tonsillar_bleed", tab: "E", group: "assess", essential: true,
          label: "Exposure: inspect tonsillar fossa for post-tonsillectomy bleeding & review anaesthetic chart",
          sub: "Exclude active post-tonsillectomy haemorrhage as ongoing airway trigger",
          keywords: ["tonsillar", "bleeding", "ent", "haemorrhage", "chart", "exposure"],
          guideline: "AoA QRH 3-6 & ENT UK",
          rationale: "Active post-tonsillectomy bleeding into the pharynx is a major trigger for recurrent laryngospasm and aspiration; inspect the throat and arrange ENT review.",
          run: function (st) {
            st.flags.exposureDone = true;
            st.measured.temp = true;
            return {
              tone: "info", title: "No active arterial tonsillar bleeding; ENT review requested",
              text: "Temp 36.7 °C. Gentle inspection shows dry tonsillar beds with only tiny old blood-stained secretions (no active arterial bleed). Anaesthetic chart confirms volatile extubation; ENT registrar informed."
            };
          }
        },
        {
          id: "escalate_laryngospasm", tab: "ESC", group: "escalate", essential: true, isSbar: true,
          label: "Complete SBAR handover with Senior Anaesthetist & ENT team",
          sub: "Extended PACU monitoring for NPPE & recurrent obstruction",
          keywords: ["escalate", "sbar", "anaesthetist", "ent", "pacu", "handover"],
          guideline: "AoA QRH 3-6 & NAP4",
          rationale: "Following complete laryngospasm and suxamethonium rescue, structured handover ensures prolonged PACU observation for NPPE, ENT check and documentation on the anaesthetic chart.",
          run: function (st, ctx) {
            st.flags.escalated = true;
            ctx.openSbar();
            return {
              tone: "good", title: "SBAR handover opened for Senior Anaesthetist & ENT",
              text: "Hand over post-tonsillectomy laryngospasm, rescue steps taken, current oxygenation/capnography and NPPE observation plan."
            };
          }
        }
      ],
      debrief: {
        takeaways: [
          "Recognise laryngospasm early: high-pitched inspiratory stridor progressing to SILENT paradoxical chest-abdomen see-saw movement and rapid desaturation is complete upper airway obstruction.",
          "AoA QRH 3-6 sequence: call immediately for senior anaesthetist + crash trolley, apply 100% O2 via tight-fitting face mask with CPAP (Waters/Mapleson C circuit) + vigorous jaw thrust with Larson's manoeuvre, and gently suction blood/secretions under vision.",
          "If laryngospasm does not break immediately: deepen anaesthesia with IV propofol (0.25 to 0.5 mg/kg), and if refractory or severely hypoxic give IV suxamethonium (0.5 to 1 mg/kg, or 0.1 to 0.2 mg/kg low-dose per senior anaesthetist; IM 4 mg/kg if no IV) and ventilate with 100% O2.",
          "Never waste time on nebulisers or force an endotracheal tube through closed cords; afterwards monitor closely for negative-pressure pulmonary oedema (NPPE) and inspect for post-tonsillectomy bleeding."
        ],
        references: [
          "Association of Anaesthetists (AoA): Quick Reference Handbook (QRH) 3-6 Laryngospasm and Stridor",
          "RCoA / DAS NAP4: Major Complications of Airway Management in the UK (Recovery / PACU)",
          "Resuscitation Council UK: ABCDE Approach & AoA Immediate Post-Anaesthesia Recovery Guidelines"
        ]
      }
    },

    /* =====================================================================
       CASE 13: ACUTE KIDNEY INJURY WITH HYPERKALAEMIA
       ===================================================================== */
    {
      id: "aki-hyperkalaemia",
      number: 13,
      title: "Acute Kidney Injury with Hyperkalaemia",
      system: "Renal / Metabolic",
      difficulty: "High Acuity",
      setting: "Acute Medical Unit · FY2 on-call",
      estTime: "10 min",
      summary: "78-year-old woman on ramipril, furosemide and ibuprofen after several days of diarrhoea and vomiting; dry, oliguric, with severe hyperkalaemia and tented T waves on 12-lead ECG.",
      handover: "You are the FY2 on AMU. The staff nurse asks you to review Mrs Jean Porter, 78, admitted this evening with 4 days of diarrhoea and vomiting and passing very little urine. She takes ramipril for hypertension, furosemide for ankle swelling and has been buying ibuprofen for knee pain. She looks dry and tired. No known drug allergies.",
      initialObs: {
        rr: 22, spo2: 97, spo2Scale: 1, onOxygen: false, o2Label: "Room air",
        sbp: 96, dbp: 58, hr: 104, rhythm: "sinus-tachy", crt: 3,
        acvpu: "A", gcs: "15 (E4 V5 M6)", temp: 36.8
      },
      tabs: STD_TABS,
      deterioration: {
        afterSec: 150,
        check: function (st) { return !st.flags.calciumGiven; },
        apply: function (st) {
          return "Hyperkalaemic ECG changes are still untreated: the tented T waves persist. If the 12-lead ECG shows changes of hyperkalaemia, give IV calcium to protect the heart (UKKA 2023).";
        }
      },
      sbar: {
        target: "Medical Registrar / Renal Team & Critical Care",
        situation: "Mrs Jean Porter, 78, on AMU with acute kidney injury after diarrhoea and vomiting, severe hyperkalaemia on VBG and tented T waves on the 12-lead ECG.",
        background: "Takes ramipril, furosemide and over-the-counter ibuprofen; dry and passing very little urine.",
        checklist: [
          "State the VBG potassium and creatinine, the 12-lead ECG changes and the obs / NEWS2",
          "Confirm IV calcium given for ECG changes, then insulin-glucose with glucose monitoring and nebulised salbutamol as an adjunct",
          "Confirm ramipril, furosemide and ibuprofen stopped, fluid challenge given, catheter and urine output monitoring started",
          "Confirm AKI recognised using NICE NG148 / KDIGO criteria and ask for renal or critical care review if hyperkalaemia is refractory"
        ],
        gaps: [
          { flag: "ecgDone", label: "Continuous cardiac monitoring & 12-lead ECG" },
          { flag: "vbgSent", label: "VBG with potassium & creatinine" },
          { flag: "calciumGiven", label: "IV calcium for ECG changes" },
          { flag: "insulinGlucoseGiven", label: "IV insulin-glucose + glucose monitoring" },
          { flag: "salbutamolGiven", label: "Nebulised salbutamol as an adjunct" },
          { flag: "offendersStopped", label: "Stop ACE inhibitor, diuretic and NSAID" },
          { flag: "fluidGiven", label: "Fluid challenge and fluid assessment" },
          { flag: "catheterised", label: "Catheter & urine output monitoring" },
          { flag: "akiStaged", label: "AKI recognised with NICE NG148 / KDIGO criteria" }
        ],
        response: "Medical Registrar: 'Thank you. Keep her on continuous cardiac monitoring, repeat the potassium and glucose as planned, keep a close eye on urine output and fluid balance, and I will discuss her with the renal team.'"
      },
      actions: [
        {
          id: "assess_airway_aki", tab: "A", group: "assess", essential: true,
          label: "Assess Airway (patency & speech)",
          sub: "Confirm self-maintained airway",
          keywords: ["airway", "speech", "patent"],
          guideline: "RCUK ABCDE",
          rationale: "Always confirm a patent airway first before progressing through B and C.",
          run: function (st) {
            st.flags.airwayChecked = true;
            return { tone: "info", title: "Airway patent (speaking in full sentences)", text: "Airway clear and self-maintained; speaking in full sentences, lips and tongue dry." };
          }
        },
        {
          id: "full_obs_aki", tab: "A", group: "assess", essential: false,
          label: "Record a full set of observations & NEWS2",
          sub: "RCP NEWS2 (2017)",
          keywords: ["obs", "news2", "observations"],
          guideline: "RCP NEWS2 (2017)",
          rationale: "A full set of observations gives the NEWS2 score and a baseline for reassessment.",
          run: function (st) {
            st.measured.rr = true; st.measured.spo2 = true; st.measured.hr = true; st.measured.sbp = true; st.measured.temp = true; st.measured.acvpu = true;
            return { tone: "info", title: "Full observations recorded", text: "RR " + st.obs.rr + "/min, SpO2 " + st.obs.spo2 + "% on room air, BP " + st.obs.sbp + "/" + st.obs.dbp + " mmHg, HR " + st.obs.hr + "/min, alert, temperature " + st.obs.temp.toFixed(1) + " °C." };
          }
        },
        {
          id: "assess_breathing_aki", tab: "B", group: "assess", essential: true,
          label: "Assess Breathing (RR, SpO2 & chest auscultation)",
          sub: "Look for pulmonary oedema before giving fluid",
          keywords: ["breathing", "spo2", "rr", "chest", "oedema"],
          guideline: "RCUK ABCDE & NICE NG148 (AKI)",
          rationale: "Chest examination looks for fluid overload or pulmonary oedema, which NICE NG148 lists among complications of AKI that need urgent review.",
          run: function (st) {
            st.flags.breathingChecked = true;
            st.measured.rr = true; st.measured.spo2 = true;
            return { tone: "info", title: "Breathing: no crackles, SpO2 " + st.obs.spo2 + "% on room air", text: "Chest clear bilaterally with no crackles to suggest pulmonary oedema. RR " + st.obs.rr + "/min, SpO2 " + st.obs.spo2 + "% on room air." };
          }
        },
        {
          id: "ecg_aki", tab: "C", group: "investigate", essential: true,
          label: "Attach continuous cardiac monitor & perform urgent 12-lead ECG",
          sub: "UKKA 2023: look for ECG changes of hyperkalaemia",
          keywords: ["ecg", "12 lead", "monitor", "tented", "hyperkalaemia"],
          guideline: "UKKA (2023) Acute Hyperkalaemia",
          rationale: "ECG changes of hyperkalaemia are the trigger for IV calcium to protect the heart (UKKA 2023, Step 1).",
          run: function (st, ctx) {
            st.flags.ecgDone = true;
            st.measured.hr = true;
            st.activeChips.ecg = "Continuous cardiac monitor";
            ctx.scheduleTest(st, {
              id: "aki_ecg1",
              name: "12-Lead ECG",
              delaySec: 6,
              summary: "Sinus rhythm, tall tented T waves",
              rows: [
                { k: "Rhythm", v: "Sinus rhythm, HR " + st.obs.hr + "/min", abnormal: false },
                { k: "T waves", v: "Tall, narrow, tented T waves (hyperkalaemic change)", abnormal: true }
              ],
              onReady: function (s) { s.flags.ecgReady = true; }
            });
            return { tone: "warn", title: "Cardiac monitor attached; 12-lead ECG requested", text: "12-lead ECG being recorded (result in ~6 s). Look for hyperkalaemic changes such as tall, tented T waves." };
          }
        },
        {
          id: "vbg_aki", tab: "C", group: "investigate", essential: true,
          label: "Site IV cannula & send VBG (potassium) and U&Es (creatinine)",
          sub: "UKKA 2023: point-of-care blood gas gives a rapid potassium",
          keywords: ["iv", "cannula", "vbg", "blood gas", "potassium", "creatinine", "u&e"],
          guideline: "UKKA (2023) Guideline 15.2 & NICE NG148",
          rationale: "UKKA 2023 recommends measuring potassium from an arterial or venous blood gas sample on a point-of-care analyser in emergencies while awaiting the laboratory result. NICE NG148 asks for regular creatinine monitoring in AKI.",
          run: function (st, ctx) {
            st.flags.ivAccess = true;
            st.flags.vbgSent = true;
            st.activeChips.iv = "IV cannula";
            ctx.scheduleTest(st, {
              id: "aki_vbg1",
              name: "Venous Blood Gas & U&Es",
              delaySec: 8,
              summary: "Potassium in the severe range (UKKA: 6.5 mmol/L or above); creatinine raised",
              rows: [
                { k: "Potassium (K+)", v: "Severely raised (UKKA severe hyperkalaemia: 6.5 mmol/L or above)", abnormal: true },
                { k: "Creatinine", v: "Raised compared with baseline: acute kidney injury", abnormal: true },
                { k: "Urea", v: "Raised", abnormal: true }
              ],
              onReady: function (s) { s.flags.vbgReady = true; }
            });
            return { tone: "info", title: "IV cannula sited; VBG & U&Es sent", text: "VBG running on the point-of-care analyser and U&Es sent to the laboratory (result in ~8 s)." };
          }
        },
        {
          id: "fluid_assess_aki", tab: "C", group: "assess", essential: true,
          label: "Assess fluid status (history of losses, mucous membranes, JVP, chest, oedema)",
          sub: "Decide whether she is hypovolaemic before a fluid challenge",
          keywords: ["fluid", "assessment", "volume", "dehydration", "jvp"],
          guideline: "NICE NG148 (AKI) & RCUK ABCDE",
          rationale: "Diarrhoea and vomiting cause fluid loss, and NICE NG148 highlights dehydration as a risk for AKI. Assessing volume status guides fluid treatment and looks for overload.",
          run: function (st) {
            st.flags.fluidAssessed = true;
            return { tone: "info", title: "Fluid assessment: dry, with ongoing losses", text: "Several days of diarrhoea and vomiting, dry mouth, reduced skin turgor, low JVP, no peripheral oedema and clear chest. BP " + st.obs.sbp + "/" + st.obs.dbp + " mmHg, HR " + st.obs.hr + "/min. Findings fit hypovolaemia." };
          }
        },
        {
          id: "iv_calcium_aki", tab: "C", group: "treat", essential: true,
          label: "Give IV calcium gluconate 10% 30 mL over 10 min (or calcium chloride 10% 10 mL over 5 min) for ECG changes",
          sub: "UKKA 2023: protects the heart; does not lower potassium",
          keywords: ["calcium", "gluconate", "chloride", "membrane"],
          guideline: "UKKA (2023) Guideline 16.2",
          rationale: "UKKA 2023 recommends an equivalent dose (6.8 mmol) of IV calcium for hyperkalaemia with ECG changes: 30 mL 10% calcium gluconate over 10 minutes or 10 mL 10% calcium chloride over 5 minutes. Calcium gluconate is used unless the patient is in cardiac arrest or peri-arrest. Doses need checking against the UKKA July 2026 update by a senior.",
          run: function (st) {
            st.flags.calciumGiven = true;
            st.activeChips.calcium = "IV calcium given";
            return { tone: "good", title: "IV calcium given to protect the heart", text: "IV calcium given for the ECG changes. It protects the heart but does not lower potassium, so shift potassium into cells next and repeat the ECG." };
          }
        },
        {
          id: "iv_insulin_glucose_aki", tab: "C", group: "treat", essential: true,
          label: "Give IV soluble insulin 10 units in 25 g glucose + glucose monitoring",
          sub: "UKKA 2023: severe hyperkalaemia; monitor glucose for 6 hours",
          keywords: ["insulin", "glucose", "dextrose", "shift"],
          guideline: "UKKA (2023) Guidelines 16.3 & 17.2",
          rationale: "UKKA 2023 recommends insulin-glucose (10 units soluble insulin in 25 g glucose) for severe hyperkalaemia (6.5 mmol/L or above), a 10% glucose infusion at 50 mL/hour for 5 hours afterwards if pre-treatment glucose is below 7.0 mmol/L, and blood glucose checks at 0, 30, 60, 90, 120, 180, 240, 300 and 360 minutes. Doses need checking against the UKKA July 2026 update by a senior.",
          run: function (st) {
            st.flags.insulinGlucoseGiven = true;
            st.activeChips.insulin = "IV insulin-glucose (glucose monitoring)";
            return { tone: "good", title: "IV insulin-glucose given; glucose monitoring prescribed", text: "10 units soluble insulin with 25 g glucose given IV. Prescribe blood glucose monitoring at 0, 30, 60, 90, 120, 180, 240, 300 and 360 minutes, and a 10% glucose infusion afterwards if the pre-treatment glucose was below 7.0 mmol/L." };
          }
        },
        {
          id: "neb_salbutamol_aki", tab: "B", group: "treat", essential: true,
          label: "Give nebulised salbutamol 10 to 20 mg as an adjunct",
          sub: "UKKA 2023: adjuvant to insulin-glucose, not monotherapy",
          keywords: ["salbutamol", "nebuliser", "adjunct", "adjuvant"],
          guideline: "UKKA (2023) Guideline 16.4",
          rationale: "UKKA 2023 recommends nebulised salbutamol 10 to 20 mg as adjuvant therapy for severe hyperkalaemia, and recommends that salbutamol is not used as monotherapy.",
          run: function (st) {
            st.flags.salbutamolGiven = true;
            st.activeChips.salb = "Neb salbutamol (adjunct)";
            return { tone: "good", title: "Nebulised salbutamol started as an adjunct", text: "Nebulised salbutamol 10 to 20 mg given as an adjunct to insulin-glucose. It is not a substitute for insulin-glucose." };
          }
        },
        {
          id: "fluid_challenge_aki", tab: "C", group: "treat", essential: true,
          label: "Give an IV fluid challenge & reassess fluid status",
          sub: "Treat hypovolaemia from diarrhoea and vomiting; reassess for overload",
          keywords: ["fluid", "challenge", "bolus", "reassess"],
          guideline: "NICE NG148 (AKI) & NICE CG174 IV fluids",
          rationale: "She is hypovolaemic after diarrhoea and vomiting. Give fluid guided by assessment and reassess after the challenge, checking for signs of fluid overload.",
          run: function (st) {
            st.flags.fluidGiven = true;
            st.activeChips.fluid = "IV fluid challenge";
            return { tone: "good", title: "IV fluid challenge given", text: "Fluid challenge given. Reassess heart rate, BP, JVP, chest and urine output afterwards, and watch for fluid overload." };
          }
        },
        {
          id: "harm_insulin_no_glucose_aki", tab: "C", group: "treat", essential: false, harmful: true,
          label: "Give IV soluble insulin 10 units WITHOUT glucose",
          sub: "Skip glucose to save time",
          keywords: ["insulin alone", "without glucose"],
          guideline: "UKKA (2023) Acute Hyperkalaemia",
          rationale: "Insulin must be given with glucose to avoid hypoglycaemia, which is a serious adverse effect of insulin-glucose (UKKA 2023).",
          run: function (st, ctx) {
            ctx.triggerHarm(st, "IV insulin given without glucose: risk of severe hypoglycaemia.");
            return { tone: "harm", title: "Clinical harm: insulin given without glucose", text: "Always give insulin with glucose for hyperkalaemia and monitor blood glucose afterwards." };
          }
        },
        {
          id: "assess_disability_aki", tab: "D", group: "assess", essential: true,
          label: "Assess Disability (AVPU / GCS & baseline capillary blood glucose)",
          sub: "Baseline glucose before insulin-glucose",
          keywords: ["disability", "glucose", "bm", "gcs"],
          guideline: "RCUK ABCDE & UKKA (2023)",
          rationale: "Check conscious level and a baseline capillary glucose before insulin-glucose; UKKA 2023 uses the pre-treatment glucose to decide on extra glucose afterwards.",
          run: function (st) {
            st.flags.glucoseChecked = true;
            st.measured.acvpu = true;
            return { tone: "info", title: "Disability: Alert (GCS 15), baseline glucose checked", text: "Alert, GCS 15 (E4 V5 M6). Baseline capillary blood glucose recorded before any insulin-glucose." };
          }
        },
        {
          id: "stop_drugs_aki", tab: "E", group: "treat", essential: true,
          label: "Review drug chart: stop ramipril, furosemide & ibuprofen",
          sub: "Stop nephrotoxic and potassium-raising drugs",
          keywords: ["stop", "ramipril", "ace", "furosemide", "diuretic", "ibuprofen", "nsaid", "drug chart"],
          guideline: "NICE NG148 (AKI) & UKKA (2023)",
          rationale: "NICE NG148 lists NSAIDs, ACE inhibitors and diuretics as drugs that can cause or exacerbate kidney injury, and says to consider temporarily stopping ACE inhibitors and ARBs during diarrhoea, vomiting or sepsis until the person has improved and stabilised.",
          run: function (st) {
            st.flags.offendersStopped = true;
            st.measured.temp = true;
            st.activeChips.drugs = "Ramipril, furosemide & ibuprofen stopped";
            return { tone: "good", title: "Ramipril, furosemide and ibuprofen stopped", text: "Ramipril and furosemide withheld and ibuprofen stopped. Ask the patient to avoid over-the-counter NSAIDs. Temperature " + st.obs.temp.toFixed(1) + " °C." };
          }
        },
        {
          id: "catheter_aki", tab: "E", group: "treat", essential: true,
          label: "Insert urinary catheter & start hourly urine output monitoring",
          sub: "NICE NG148: measure urine output; oliguria is below 0.5 mL/kg/hour",
          keywords: ["catheter", "urine", "output", "oliguria", "fluid balance"],
          guideline: "NICE NG148 (AKI)",
          rationale: "NICE NG148 asks for urine output to be measured and defines oliguria as urine output below 0.5 mL/kg/hour; a fall below this for more than 6 hours in adults is one of the criteria for detecting AKI.",
          run: function (st) {
            st.flags.catheterised = true;
            st.activeChips.catheter = "Catheter & hourly urine output";
            return { tone: "good", title: "Catheter inserted; hourly urine output chart started", text: "Urinary catheter inserted and hourly urine output monitoring started, with fluid balance recorded. Compare output with 0.5 mL/kg/hour." };
          }
        },
        {
          id: "stage_aki", tab: "E", group: "assess", essential: true,
          label: "Recognise & stage AKI using NICE NG148 / KDIGO criteria",
          sub: "Creatinine rise and urine output",
          keywords: ["aki", "stage", "kdigo", "creatinine", "staging"],
          guideline: "NICE NG148 (AKI)",
          rationale: "NICE NG148 detects AKI by a rise in serum creatinine of 26 micromol/L or more within 48 hours, a 50% or greater rise known or presumed within the past 7 days, or a fall in urine output to less than 0.5 mL/kg/hour for more than 6 hours in adults, using the (p)RIFLE, AKIN or KDIGO definitions.",
          run: function (st) {
            st.flags.akiStaged = true;
            return { tone: "info", title: "AKI recognised using NICE NG148 / KDIGO criteria", text: "Compare the creatinine with her baseline and review urine output against the NICE NG148 criteria: creatinine rise of 26 micromol/L or more within 48 hours, 50% or greater rise within 7 days, or urine output below 0.5 mL/kg/hour for more than 6 hours. Record the cause: hypovolaemia plus ramipril, furosemide and ibuprofen." };
          }
        },
        {
          id: "urine_dip_aki", tab: "E", group: "investigate", essential: false,
          label: "Urine dipstick (blood, protein, leucocytes, nitrites, glucose)",
          sub: "NICE NG148: dipstick when AKI is suspected",
          keywords: ["dipstick", "urine", "urinalysis"],
          guideline: "NICE NG148 (AKI)",
          rationale: "NICE NG148 recommends urine dipstick testing for blood, protein, leucocytes, nitrites and glucose as soon as AKI is suspected or detected.",
          run: function (st, ctx) {
            st.flags.dipDone = true;
            ctx.scheduleTest(st, {
              id: "aki_dip",
              name: "Urine Dipstick",
              delaySec: 5,
              summary: "No blood or protein to suggest intrinsic renal disease",
              rows: [
                { k: "Blood / Protein", v: "Negative", abnormal: false },
                { k: "Leucocytes / Nitrites", v: "Negative", abnormal: false }
              ]
            });
            return { tone: "info", title: "Urine dipstick sent", text: "Dipstick being checked (result in ~5 s)." };
          }
        },
        {
          id: "repeat_k_aki", tab: "E", group: "investigate", essential: true,
          label: "Repeat potassium, ECG & blood glucose to check response",
          sub: "UKKA 2023: monitor potassium and glucose after treatment",
          keywords: ["repeat", "potassium", "ecg", "glucose", "reassess"],
          guideline: "UKKA (2023) Guideline 17",
          rationale: "UKKA 2023 recommends close potassium monitoring to assess treatment and watch for rebound, suggests checking potassium at least 1, 2, 4, 6 and 24 hours after identification and treatment, and recommends glucose checks for 6 hours after insulin-glucose.",
          run: function (st, ctx) {
            st.flags.reassessed = true;
            var treated = st.flags.insulinGlucoseGiven;
            ctx.scheduleTest(st, {
              id: "aki_repeat",
              name: "Repeat Potassium, ECG & Glucose",
              delaySec: 10,
              summary: treated ? "Potassium falling after insulin-glucose; continue monitoring" : "Potassium still severely raised until insulin-glucose is given",
              rows: [
                { k: "Potassium", v: treated ? "Falling after treatment; keep monitoring for rebound" : "Still severely raised", abnormal: true },
                { k: "ECG", v: st.flags.calciumGiven ? "T waves less tented" : "Tented T waves persist", abnormal: !st.flags.calciumGiven }
              ],
              onReady: function (s) { s.flags.repeatReady = true; }
            });
            return { tone: "info", title: "Repeat potassium, ECG & glucose requested", text: "Checking response to treatment (result in ~10 s)." };
          }
        },
        {
          id: "escalate_aki", tab: "ESC", group: "escalate", essential: true, isSbar: true,
          label: "Escalate via SBAR to Medical Registrar & Renal / Critical Care",
          sub: "Severe hyperkalaemia, and refractory hyperkalaemia may need renal replacement therapy",
          keywords: ["escalate", "sbar", "renal", "critical care", "dialysis"],
          guideline: "UKKA (2023) Guideline 19 & NICE NG148",
          rationale: "UKKA 2023 suggests referring severe hyperkalaemia (6.5 mmol/L or above) to the local renal or critical care team, and recommends critical care referral if the patient fails to respond to initial treatment. NICE NG148 says to refer immediately for renal replacement therapy if hyperkalaemia is not responding to medical management.",
          run: function (st, ctx) {
            st.flags.escalated = true;
            ctx.openSbar();
            return { tone: "good", title: "SBAR escalation opened for Medical Registrar & Renal", text: "Review the SBAR checklist and hand over the potassium, ECG changes, AKI, treatments given and urine output." };
          }
        }
      ],
      debrief: {
        takeaways: [
          "Senior review needed: UKKA published an update to this guideline in July 2026. Doses in this case follow UKKA 2023 and must be checked against the 2026 update by a senior.",
          "UKKA 2023: treat hyperkalaemia in five steps: protect the heart, shift potassium into cells, remove potassium from the body, monitor potassium and glucose, and prevent recurrence.",
          "For hyperkalaemia with ECG changes, give IV calcium (30 mL 10% calcium gluconate over 10 minutes, or 10 mL 10% calcium chloride over 5 minutes). Calcium protects the heart but does not lower potassium.",
          "Shift potassium into cells with insulin-glucose (10 units soluble insulin in 25 g glucose) for severe hyperkalaemia, with nebulised salbutamol 10 to 20 mg as an adjunct, and monitor blood glucose for 6 hours.",
          "NICE NG148: consider temporarily stopping ACE inhibitors and ARBs during diarrhoea and vomiting; NSAIDs and diuretics can also cause or worsen AKI. Measure urine output and recognise AKI with the NG148 / KDIGO criteria.",
          "Refer severe hyperkalaemia to the renal or critical care team, and refer immediately for renal replacement therapy if hyperkalaemia does not respond to medical management."
        ],
        references: [
          "UK Kidney Association (UKKA): Clinical Practice Guideline - Treatment of Acute Hyperkalaemia in Adults (2023). UKKA published an update in July 2026; doses need checking against it by a senior.",
          "NICE NG148: Acute kidney injury: prevention, detection and management (2019, updated 2024)",
          "Resuscitation Council UK: ABCDE Approach & RCP NEWS2 (2017)"
        ]
      }
    }
  ];

  /* =========================================================================
     CPX TYCOON PROFILES: Patient metadata, Posture mechanics & Body-Map Exams
     ========================================================================= */
  var CPX_PROFILES = {
    "urosepsis": {
      stationSec: 600,
      patientMeta: { name: "Mr Arthur Bennett", age: "74M", allergies: "NKDA (confirm chart)", presentation: "Rigors, new confusion & hypotension 6 h post catheter change" },
      initialPosture: "supine",
      optimalPosture: "supine",
      postureGuideline: "NICE NG51 (2024) / NG253 & RCUK ABCDE",
      postureRationale: "Lying flat (or slight head-down / legs raised) preserves cerebral perfusion in hypotensive septic shock (BP 84/50 mmHg).",
      visualCues: { clammy: true, febrile: true, drowsy: true },
      postureEffects: {
        supine: { tone: "good", msg: "Positioned flat: venous return and cerebral perfusion supported in septic shock." },
        upright: { tone: "warn", msg: "Sitting upright in hypotension (SBP < 90 mmHg) drops venous return and worsens dizziness/confusion.", obsDelta: { sbp: -6, hr: 6 } },
        recovery: { tone: "info", msg: "Left lateral recovery position: protects airway if vomiting, though flat supine helps IV access and shock resuscitation." }
      },
      examZones: [
        { id: "airway", side: "left", label: "Airway / Mouth", short: "Airway", durationMs: 1600, abnormal: false, summary: "Patent airway, dry mucous membranes", finding: "Airway patent; speaking in confused sentences with dry lips and tongue. No stridor or secretions.", setsFlag: "airwayChecked" },
        { id: "neck", side: "left", label: "Neck / JVP / Trachea", short: "Neck & JVP", durationMs: 1700, abnormal: true, summary: "Trachea central, JVP not visible (flat)", finding: "Trachea central. JVP is flat / not visible even at 30 degrees, consistent with intravascular volume depletion." },
        { id: "chest", side: "left", label: "Chest / Lungs", short: "Chest", durationMs: 2000, abnormal: true, summary: "Tachypnoeic, clear lung fields", finding: "Tachypnoeic (RR 26/min) with equal air entry bilaterally; no focal consolidation or wheeze (source is urinary, not pulmonary).", setsFlag: "breathingChecked" },
        { id: "heart", side: "right", label: "Heart / Precordium", short: "Heart", durationMs: 1900, abnormal: true, summary: "Tachycardic, S1+S2, no murmurs", finding: "Fast regular heart sounds (HR 122/min), S1 + S2 normal, no added sounds or murmurs." },
        { id: "abdomen", side: "right", label: "Abdomen & Catheter", short: "Abdomen", durationMs: 2100, abnormal: true, summary: "Suprapubic tenderness, turbid urine", finding: "Mild suprapubic tenderness, soft abdomen, no guarding. Urinary catheter in situ with turbid, foul-smelling urine (12 mL in the last hour)." },
        { id: "limbs", side: "right", label: "Limbs / Cap Refill / Skin", short: "Limbs & Skin", durationMs: 1800, abnormal: true, summary: "Warm flushed peripheries, CRT 4 s, rigors", finding: "Clammy, mottled knees, prolonged central capillary refill time (4 seconds), bounding radial pulse, no calf swelling." },
        { id: "neuro", side: "left", label: "Neuro / Pupils / GCS", short: "Neuro & GCS", durationMs: 1800, abnormal: true, summary: "New confusion (ACVPU: C, GCS 14)", finding: "Newly disorientated to time and place (GCS 14: E4 V4 M6). Pupils 3 mm equal and reactive. No focal neurology or meningism." }
      ]
    },
    "acute-asthma": {
      stationSec: 600,
      patientMeta: { name: "Miss Priya Nair", age: "26F", allergies: "NKDA", presentation: "Exhausted, single-word speech, PEFR 140 L/min (31% pred)" },
      initialPosture: "upright",
      optimalPosture: "upright",
      postureGuideline: "BTS / SIGN & NICE NG245 (2024)",
      postureRationale: "Sitting upright leaning forward optimises diaphragmatic excursion and accessory muscle mechanics in life-threatening asthma.",
      visualCues: { laboured: true, hypoxic: true },
      postureEffects: {
        upright: { tone: "good", msg: "Sitting upright leaning forward: maximises accessory muscle use and eases work of breathing.", obsDelta: { spo2: 1 } },
        supine: { tone: "warn", msg: "Lying flat severely worsens dyspnoea and hypoxia in acute severe asthma! Sit her back up immediately.", obsDelta: { spo2: -3, rr: 4 } },
        recovery: { tone: "warn", msg: "Lateral recovery position restricts chest wall expansion while she is alert and fighting to breathe; sit upright." }
      },
      examZones: [
        { id: "airway", side: "left", label: "Airway / Mouth", short: "Airway", durationMs: 1600, abnormal: true, summary: "Patent, single-word speech only", finding: "Airway patent with no stridor or swelling, but severe dyspnoea limits her to single words.", setsFlag: "airwayChecked" },
        { id: "neck", side: "left", label: "Neck / JVP / Trachea", short: "Neck & Trachea", durationMs: 1700, abnormal: true, summary: "Trachea central, marked accessory muscles", finding: "Trachea central (no tension pneumothorax). Marked sternocleidomastoid and supraclavicular indrawing." },
        { id: "chest", side: "left", label: "Chest / Lungs", short: "Chest", durationMs: 2200, abnormal: true, summary: "SILENT CHEST bilaterally (life-threatening)", finding: "Hyperinflated chest with markedly reduced air entry bilaterally and a SILENT CHEST (minimal wheeze due to severe airflow obstruction). PEFR 140 L/min (31% predicted).", setsFlag: "breathingChecked" },
        { id: "heart", side: "right", label: "Heart / Precordium", short: "Heart", durationMs: 1800, abnormal: true, summary: "Sinus tachycardia HR 134/min", finding: "Rapid regular heart sounds (HR 134/min) driven by hypoxia, work of breathing and beta-agonist use. No murmurs." },
        { id: "abdomen", side: "right", label: "Abdomen", short: "Abdomen", durationMs: 1600, abnormal: false, summary: "Soft, non-tender, abdominal paradox check", finding: "Soft and non-tender. Watch closely for inward abdominal movement on inspiration (diaphragmatic fatigue)." },
        { id: "limbs", side: "right", label: "Limbs / Cap Refill / Skin", short: "Limbs & Skin", durationMs: 1700, abnormal: true, summary: "Fine salbutamol tremor, CRT 2 s, sweaty", finding: "Fine bilateral tremor from salbutamol, sweaty palms, CRT 2 seconds, no peripheral cyanosis yet." },
        { id: "neuro", side: "left", label: "Neuro / Pupils / GCS", short: "Neuro & GCS", durationMs: 1700, abnormal: true, summary: "Alert but visibly exhausted (GCS 15)", finding: "Alert (GCS 15) and cooperative, but visibly tiring. Any drowsiness or confusion signals impending respiratory arrest." }
      ]
    },
    "copd-scale2": {
      stationSec: 600,
      patientMeta: { name: "Mr Graham Holt", age: "68M", allergies: "NKDA", presentation: "Known CO2 retainer (NEWS2 Scale 2), SpO2 84%, purulent sputum" },
      initialPosture: "upright",
      optimalPosture: "upright",
      postureGuideline: "NICE NG115 & BTS Oxygen (2017)",
      postureRationale: "Sitting upright eases pursed-lip breathing and diaphragmatic mechanics in acute hypercapnic COPD.",
      visualCues: { laboured: true, hypoxic: true },
      postureEffects: {
        upright: { tone: "good", msg: "Sitting upright: reduces work of breathing and supports pursed-lip exhalation in COPD.", obsDelta: { spo2: 1 } },
        supine: { tone: "warn", msg: "Lying flat increases work of breathing and worsens V/Q mismatch in COPD exacerbation.", obsDelta: { spo2: -2, rr: 3 } },
        recovery: { tone: "info", msg: "Recovery position not needed while alert; sit upright to ease dyspnoea." }
      },
      examZones: [
        { id: "airway", side: "left", label: "Airway / Mouth", short: "Airway", durationMs: 1600, abnormal: true, summary: "Patent, pursed-lip breathing", finding: "Airway patent; speaking in short phrases with pursed-lip breathing and productive cough (green purulent sputum).", setsFlag: "airwayChecked" },
        { id: "neck", side: "left", label: "Neck / JVP / Trachea", short: "Neck & JVP", durationMs: 1700, abnormal: true, summary: "Trachea central, JVP +3 cm, accessory use", finding: "Trachea central. Mildly raised JVP (+3 cm) consistent with cor pulmonale. Active accessory muscle use." },
        { id: "chest", side: "left", label: "Chest / Lungs", short: "Chest", durationMs: 2100, abnormal: true, summary: "Barrel chest, widespread expiratory wheeze", finding: "Hyperinflated barrel chest, prolonged expiratory phase, widespread polyphonic expiratory wheeze and coarse basal crackles. Equal air entry bilaterally.", setsFlag: "breathingChecked" },
        { id: "heart", side: "right", label: "Heart / Precordium", short: "Heart", durationMs: 1800, abnormal: false, summary: "Tachycardic, quiet heart sounds", finding: "Heart sounds muffled by hyperinflated lungs, HR 110/min regular, loud P2." },
        { id: "abdomen", side: "right", label: "Abdomen", short: "Abdomen", durationMs: 1600, abnormal: false, summary: "Soft, non-tender", finding: "Soft, non-tender, liver edge palpable 1 cm below costal margin (pushed down by hyperinflation)." },
        { id: "limbs", side: "right", label: "Limbs / Cap Refill / Skin", short: "Limbs & Skin", durationMs: 1800, abnormal: true, summary: "Warm peripheries, mild ankle oedema, CO2 flap check", finding: "Warm vasodilated hands (CO2 retention), bounding pulse, mild bilateral ankle oedema, CRT 2 s." },
        { id: "neuro", side: "left", label: "Neuro / Pupils / GCS", short: "Neuro & GCS", durationMs: 1800, abnormal: true, summary: "Alert (GCS 15), subtle asterixis (CO2 flap)", finding: "Currently alert (GCS 15), subtle bilateral asterixis (CO2 retention flap). Watch closely for drowsiness if given excess oxygen." }
      ]
    },
    "anaphylaxis": {
      stationSec: 600,
      patientMeta: { name: "Mr Liam O'Connor", age: "32M", allergies: "Penicillin reaction NOW", presentation: "Post IV co-amoxiclav: stridor, wheeze, BP 78/45, urticaria" },
      initialPosture: "upright",
      optimalPosture: "supine",
      postureGuideline: "RCUK Anaphylaxis Guideline (2021)",
      postureRationale: "Lying flat with legs raised restores venous return and prevents sudden empty-ventricle cardiac arrest in distributive shock.",
      visualCues: { rash: true, clammy: true },
      postureEffects: {
        supine: { tone: "good", msg: "Laid flat with legs raised: venous return restored, preventing orthostatic cardiac arrest (RCUK 2021).", obsDelta: { sbp: 8, dbp: 4 }, marksAction: "position_flat" },
        upright: { tone: "warn", msg: "Danger: sitting upright or standing in anaphylactic shock risks sudden empty-ventricle cardiac arrest! Lay flat with legs raised.", obsDelta: { sbp: -8, hr: 8 } },
        recovery: { tone: "info", msg: "Left lateral recovery position is appropriate if vomiting or unconscious, otherwise lie flat with legs raised." }
      },
      examZones: [
        { id: "airway", side: "left", label: "Airway / Mouth", short: "Airway", durationMs: 1700, abnormal: true, summary: "Lip/tongue swelling, hoarse voice, stridor", finding: "Visible lip and tongue angioedema, hoarse voice and audible inspiratory stridor (acute upper airway compromise).", setsFlag: "airwayChecked" },
        { id: "neck", side: "left", label: "Neck / JVP / Trachea", short: "Neck & Trachea", durationMs: 1600, abnormal: true, summary: "Trachea central, soft tissue swelling", finding: "Trachea central, mild anterior neck flushing and tightness. JVP flat." },
        { id: "chest", side: "left", label: "Chest / Lungs", short: "Chest", durationMs: 2000, abnormal: true, summary: "Bilateral expiratory wheeze (bronchospasm)", finding: "Tachypnoeic (RR 28/min) with widespread bilateral expiratory wheeze from histamine-mediated bronchospasm.", setsFlag: "breathingChecked" },
        { id: "heart", side: "right", label: "Heart / Precordium", short: "Heart", durationMs: 1700, abnormal: true, summary: "Severe tachycardia HR 136/min", finding: "Rapid thready pulse (HR 136/min), S1+S2 normal, severe distributive shock." },
        { id: "abdomen", side: "right", label: "Abdomen", short: "Abdomen", durationMs: 1600, abnormal: true, summary: "Mild crampy pain, no guarding", finding: "Mild generalised abdominal cramping and nausea (GI manifestation of anaphylaxis), soft, no peritonism." },
        { id: "limbs", side: "right", label: "Limbs / Cap Refill / Skin", short: "Skin & Rash", durationMs: 1900, abnormal: true, summary: "Widespread urticarial wheals, CRT 4 s", finding: "Widespread raised erythematous urticarial rash across torso and arms, flushed skin, CRT 4 s. IV co-amoxiclav line still attached!" },
        { id: "neuro", side: "left", label: "Neuro / Pupils / GCS", short: "Neuro & GCS", durationMs: 1600, abnormal: true, summary: "Alert, intense light-headedness & doom", finding: "Alert (GCS 15) but intensely anxious, light-headed and feeling of impending doom due to BP 78/45 mmHg." }
      ]
    },
    "dka": {
      stationSec: 600,
      patientMeta: { name: "Miss Hannah Brooks", age: "22F", allergies: "NKDA", presentation: "T1DM, vomiting, Kussmaul breathing, ketones 5.8, pH 7.12" },
      initialPosture: "supine",
      optimalPosture: "supine",
      postureGuideline: "JBDS-IP (2023) DKA & RCUK ABCDE",
      postureRationale: "Lying flat or gently semi-recumbent supports haemodynamics in hypovolaemic DKA (BP 92/58 mmHg) while keeping airway safe if vomiting.",
      visualCues: { laboured: true, clammy: true },
      postureEffects: {
        supine: { tone: "good", msg: "Positioned comfortably supine/semi-recumbent: supports blood pressure during IV fluid resuscitation." },
        upright: { tone: "warn", msg: "Sitting fully upright with BP 92/58 mmHg increases orthostatic dizziness in volume-depleted DKA.", obsDelta: { sbp: -4 } },
        recovery: { tone: "info", msg: "Recovery position helps if vomiting actively, though she is alert (GCS 15) and protecting her airway." }
      },
      examZones: [
        { id: "airway", side: "left", label: "Airway / Mouth", short: "Airway", durationMs: 1600, abnormal: true, summary: "Patent, dry tongue, ketotic breath", finding: "Airway patent; dry cracked lips and tongue (severe dehydration) with pear-drop ketotic odour on breath.", setsFlag: "airwayChecked" },
        { id: "neck", side: "left", label: "Neck / JVP / Trachea", short: "Neck & JVP", durationMs: 1600, abnormal: true, summary: "Trachea central, JVP flat", finding: "Trachea central, JVP not visible (marked intravascular volume depletion)." },
        { id: "chest", side: "left", label: "Chest / Lungs", short: "Chest", durationMs: 1900, abnormal: true, summary: "Deep Kussmaul respiration, clear lungs", finding: "Deep, rapid Kussmaul breathing (RR 30/min) compensating for severe metabolic acidosis. Clear breath sounds bilaterally.", setsFlag: "breathingChecked" },
        { id: "heart", side: "right", label: "Heart / Precordium", short: "Heart", durationMs: 1700, abnormal: true, summary: "Sinus tachycardia HR 124/min", finding: "Tachycardic (HR 124/min), normal heart sounds, no murmurs." },
        { id: "abdomen", side: "right", label: "Abdomen", short: "Abdomen", durationMs: 1900, abnormal: true, summary: "Generalised mild tenderness (DKA), no guarding", finding: "Generalised mild upper abdominal tenderness (common in DKA) with normal bowel sounds and no peritonism. Remember pregnancy test!" },
        { id: "limbs", side: "right", label: "Limbs / Cap Refill / Skin", short: "Limbs & Skin", durationMs: 1700, abnormal: true, summary: "Cool peripheries, CRT 3 s, poor turgor", finding: "Cool hands and feet, CRT 3 seconds, reduced skin turgor. No insulin pump site infection." },
        { id: "neuro", side: "left", label: "Neuro / Pupils / GCS", short: "Neuro & GCS", durationMs: 1700, abnormal: false, summary: "Alert (GCS 15), tired, check BM & ketones", finding: "Alert and orientated (GCS 15), fatigued. Pupils equal and reactive. Immediate capillary glucose and ketones required." }
      ]
    },
    "pulmonary-oedema": {
      stationSec: 600,
      patientMeta: { name: "Mrs Evelyn Carter", age: "76F", allergies: "NKDA", presentation: "HFrEF (EF 30%), pink frothy sputum, SpO2 86%, BP 188/104" },
      initialPosture: "supine",
      optimalPosture: "upright",
      postureGuideline: "NICE CG187 & RCUK ABCDE",
      postureRationale: "Sitting upright with legs over the bed edge immediately lowers venous return (preload) and eases alveolar congestion.",
      visualCues: { laboured: true, hypoxic: true, clammy: true },
      postureEffects: {
        upright: { tone: "good", msg: "Sat upright with legs over the bed edge: preload drops and oxygenation improves immediately!", obsDelta: { spo2: 2, rr: -2 }, marksAction: "sit_upright" },
        supine: { tone: "warn", msg: "Lying flat increases venous return and worsens alveolar flooding in acute pulmonary oedema! Sit upright immediately.", obsDelta: { spo2: -3, rr: 4 } },
        recovery: { tone: "warn", msg: "Lying sideways does not reduce preload enough in acute pulmonary oedema; sit her upright." }
      },
      examZones: [
        { id: "airway", side: "left", label: "Airway / Mouth", short: "Airway", durationMs: 1600, abnormal: true, summary: "Patent, pink frothy sputum", finding: "Airway patent; coughing up pink frothy sputum, speaking in short gasped phrases.", setsFlag: "airwayChecked" },
        { id: "neck", side: "left", label: "Neck / JVP / Trachea", short: "Neck & JVP", durationMs: 1800, abnormal: true, summary: "JVP markedly raised (+7 cm), trachea central", finding: "Trachea central. JVP is markedly elevated (+7 cm above sternal angle) confirming fluid overload." },
        { id: "chest", side: "left", label: "Chest / Lungs", short: "Chest", durationMs: 2100, abnormal: true, summary: "Fine inspiratory crackles to mid-zones", finding: "Widespread bilateral fine inspiratory crepitations extending up to the mid-zones with mild cardiac wheeze. SpO2 86%.", setsFlag: "breathingChecked" },
        { id: "heart", side: "right", label: "Heart / Precordium", short: "Heart", durationMs: 1900, abnormal: true, summary: "Tachycardic, S3 gallop, displaced apex", finding: "Displaced apex beat (6th ICS anterior axillary line), tachycardia (HR 116/min) with an audible third heart sound (S3 gallop)." },
        { id: "abdomen", side: "right", label: "Abdomen", short: "Abdomen", durationMs: 1600, abnormal: false, summary: "Soft, mild hepatomegaly", finding: "Soft, non-tender, mild smooth hepatomegaly from hepatic congestion." },
        { id: "limbs", side: "right", label: "Limbs / Cap Refill / Skin", short: "Limbs & Oedema", durationMs: 1800, abnormal: true, summary: "Bilateral pitting oedema to knees, clammy", finding: "Bilateral pitting ankle and pretibial oedema up to the knees. Cool, clammy peripheries, CRT 3 s." },
        { id: "neuro", side: "left", label: "Neuro / Pupils / GCS", short: "Neuro & GCS", durationMs: 1600, abnormal: true, summary: "Alert, severely distressed & anxious", finding: "Alert (GCS 15) but severely distressed from air hunger. Pupils equal and reactive." }
      ]
    },
    "ugib-shock": {
      stationSec: 600,
      patientMeta: { name: "Mr David Gallagher", age: "58M", allergies: "NKDA", presentation: "Cirrhosis & varices, bright-red haematemesis, BP 82/48, HR 128" },
      initialPosture: "supine",
      optimalPosture: "supine",
      postureGuideline: "NICE CG141 & RCUK ABCDE",
      postureRationale: "Lying flat supports venous return in haemorrhagic shock (with suction immediately ready; roll to left lateral if active vomiting or falling GCS).",
      visualCues: { clammy: true },
      postureEffects: {
        supine: { tone: "good", msg: "Positioned flat: maintains cerebral perfusion in hypovolaemic shock, with Yankauer suction ready." },
        upright: { tone: "warn", msg: "Sitting upright in severe haemorrhagic shock (BP 82/48 mmHg) risks syncope and cardiovascular collapse!", obsDelta: { sbp: -8, hr: 8 } },
        recovery: { tone: "info", msg: "Left lateral position protects against aspiration during active vomiting; keep flat once airway is clear for IV/MHP access." }
      },
      examZones: [
        { id: "airway", side: "left", label: "Airway / Mouth", short: "Airway", durationMs: 1700, abnormal: true, summary: "Patent, fresh blood around mouth", finding: "Airway currently patent, speaking anxiously. Fresh blood staining around lips; high aspiration risk if he vomits again.", setsFlag: "airwayChecked" },
        { id: "neck", side: "left", label: "Neck / JVP / Trachea", short: "Neck & JVP", durationMs: 1600, abnormal: true, summary: "Trachea central, JVP flat", finding: "Trachea central. JVP is flat / invisible, reflecting severe hypovolaemia." },
        { id: "chest", side: "left", label: "Chest / Lungs", short: "Chest", durationMs: 1900, abnormal: false, summary: "Tachypnoeic (RR 24), clear breath sounds", finding: "Tachypnoeic at 24/min; vesicular breath sounds bilaterally with no aspiration crackles.", setsFlag: "breathingChecked" },
        { id: "heart", side: "right", label: "Heart / Precordium", short: "Heart", durationMs: 1700, abnormal: true, summary: "Marked tachycardia HR 128/min, thready", finding: "Rapid thready pulse (HR 128/min), normal S1+S2, no murmurs." },
        { id: "abdomen", side: "right", label: "Abdomen & Liver", short: "Abdomen", durationMs: 2100, abnormal: true, summary: "Ascites, spider naevi, soft non-peritonitic", finding: "Spider naevi on upper chest, mild shifting dullness (ascites), mild epigastric discomfort, no guarding or rigidity." },
        { id: "limbs", side: "right", label: "Limbs / Cap Refill / Skin", short: "Limbs & Skin", durationMs: 1800, abnormal: true, summary: "Pale, cool, clammy, CRT 4 s, palmar erythema", finding: "Marked conjunctival and palmar pallor, palmar erythema, cool clammy hands, CRT 4 seconds." },
        { id: "neuro", side: "left", label: "Neuro / Pupils / GCS", short: "Neuro & GCS", durationMs: 1700, abnormal: false, summary: "Alert (GCS 15), anxious, no asterixis", finding: "Alert and orientated (GCS 15), anxious, no hepatic flap currently. Monitor closely for encephalopathy." }
      ]
    },
    "opioid-toxicity": {
      stationSec: 600,
      patientMeta: { name: "Mrs Margaret Shaw", age: "68F", allergies: "NKDA", presentation: "Day 1 post-laparotomy, CKD 3b, PCA + oxycodone, RR 6, GCS 8" },
      initialPosture: "supine",
      optimalPosture: "recovery",
      postureGuideline: "RCUK ABCDE & TOXBASE",
      postureRationale: "Left lateral recovery position (after airway manoeuvre/adjunct, if spontaneously breathing) protects the airway from tongue obstruction and aspiration in reduced GCS.",
      visualCues: { drowsy: true, hypoxic: true },
      postureEffects: {
        recovery: { tone: "good", msg: "Left lateral recovery position: tongue falls forward, snoring eases and airway is protected against aspiration.", obsDelta: { spo2: 2 } },
        supine: { tone: "warn", msg: "Flat supine in GCS 8 allows the tongue to obstruct the airway (snoring); maintain jaw thrust/NPA or roll to recovery position if breathing spontaneously." },
        upright: { tone: "warn", msg: "Cannot sit upright safely at GCS 8: head flops forward and worsens upper airway obstruction!", obsDelta: { spo2: -2 } }
      },
      examZones: [
        { id: "airway", side: "left", label: "Airway / Mouth", short: "Airway", durationMs: 1700, abnormal: true, summary: "Loud snoring (partial tongue obstruction)", finding: "Loud inspiratory snoring due to reduced pharyngeal tone at GCS 8. Clears immediately with jaw thrust." },
        { id: "neck", side: "left", label: "Neck / JVP / Trachea", short: "Neck & JVP", durationMs: 1600, abnormal: false, summary: "Trachea central, JVP normal", finding: "Trachea central, no neck swelling, JVP normal." },
        { id: "chest", side: "left", label: "Chest / Lungs", short: "Chest", durationMs: 2000, abnormal: true, summary: "Severe bradypnoea (RR 6/min), shallow breaths", finding: "Critically slow, shallow respiratory effort (RR 6/min), SpO2 86% on room air, clear breath sounds bilaterally." },
        { id: "heart", side: "right", label: "Heart / Precordium", short: "Heart", durationMs: 1700, abnormal: false, summary: "HR 58/min regular, normal heart sounds", finding: "Mild sinus bradycardia (HR 58/min), normal S1+S2, BP 102/62 mmHg." },
        { id: "abdomen", side: "right", label: "Abdomen & Wound", short: "Abdomen", durationMs: 1800, abnormal: false, summary: "Clean midline laparotomy dressing", finding: "Day 1 midline laparotomy dressing clean and dry; abdomen soft with mild expected post-op fullness." },
        { id: "limbs", side: "right", label: "Limbs / Cap Refill / Skin", short: "Limbs & IV", durationMs: 1800, abnormal: true, summary: "IV morphine PCA running, CRT 2 s, no patches", finding: "Warm peripheries, CRT 2 s. IV morphine PCA pump connected and running into right forearm; separate 18G cannula on left forearm. No fentanyl patches." },
        { id: "neuro", side: "left", label: "Neuro / Pupils / GCS", short: "Pupils & GCS", durationMs: 1900, abnormal: true, summary: "GCS 8 (ACVPU: P), bilateral 1 mm pinpoint pupils", finding: "Responds only to painful stimulus (GCS 8: E2 V2 M4). Bilateral 1 mm pinpoint pupils (classic opioid toxicity). Check blood glucose immediately!" }
      ]
    },
    "hyperkalaemia-ecg": {
      stationSec: 600,
      patientMeta: { name: "Mr Kenneth Walsh", age: "72M", allergies: "NKDA", presentation: "CKD4/AKI on ramipril & spironolactone, K+ 7.1, tented T waves, wide QRS, HR 44" },
      initialPosture: "upright",
      optimalPosture: "supine",
      postureGuideline: "UKKA (2023) & RCUK ABCDE",
      postureRationale: "Lying flat supine protects cerebral perfusion during severe hyperkalaemic bradycardia (HR 44/min, BP 102/58) and facilitates continuous 12-lead ECG and IV access.",
      visualCues: { clammy: true },
      postureEffects: {
        supine: { tone: "good", msg: "Lying flat supine supports cerebral perfusion during severe bradycardia (HR 44/min) and gives clean access for 12-lead ECG and IV calcium.", obsDelta: { sbp: 4 } },
        upright: { tone: "warn", msg: "Sitting upright with HR 44/min and BP 102/58 risks pre-syncope and cerebral hypoperfusion if arrhythmia worsens.", obsDelta: { sbp: -4 } },
        recovery: { tone: "info", msg: "Alert (GCS 15) and protecting airway; flat supine is preferred for continuous 12-lead ECG and urgent IV calcium." }
      },
      examZones: [
        { id: "airway", side: "left", label: "Airway / Mouth", short: "Airway", durationMs: 1600, abnormal: false, summary: "Patent airway, speaking full sentences", finding: "Airway patent and self-maintained, mucous membranes slightly dry." },
        { id: "neck", side: "left", label: "Neck / JVP / Trachea", short: "Neck & JVP", durationMs: 1600, abnormal: false, summary: "Trachea central, JVP +2 cm", finding: "Trachea central, JVP +2 cm (normal/mildly full in CKD4)." },
        { id: "chest", side: "left", label: "Chest / Lungs", short: "Chest", durationMs: 1800, abnormal: false, summary: "Clear bilaterally, SpO2 96% on air", finding: "Vesicular breath sounds bilaterally, no crackles or wheeze, RR 20/min, SpO2 96% on room air." },
        { id: "heart", side: "right", label: "Heart / Precordium", short: "Heart", durationMs: 2000, abnormal: true, summary: "Marked bradycardia HR 44/min; urgent ECG!", finding: "Slow regular-to-irregular pulse at 44/min, BP 102/58 mmHg, S1+S2 quiet with no murmur. Urgent 12-lead ECG mandatory!" },
        { id: "abdomen", side: "right", label: "Abdomen & Bladder", short: "Abdomen", durationMs: 1700, abnormal: false, summary: "Soft, non-tender, bladder impalpable", finding: "Abdomen soft, non-tender, no suprapubic dullness (confirm with bladder scan for AKI)." },
        { id: "limbs", side: "right", label: "Limbs / Cap Refill / Skin", short: "Limbs & IV", durationMs: 1800, abnormal: true, summary: "CRT 3 s, proximal leg weakness (4/5), mild oedema", finding: "Cool peripheries, CRT 3 s, bilateral proximal lower-limb weakness (4/5) from severe hyperkalaemia, mild ankle oedema. Needs large-bore IV access." },
        { id: "neuro", side: "left", label: "Neuro / Pupils / GCS", short: "Pupils & GCS", durationMs: 1700, abnormal: false, summary: "GCS 15, fatigued; check baseline BM", finding: "Alert and orientated (GCS 15), pupils equal and reactive, fatigued. Check baseline capillary blood glucose before insulin-glucose." }
      ]
    },
    "tension-pneumothorax": {
      stationSec: 600,
      patientMeta: { name: "Mr Callum Reid", age: "34M", allergies: "NKDA", presentation: "Post right subclavian CVC / chest trauma: SpO2 84%, BP 78/48, absent right breath sounds" },
      initialPosture: "supine",
      optimalPosture: "upright",
      postureGuideline: "ATLS 10th ed & BTS (2023)",
      postureRationale: "Semi-upright (30 to 45 deg, once decompression is underway or BP allows) eases severe dyspnoea and exposes the right 4th/5th ICS mid-axillary line cleanly; keep flat if severely hypotensive until decompressed.",
      visualCues: { laboured: true, hypoxic: true, clammy: true },
      postureEffects: {
        upright: { tone: "good", msg: "Semi-upright (30 to 45 deg) eases severe dyspnoea and opens the right 4th/5th ICS mid-axillary line for rapid decompression.", obsDelta: { spo2: 2 } },
        supine: { tone: "info", msg: "Flat supine supports BP during obstructive shock, though semi-upright helps breathing once the chest is decompressed." },
        recovery: { tone: "warn", msg: "Lateral recovery position makes bilateral chest comparison and right pleural decompression harder!", obsDelta: { spo2: -2 } }
      },
      examZones: [
        { id: "airway", side: "left", label: "Airway / Mouth", short: "Airway", durationMs: 1600, abnormal: false, summary: "Patent airway, gasping single words", finding: "Airway patent; severe air hunger, speaking only single words." },
        { id: "neck", side: "left", label: "Neck / JVP / Trachea", short: "Neck & JVP", durationMs: 1900, abnormal: true, summary: "Trachea deviated LEFT, engorged neck veins!", finding: "Trachea visibly deviated to the LEFT and bilateral neck veins markedly distended (obstructive shock from right tension pneumothorax)." },
        { id: "chest", side: "left", label: "Chest / Lungs", short: "Chest", durationMs: 2000, abnormal: true, summary: "RIGHT absent breath sounds & hyper-resonance!", finding: "Right hemithorax: reduced expansion, ABSENT breath sounds and loud hyper-resonance to percussion. Left chest clear. Clinical tension pneumothorax: decompress NOW!" },
        { id: "heart", side: "right", label: "Heart / Precordium", short: "Heart", durationMs: 1800, abnormal: true, summary: "HR 136/min, BP 78/48 (obstructive shock)", finding: "Severe sinus tachycardia (HR 136/min), thready pulse, BP 78/48 mmHg, apex beat displaced laterally to the left." },
        { id: "abdomen", side: "right", label: "Abdomen & Pelvis", short: "Abdomen", durationMs: 1600, abnormal: false, summary: "Soft, non-tender, pelvis stable", finding: "Abdomen soft and non-tender with no guarding; pelvis stable." },
        { id: "limbs", side: "right", label: "Limbs / Cap Refill / Skin", short: "Limbs & IV", durationMs: 1700, abnormal: true, summary: "Clammy peripheries, CRT 4 s, right subclavian CVC", finding: "Cold clammy peripheries, CRT 4 s. Right subclavian CVC in situ with palpable surgical emphysema around dressing; needs left peripheral IV." },
        { id: "neuro", side: "left", label: "Neuro / Pupils / GCS", short: "Pupils & GCS", durationMs: 1600, abnormal: true, summary: "GCS 14, hypoxic agitation", finding: "Very agitated and frightened from acute hypoxia (GCS 14: E4 V4 M6); pupils equal and reactive." }
      ]
    },
    "status-epilepticus": {
      stationSec: 600,
      patientMeta: { name: "Miss Sophie Patel", age: "29F", allergies: "NKDA", presentation: "Active GTC seizure >7 min, cyanosed lips, frothy secretions, jaw clenched" },
      initialPosture: "supine",
      optimalPosture: "recovery",
      postureGuideline: "NICE NG217 & RCUK ABCDE",
      postureRationale: "Left lateral recovery position protects the airway from aspiration of frothy secretions and prevents tongue obstruction during and after the seizure.",
      visualCues: { drowsy: true, hypoxic: true },
      postureEffects: {
        recovery: { tone: "good", msg: "Left lateral recovery position drains frothy secretions safely and protects the airway without forcing the clenched jaw.", obsDelta: { spo2: 2 } },
        supine: { tone: "warn", msg: "Flat supine risks aspiration of frothy saliva and tongue airway obstruction during active status epilepticus!", obsDelta: { spo2: -2 } },
        upright: { tone: "warn", msg: "Cannot sit upright during an active generalised tonic-clonic seizure: high risk of injury and airway obstruction!", obsDelta: { spo2: -3 } }
      },
      examZones: [
        { id: "airway", side: "left", label: "Airway / Mouth", short: "Airway", durationMs: 1800, abnormal: true, summary: "Jaw clenched, frothy saliva, dusky lips", finding: "Jaw tightly clenched with frothy secretions at lips and lateral tongue bite; lips cyanosed. Never force an OPA between teeth!" },
        { id: "neck", side: "left", label: "Neck / JVP / Trachea", short: "Neck & JVP", durationMs: 1600, abnormal: false, summary: "Trachea central, no neck trauma", finding: "Trachea central, no external neck swelling or deformity." },
        { id: "chest", side: "left", label: "Chest / Lungs", short: "Chest", durationMs: 1900, abnormal: true, summary: "Irregular laboured breathing, SpO2 87%", finding: "Irregular, laboured respiratory effort during tonic-clonic spasms, SpO2 87% on room air, coarse transmitted upper airway secretions." },
        { id: "heart", side: "right", label: "Heart / Precordium", short: "Heart", durationMs: 1700, abnormal: true, summary: "HR 134/min sinus tachycardia, BP 152/94", finding: "Marked sympathetic sinus tachycardia (HR 134/min) and hypertension (152/94 mmHg) driven by prolonged seizure activity." },
        { id: "abdomen", side: "right", label: "Abdomen & Pelvis", short: "Abdomen", durationMs: 1600, abnormal: false, summary: "Tense during spasms, no masses", finding: "Abdominal wall taut during convulsion; no obvious trauma or distension. Remember pregnancy test in woman of childbearing potential." },
        { id: "limbs", side: "right", label: "Limbs / Cap Refill / Skin", short: "Limbs & IV", durationMs: 1800, abnormal: true, summary: "Rhythmic GTC jerking, epilepsy wristband, no rash", finding: "Continuous bilateral tonic-clonic limb jerking, CRT 2 s, no non-blanching rash. Medical alert wristband notes epilepsy (lamotrigine)." },
        { id: "neuro", side: "left", label: "Neuro / Pupils / GCS", short: "Pupils & GCS", durationMs: 1800, abnormal: true, summary: "Unresponsive (GCS 3, seizing): check BM!", finding: "Unresponsive in active generalised tonic-clonic status epilepticus (>7 min), eyes deviated upward. Check capillary blood glucose immediately!" }
      ]
    },
    "aki-hyperkalaemia": {
      stationSec: 600,
      patientMeta: { name: "Mrs Jean Porter", age: "78F", allergies: "NKDA", presentation: "Diarrhoea & vomiting, on ramipril, furosemide & ibuprofen, oliguric, severe hyperkalaemia, tented T waves" },
      initialPosture: "supine",
      optimalPosture: "supine",
      postureGuideline: "RCUK ABCDE & UKKA (2023)",
      postureRationale: "Lying supine is suitable for continuous cardiac monitoring, 12-lead ECG, IV access and fluid resuscitation in a dry, hypotensive patient.",
      visualCues: { clammy: false },
      postureEffects: {
        supine: { tone: "good", msg: "Lying supine suits continuous cardiac monitoring, 12-lead ECG and IV access." },
        upright: { tone: "info", msg: "She can sit up if comfortable, but keep her on continuous cardiac monitoring." },
        recovery: { tone: "info", msg: "Alert and protecting her airway; supine is more practical for monitoring and IV access." }
      },
      examZones: [
        { id: "airway", side: "left", label: "Airway / Mouth", short: "Airway", durationMs: 1600, abnormal: false, summary: "Patent airway, speaking full sentences", finding: "Airway patent and self-maintained, dry lips and tongue." },
        { id: "neck", side: "left", label: "Neck / JVP / Trachea", short: "Neck & JVP", durationMs: 1600, abnormal: true, summary: "Trachea central, JVP low", finding: "Trachea central, JVP low, in keeping with fluid loss." },
        { id: "chest", side: "left", label: "Chest / Lungs", short: "Chest", durationMs: 1800, abnormal: false, summary: "Clear bilaterally, no crackles", finding: "Vesicular breath sounds bilaterally, no crackles or wheeze, no signs of pulmonary oedema." },
        { id: "heart", side: "right", label: "Heart / Precordium", short: "Heart", durationMs: 1800, abnormal: true, summary: "Tachycardic, BP low; urgent ECG", finding: "Sinus tachycardia, BP low. Urgent 12-lead ECG needed to look for hyperkalaemic changes." },
        { id: "abdomen", side: "right", label: "Abdomen & Bladder", short: "Abdomen", durationMs: 1700, abnormal: false, summary: "Soft, bladder impalpable", finding: "Abdomen soft, mild generalised tenderness, bladder not palpable." },
        { id: "limbs", side: "right", label: "Limbs / Cap Refill / Skin", short: "Limbs & IV", durationMs: 1800, abnormal: true, summary: "Dry skin, CRT prolonged, no oedema", finding: "Dry skin with reduced turgor, prolonged capillary refill, no ankle oedema." },
        { id: "neuro", side: "left", label: "Neuro / Pupils / GCS", short: "Pupils & GCS", durationMs: 1700, abnormal: false, summary: "GCS 15; check baseline glucose", finding: "Alert and orientated (GCS 15), pupils equal and reactive. Check baseline capillary blood glucose before insulin-glucose." }
      ]
    },
    "postop-laryngospasm": {
      stationSec: 600,
      patientMeta: { name: "Mr Oliver Grant", age: "26M", allergies: "NKDA", presentation: "PACU 4 min post-tonsillectomy: stridor -> silent see-saw chest, SpO2 78%" },
      initialPosture: "supine",
      optimalPosture: "supine",
      postureGuideline: "AoA QRH 3-6 (Laryngospasm)",
      postureRationale: "Supine in the sniffing position allows immediate two-handed jaw thrust with Larson's manoeuvre, tight-fitting 100% O2 CPAP mask seal and BVM/intubation access if suxamethonium is needed.",
      visualCues: { laboured: true, hypoxic: true },
      postureEffects: {
        supine: { tone: "good", msg: "Supine sniffing position gives optimal access for two-handed jaw thrust (Larson's manoeuvre), tight CPAP mask seal and emergency BVM ventilation." },
        upright: { tone: "warn", msg: "Sitting upright makes two-handed jaw thrust, tight Waters CPAP mask seal and emergency airway rescue very difficult!", obsDelta: { spo2: -3 } },
        recovery: { tone: "warn", msg: "Do NOT roll to recovery until complete laryngospasm is broken: supine access is needed for tight-mask CPAP and BVM ventilation!", obsDelta: { spo2: -2 } }
      },
      examZones: [
        { id: "airway", side: "left", label: "Airway / Mouth", short: "Airway", durationMs: 1900, abnormal: true, summary: "Silent complete obstruction, blood-stained secretions!", finding: "High-pitched inspiratory stridor has progressed to silent complete upper airway obstruction! Small blood-stained secretions visible in oropharynx post-tonsillectomy." },
        { id: "neck", side: "left", label: "Neck / JVP / Trachea", short: "Neck & JVP", durationMs: 1800, abnormal: true, summary: "Marked tracheal tug & supraclavicular indrawing", finding: "Pronounced tracheal tug and deep supraclavicular indrawing with every inspiratory effort; trachea central, no neck haematoma." },
        { id: "chest", side: "left", label: "Chest / Lungs", short: "Chest", durationMs: 2000, abnormal: true, summary: "Paradoxical see-saw movement, NO air entry, SpO2 78%!", finding: "Vigorous paradoxical chest-abdomen see-saw movement with virtually absent bilateral air entry! SpO2 78% and falling fast. Complete laryngospasm: 100% O2 CPAP + Larson's NOW!" },
        { id: "heart", side: "right", label: "Heart / Precordium", short: "Heart", durationMs: 1700, abnormal: true, summary: "HR 128/min tachycardia (watch for hypoxic bradycardia)", finding: "Sinus tachycardia at 128/min, BP 146/88 mmHg. If hypoxia is not reversed within seconds, sudden hypoxic bradycardia and arrest will follow." },
        { id: "abdomen", side: "right", label: "Abdomen", short: "Abdomen", durationMs: 1600, abnormal: true, summary: "Paradoxical outward bulge on inspiration", finding: "Abdomen pushes outward while chest draws inward (classic see-saw paradoxical movement of complete upper airway obstruction)." },
        { id: "limbs", side: "right", label: "Limbs / Cap Refill / Skin", short: "Limbs & IV", durationMs: 1700, abnormal: false, summary: "Patent 18G IV in left hand, CRT 2 s", finding: "Patent 18G IV cannula secured in dorsum of left hand (ready for immediate IV propofol / suxamethonium), CRT 2 s, dusky nailbeds." },
        { id: "neuro", side: "left", label: "Neuro / Pupils / GCS", short: "Pupils & GCS", durationMs: 1700, abnormal: true, summary: "GCS 11, hypoxic agitation / light anaesthesia", finding: "Semi-conscious and agitated (GCS 11: E3 V2 M6) in the light excitatory plane of emergence from anaesthesia." }
      ]
    }
  };

  // Enrich all 13 cases with CPX profile metadata and default action guidelines/rationales
  window.A2E_CASES.forEach(function (c) {
    var prof = CPX_PROFILES[c.id];
    if (prof) {
      c.stationSec = prof.stationSec;
      c.patientMeta = prof.patientMeta;
      c.initialPosture = prof.initialPosture;
      c.optimalPosture = prof.optimalPosture;
      c.postureGuideline = prof.postureGuideline;
      c.postureRationale = prof.postureRationale;
      c.visualCues = prof.visualCues;
      c.postureEffects = prof.postureEffects;
      c.examZones = prof.examZones;
    }
    var defaultRef = (c.debrief && c.debrief.references && c.debrief.references[0]) ? c.debrief.references[0].split(":")[0] : "RCUK ABCDE";
    c.actions.forEach(function (a) {
      if (!a.guideline) {
        if (a.id === "full_obs" || a.id === "repeat_obs") a.guideline = "RCP NEWS2 (2017)";
        else if (a.tab === "A" || a.tab === "D" || a.tab === "E") a.guideline = "RCUK ABCDE & " + defaultRef;
        else a.guideline = defaultRef;
      }
      if (!a.rationale) {
        a.rationale = a.sub || a.label;
      }
    });
  });
})();
