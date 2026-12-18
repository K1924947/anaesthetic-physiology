/* The Physio Lab: A to E (ABCDE) Scenarios Case Bank (6 UK Acute-Care Cases).
   Clinical frameworks: RCUK ABCDE, RCP NEWS2 (2017), NICE NG51 (2024), BTS/SIGN & NICE NG245,
   BTS Emergency Oxygen (2017), NICE NG115, RCUK 2021 Anaphylaxis, JBDS-IP 2023 DKA, NICE CG187, BNF.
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
          "Always check capillary blood glucose in any acutely confused patient (DE FG: Do not Ever Forget Glucose).",
          "Escalate early to the Medical Registrar and Critical Care Outreach if hypotension or hyperlactataemia persists."
        ],
        references: [
          "NICE NG51 (updated 2024): Suspected sepsis: recognition, diagnosis and early management",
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
              text: "IV co-amoxiclav infusion switched off and giving set disconnected; IV cannula flushed and retained for resuscitation fluids."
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
              text: "0.9% NaCl with KCl 40 mmol/L prescribed for bags 2 onwards (since K+ 4.1 is in the 3.5 to 5.5 mmol/L range). Usual long-acting basal insulin continued. Hourly capillary glucose and ketones ordered, with 10% glucose 125 mL/h ready to run alongside once glucose falls below 14.0 mmol/L."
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
          sub: "Safe as SBP >110 mmHg; offloads preload and afterload rapidly",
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
            return { tone: "info", title: "Disability assessment", text: "ACVPU: A, frightened and breathless but oriented. Capillary glucose 7.4 mmol/L." };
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
          "Immediate acute pulmonary oedema priorities (NICE CG187): sit upright, high-flow O2 (target 94 to 98%), IV loop diuretic (furosemide 40 to 80 mg), and GTN vasodilator (sublingual then IV infusion if SBP > 110 mmHg).",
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
    }
  ];
})();
