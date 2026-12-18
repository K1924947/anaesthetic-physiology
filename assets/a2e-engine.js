/* The Physio Lab: A to E (ABCDE) Acute Assessment Scenarios Engine + Case Registry.
   Data-driven architecture: add new cases to window.A2E_CASES.
   Clinical frameworks: RCUK ABCDE approach, RCP NEWS2 (2017), NICE NG51 (2024 update), BTS Emergency Oxygen, BNF.
   Under senior clinician review. Teaching simulation only, not clinical guidance. */
(function () {
  "use strict";

  var STORAGE_KEY = "physiolab:v1:a2e.completed";

  /* -------------------------------------------------------------------------
     Programmatic RCP NEWS2 (2017) calculator
     ------------------------------------------------------------------------- */
  function scoreRR(rr) {
    if (rr <= 8) return 3;
    if (rr <= 11) return 1;
    if (rr <= 20) return 0;
    if (rr <= 24) return 2;
    return 3;
  }

  function scoreSpO2(spo2, scale, onOxygen) {
    if (scale === 2) {
      if (spo2 <= 83) return 3;
      if (spo2 <= 85) return 2;
      if (spo2 <= 87) return 1;
      if (spo2 <= 92) return 0;
      if (!onOxygen) return 0;
      if (spo2 <= 94) return 1;
      if (spo2 <= 96) return 2;
      return 3;
    }
    if (spo2 <= 91) return 3;
    if (spo2 <= 93) return 2;
    if (spo2 <= 95) return 1;
    return 0;
  }

  function scoreO2(onOxygen) {
    return onOxygen ? 2 : 0;
  }

  function scoreSBP(sbp) {
    if (sbp <= 90) return 3;
    if (sbp <= 100) return 2;
    if (sbp <= 110) return 1;
    if (sbp <= 219) return 0;
    return 3;
  }

  function scoreHR(hr) {
    if (hr <= 40) return 3;
    if (hr <= 50) return 1;
    if (hr <= 90) return 0;
    if (hr <= 110) return 1;
    if (hr <= 130) return 2;
    return 3;
  }

  function scoreACVPU(acvpu) {
    return acvpu === "A" ? 0 : 3;
  }

  function scoreTemp(temp) {
    if (temp <= 35.0) return 3;
    if (temp <= 36.0) return 1;
    if (temp <= 38.0) return 0;
    if (temp <= 39.0) return 1;
    return 2;
  }

  function computeNEWS2(obs, measured) {
    var m = measured || { rr: true, spo2: true, sbp: true, hr: true, acvpu: true, temp: true };
    var scale = obs.spo2Scale || 1;
    var pts = {
      rr: m.rr ? scoreRR(obs.rr) : null,
      spo2: m.spo2 ? scoreSpO2(obs.spo2, scale, obs.onOxygen) : null,
      o2: m.spo2 ? scoreO2(obs.onOxygen) : null,
      sbp: m.sbp ? scoreSBP(obs.sbp) : null,
      hr: m.hr ? scoreHR(obs.hr) : null,
      acvpu: m.acvpu ? scoreACVPU(obs.acvpu) : null,
      temp: m.temp ? scoreTemp(obs.temp) : null
    };

    var keys = ["rr", "spo2", "o2", "sbp", "hr", "acvpu", "temp"];
    var counted = 0;
    var total = 0;
    var maxSingle = 0;
    for (var i = 0; i < keys.length; i++) {
      var v = pts[keys[i]];
      if (v !== null) {
        counted++;
        total += v;
        if (v > maxSingle) maxSingle = v;
      }
    }

    var complete = counted === keys.length;
    var band = "pending";
    var bandLabel = "Incomplete (" + counted + "/7)";
    if (complete) {
      if (total >= 7) {
        band = "high";
        bandLabel = "High risk";
      } else if (total >= 5) {
        band = "medium";
        bandLabel = "Medium risk";
      } else if (maxSingle === 3) {
        band = "low-medium";
        bandLabel = "Low-medium risk";
      } else {
        band = "low";
        bandLabel = "Low risk";
      }
    }

    return {
      total: total,
      counted: counted,
      complete: complete,
      maxSingle: maxSingle,
      breakdown: pts,
      band: band,
      bandLabel: bandLabel
    };
  }

  function calcMAP(sbp, dbp) {
    return Math.round((sbp + 2 * dbp) / 3);
  }

  function fmtTime(sec) {
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* -------------------------------------------------------------------------
     Case Registry: Pilot Case 1 (Red-Flag Sepsis: Urosepsis)
     ------------------------------------------------------------------------- */
  var A2E_CASES = [
    {
      id: "urosepsis-pilot",
      number: 1,
      pilot: true,
      title: "Red-Flag Sepsis (Urosepsis)",
      setting: "Acute Medical Ward · FY2 on-call",
      level: "FY1 / FY2 / Finals",
      summary: "72-year-old man on an acute medical ward, 2 days into an admission with a UTI. The ward nurse calls you because he has become newly confused and is shaking with rigors.",
      handover: "You are the FY2 on call. Nurse handover: Mr Arthur Bennett, 72, admitted 2 days ago with a urinary tract infection on oral trimethoprim. Over the last hour he has become newly confused, rigoring and looks unwell. He has an indwelling urinary catheter and no known drug allergies recorded on the front of the chart, though you have not checked his drug chart yet.",
      initialObs: {
        rr: 26,
        spo2: 91,
        spo2Scale: 1,
        onOxygen: false,
        o2Label: "Room air",
        sbp: 84,
        dbp: 52,
        hr: 118,
        crt: 4,
        acvpu: "C",
        gcs: "14 (E4 V4 M6)",
        temp: 39.1,
        urineMlHr: 15
      },
      tabs: [
        { id: "A", letter: "A", name: "Airway" },
        { id: "B", letter: "B", name: "Breathing" },
        { id: "C", letter: "C", name: "Circulation" },
        { id: "D", letter: "D", name: "Disability" },
        { id: "E", letter: "E", name: "Exposure" },
        { id: "ESC", letter: "Esc", name: "Escalate" }
      ],
      actions: [
        /* --- A: AIRWAY --- */
        {
          id: "assess_airway",
          tab: "A",
          group: "assess",
          label: "Assess airway patency",
          sub: "Talk to patient, look/listen for obstruction",
          keywords: ["a", "airway", "talk", "patent", "stridor", "obstruction", "speak"],
          essential: true,
          run: function (st) {
            return {
              tone: "info",
              title: "Airway patent",
              text: "Mr Bennett is speaking in short, muddled sentences ('Where am I? I'm freezing'). No stridor, no gurgling, no secretions or facial swelling. Airway is patent."
            };
          }
        },
        {
          id: "full_obs",
          tab: "A",
          group: "assess",
          label: "Attach monitor and measure full baseline obs",
          sub: "RR, SpO2, BP, HR, Temp and ACVPU",
          keywords: ["obs", "observations", "vitals", "news", "news2", "monitor", "baseline", "sats", "bp"],
          essential: false,
          run: function (st) {
            st.measured.rr = true;
            st.measured.spo2 = true;
            st.measured.sbp = true;
            st.measured.hr = true;
            st.measured.acvpu = true;
            st.measured.temp = true;
            var n = computeNEWS2(st.obs, st.measured);
            return {
              tone: "crit",
              title: "Baseline observations recorded (NEWS2 " + n.total + " · " + n.bandLabel + ")",
              text: "Monitor attached. RR " + st.obs.rr + "/min, SpO2 " + st.obs.spo2 + "% (" + st.obs.o2Label + "), BP " + st.obs.sbp + "/" + st.obs.dbp + " mmHg (MAP " + calcMAP(st.obs.sbp, st.obs.dbp) + "), HR " + st.obs.hr + "/min, ACVPU " + st.obs.acvpu + ", Temp " + st.obs.temp.toFixed(1) + " °C."
            };
          }
        },

        /* --- B: BREATHING --- */
        {
          id: "assess_breathing",
          tab: "B",
          group: "assess",
          label: "Assess breathing (RR, SpO2, chest exam)",
          sub: "Count RR, check SpO2, trachea and auscultation",
          keywords: ["b", "breathing", "rr", "resp", "spo2", "sats", "chest", "auscultate", "lungs", "trachea"],
          essential: true,
          run: function (st) {
            st.measured.rr = true;
            st.measured.spo2 = true;
            return {
              tone: st.obs.spo2 < 94 ? "crit" : "info",
              title: "Breathing assessment",
              text: "RR " + st.obs.rr + "/min, SpO2 " + st.obs.spo2 + "% on " + st.obs.o2Label + ". Trachea central, equal bilateral chest expansion, vesicular breath sounds throughout, no wheeze or basal crackles."
            };
          }
        },
        {
          id: "o2_nrb",
          tab: "B",
          group: "treat",
          label: "Start high-flow O2 (15 L/min non-rebreathe)",
          sub: "Immediate oxygen for acute hypoxia (SpO2 91%)",
          keywords: ["o2", "oxygen", "nrb", "non-rebreathe", "non rebreathe", "15", "mask", "high flow", "hypoxia"],
          essential: true,
          run: function (st) {
            st.obs.onOxygen = true;
            st.obs.o2Label = "15 L/min NRB";
            st.obs.spo2 = 97;
            if (st.obs.rr > 24) st.obs.rr = 24;
            st.measured.spo2 = true;
            st.measured.rr = true;
            st.activeChips.o2 = "15 L/min non-rebreathe O2";
            st.flags.o2Given = true;
            return {
              tone: "info",
              title: "High-flow oxygen started",
              text: "15 L/min oxygen applied via non-rebreathe mask. SpO2 rises to 97% and RR eases to " + st.obs.rr + "/min. Once stable, titrate to target SpO2 94 to 98% (no known hypercapnic respiratory failure)."
            };
          }
        },
        {
          id: "o2_titrate",
          tab: "B",
          group: "treat",
          label: "Titrate O2 to target SpO2 94 to 98%",
          sub: "Step down from NRB once SpO2 > 94%",
          keywords: ["titrate", "step down", "nasal", "cannulae", "94", "98", "target", "oxygen"],
          essential: false,
          requires: function (st) {
            if (!st.flags.o2Given) return "Start oxygen first before titrating.";
            return null;
          },
          run: function (st) {
            st.obs.onOxygen = true;
            st.obs.o2Label = "4 L/min simple mask";
            st.obs.spo2 = 96;
            st.activeChips.o2 = "4 L/min O2 (target 94-98%)";
            st.flags.o2Titrated = true;
            return {
              tone: "info",
              title: "Oxygen titrated to target",
              text: "Stepped down to 4 L/min via simple face mask. SpO2 holds steadily at 96% within the BTS 94 to 98% target range."
            };
          }
        },
        {
          id: "order_cxr",
          tab: "B",
          group: "investigate",
          label: "Request portable chest X-ray (CXR)",
          sub: "Timed result (~4 s) · screen for pulmonary source",
          keywords: ["cxr", "chest x-ray", "xray", "x-ray", "imaging", "radiograph"],
          essential: false,
          delayMs: 4000,
          result: {
            id: "cxr",
            title: "Portable Chest X-ray (AP erect)",
            summary: "Clear lung fields bilaterally. No focal consolidation, effusion or pneumothorax. Normal cardiomediastinal contour. No obvious chest source of sepsis."
          }
        },
        {
          id: "order_abg",
          tab: "B",
          group: "investigate",
          label: "Take arterial blood gas (ABG)",
          sub: "Timed result (~3 s) · oxygenation, acid-base, lactate",
          keywords: ["abg", "arterial", "blood gas", "pao2", "gas"],
          essential: false,
          delayMs: 3000,
          result: {
            id: "abg",
            title: "Arterial Blood Gas (ABG)",
            rows: [
              { k: "pH", v: "7.32", ref: "7.35-7.45", flag: "LOW" },
              { k: "PaO2", v: "10.8 kPa (on O2)", ref: "10.0-13.3 kPa", flag: "" },
              { k: "PaCO2", v: "3.9 kPa", ref: "4.7-6.0 kPa", flag: "LOW" },
              { k: "HCO3-", v: "16.0 mmol/L", ref: "22-26 mmol/L", flag: "LOW" },
              { k: "Base excess", v: "-8.2 mmol/L", ref: "-2 to +2", flag: "LOW" },
              { k: "Lactate", v: "4.2 mmol/L", ref: "< 2.0 mmol/L", flag: "HIGH" }
            ],
            note: "Partially compensated metabolic acidosis with raised lactate (4.2 mmol/L), consistent with tissue hypoperfusion in sepsis. Note: a VBG is usually faster and less painful if SpO2 is reliable."
          }
        },

        /* --- C: CIRCULATION --- */
        {
          id: "assess_circulation",
          tab: "C",
          group: "assess",
          label: "Assess circulation (HR, BP, CRT, JVP, peripheries)",
          sub: "Check pulse, blood pressure, capillary refill and fluid status",
          keywords: ["c", "circulation", "bp", "blood pressure", "hr", "pulse", "crt", "capillary", "jvp", "oedema", "mottled"],
          essential: true,
          run: function (st) {
            st.measured.sbp = true;
            st.measured.hr = true;
            return {
              tone: st.obs.sbp <= 90 ? "crit" : "info",
              title: "Circulation assessment",
              text: "HR " + st.obs.hr + "/min regular, BP " + st.obs.sbp + "/" + st.obs.dbp + " mmHg (MAP " + calcMAP(st.obs.sbp, st.obs.dbp) + " mmHg), CRT " + st.obs.crt + " s. Peripheries warm-flushed with mottled knees, JVP not raised, no peripheral oedema."
            };
          }
        },
        {
          id: "iv_access",
          tab: "C",
          group: "treat",
          label: "Insert 2x wide-bore IV cannulae",
          sub: "16G/18G peripheral access for fluids and IV antibiotics",
          keywords: ["iv", "cannula", "cannulae", "access", "line", "venflon", "wide bore", "drip"],
          essential: true,
          run: function (st) {
            st.flags.ivAccess = true;
            st.activeChips.iv = "2x wide-bore IV access";
            return {
              tone: "info",
              title: "IV access secured",
              text: "Two 18G peripheral cannulae sited cleanly in the antecubital fossae. Ready for bloods, IV crystalloid bolus and IV antibiotics."
            };
          }
        },
        {
          id: "order_vbg",
          tab: "C",
          group: "investigate",
          label: "Take venous blood gas (VBG) with lactate",
          sub: "Timed result (~2.5 s) · lactate, pH, HCO3-, K+, Na+, glucose",
          keywords: ["vbg", "venous", "lactate", "gas", "ph", "bicarb", "potassium"],
          essential: true,
          delayMs: 2500,
          onStart: function (st) {
            st.flags.lactateSent = true;
          },
          result: {
            id: "vbg",
            title: "Venous Blood Gas (VBG)",
            rows: [
              { k: "pH", v: "7.31", ref: "7.32-7.42 (venous)", flag: "LOW" },
              { k: "pCO2", v: "4.1 kPa", ref: "5.1-6.4 kPa (venous)", flag: "LOW" },
              { k: "HCO3-", v: "16.0 mmol/L", ref: "22-26 mmol/L", flag: "LOW" },
              { k: "Lactate", v: "4.2 mmol/L", ref: "< 2.0 mmol/L", flag: "HIGH" },
              { k: "K+", v: "4.4 mmol/L", ref: "3.5-5.3 mmol/L", flag: "" },
              { k: "Na+", v: "134 mmol/L", ref: "133-146 mmol/L", flag: "" },
              { k: "Glucose", v: "7.5 mmol/L", ref: "4.0-7.8 mmol/L", flag: "" }
            ],
            note: "Lactate 4.2 mmol/L (> 2 mmol/L confirms significant tissue hypoperfusion / red-flag sepsis). Repeat lactate after fluid resuscitation."
          }
        },
        {
          id: "blood_cultures",
          tab: "C",
          group: "investigate",
          label: "Take peripheral blood cultures (2 sets) + routine bloods",
          sub: "Timed result (~3.5 s) · Cultures, FBC, U&E, CRP, LFTs, clotting",
          keywords: ["cultures", "blood cultures", "bc", "bloods", "fbc", "u&e", "ue", "crp", "lft", "clotting", "sepsis"],
          essential: true,
          delayMs: 3500,
          onStart: function (st) {
            st.flags.culturesTaken = true;
            st.activeChips.cultures = "Blood cultures sent";
            if (st.flags.abxGiven) {
              st.flags.abxBeforeCultures = true;
            }
          },
          result: {
            id: "bloods",
            title: "Urgent Ward Bloods & Blood Cultures",
            rows: [
              { k: "Blood cultures (2 sets)", v: "Incubating (sent to micro)", ref: "No growth", flag: "" },
              { k: "WCC", v: "19.4 x10^9/L (Neut 17.2)", ref: "4.0-11.0", flag: "HIGH" },
              { k: "Hb", v: "128 g/L", ref: "130-170 g/L", flag: "LOW" },
              { k: "Platelets", v: "138 x10^9/L", ref: "150-400", flag: "LOW" },
              { k: "Creatinine", v: "168 umol/L (baseline 92)", ref: "59-104", flag: "HIGH" },
              { k: "Urea", v: "12.4 mmol/L", ref: "2.5-7.8", flag: "HIGH" },
              { k: "CRP", v: "214 mg/L", ref: "< 5 mg/L", flag: "HIGH" },
              { k: "Bilirubin / INR", v: "22 umol/L / INR 1.2", ref: "< 21 / 0.9-1.2", flag: "BORDERLINE" }
            ],
            note: "Marked neutrophilia, CRP 214, stage 1 AKI (creatinine 168 vs baseline 92) and mild thrombocytopenia."
          }
        },
        {
          id: "fluid_bolus_1",
          tab: "C",
          group: "treat",
          label: "Give 500 mL balanced crystalloid bolus (< 15 min)",
          sub: "Hartmann's or Plasma-Lyte stat for hypotension / raised lactate",
          keywords: ["fluid", "fluids", "bolus", "500", "crystalloid", "hartmanns", "saline", "ivf", "resus"],
          essential: true,
          requires: function (st) {
            if (!st.flags.ivAccess) return "No IV access yet: insert a wide-bore cannula in C first.";
            return null;
          },
          run: function (st) {
            st.flags.bolus1 = true;
            st.obs.sbp = 98;
            st.obs.dbp = 60;
            st.obs.hr = 108;
            st.obs.crt = 3;
            st.measured.sbp = true;
            st.measured.hr = true;
            st.activeChips.fluids = "500 mL crystalloid bolus given";
            return {
              tone: "info",
              title: "First 500 mL crystalloid bolus running",
              text: "500 mL Hartmann's infused over 10 minutes. BP improves from 84/52 to 98/60 mmHg (MAP 73), HR falls to 108/min, CRT improves to 3 s. Reassess fluid response and chest before deciding on a second bolus."
            };
          }
        },
        {
          id: "fluid_bolus_2",
          tab: "C",
          group: "treat",
          label: "Give second 500 mL crystalloid bolus + check chest",
          sub: "Further bolus after reassessment for ongoing hypoperfusion",
          keywords: ["second", "bolus", "fluid", "fluids", "1000", "another", "crystalloid"],
          essential: false,
          requires: function (st) {
            if (!st.flags.ivAccess) return "No IV access yet: insert a wide-bore cannula in C first.";
            if (!st.flags.bolus1) return "Give and assess the first 500 mL crystalloid bolus before a second bolus.";
            return null;
          },
          run: function (st) {
            st.flags.bolus2 = true;
            st.obs.sbp = 108;
            st.obs.dbp = 66;
            st.obs.hr = 98;
            st.obs.crt = 2.5;
            st.obs.urineMlHr = 30;
            st.measured.sbp = true;
            st.measured.hr = true;
            st.activeChips.fluids = "1000 mL crystalloid given (2x 500 mL)";
            return {
              tone: "info",
              title: "Second 500 mL crystalloid bolus completed",
              text: "Chest remains clear with no crackles. BP rises to 108/66 mmHg (MAP 80), HR 98/min, CRT 2.5 s, urine output picking up to ~30 mL/h. Continue close monitoring; escalate to ITU if hypotension recurs."
            };
          }
        },
        {
          id: "iv_antibiotics",
          tab: "C",
          group: "treat",
          label: "Give IV broad-spectrum antibiotics (per local urosepsis policy)",
          sub: "Within 1 hour for high-risk sepsis (NICE NG51); check allergies",
          keywords: ["abx", "antibiotic", "antibiotics", "tazocin", "piperacillin", "co-amoxiclav", "gentamicin", "sepsis", "iv"],
          essential: true,
          requires: function (st) {
            if (!st.flags.ivAccess) return "No IV access yet: insert a wide-bore cannula in C first.";
            return null;
          },
          run: function (st) {
            st.flags.abxGiven = true;
            st.flags.abxTimeSec = st.elapsedSec;
            if (!st.flags.culturesTaken) {
              st.flags.abxBeforeCultures = true;
            }
            st.activeChips.abx = "IV broad-spectrum antibiotics given";
            var notes = [];
            if (!st.flags.culturesTaken) {
              notes.push("Note: blood cultures had not been taken yet. NICE NG51 advises taking blood cultures before IV antibiotics where possible, provided this does not delay antibiotics beyond 1 hour.");
            }
            if (!st.flags.allergyChecked) {
              notes.push("Reminder: check the drug chart and patient allergy status formally before administering beta-lactams.");
            }
            return {
              tone: notes.length ? "warn" : "info",
              title: "IV broad-spectrum antibiotics administered",
              text: "First dose of IV broad-spectrum antibiotics given per local trust urosepsis guideline (e.g. piperacillin-tazobactam or local equivalent; for senior review against local policy and BNF, checking renal function for dose adjustment)." + (notes.length ? " " + notes.join(" ") : "")
            };
          }
        },
        {
          id: "order_ecg",
          tab: "C",
          group: "investigate",
          label: "Perform 12-lead ECG",
          sub: "Timed result (~3 s) · check rhythm and ischaemia",
          keywords: ["ecg", "12-lead", "12 lead", "rhythm", "sinus", "af", "stemi"],
          essential: false,
          delayMs: 3000,
          result: {
            id: "ecg",
            title: "12-Lead ECG",
            summary: "Sinus tachycardia at 114/min. Normal axis, narrow QRS (92 ms), no acute ST elevation or depression, QTc 428 ms. No arrhythmia."
          }
        },
        {
          id: "furosemide",
          tab: "C",
          group: "treat",
          label: "Give IV furosemide 40 mg for low urine output",
          sub: "Diuretic for oliguria (15 mL/h)",
          keywords: ["furosemide", "diuretic", "frusemide", "urine"],
          essential: false,
          unsafe: true,
          run: function (st) {
            st.flags.gaveUnsafeDiuretic = true;
            return {
              tone: "crit",
              title: "Safety pause: avoid diuretics in septic shock",
              text: "Mr Bennett is hypotensive (septic shock) with a clear chest and no raised JVP. His oliguria (15 mL/h) is pre-renal from hypoperfusion, not fluid overload. Giving IV furosemide worsens hypotension and kidney injury. Resuscitate with IV crystalloids instead."
            };
          }
        },
        {
          id: "oral_abx",
          tab: "C",
          group: "treat",
          label: "Continue oral trimethoprim",
          sub: "Keep current oral UTI antibiotics",
          keywords: ["oral", "trimethoprim", "po", "tablets"],
          essential: false,
          unsafe: true,
          run: function (st) {
            st.flags.continuedOralAbx = true;
            return {
              tone: "crit",
              title: "Insufficient for red-flag sepsis",
              text: "He has deteriorated into high-risk urosepsis despite 2 days of oral trimethoprim. NICE NG51 requires urgent IV broad-spectrum antibiotics within 1 hour."
            };
          }
        },

        /* --- D: DISABILITY --- */
        {
          id: "assess_disability",
          tab: "D",
          group: "assess",
          label: "Assess disability (ACVPU, GCS, pupils)",
          sub: "Neurological screen for new confusion",
          keywords: ["d", "disability", "acvpu", "avpu", "gcs", "pupils", "neuro", "confusion", "delirium"],
          essential: true,
          run: function (st) {
            st.measured.acvpu = true;
            return {
              tone: "crit",
              title: "Disability assessment",
              text: "ACVPU = C (new confusion, scores +3 on NEWS2). GCS 14 (E4 V4 M6). Pupils 3 mm bilaterally, equal and reactive to light. Moving all four limbs equally, no focal neurology or neck stiffness."
            };
          }
        },
        {
          id: "check_bm",
          tab: "D",
          group: "investigate",
          label: "Check capillary blood glucose (BM)",
          sub: "Timed result (~2 s) · rule out hypoglycaemia",
          keywords: ["bm", "glucose", "sugar", "blood glucose", "hypo", "hypoglycaemia", "capillary"],
          essential: true,
          delayMs: 2000,
          result: {
            id: "bm",
            title: "Capillary Blood Glucose (BM)",
            rows: [
              { k: "Capillary glucose", v: "7.4 mmol/L", ref: "4.0-7.8 mmol/L", flag: "" }
            ],
            note: "Normoglycaemic. Hypoglycaemia excluded as a cause of new confusion."
          }
        },
        {
          id: "check_drug_chart",
          tab: "D",
          group: "assess",
          label: "Review drug chart, allergies and notes",
          sub: "Confirm allergy status, baseline renal function, anticoagulants",
          keywords: ["allergy", "allergies", "drug chart", "meds", "medications", "notes", "history", "nkda"],
          essential: false,
          run: function (st) {
            st.flags.allergyChecked = true;
            return {
              tone: "info",
              title: "Drug chart & notes reviewed",
              text: "No known drug allergies (NKDA) confirmed. Regular meds: amlodipine 5 mg OD (hold while hypotensive), atorvastatin 20 mg ON. Baseline creatinine 92 umol/L, no COPD or chronic hypercapnia, Full Escalation status."
            };
          }
        },

        /* --- E: EXPOSURE --- */
        {
          id: "assess_exposure",
          tab: "E",
          group: "assess",
          label: "Full exposure (Temp, abdomen, skin, catheter)",
          sub: "Check temperature, rashes, suprapubic area and catheter output",
          keywords: ["e", "exposure", "temp", "temperature", "fever", "abdo", "abdomen", "rash", "skin", "catheter", "urine"],
          essential: true,
          run: function (st) {
            st.measured.temp = true;
            st.flags.urineChecked = true;
            st.activeChips.urine = "Hourly urine output monitored";
            return {
              tone: "crit",
              title: "Exposure & source examination",
              text: "Temperature " + st.obs.temp.toFixed(1) + " °C. Mild suprapubic tenderness, abdomen otherwise soft with no guarding. No non-blanching rash, cellulitis or bleeding. Indwelling urinary catheter in situ, draining only ~" + st.obs.urineMlHr + " mL/h of dark, cloudy, offensive-smelling urine. Hourly urine output chart started."
            };
          }
        },
        {
          id: "urine_dip_csu",
          tab: "E",
          group: "investigate",
          label: "Check catheter patency + send CSU urine culture",
          sub: "Timed result (~3 s) · check for blockage and send microbiology",
          keywords: ["urine", "dip", "dipstick", "msu", "csu", "catheter", "culture", "micro", "bladder"],
          essential: true,
          delayMs: 3000,
          onStart: function (st) {
            st.flags.urineChecked = true;
            st.activeChips.urine = "Hourly urine output + CSU sent";
          },
          result: {
            id: "urine",
            title: "Catheter Check & Urine (CSU)",
            rows: [
              { k: "Catheter patency", v: "Patent (not kinked/blocked)", ref: "Patent", flag: "" },
              { k: "Urine output", v: "~15 mL/h (oliguria)", ref: ">= 0.5 mL/kg/h", flag: "LOW" },
              { k: "Dipstick / Appearance", v: "Cloudy, Nitrites +, Leucocytes +++", ref: "Clear, negative", flag: "ABNORMAL" },
              { k: "CSU culture", v: "Sent to microbiology", ref: "Pending 24-48 h", flag: "" }
            ],
            note: "Likely catheter-associated urosepsis. Note: routine dipstick alone is unreliable with an indwelling catheter, so a CSU sample for culture is essential. Discuss catheter change with senior once IV antibiotics are started (per local policy)."
          }
        },
        {
          id: "give_paracetamol",
          tab: "E",
          group: "treat",
          label: "Give paracetamol 1 g IV/PO for fever and rigors",
          sub: "Symptomatic relief (does not replace sepsis treatment)",
          keywords: ["paracetamol", "antipyretic", "fever", "rigor", "rigors"],
          essential: false,
          run: function (st) {
            st.obs.temp = 38.3;
            st.measured.temp = true;
            return {
              tone: "info",
              title: "Paracetamol given",
              text: "Paracetamol 1 g prescribed and given for comfort. Rigors ease and temperature trends down to 38.3 °C. Remember antipyretics are for symptom comfort and do not treat the underlying sepsis."
            };
          }
        },

        /* --- ESCALATE & REASSESS --- */
        {
          id: "call_senior",
          tab: "ESC",
          group: "treat",
          label: "Escalate to Medical Registrar (ST3+) / Outreach (SBAR)",
          sub: "Urgent senior clinical review for high-risk sepsis (NEWS2 >= 7)",
          keywords: ["senior", "reg", "registrar", "escalate", "sbar", "outreach", "itu", "icu", "help", "call"],
          essential: true,
          run: function (st) {
            st.flags.seniorCalled = true;
            st.activeChips.senior = "Medical Registrar called (SBAR)";
            var n = computeNEWS2(st.obs, st.measured);
            return {
              tone: "info",
              title: "Medical Registrar contacted via SBAR",
              text: "Registrar: 'Thanks for calling early. Red-flag urosepsis with NEWS2 " + (n.complete ? n.total : "high") + " and lactate 4.2. Make sure O2, blood cultures, IV broad-spectrum antibiotics within the hour and 500 mL crystalloid boluses are underway. I am on my way to review him; if BP drops below 90 systolic after 1 to 2 L of fluid we will call ITU for vasopressors.'"
            };
          }
        },
        {
          id: "reassess_a2e",
          tab: "ESC",
          group: "assess",
          label: "Reassess A to E and repeat full observations",
          sub: "Check response to oxygen and IV fluid resuscitation",
          keywords: ["reassess", "repeat", "obs", "review", "a to e", "abcde", "response"],
          essential: true,
          run: function (st) {
            st.measured.rr = true;
            st.measured.spo2 = true;
            st.measured.sbp = true;
            st.measured.hr = true;
            st.measured.acvpu = true;
            st.measured.temp = true;
            if (st.flags.o2Given || st.flags.bolus1) {
              st.flags.reassessedAfterTx = true;
            }
            var n = computeNEWS2(st.obs, st.measured);
            return {
              tone: n.band === "high" ? "warn" : "info",
              title: "A to E reassessment complete (NEWS2 " + n.total + " · " + n.bandLabel + ")",
              text: "Airway patent. SpO2 " + st.obs.spo2 + "% on " + st.obs.o2Label + ", RR " + st.obs.rr + "/min. BP " + st.obs.sbp + "/" + st.obs.dbp + " mmHg (MAP " + calcMAP(st.obs.sbp, st.obs.dbp) + "), HR " + st.obs.hr + "/min, CRT " + st.obs.crt + " s. ACVPU " + st.obs.acvpu + ", Temp " + st.obs.temp.toFixed(1) + " °C, urine output ~" + st.obs.urineMlHr + " mL/h."
            };
          }
        }
      ],
      hintOrder: [
        { check: function (st) { return !st.done.assess_airway; }, text: "Start systematically at A: assess airway patency before moving on." },
        { check: function (st) { return !st.done.assess_breathing && !st.done.full_obs; }, text: "Move to B: assess breathing (RR, SpO2 and chest exam)." },
        { check: function (st) { return !st.flags.o2Given; }, text: "He is hypoxic (SpO2 91% on room air). Start high-flow oxygen (15 L/min non-rebreathe) before moving on." },
        { check: function (st) { return !st.done.assess_circulation && !st.done.full_obs; }, text: "Assess C: check HR, BP, capillary refill and fluid status." },
        { check: function (st) { return !st.flags.ivAccess; }, text: "He is hypotensive (84/52 mmHg). Site wide-bore IV access now." },
        { check: function (st) { return !st.flags.culturesTaken; }, text: "Take peripheral blood cultures (and routine bloods) before IV antibiotics if it will not delay treatment." },
        { check: function (st) { return !st.flags.lactateSent; }, text: "Send a venous blood gas (VBG) to check lactate and acid-base status." },
        { check: function (st) { return !st.flags.bolus1; }, text: "Give a 500 mL balanced crystalloid bolus over less than 15 minutes for septic shock." },
        { check: function (st) { return !st.flags.abxGiven; }, text: "Give IV broad-spectrum antibiotics within 1 hour per local urosepsis policy (NICE NG51)." },
        { check: function (st) { return !st.done.assess_disability || !st.done.check_bm; }, text: "Do not miss D: assess ACVPU/GCS and check a capillary blood glucose (BM) for new confusion." },
        { check: function (st) { return !st.done.assess_exposure || !st.done.urine_dip_csu; }, text: "Check E: measure temperature, examine abdomen/skin, check catheter patency and monitor hourly urine output." },
        { check: function (st) { return !st.flags.seniorCalled; }, text: "High-risk sepsis (NEWS2 >= 7) needs urgent senior review: escalate to the Medical Registrar using SBAR." },
        { check: function (st) { return !st.flags.reassessedAfterTx; }, text: "Reassess A to E and repeat full observations to confirm response to oxygen and fluids, then finish for debrief." }
      ],
      sepsisChecklist: [
        { label: "High-flow oxygen started for hypoxia (SpO2 91%)", pass: function (st) { return !!st.flags.o2Given; }, detail: "Target SpO2 94 to 98% once stable (BTS Emergency Oxygen)." },
        { label: "Blood cultures taken (ideally before IV antibiotics)", pass: function (st) { return !!st.flags.culturesTaken; }, warn: function (st) { return !!st.flags.abxBeforeCultures; }, detail: "Take peripheral blood cultures before IV antibiotics where this does not delay antibiotics beyond 1 hour (NICE NG51)." },
        { label: "IV broad-spectrum antibiotics given within 1 hour", pass: function (st) { return !!st.flags.abxGiven; }, detail: "High-risk sepsis (NEWS2 >= 7) requires IV broad-spectrum antibiotics within 1 hour per local trust policy." },
        { label: "IV crystalloid bolus (500 mL) given for hypotension / raised lactate", pass: function (st) { return !!st.flags.bolus1; }, detail: "Give 500 mL balanced crystalloid over < 15 min, then reassess before further boluses." },
        { label: "Lactate measured (VBG or ABG)", pass: function (st) { return !!st.flags.lactateSent || !!st.done.order_abg; }, detail: "Lactate 4.2 mmol/L confirms tissue hypoperfusion and guides resuscitation." },
        { label: "Urine output monitored and catheter / source checked", pass: function (st) { return !!st.flags.urineChecked; }, detail: "Oliguria (~15 mL/h) with cloudy urine points to catheter-associated urosepsis; record hourly output and send CSU." },
        { label: "Senior escalation (ST3+ / Medical Registrar / Outreach)", pass: function (st) { return !!st.flags.seniorCalled; }, detail: "NICE NG51 and RCP NEWS2 require urgent senior clinical review for NEWS2 >= 7." },
        { label: "Reassessed A to E after interventions", pass: function (st) { return !!st.flags.reassessedAfterTx; }, detail: "Always repeat observations after oxygen and IV fluid boluses to confirm physiological response." }
      ],
      sources: [
        { name: "Resuscitation Council UK: The ABCDE approach", url: "https://www.resus.org.uk/library/abcde-approach" },
        { name: "Royal College of Physicians: National Early Warning Score (NEWS) 2 (2017)", url: "https://www.rcp.ac.uk/improving-care/resources/national-early-warning-score-news-2/" },
        { name: "NICE NG51: Suspected sepsis: recognition, diagnosis and early management (updated January 2024)", url: "https://www.nice.org.uk/guidance/ng51" },
        { name: "British Thoracic Society (BTS) Guideline for oxygen use in adults in healthcare and emergency settings", url: "https://www.brit-thoracic.org.uk/quality-improvement/guidelines/emergency-oxygen/" },
        { name: "British National Formulary (BNF): Sepsis & urinary-tract infections (check local trust antimicrobial guidelines)", url: "https://bnf.nice.org.uk/" }
      ]
    }
  ];

  /* -------------------------------------------------------------------------
     State & Persistence
     ------------------------------------------------------------------------- */
  function loadCompleted() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); } catch (e) { return {}; }
  }
  function saveCompleted(caseId, summary) {
    try {
      var all = loadCompleted();
      all[caseId] = summary;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    } catch (e) {}
  }

  var rootEl = null;
  var toastEl = null;
  var liveEl = null;
  var toastTimer = null;
  var runSeq = 0;

  var appState = {
    view: "chooser", /* "chooser" | "active" | "debrief" */
    activeCase: null,
    runId: 0,
    activeTab: "A",
    searchQuery: "",
    elapsedSec: 0,
    clockHandle: null,
    timers: [],
    obs: null,
    measured: null,
    done: {},
    pending: {},
    results: [],
    activeChips: {},
    flags: {},
    log: [],
    lastFeedback: null
  };

  function clearRunTimers() {
    if (appState.clockHandle) {
      clearInterval(appState.clockHandle);
      appState.clockHandle = null;
    }
    for (var i = 0; i < appState.timers.length; i++) {
      clearTimeout(appState.timers[i]);
    }
    appState.timers = [];
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
    if (toastEl) toastEl.hidden = true;
  }

  function showToast(msg) {
    if (liveEl) liveEl.textContent = msg;
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.hidden = true;
    }, 3500);
  }

  function addLog(text, kind) {
    appState.log.unshift({
      t: fmtTime(appState.elapsedSec),
      sec: appState.elapsedSec,
      text: text,
      kind: kind || "action"
    });
  }

  function startCase(caseId) {
    var c = null;
    for (var i = 0; i < A2E_CASES.length; i++) {
      if (A2E_CASES[i].id === caseId) { c = A2E_CASES[i]; break; }
    }
    if (!c) return;
    clearRunTimers();
    runSeq++;
    appState.view = "active";
    appState.activeCase = c;
    appState.runId = runSeq;
    appState.activeTab = "A";
    appState.searchQuery = "";
    appState.elapsedSec = 0;
    appState.obs = JSON.parse(JSON.stringify(c.initialObs));
    appState.measured = { rr: false, spo2: false, sbp: false, hr: false, acvpu: false, temp: false };
    appState.done = {};
    appState.pending = {};
    appState.results = [];
    appState.activeChips = {};
    appState.flags = {};
    appState.log = [];
    appState.lastFeedback = {
      tone: "info",
      title: "Scenario started",
      text: "Work systematically through A, B, C, D and E, or type an action into the search box. Measure observations to populate the live NEWS2 monitor."
    };
    addLog("Arrived at bedside for " + c.title + ".", "system");

    appState.clockHandle = setInterval(function () {
      appState.elapsedSec++;
      var ck = document.getElementById("a2eClock");
      if (ck) ck.textContent = fmtTime(appState.elapsedSec);
    }, 1000);

    render();
    if (rootEl) rootEl.scrollIntoView({ behavior: "auto", block: "start" });
  }

  function runAction(actionId) {
    var c = appState.activeCase;
    if (!c || appState.view !== "active") return;
    var act = null;
    for (var i = 0; i < c.actions.length; i++) {
      if (c.actions[i].id === actionId) { act = c.actions[i]; break; }
    }
    if (!act) return;

    if (appState.pending[act.id]) {
      showToast(act.label + " is already pending.");
      return;
    }

    if (act.requires) {
      var reqMsg = act.requires(appState);
      if (reqMsg) {
        appState.lastFeedback = { tone: "warn", title: "Prerequisite needed", text: reqMsg };
        addLog("Attempted: " + act.label + " (" + reqMsg + ")", "warn");
        showToast(reqMsg);
        render();
        return;
      }
    }

    if (act.delayMs && act.result) {
      if (appState.done[act.id]) {
        appState.lastFeedback = { tone: "info", title: act.result.title + " already available", text: "See the Information & Results panel for the report." };
        render();
        return;
      }
      if (act.onStart) act.onStart(appState);
      appState.pending[act.id] = { label: act.result.title, startedAt: appState.elapsedSec };
      addLog("Requested: " + act.label + " (pending).", "investigate");
      appState.lastFeedback = {
        tone: "info",
        title: act.label + " requested",
        text: "Result pending (" + (act.delayMs / 1000).toFixed(1).replace(/.0$/, "") + " s). You can continue assessing and treating while it processes."
      };
      var thisRun = appState.runId;
      var handle = setTimeout(function () {
        if (appState.runId !== thisRun) return;
        delete appState.pending[act.id];
        appState.done[act.id] = appState.elapsedSec;
        appState.results.unshift({
          id: act.result.id,
          title: act.result.title,
          time: fmtTime(appState.elapsedSec),
          rows: act.result.rows || null,
          summary: act.result.summary || null,
          note: act.result.note || null
        });
        addLog("Result back: " + act.result.title + ".", "result");
        showToast("Result ready: " + act.result.title);
        if (appState.view === "active") render();
      }, act.delayMs);
      appState.timers.push(handle);
      render();
      return;
    }

    if (act.run) {
      var res = act.run(appState);
      if (!act.unsafe) {
        appState.done[act.id] = appState.elapsedSec;
      } else {
        appState.done[act.id] = appState.elapsedSec;
      }
      appState.lastFeedback = res;
      addLog(act.label + ": " + res.title, act.unsafe ? "warn" : "action");
      showToast(res.title);
      render();
    }
  }

  function giveHint() {
    var c = appState.activeCase;
    if (!c) return;
    var hintText = "You have covered the key steps. Reassess A to E if needed, then select Finish & debrief to review your performance.";
    for (var i = 0; i < c.hintOrder.length; i++) {
      if (c.hintOrder[i].check(appState)) {
        hintText = c.hintOrder[i].text;
        break;
      }
    }
    appState.lastFeedback = { tone: "warn", title: "Senior hint", text: hintText };
    addLog("Asked senior for a hint.", "hint");
    showToast("Senior hint shown");
    render();
  }

  function finishCase() {
    var c = appState.activeCase;
    if (!c) return;
    clearRunTimers();
    appState.view = "debrief";

    var passed = 0;
    for (var i = 0; i < c.sepsisChecklist.length; i++) {
      if (c.sepsisChecklist[i].pass(appState)) passed++;
    }
    saveCompleted(c.id, {
      passed: passed,
      total: c.sepsisChecklist.length,
      time: fmtTime(appState.elapsedSec),
      at: new Date().toISOString()
    });
    render();
    if (rootEl) rootEl.scrollIntoView({ behavior: "auto", block: "start" });
  }

  /* -------------------------------------------------------------------------
     Renderers
     ------------------------------------------------------------------------- */
  function renderChooser() {
    var completed = loadCompleted();
    var html = [];
    html.push('<div class="a2e-chooser-grid">');
    for (var i = 0; i < A2E_CASES.length; i++) {
      var c = A2E_CASES[i];
      var comp = completed[c.id];
      html.push('<article class="a2e-case-card a2e-case-card--pilot">');
      html.push('<div class="a2e-case-meta">');
      html.push('<span class="a2e-badge a2e-badge--solid-blue">Pilot Case ' + c.number + '</span>');
      html.push('<span class="a2e-badge">' + esc(c.setting) + '</span>');
      html.push('<span class="a2e-badge a2e-badge--orange">Under senior review</span>');
      if (comp) {
        html.push('<span class="a2e-badge a2e-badge--blue">&#10003; Completed (' + comp.passed + '/' + comp.total + ')</span>');
      }
      html.push('</div>');
      html.push('<h2 class="a2e-case-title">' + esc(c.title) + '</h2>');
      html.push('<p class="a2e-case-desc">' + esc(c.summary) + '</p>');
      html.push('<div class="a2e-case-actions">');
      html.push('<button type="button" class="a2e-btn a2e-btn--primary" data-start-case="' + esc(c.id) + '">Start Pilot Case 1</button>');
      html.push('</div>');
      html.push('</article>');
    }

    html.push('<article class="a2e-case-card a2e-case-card--upcoming">');
    html.push('<div class="a2e-case-meta"><span class="a2e-badge">Coming next after pilot review</span></div>');
    html.push('<h2 class="a2e-case-title">More A to E cases in preparation</h2>');
    html.push('<p class="a2e-case-desc">Once this pilot engine and sepsis case are reviewed, the next four acute assessment cases will be added using the same data-driven engine: Acute severe asthma, Anaphylaxis, Acute pulmonary oedema and Diabetic ketoacidosis (DKA).</p>');
    html.push('</article>');
    html.push('</div>');

    html.push('<details class="a2e-about">');
    html.push('<summary><span>How A to E scenarios work</span><span class="a2e-about-kicker">Monitor, search, timed results and debrief</span></summary>');
    html.push('<div class="a2e-about-body">');
    html.push('<ul>');
    html.push('<li><strong>Work systematically (A, B, C, D, E):</strong> treat life-threatening problems as you find them before moving to the next letter.</li>');
    html.push('<li><strong>Live NEWS2 monitor:</strong> observations populate as you measure them and update dynamically when oxygen, fluids or drugs take effect.</li>');
    html.push('<li><strong>Search or use tabs:</strong> type abbreviations like <code>o2</code>, <code>iv</code>, <code>vbg</code>, <code>abx</code>, <code>bm</code> or <code>senior</code> into the search box, or pick actions under the A to E tabs.</li>');
    html.push('<li><strong>Timed investigations:</strong> blood gases, bloods, ECG and imaging take a few seconds to return without blocking your next action.</li>');
    html.push('<li><strong>Structured debrief:</strong> review your A to E sequence, NICE NG51 / Sepsis Six checklist and timestamped log at the end.</li>');
    html.push('</ul>');
    html.push('</div>');
    html.push('</details>');

    return html.join("");
  }

  function vitalTile(key, label, valueHtml, subText, pts, measured) {
    var cls = "a2e-vital";
    var ptsHtml = "";
    if (!measured) {
      return '<div class="' + cls + '"><div class="a2e-vital-k"><span>' + label + '</span></div><div class="a2e-vital-unmeasured">Not measured</div></div>';
    }
    if (pts >= 3) {
      cls += " a2e-vital--crit";
      ptsHtml = '<span class="a2e-vital-pts" aria-label="NEWS2 ' + pts + ' points">!' + " +" + pts + '</span>';
    } else if (pts >= 1) {
      cls += " a2e-vital--warn";
      ptsHtml = '<span class="a2e-vital-pts" aria-label="NEWS2 ' + pts + ' points">&#9650; +' + pts + '</span>';
    } else {
      ptsHtml = '<span class="a2e-vital-pts">+0</span>';
    }
    return '<div class="' + cls + '">' +
      '<div class="a2e-vital-k"><span>' + label + '</span>' + ptsHtml + '</div>' +
      '<div class="a2e-vital-v">' + valueHtml + '</div>' +
      (subText ? '<div class="a2e-vital-sub">' + esc(subText) + '</div>' : '') +
      '</div>';
  }

  function renderMonitor() {
    var obs = appState.obs;
    var m = appState.measured;
    var n = computeNEWS2(obs, m);
    var mapVal = calcMAP(obs.sbp, obs.dbp);
    var spo2CombinedPts = m.spo2 ? (n.breakdown.spo2 + n.breakdown.o2) : 0;

    var html = [];
    html.push('<div class="a2e-monitor" aria-label="Bedside observations and NEWS2 monitor">');
    html.push('<div class="a2e-mon-head">');
    html.push('<span class="a2e-mon-label">Bedside Monitor · NEWS2</span>');
    html.push('<span class="a2e-clock" id="a2eClock" aria-label="Scenario clock">' + fmtTime(appState.elapsedSec) + '</span>');
    html.push('</div>');

    html.push('<div class="a2e-news-row a2e-news-row--' + n.band + '">');
    html.push('<span class="a2e-news-score">' + (n.complete ? ('NEWS2 ' + n.total) : ('NEWS2: ' + n.counted + '/7 obs')) + '</span>');
    html.push('<span class="a2e-news-band a2e-news-band--' + n.band + '">' + esc(n.bandLabel) + '</span>');
    html.push('</div>');

    html.push('<div class="a2e-vitals">');
    html.push(vitalTile("rr", "RR", obs.rr + " /min", "", n.breakdown.rr || 0, m.rr));
    html.push(vitalTile("spo2", "SpO2", obs.spo2 + "%", obs.o2Label + (obs.onOxygen ? " (+2 O2)" : ""), spo2CombinedPts, m.spo2));
    html.push(vitalTile("sbp", "BP", obs.sbp + "/" + obs.dbp, "MAP " + mapVal + " mmHg", n.breakdown.sbp || 0, m.sbp));
    html.push(vitalTile("hr", "HR", obs.hr + " /min", "CRT " + obs.crt + " s", n.breakdown.hr || 0, m.hr));
    html.push(vitalTile("temp", "Temp", obs.temp.toFixed(1) + " °C", "", n.breakdown.temp || 0, m.temp));
    html.push(vitalTile("acvpu", "ACVPU", obs.acvpu, obs.acvpu === "C" ? "New confusion" : "Alert", n.breakdown.acvpu || 0, m.acvpu));
    html.push('</div>');
    html.push('</div>');

    /* Currently active strip */
    html.push('<div class="a2e-active-strip" aria-label="Currently active treatments and pending tests">');
    html.push('<p class="a2e-strip-head">Currently active</p>');
    var chipKeys = Object.keys(appState.activeChips);
    var pendKeys = Object.keys(appState.pending);
    if (!chipKeys.length && !pendKeys.length) {
      html.push('<p class="a2e-empty-note">No active treatments or pending tests yet.</p>');
    } else {
      html.push('<div class="a2e-chips">');
      for (var i = 0; i < chipKeys.length; i++) {
        html.push('<span class="a2e-chip">&#10003; ' + esc(appState.activeChips[chipKeys[i]]) + '</span>');
      }
      for (var j = 0; j < pendKeys.length; j++) {
        html.push('<span class="a2e-chip a2e-chip--pending">&#8987; Pending: ' + esc(appState.pending[pendKeys[j]].label) + '</span>');
      }
      html.push('</div>');
    }
    html.push('</div>');

    return html.join("");
  }

  function renderActionBtn(act, showTabBadge) {
    var isDone = typeof appState.done[act.id] !== "undefined";
    var isPend = !!appState.pending[act.id];
    var cls = "a2e-act-btn" + (isDone ? " a2e-act-btn--done" : "") + (isPend ? " a2e-act-btn--pending" : "");
    var statusHtml = "";
    if (isPend) {
      statusHtml = '<span class="a2e-act-status a2e-act-status--pending">&#8987; Pending</span>';
    } else if (isDone) {
      statusHtml = '<span class="a2e-act-status a2e-act-status--done">&#10003; Done</span>';
    } else if (showTabBadge) {
      statusHtml = '<span class="a2e-badge">' + esc(act.tab) + '</span>';
    }
    return '<button type="button" class="' + cls + '" data-action-id="' + esc(act.id) + '">' +
      '<span class="a2e-act-btn-top"><span>' + esc(act.label) + '</span>' + statusHtml + '</span>' +
      '<span class="a2e-act-btn-sub">' + esc(act.sub) + '</span>' +
      '</button>';
  }

  function matchActions(query) {
    var q = query.trim().toLowerCase();
    if (!q) return [];
    var tokens = q.split(/s+/);
    var c = appState.activeCase;
    var hits = [];
    for (var i = 0; i < c.actions.length; i++) {
      var a = c.actions[i];
      var hay = (a.label + " " + a.sub + " " + a.tab + " " + (a.keywords || []).join(" ")).toLowerCase();
      var ok = true;
      for (var t = 0; t < tokens.length; t++) {
        if (hay.indexOf(tokens[t]) === -1) { ok = false; break; }
      }
      if (ok) hits.push(a);
    }
    return hits;
  }

  function renderActive() {
    var c = appState.activeCase;
    var html = [];

    /* Topbar */
    html.push('<div class="a2e-topbar">');
    html.push('<div class="a2e-topbar-left">');
    html.push('<span class="a2e-badge a2e-badge--blue">Case ' + c.number + '</span>');
    html.push('<h2 class="a2e-topbar-title">' + esc(c.title) + '</h2>');
    html.push('</div>');
    html.push('<div class="a2e-topbar-controls">');
    html.push('<button type="button" class="a2e-btn a2e-btn--sm a2e-btn--orange" data-cmd="hint">Call senior for hint</button>');
    html.push('<button type="button" class="a2e-btn a2e-btn--sm" data-cmd="restart">Restart</button>');
    html.push('<button type="button" class="a2e-btn a2e-btn--sm a2e-btn--primary" data-cmd="finish">Finish &amp; debrief</button>');
    html.push('<button type="button" class="a2e-btn a2e-btn--sm" data-cmd="chooser">All cases</button>');
    html.push('</div>');
    html.push('</div>');

    /* 3-col stage */
    html.push('<div class="a2e-stage">');

    /* Col 1: Sticky monitor */
    html.push('<aside class="a2e-monitor-col">' + renderMonitor() + '</aside>');

    /* Col 2: Main assessment & action workspace */
    html.push('<div class="a2e-main-col">');

    /* Handover + latest feedback */
    html.push('<section class="a2e-panel" aria-labelledby="a2eHandoverH">');
    html.push('<h3 class="a2e-panel-h" id="a2eHandoverH">Handover <span class="a2e-badge">' + esc(c.setting) + '</span></h3>');
    html.push('<p class="a2e-handover">' + esc(c.handover) + '</p>');
    if (appState.lastFeedback) {
      var fb = appState.lastFeedback;
      var fbCls = "a2e-feedback-box" + (fb.tone === "warn" ? " a2e-feedback-box--warn" : fb.tone === "crit" ? " a2e-feedback-box--crit" : "");
      html.push('<div class="' + fbCls + '" style="margin-top:10px" role="status">');
      html.push('<p class="a2e-feedback-title">' + esc(fb.title) + '</p>');
      html.push('<div>' + esc(fb.text) + '</div>');
      html.push('</div>');
    }
    html.push('</section>');

    /* Action search + ABCDE tabs */
    html.push('<section class="a2e-panel" aria-label="Clinical actions">');
    html.push('<div class="a2e-search-wrap" style="margin-bottom:12px">');
    html.push('<label class="a2e-search-label" for="a2eSearchInput">What would you do? (search actions or abbreviations, e.g. o2, iv, vbg, abx, bm, senior)</label>');
    html.push('<input id="a2eSearchInput" class="a2e-search-input" type="search" autocomplete="off" placeholder="Type an action: o2, fluids, cultures, abx, ecg, senior..." value="' + esc(appState.searchQuery) + '">');
    if (appState.searchQuery.trim()) {
      var matches = matchActions(appState.searchQuery);
      html.push('<div class="a2e-search-results">');
      if (!matches.length) {
        html.push('<p class="a2e-empty-note">No matching actions found. Try the A to E tabs below.</p>');
      } else {
        for (var m = 0; m < matches.length; m++) {
          html.push(renderActionBtn(matches[m], true));
        }
      }
      html.push('</div>');
    }
    html.push('</div>');

    /* Tabs */
    html.push('<div class="a2e-tabs" role="tablist" aria-label="ABCDE assessment tabs">');
    for (var t = 0; t < c.tabs.length; t++) {
      var tab = c.tabs[t];
      var sel = appState.activeTab === tab.id ? "true" : "false";
      var tabDoneCount = 0;
      var tabTotal = 0;
      for (var k = 0; k < c.actions.length; k++) {
        if (c.actions[k].tab === tab.id && !c.actions[k].unsafe) {
          tabTotal++;
          if (typeof appState.done[c.actions[k].id] !== "undefined") tabDoneCount++;
        }
      }
      html.push('<button type="button" role="tab" class="a2e-tab" aria-selected="' + sel + '" data-tab-id="' + tab.id + '">');
      html.push('<span class="a2e-tab-letter">' + esc(tab.letter) + '</span>');
      html.push('<span class="a2e-tab-sub">' + esc(tab.name) + '</span>');
      html.push('<span class="a2e-tab-done">' + tabDoneCount + '/' + tabTotal + '</span>');
      html.push('</button>');
    }
    html.push('</div>');

    /* Tab panel actions separated by Assess / Investigate / Treat */
    var groups = [
      { id: "assess", label: "Assess" },
      { id: "investigate", label: "Investigate (timed results)" },
      { id: "treat", label: "Treat / Intervene" }
    ];
    for (var g = 0; g < groups.length; g++) {
      var gActs = [];
      for (var a = 0; a < c.actions.length; a++) {
        if (c.actions[a].tab === appState.activeTab && c.actions[a].group === groups[g].id) {
          gActs.push(c.actions[a]);
        }
      }
      if (!gActs.length) continue;
      html.push('<div class="a2e-act-group">');
      html.push('<h4 class="a2e-act-group-h">' + esc(groups[g].label) + '</h4>');
      html.push('<div class="a2e-act-grid">');
      for (var x = 0; x < gActs.length; x++) {
        html.push(renderActionBtn(gActs[x], false));
      }
      html.push('</div></div>');
    }
    html.push('</section>');
    html.push('</div>');

    /* Col 3: Information / Results & Log */
    html.push('<aside class="a2e-info-col">');
    html.push('<section class="a2e-panel" aria-labelledby="a2eResH">');
    html.push('<h3 class="a2e-panel-h" id="a2eResH">Information &amp; Results <span class="a2e-badge">' + appState.results.length + '</span></h3>');
    var pKeys = Object.keys(appState.pending);
    for (var p = 0; p < pKeys.length; p++) {
      html.push('<div class="a2e-result-card"><div class="a2e-result-head"><h4 class="a2e-result-title">&#8987; ' + esc(appState.pending[pKeys[p]].label) + '</h4><span class="a2e-badge a2e-badge--orange">Pending...</span></div><p class="a2e-empty-note">Processing sample / imaging...</p></div>');
    }
    if (!appState.results.length && !pKeys.length) {
      html.push('<p class="a2e-empty-note">Ordered investigations (VBG, bloods, BM, urine, ECG, CXR) will appear here with UK reference ranges once ready.</p>');
    } else {
      for (var r = 0; r < appState.results.length; r++) {
        var res = appState.results[r];
        html.push('<div class="a2e-result-card">');
        html.push('<div class="a2e-result-head"><h4 class="a2e-result-title">' + esc(res.title) + '</h4><span class="a2e-result-time">' + esc(res.time) + '</span></div>');
        if (res.rows) {
          html.push('<table class="a2e-result-table"><thead><tr><th>Test</th><th>Result</th><th>Ref</th></tr></thead><tbody>');
          for (var rw = 0; rw < res.rows.length; rw++) {
            var row = res.rows[rw];
            var flagHtml = row.flag ? ' <span class="a2e-flag a2e-flag--' + row.flag.toLowerCase() + '">' + esc(row.flag) + '</span>' : '';
            html.push('<tr><td>' + esc(row.k) + '</td><td><strong>' + esc(row.v) + '</strong>' + flagHtml + '</td><td>' + esc(row.ref) + '</td></tr>');
          }
          html.push('</tbody></table>');
        }
        if (res.summary) {
          html.push('<p class="a2e-result-text">' + esc(res.summary) + '</p>');
        }
        if (res.note) {
          html.push('<p class="a2e-result-text" style="margin-top:6px;color:var(--muted)">' + esc(res.note) + '</p>');
        }
        html.push('</div>');
      }
    }
    html.push('</section>');

    /* Action log */
    html.push('<section class="a2e-panel" aria-labelledby="a2eLogH">');
    html.push('<h3 class="a2e-panel-h" id="a2eLogH">Action log</h3>');
    html.push('<ol class="a2e-log-list">');
    for (var l = 0; l < appState.log.length; l++) {
      var item = appState.log[l];
      html.push('<li class="a2e-log-item"><span class="a2e-log-t">' + esc(item.t) + '</span><span>' + esc(item.text) + '</span></li>');
    }
    html.push('</ol>');
    html.push('</section>');

    html.push('</aside>');
    html.push('</div>');

    return html.join("");
  }

  function renderDebrief() {
    var c = appState.activeCase;
    var initNews = computeNEWS2(c.initialObs);
    var finalNews = computeNEWS2(appState.obs);
    var passed = 0;
    for (var i = 0; i < c.sepsisChecklist.length; i++) {
      if (c.sepsisChecklist[i].pass(appState)) passed++;
    }

    var html = [];
    html.push('<div class="a2e-debrief">');

    /* Hero */
    html.push('<section class="a2e-debrief-hero">');
    html.push('<div class="a2e-case-meta" style="margin-bottom:8px">');
    html.push('<span class="a2e-badge a2e-badge--solid-blue">Debrief · Case ' + c.number + '</span>');
    html.push('<span class="a2e-badge">Duration ' + fmtTime(appState.elapsedSec) + '</span>');
    html.push('<span class="a2e-badge a2e-badge--magenta">Initial NEWS2 ' + initNews.total + ' (' + initNews.bandLabel + ')</span>');
    html.push('<span class="a2e-badge a2e-badge--blue">End NEWS2 ' + finalNews.total + ' (' + finalNews.bandLabel + ')</span>');
    html.push('</div>');
    html.push('<h2 class="a2e-case-title">' + esc(c.title) + ': ' + passed + ' / ' + c.sepsisChecklist.length + ' core sepsis steps completed</h2>');
    html.push('<p class="a2e-case-desc" style="margin-top:6px">Mr Bennett presented with catheter-associated urosepsis and septic shock (hypotension, lactate 4.2 mmol/L, new confusion, oliguria, stage 1 AKI). Systematic A to E stabilisation, Sepsis Six delivery within 1 hour and early senior escalation are the priorities.</p>');
    html.push('<div class="a2e-case-actions" style="margin-top:12px">');
    html.push('<button type="button" class="a2e-btn a2e-btn--primary" data-cmd="restart">Try case again</button>');
    html.push('<button type="button" class="a2e-btn" data-cmd="chooser">Back to case list</button>');
    html.push('</div>');
    html.push('</section>');

    html.push('<div class="a2e-debrief-grid">');

    /* Sepsis Six / NICE NG51 Checklist */
    html.push('<section class="a2e-panel">');
    html.push('<h3 class="a2e-panel-h">Sepsis Six / NICE NG51 Checklist</h3>');
    html.push('<ul class="a2e-check-list">');
    for (var s = 0; s < c.sepsisChecklist.length; s++) {
      var chk = c.sepsisChecklist[s];
      var ok = chk.pass(appState);
      var warn = chk.warn && chk.warn(appState);
      var cls = ok ? (warn ? "a2e-check-item a2e-check-item--warn" : "a2e-check-item a2e-check-item--pass") : "a2e-check-item a2e-check-item--miss";
      var mark = ok ? (warn ? "&#9650;" : "&#10003;") : "&#10007;";
      html.push('<li class="' + cls + '"><span class="a2e-check-mark" aria-hidden="true">' + mark + '</span><div><strong>' + esc(chk.label) + '</strong><div style="color:var(--muted);font-size:13px">' + esc(chk.detail) + (warn ? ' (Note: IV antibiotics were given before blood cultures were sent.)' : '') + '</div></div></li>');
    }
    html.push('</ul>');
    html.push('</section>');

    /* Structured A / B / C / D / E performance review */
    html.push('<section class="a2e-panel">');
    html.push('<h3 class="a2e-panel-h">A to E Systematic Review</h3>');
    html.push('<ul class="a2e-check-list">');
    var letters = ["A", "B", "C", "D", "E", "ESC"];
    var letterNames = { A: "A · Airway", B: "B · Breathing", C: "C · Circulation", D: "D · Disability", E: "E · Exposure", ESC: "Escalate & Reassess" };
    for (var li = 0; li < letters.length; li++) {
      var lt = letters[li];
      var ess = [];
      var essDone = [];
      var essMiss = [];
      for (var ai = 0; ai < c.actions.length; ai++) {
        var ac = c.actions[ai];
        if (ac.tab === lt && ac.essential) {
          ess.push(ac);
          if (typeof appState.done[ac.id] !== "undefined") essDone.push(ac.label);
          else essMiss.push(ac.label);
        }
      }
      var allOk = essMiss.length === 0;
      html.push('<li class="a2e-check-item ' + (allOk ? 'a2e-check-item--pass' : 'a2e-check-item--miss') + '">');
      html.push('<span class="a2e-check-mark" aria-hidden="true">' + (allOk ? '&#10003;' : '&#10007;') + '</span>');
      html.push('<div><strong>' + esc(letterNames[lt]) + ' (' + essDone.length + '/' + ess.length + ' key steps)</strong>');
      if (essDone.length) html.push('<div style="font-size:13px">Done: ' + esc(essDone.join("; ")) + '</div>');
      if (essMiss.length) html.push('<div style="font-size:13px;color:var(--ds-magenta)">Missed: ' + esc(essMiss.join("; ")) + '</div>');
      html.push('</div></li>');
    }
    html.push('</ul>');
    html.push('</section>');

    html.push('</div>');

    /* Safety & clinical learning points */
    var points = [];
    if (appState.flags.abxBeforeCultures) {
      points.push({ cls: "warn", text: "Blood cultures vs antibiotics: you gave IV antibiotics before taking blood cultures. NICE NG51 advises taking peripheral blood cultures first where possible, provided this does not delay antibiotics beyond 1 hour." });
    }
    if (appState.flags.gaveUnsafeDiuretic) {
      points.push({ cls: "miss", text: "Avoid diuretics in septic shock: oliguria with hypotension and a clear chest is pre-renal hypoperfusion, not fluid overload." });
    }
    if (appState.flags.continuedOralAbx) {
      points.push({ cls: "miss", text: "Oral antibiotics are inadequate for high-risk sepsis: escalate promptly to IV broad-spectrum therapy." });
    }
    if (!appState.flags.allergyChecked) {
      points.push({ cls: "warn", text: "Allergy check: remember to verify allergies and regular medications (e.g. holding amlodipine during hypotension) on the drug chart." });
    }
    if (appState.flags.o2Given && !appState.flags.o2Titrated) {
      points.push({ cls: "warn", text: "Oxygen titration: starting 15 L/min non-rebreathe for acute hypoxia is right; once SpO2 rises above 94%, step down to target 94 to 98% (BTS Emergency Oxygen)." });
    }
    if (!points.length) {
      points.push({ cls: "pass", text: "No safety guardrail flags triggered. Clean systematic management." });
    }
    html.push('<section class="a2e-panel">');
    html.push('<h3 class="a2e-panel-h">Safety &amp; Clinical Learning Points</h3>');
    html.push('<ul class="a2e-check-list">');
    for (var pi = 0; pi < points.length; pi++) {
      var pt = points[pi];
      html.push('<li class="a2e-check-item a2e-check-item--' + pt.cls + '"><span class="a2e-check-mark" aria-hidden="true">' + (pt.cls === "pass" ? "&#10003;" : pt.cls === "warn" ? "&#9650;" : "!") + '</span><div>' + esc(pt.text) + '</div></li>');
    }
    html.push('</ul>');
    html.push('</section>');

    /* Full timestamped log */
    html.push('<section class="a2e-panel">');
    html.push('<h3 class="a2e-panel-h">Full Timestamped Action Log</h3>');
    html.push('<ol class="a2e-log-list" style="max-height:none">');
    var chrono = appState.log.slice().reverse();
    for (var cl = 0; cl < chrono.length; cl++) {
      html.push('<li class="a2e-log-item"><span class="a2e-log-t">' + esc(chrono[cl].t) + '</span><span>' + esc(chrono[cl].text) + '</span></li>');
    }
    html.push('</ol>');
    html.push('</section>');

    /* Sources */
    html.push('<section class="a2e-panel">');
    html.push('<h3 class="a2e-panel-h">Sources &amp; Senior Review Notice</h3>');
    html.push('<p class="a2e-result-text">This pilot scenario is flagged for senior clinician review (including local antimicrobial policy and renal dose adjustment wording). Follow your trust sepsis protocol and current national guidelines.</p>');
    html.push('<ul class="a2e-sources-list">');
    for (var sr = 0; sr < c.sources.length; sr++) {
      html.push('<li><a href="' + esc(c.sources[sr].url) + '" target="_blank" rel="noopener noreferrer">' + esc(c.sources[sr].name) + '</a></li>');
    }
    html.push('</ul>');
    html.push('</section>');

    html.push('</div>');
    return html.join("");
  }

  function render() {
    if (!rootEl) return;
    var activeId = document.activeElement && document.activeElement.id;
    var selStart = null;
    if (activeId === "a2eSearchInput") {
      try { selStart = document.activeElement.selectionStart; } catch (e) {}
    }

    if (appState.view === "chooser") {
      rootEl.innerHTML = renderChooser();
    } else if (appState.view === "active") {
      rootEl.innerHTML = renderActive();
    } else {
      rootEl.innerHTML = renderDebrief();
    }

    if (activeId === "a2eSearchInput") {
      var inp = document.getElementById("a2eSearchInput");
      if (inp) {
        inp.focus();
        if (selStart !== null) {
          try { inp.setSelectionRange(selStart, selStart); } catch (e) {}
        }
      }
    }
  }

  function bindEvents() {
    rootEl.addEventListener("click", function (e) {
      var startBtn = e.target.closest("[data-start-case]");
      if (startBtn) {
        startCase(startBtn.getAttribute("data-start-case"));
        return;
      }
      var tabBtn = e.target.closest("[data-tab-id]");
      if (tabBtn) {
        appState.activeTab = tabBtn.getAttribute("data-tab-id");
        render();
        return;
      }
      var actBtn = e.target.closest("[data-action-id]");
      if (actBtn) {
        runAction(actBtn.getAttribute("data-action-id"));
        return;
      }
      var cmdBtn = e.target.closest("[data-cmd]");
      if (cmdBtn) {
        var cmd = cmdBtn.getAttribute("data-cmd");
        if (cmd === "hint") giveHint();
        else if (cmd === "restart" && appState.activeCase) startCase(appState.activeCase.id);
        else if (cmd === "finish") finishCase();
        else if (cmd === "chooser") {
          clearRunTimers();
          appState.view = "chooser";
          render();
        }
      }
    });

    rootEl.addEventListener("input", function (e) {
      if (e.target && e.target.id === "a2eSearchInput") {
        appState.searchQuery = e.target.value;
        render();
      }
    });
  }

  function init() {
    rootEl = document.getElementById("a2eApp");
    toastEl = document.getElementById("a2eToast");
    liveEl = document.getElementById("a2eLive");
    if (!rootEl) return;
    bindEvents();
    render();
  }

  window.A2E_CASES = A2E_CASES;
  window.A2EEngine = {
    computeNEWS2: computeNEWS2,
    startCase: startCase,
    getState: function () { return appState; }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
