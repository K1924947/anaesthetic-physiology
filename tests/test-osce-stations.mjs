import pkg from "/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core/index.js";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const { chromium } = pkg;
const ROOT = process.cwd();
const SHOTS = "/workspace/shots-2026-12-25";
fs.mkdirSync(SHOTS, { recursive: true });

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webmanifest": "application/manifest+json",
  ".json": "application/json"
};

const server = http.createServer((req, res) => {
  const clean = (req.url || "/").split("?")[0].split("#")[0];
  let rel = clean === "/" ? "index.html" : clean.replace(/^\//, "");
  let fp = path.join(ROOT, rel);
  if (!fs.existsSync(fp) && !path.extname(fp) && fs.existsSync(fp + ".html")) fp += ".html";
  if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }
  const ext = path.extname(fp);
  res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
  fs.createReadStream(fp).pipe(res);
});

await new Promise((r) => server.listen(0, "127.0.0.1", r));
const port = server.address().port;
const BASE = "http://127.0.0.1:" + port;

const results = [];
function check(name, ok, extra) {
  results.push({ name, ok });
  console.log((ok ? "PASS" : "FAIL") + " " + name + (ok ? "" : " :: " + JSON.stringify(extra)));
}

/* Static source hygiene & schema checks */
for (const relFile of ["OSCE_Stations.html", "assets/osce.css", "assets/osce-cases.js", "assets/osce-engine.js"]) {
  const raw = fs.readFileSync(path.join(ROOT, relFile), "utf8");
  check("Hygiene " + relFile + ": zero em/en dashes", !/[\u2014\u2013]/.test(raw), relFile);
  check("Hygiene " + relFile + ": zero mcg abbreviation", !/\bmcg\b/i.test(raw), relFile);
}

/* Static 100% checklist-to-intent/exam coverage check across all 15 stations */
{
  const casesSrc = fs.readFileSync(path.join(ROOT, "assets/osce-cases.js"), "utf8");
  const fakeWin = {};
  new Function("window", casesSrc)(fakeWin);
  const stations = fakeWin.OSCE_CASES.STATIONS;
  check("Schema: 15 stations defined in osce-cases.js", stations.length === 15, { count: stations.length });
  const gaps = [];
  for (const s of stations) {
    const coveredIds = new Set([
      ...s.intents.map((i) => i.checklistId),
      ...s.exams.map((e) => e.checklistId)
    ]);
    const missing = s.checklist.filter((c) => !coveredIds.has(c.id)).map((c) => c.id);
    if (missing.length) gaps.push({ id: s.id, missing });
  }
  check("Schema: 100% checklist-to-intent/exam coverage for all 15 stations", gaps.length === 0, gaps);
}

/* Spoken NLU coverage v2: natural UK spoken phrasings (positive) and casual-phrase collision checks (negative).
   Uses the engine's own normaliseText/patternMatches source so contractions, abbreviations and word boundaries match the app. */
{
  const engSrc = fs.readFileSync(path.join(ROOT, "assets/osce-engine.js"), "utf8");
  const sliceEng = (a0, b0) => {
    const a = engSrc.indexOf(a0);
    const b = engSrc.indexOf(b0, a);
    return a >= 0 && b > a ? engSrc.slice(a, b) : "";
  };
  const nluCode = sliceEng("var ABBREV_MAP = [", "var SPEECH_RATES") + "\n" +
    sliceEng("var CONTRACTIONS = [", "function matchIntents") + "\nreturn { normaliseText, patternMatches };";
  const { normaliseText, patternMatches } = new Function(nluCode)();
  const casesSrc = fs.readFileSync(path.join(ROOT, "assets/osce-cases.js"), "utf8");
  const fakeWin = {};
  new Function("window", casesSrc)(fakeWin);
  const byId = Object.fromEntries(fakeWin.OSCE_CASES.STATIONS.map((s) => [s.id, s]));
  const hits = (sid, text) => {
    const norm = normaliseText(text);
    return byId[sid].intents.filter((it) => it.patterns.some((p) => patternMatches(norm, p))).map((it) => it.checklistId);
  };
  const spokenPositive = [
    ["chest-pain-acs","open_id","hello there, my name's Ed, I'm one of the FY2s looking after you"],
    ["chest-pain-acs","open_q","so what's been going on today"],
    ["chest-pain-acs","hpc_site_rad","can you show me where it hurts"],
    ["chest-pain-acs","hpc_site_rad","does it go up into your neck or down your arm"],
    ["chest-pain-acs","hpc_onset","when did this all kick off"],
    ["chest-pain-acs","hpc_char_sev","can you describe what the pain feels like"],
    ["chest-pain-acs","hpc_assoc","have you been feeling sweaty or sick with it"],
    ["chest-pain-acs","hpc_exac","does anything make it better or worse"],
    ["chest-pain-acs","rf_dissection","did it feel like something tearing through to your back"],
    ["chest-pain-acs","rf_pe","have you noticed any swelling in your calves"],
    ["chest-pain-acs","ice_ideas","do you have any thoughts about what might be causing it"],
    ["chest-pain-acs","ice_concerns","what are you most worried about"],
    ["chest-pain-acs","ice_exp","what were you hoping we could do for you today"],
    ["chest-pain-acs","bg_pmh","do you have any ongoing health problems"],
    ["chest-pain-acs","bg_dhx_allergy","are you on any regular meds"],
    ["chest-pain-acs","bg_fhx","has anyone in your family had heart trouble"],
    ["chest-pain-acs","bg_shx","do you smoke or drink at all"],
    ["chest-pain-acs","plan_safety","if the pain comes back, press your buzzer and let a nurse know"],
    ["asthma-review","open_q","how's your breathing been lately"],
    ["asthma-review","hpc_nocturnal","does it wake you up at night"],
    ["asthma-review","hpc_inhalers","how often are you getting through your blue inhaler"],
    ["asthma-review","hpc_triggers","is there anything that sets it off, like pets or pollen"],
    ["asthma-review","rf_admissions","have you ever ended up in hospital because of your asthma"],
    ["asthma-review","rf_other","have you been coughing anything up"],
    ["asthma-review","ice_concerns","is there anything you're worried about with the inhalers"],
    ["asthma-review","bg_shx_fhx","does anyone at home smoke"],
    ["asthma-review","plan_safety","if you're struggling to speak in full sentences, call 999"],
    ["thunderclap-headache","open_q","can you tell me what happened with your headache"],
    ["thunderclap-headache","hpc_thunderclap","how quickly did it reach its worst"],
    ["thunderclap-headache","hpc_meningism","does bright light bother your eyes"],
    ["thunderclap-headache","hpc_meningism","is your neck feeling stiff"],
    ["thunderclap-headache","rf_neuro","have you had any funny turns or blackouts"],
    ["thunderclap-headache","rf_neuro","any pins and needles or weakness anywhere"],
    ["thunderclap-headache","rf_inf_trauma","have you banged your head recently"],
    ["thunderclap-headache","ice_concerns","what's worrying you most about this"],
    ["thunderclap-headache","bg_fhx_shx","does anyone in the family have aneurysms"],
    ["preop-assessment","hpc_prev_anaes","have you had a general anaesthetic before"],
    ["preop-assessment","hpc_prev_anaes","were you sick after your last operation"],
    ["preop-assessment","hpc_osa","does anyone tell you that you snore"],
    ["preop-assessment","hpc_airway_reflux","any loose teeth or caps"],
    ["preop-assessment","hpc_airway_reflux","do you get heartburn or bring food back up"],
    ["preop-assessment","hpc_functional","can you manage a flight of stairs without stopping"],
    ["preop-assessment","rf_mh","has anyone in your family had a bad reaction to an anaesthetic"],
    ["preop-assessment","rf_cardiac","do you ever get chest pain or palpitations"],
    ["preop-assessment","ice_concerns","is there anything about the anaesthetic that's making you anxious"],
    ["preop-assessment","bg_allergies","are you allergic to anything, like latex"],
    ["preop-assessment","plan_fasting","you'll need to stop eating six hours before and can have water up to two hours before"],
    ["palpitations-thyroid","open_q","tell me about these episodes you've been having"],
    ["palpitations-thyroid","hpc_palp","does it feel regular or all over the place"],
    ["palpitations-thyroid","hpc_palp","can you tap out the rhythm for me on the table"],
    ["palpitations-thyroid","hpc_thyroid","have you lost any weight without trying"],
    ["palpitations-thyroid","hpc_thyroid","do you feel hot when everyone else is fine"],
    ["palpitations-thyroid","hpc_bowel_periods","have your periods changed at all"],
    ["palpitations-thyroid","hpc_bowel_periods","have your bowels been opening more than usual"],
    ["palpitations-thyroid","rf_cardiac","have you blacked out or felt faint with them"],
    ["palpitations-thyroid","rf_eye_neck","have you noticed your eyes looking bulgy or gritty"],
    ["palpitations-thyroid","bg_fhx_shx","how much coffee or energy drinks do you have"],
    ["palpitations-thyroid","plan_safety","if you get a sore throat or mouth ulcers on carbimazole, see a doctor urgently"],
    ["spinal-consent-cs","open_id","hello, I'm Ed, one of the anaesthetic doctors, can I confirm your name and date of birth"],
    ["spinal-consent-cs","ice_worries","what are you most worried about with the spinal"],
    ["spinal-consent-cs","ice_worries","what do you already know about having a spinal"],
    ["spinal-consent-cs","hpc_procedure","I'll ask you to sit up and curl your back like an angry cat"],
    ["spinal-consent-cs","hpc_procedure","we numb the skin first with some local"],
    ["spinal-consent-cs","hpc_sensation","you'll still feel pushing and pulling but it shouldn't be sharp"],
    ["spinal-consent-cs","hpc_sensation","your legs will feel heavy and warm"],
    ["spinal-consent-cs","hpc_benefits","you get to stay awake and meet your baby straight away"],
    ["spinal-consent-cs","hpc_benefits","your partner can be in the room with you"],
    ["spinal-consent-cs","plan_alternatives","if the spinal doesn't work well enough we can top it up or go to sleep"],
    ["spinal-consent-cs","plan_alternatives","the other option would be a general anaesthetic"],
    ["spinal-consent-cs","rf_common_risks","your blood pressure can drop, which happens to about one in five"],
    ["spinal-consent-cs","rf_common_risks","some people feel shivery or itchy"],
    ["spinal-consent-cs","rf_pdph","there's a small chance of a headache afterwards, about one in a hundred"],
    ["spinal-consent-cs","rf_rare_nerve","permanent nerve damage is very rare"],
    ["spinal-consent-cs","bg_meds_allergies","are you on any blood thinners or injections like heparin"],
    ["spinal-consent-cs","bg_prev_fasting","have you had a spinal or an epidural before"],
    ["spinal-consent-cs","bg_prev_fasting","have you had anything to eat or drink today"],
    ["spinal-consent-cs","plan_understand_leaflet","does that all make sense, and do you have any questions for me"],
    ["spinal-consent-cs","plan_understand_leaflet","are you happy to go ahead with the spinal"],
    ["delirium-collateral","open_id","hello, are you Margaret's daughter? I'm Ed, one of the ward doctors"],
    ["delirium-collateral","hpc_onset","when did you first notice she wasn't herself"],
    ["delirium-collateral","hpc_onset","is she better at some times of day and worse at others"],
    ["delirium-collateral","hpc_baseline","what's she normally like at home"],
    ["delirium-collateral","hpc_baseline","does she manage her own shopping and cooking"],
    ["delirium-collateral","hpc_meds_pinch","has the GP started her on anything new recently"],
    ["delirium-collateral","hpc_pinch_causes","has she been going to the toilet more, or complaining of burning"],
    ["delirium-collateral","hpc_pinch_causes","has she been drinking enough"],
    ["delirium-collateral","hpc_pinch_causes","has she been opening her bowels"],
    ["delirium-collateral","rf_neuro_fall","has she had any falls"],
    ["delirium-collateral","rf_neuro_fall","has she been seeing things that aren't there"],
    ["delirium-collateral","rf_alcohol","how much does she drink, does she like a whisky"],
    ["delirium-collateral","ice_concerns","what do you think is going on with her"],
    ["delirium-collateral","ice_concerns","are you worried this might be dementia"],
    ["delirium-collateral","bg_pmh_sensory","does she wear glasses or a hearing aid"],
    ["delirium-collateral","plan_delirium_dx","this looks like delirium, which is an acute confusion, not dementia"],
    ["delirium-collateral","plan_mgmt_nonpharm","we'll stop the oxybutynin, give fluids and make sure she has her glasses"],
    ["heart-failure-spikes","open_setting","would you like anyone with you while we talk"],
    ["heart-failure-spikes","open_setting","are you comfortable there"],
    ["heart-failure-spikes","hpc_perception","what did the doctors tell you so far"],
    ["heart-failure-spikes","hpc_perception","what's your understanding of why you had the scan"],
    ["heart-failure-spikes","hpc_invitation","would you like me to go through what the scan showed"],
    ["heart-failure-spikes","hpc_invitation","how much would you like to know"],
    ["heart-failure-spikes","hpc_warning_dx","I'm afraid the scan wasn't completely normal"],
    ["heart-failure-spikes","ice_plain_meaning","it means your heart is pumping less strongly than it should"],
    ["heart-failure-spikes","ice_empathy","I can see that's a lot to take in, take your time"],
    ["heart-failure-spikes","hpc_symptoms","how many pillows do you sleep on"],
    ["heart-failure-spikes","hpc_symptoms","have your ankles been swelling up"],
    ["heart-failure-spikes","bg_meds_shx","what tablets are you on at the moment"],
    ["heart-failure-spikes","plan_pillars","there are four main tablets we use for this"],
    ["heart-failure-spikes","plan_rehab_weight","we'd like you to weigh yourself every morning"],
    ["heart-failure-spikes","rf_safetynet","if you suddenly become much more breathless, call 999"],
    ["postop-dvt-pe","hpc_chest","tell me about the pain in your chest"],
    ["postop-dvt-pe","hpc_chest","is it worse when you take a deep breath in"],
    ["postop-dvt-pe","hpc_calf","is your calf swollen or sore to touch"],
    ["postop-dvt-pe","hpc_vte_risk","have you been up and about since the operation"],
    ["postop-dvt-pe","hpc_vte_risk","were you wearing those tight stockings"],
    ["postop-dvt-pe","rf_pe_flags","have you coughed up any blood"],
    ["postop-dvt-pe","rf_pe_flags","have you felt faint or passed out"],
    ["postop-dvt-pe","rf_bleeding","have you had any bleeding from the wound or anywhere else"],
    ["postop-dvt-pe","bg_meds_fhx","have you ever had a clot in your leg or lung"],
    ["postop-dvt-pe","bg_meds_fhx","does anyone in your family get clots"],
    ["postop-dvt-pe","ice_concerns","what do you think is causing this"],
    ["postop-dvt-pe","plan_ctpa_wells","I'm worried there might be a clot on the lung, so we'll do a special CT scan"],
    ["postop-dvt-pe","plan_anticoag_o2","we'll start you on a blood thinner and give you some oxygen"],
    ["ectopic-pregnancy","hpc_pain","whereabouts is the pain"],
    ["ectopic-pregnancy","hpc_pain","when did the pain start"],
    ["ectopic-pregnancy","hpc_lmp","when was your last period"],
    ["ectopic-pregnancy","hpc_lmp","could you be pregnant"],
    ["ectopic-pregnancy","hpc_lmp","are your periods usually regular"],
    ["ectopic-pregnancy","hpc_lmp","is there any chance you could be pregnant"],
    ["ectopic-pregnancy","hpc_bleeding","have you had any bleeding down below"],
    ["ectopic-pregnancy","hpc_bleeding","any spotting or discharge"],
    ["ectopic-pregnancy","rf_rupture","have you felt dizzy or faint, especially when standing up"],
    ["ectopic-pregnancy","rf_rupture","any pain at the tip of your shoulder"],
    ["ectopic-pregnancy","rf_ddx","does it burn or sting when you wee"],
    ["ectopic-pregnancy","rf_ddx","have you had any diarrhoea or changes in your bowels"],
    ["ectopic-pregnancy","bg_ectopic_risks","have you ever had an ectopic pregnancy before"],
    ["ectopic-pregnancy","bg_ectopic_risks","have you ever had chlamydia or a pelvic infection"],
    ["ectopic-pregnancy","bg_ectopic_risks","do you have a coil fitted"],
    ["ectopic-pregnancy","ice_concerns","what are you most worried about"],
    ["ectopic-pregnancy","plan_ectopic_dx","your pregnancy test is positive and I'm worried about an ectopic"],
    ["ectopic-pregnancy","plan_gynae_resus","I'll ask the gynae team to come and see you and put a drip in"],
    ["difficult-airway-preop","hpc_airway_hx","I understand you had some trouble with your breathing tube last time"],
    ["difficult-airway-preop","hpc_airway_hx","do you carry an alert card"],
    ["difficult-airway-preop","rf_osa","do you snore loudly"],
    ["difficult-airway-preop","rf_osa","has anyone seen you stop breathing in your sleep"],
    ["difficult-airway-preop","rf_reflux_teeth","any loose teeth or caps"],
    ["difficult-airway-preop","rf_reflux_teeth","do you suffer from reflux or heartburn"],
    ["difficult-airway-preop","rf_reflux_teeth","can you open your mouth wide"],
    ["difficult-airway-preop","ice_concerns","what worries you most about going to sleep"],
    ["difficult-airway-preop","bg_pmh_meds","do you have any other medical problems or take any tablets"],
    ["difficult-airway-preop","plan_ati_vl","we'd recommend putting the tube in while you're awake, using a flexible camera"],
    ["difficult-airway-preop","plan_topical_sedation","we'll numb the back of your throat with a spray"],
    ["difficult-airway-preop","plan_topical_sedation","we can give you something to help you relax"],
    ["difficult-airway-preop","plan_risks","there's a small risk of a sore throat or damage to teeth"],
    ["difficult-airway-preop","plan_fasting","please don't eat anything for six hours before"],
    ["cauda-equina","hpc_pain","does the pain shoot down your legs"],
    ["cauda-equina","hpc_pain","did it start when you were lifting something"],
    ["cauda-equina","rf_saddle","any numbness down below or when you wipe"],
    ["cauda-equina","rf_saddle","does it feel numb around your bottom"],
    ["cauda-equina","rf_saddle","any numbness between your legs or around your genitals"],
    ["cauda-equina","rf_bladder","have you had any trouble holding your wee or poo"],
    ["cauda-equina","rf_bladder","have you noticed your wee dribbling or leaking"],
    ["cauda-equina","rf_bladder","do you feel like you're not emptying properly"],
    ["cauda-equina","rf_bowel_motor","have you had any trouble holding your wee or poo"],
    ["cauda-equina","rf_bowel_motor","have you been constipated or lost control of your bowels"],
    ["cauda-equina","rf_bowel_motor","have your legs felt weak or have you been tripping"],
    ["cauda-equina","rf_bowel_motor","any problems with erections"],
    ["cauda-equina","rf_other_spine","have you ever had cancer"],
    ["cauda-equina","rf_other_spine","any unexplained weight loss or night sweats"],
    ["cauda-equina","rf_other_spine","have you had a fall or injured your back"],
    ["cauda-equina","ice_concerns","what are you most worried about"],
    ["cauda-equina","plan_ces_dx","I'm worried the nerves at the bottom of your spine are being squashed"],
    ["cauda-equina","plan_mri_neurosurg","we need an urgent MRI scan and the spinal surgeons will review you"],
    ["paeds-fever-rash","open_id","hello, I'm Ed, one of the doctors, and is this Leo? You did the right thing bringing him in"],
    ["paeds-fever-rash","hpc_timeline","when did he first become unwell"],
    ["paeds-fever-rash","hpc_timeline","has he been sleepy or floppy"],
    ["paeds-fever-rash","rf_rash_perfusion","does the rash fade when you press a glass against it"],
    ["paeds-fever-rash","rf_rash_perfusion","have his hands and feet been cold"],
    ["paeds-fever-rash","rf_fluids_neuro","how many wet nappies has he had today"],
    ["paeds-fever-rash","rf_fluids_neuro","has he been drinking his milk"],
    ["paeds-fever-rash","rf_fluids_neuro","has he had a fit or any jerking"],
    ["paeds-fever-rash","bg_immunisations","is he up to date with his jabs"],
    ["paeds-fever-rash","bg_immunisations","has anyone else at nursery been poorly"],
    ["paeds-fever-rash","bg_pmh_allergies","have you given him any Calpol or ibuprofen"],
    ["paeds-fever-rash","ice_concerns","what are you most worried about"],
    ["paeds-fever-rash","plan_meningococcal_dx","I'm worried this could be meningococcal sepsis, so we need to treat him straight away"],
    ["paeds-fever-rash","plan_escalate_abx","I'm going to call the senior paediatric team and start antibiotics through a drip"],
    ["respect-dnacpr","open_id","hello Margaret, I'm Ed, one of the ward doctors, is it alright if we have a chat somewhere private"],
    ["respect-dnacpr","hpc_understanding","how have things been for you over the past year"],
    ["respect-dnacpr","hpc_understanding","what's your understanding of your lung condition"],
    ["respect-dnacpr","ice_values","what matters most to you"],
    ["respect-dnacpr","ice_values","what are you most worried about for the future"],
    ["respect-dnacpr","bg_social","who helps out at home"],
    ["respect-dnacpr","bg_social","do you have carers coming in"],
    ["respect-dnacpr","plan_cpr_honest","how do you feel about CPR if your heart stopped"],
    ["respect-dnacpr","plan_cpr_honest","CPR means pushing hard on the chest and sometimes electric shocks"],
    ["respect-dnacpr","plan_active_care","this doesn't mean we stop treating you"],
    ["respect-dnacpr","plan_active_care","you'd still get antibiotics, oxygen and your nebulisers"],
    ["respect-dnacpr","plan_respect_form","we write this down on a ReSPECT form that stays with you"],
    ["respect-dnacpr","plan_family_followup","would you like us to speak to your daughter Susan"],
    ["duty-of-candour","rf_symptoms","how are you feeling at the moment"],
    ["duty-of-candour","rf_symptoms","have you felt dizzy or lightheaded"],
    ["duty-of-candour","plan_honest_explain","I'm afraid you were given your blood pressure tablets twice this morning"],
    ["duty-of-candour","plan_apology","I'm really sorry this happened"],
    ["duty-of-candour","plan_apology","this should not have happened and I apologise"],
    ["duty-of-candour","plan_clinical_safety","please stay in bed and use your buzzer if you need to get up"],
    ["duty-of-candour","plan_clinical_safety","we'll keep a close eye on your blood pressure"],
    ["duty-of-candour","plan_clinical_safety","we'll check your kidney function with a blood test"],
    ["duty-of-candour","plan_datix","we'll report this so we can learn from it and stop it happening again"],
    ["duty-of-candour","plan_written_pals","we'll put this in writing for you"],
    ["duty-of-candour","plan_written_pals","if you'd like to raise a complaint, PALS can help"],
    ["duty-of-candour","ice_concerns","do you have any questions or worries about what happened"],
    ["duty-of-candour","ice_concerns","are you worried this has done you any harm"],
    ["chest-pain-acs","hpc_onset","when did it first come on"],
    ["chest-pain-acs","hpc_assoc","did you feel sick or sweaty at the time"],
    ["chest-pain-acs","bg_pmh","have you got any medical problems I should know about"],
    ["chest-pain-acs","bg_shx","what do you do for a living"],
    ["asthma-review","hpc_nocturnal","how is your sleep with the breathing"],
    ["asthma-review","hpc_triggers","does cold weather set it off"],
    ["asthma-review","rf_admissions","have you ever needed steroids tablets for your asthma"],
    ["asthma-review","ice_ideas","what do you think is going on"],
    ["thunderclap-headache","hpc_thunderclap","was it the worst headache you've ever had"],
    ["thunderclap-headache","rf_neuro","any trouble with your speech or vision"],
    ["thunderclap-headache","bg_dhx_allergy","are you on any blood thinners"],
    ["thunderclap-headache","plan_ct","we'll need to do a CT scan of your head"],
    ["preop-assessment","hpc_functional","how far can you walk on the flat"],
    ["preop-assessment","hpc_osa","do you feel sleepy during the day"],
    ["preop-assessment","bg_dhx","what medicines do you take regularly"],
    ["preop-assessment","ice_exp","is there anything you wanted to ask about the anaesthetic"],
    ["palpitations-thyroid","hpc_palp","how long do the episodes last"],
    ["palpitations-thyroid","hpc_thyroid","have you noticed your hands shaking"],
    ["palpitations-thyroid","rf_eye_neck","any change in your voice or trouble swallowing"],
    ["palpitations-thyroid","ice_ideas","do you think it could be stress"],
    ["spinal-consent-cs","hpc_benefits","you'll be able to have skin to skin with your baby"],
    ["spinal-consent-cs","rf_pdph","if you did get that headache we can treat it with a blood patch"],
    ["spinal-consent-cs","rf_rare_nerve","there's a very small risk of bruising or infection around the spine"],
    ["spinal-consent-cs","bg_meds_allergies","do you have any allergies"],
    ["spinal-consent-cs","ice_worries","is there anything you're nervous about"],
    ["delirium-collateral","hpc_onset","did this come on suddenly or gradually"],
    ["delirium-collateral","hpc_baseline","was her memory okay before this"],
    ["delirium-collateral","hpc_pinch_causes","has she been eating and drinking normally"],
    ["delirium-collateral","rf_neuro_fall","any weakness down one side"],
    ["delirium-collateral","plan_mgmt_nonpharm","we'll keep things calm and quiet and have familiar faces around"],
    ["heart-failure-spikes","hpc_perception","what have the doctors told you so far"],
    ["heart-failure-spikes","ice_empathy","I'm sorry to have to tell you this"],
    ["heart-failure-spikes","plan_rehab_weight","we'll refer you to cardiac rehab"],
    ["heart-failure-spikes","rf_safetynet","if your weight goes up by more than two kilos in a few days, ring the nurse"],
    ["postop-dvt-pe","hpc_calf","have you noticed any swelling or redness in your leg"],
    ["postop-dvt-pe","hpc_vte_risk","did you get the heparin injections after your knee replacement"],
    ["postop-dvt-pe","rf_bleeding","do you have any stomach ulcers or kidney problems"],
    ["postop-dvt-pe","ice_concerns","is there anything you're worried about"],
    ["ectopic-pregnancy","hpc_lmp","when did your last period start"],
    ["ectopic-pregnancy","hpc_bleeding","have you noticed any bleeding from down below"],
    ["ectopic-pregnancy","rf_rupture","have you passed out at all"],
    ["ectopic-pregnancy","bg_meds_allergies","are you on any medications or do you have any allergies"],
    ["difficult-airway-preop","hpc_airway_hx","what happened with your anaesthetic when you had your appendix out"],
    ["difficult-airway-preop","rf_osa","do you use a CPAP machine at night"],
    ["difficult-airway-preop","ice_concerns","are you nervous about the anaesthetic"],
    ["difficult-airway-preop","plan_ati_vl","the safest option is to keep you breathing on your own while we place the tube"],
    ["cauda-equina","rf_saddle","when you wipe yourself after the toilet, does it feel numb"],
    ["cauda-equina","rf_bladder","is your wee stream weaker than normal"],
    ["cauda-equina","rf_bowel_motor","have you had any accidents with your bowels"],
    ["cauda-equina","hpc_pain","when did your back pain start"],
    ["paeds-fever-rash","hpc_timeline","when did the fever start"],
    ["paeds-fever-rash","rf_rash_perfusion","did the spots disappear when you pressed on them"],
    ["paeds-fever-rash","rf_fluids_neuro","has he been bothered by the light"],
    ["paeds-fever-rash","bg_pmh_allergies","was he born early or any problems at birth"],
    ["respect-dnacpr","hpc_understanding","how have you been feeling in yourself lately"],
    ["respect-dnacpr","ice_values","what's important to you in terms of quality of life"],
    ["respect-dnacpr","plan_cpr_honest","if your heart were to stop, how would you feel about us trying to restart it"],
    ["respect-dnacpr","plan_family_followup","would you like a copy of the form for your family"],
    ["duty-of-candour","plan_honest_explain","you were accidentally given a double dose of your tablets"],
    ["duty-of-candour","plan_apology","I'm sorry, we let you down this morning"],
    ["duty-of-candour","plan_clinical_safety","we'll hold your blood pressure tablets for today"],
    ["duty-of-candour","ice_concerns","is there anything else you'd like to ask me"]
  ];
  const spokenMisses = spokenPositive.filter(([sid, exp, u]) => !hits(sid, u).includes(exp));
  const stationsTouched = new Set(spokenPositive.map((r) => r[0])).size;
  check("Spoken NLU v2: " + spokenPositive.length + " natural spoken phrasings match across " + stationsTouched + " stations",
    spokenMisses.length === 0 && stationsTouched === 15, spokenMisses);

  /* Negative rows: [station, casual utterance, checklist ids allowed to match (e.g. the opening greeting itself)] */
  const spokenNegative = [
    ["chest-pain-acs","hello, I'm the FY2 doctor",["open_id"]],
    ["chest-pain-acs","thank you for coming in",[]],
    ["chest-pain-acs","nice to meet you",[]],
    ["chest-pain-acs","is it okay if I sit down here",[]],
    ["asthma-review","hello, I'm the FY2 doctor",["open_id"]],
    ["asthma-review","thank you for coming in",[]],
    ["asthma-review","nice to meet you",[]],
    ["asthma-review","is it okay if I sit down here",[]],
    ["thunderclap-headache","hello, I'm the FY2 doctor",["open_id"]],
    ["thunderclap-headache","thank you for coming in",[]],
    ["thunderclap-headache","nice to meet you",[]],
    ["thunderclap-headache","is it okay if I sit down here",[]],
    ["preop-assessment","hello, I'm the FY2 doctor",["open_id"]],
    ["preop-assessment","thank you for coming in",[]],
    ["preop-assessment","nice to meet you",[]],
    ["preop-assessment","is it okay if I sit down here",[]],
    ["palpitations-thyroid","hello, I'm the FY2 doctor",["open_id"]],
    ["palpitations-thyroid","thank you for coming in",[]],
    ["palpitations-thyroid","nice to meet you",[]],
    ["palpitations-thyroid","is it okay if I sit down here",[]],
    ["spinal-consent-cs","hello, I'm the FY2 doctor",["open_id"]],
    ["spinal-consent-cs","thank you for coming in",[]],
    ["spinal-consent-cs","nice to meet you",[]],
    ["spinal-consent-cs","is it okay if I sit down here",[]],
    ["delirium-collateral","hello, I'm the FY2 doctor",["open_id"]],
    ["delirium-collateral","thank you for coming in",[]],
    ["delirium-collateral","nice to meet you",[]],
    ["delirium-collateral","is it okay if I sit down here",[]],
    ["heart-failure-spikes","hello, I'm the FY2 doctor",["open_setting"]],
    ["heart-failure-spikes","thank you for coming in",[]],
    ["heart-failure-spikes","nice to meet you",[]],
    ["heart-failure-spikes","is it okay if I sit down here",[]],
    ["postop-dvt-pe","hello, I'm the FY2 doctor",["open_id"]],
    ["postop-dvt-pe","thank you for coming in",[]],
    ["postop-dvt-pe","nice to meet you",[]],
    ["postop-dvt-pe","is it okay if I sit down here",[]],
    ["ectopic-pregnancy","hello, I'm the FY2 doctor",["open_id"]],
    ["ectopic-pregnancy","thank you for coming in",[]],
    ["ectopic-pregnancy","nice to meet you",[]],
    ["ectopic-pregnancy","is it okay if I sit down here",[]],
    ["difficult-airway-preop","hello, I'm the FY2 doctor",["open_id"]],
    ["difficult-airway-preop","thank you for coming in",[]],
    ["difficult-airway-preop","nice to meet you",[]],
    ["difficult-airway-preop","is it okay if I sit down here",[]],
    ["cauda-equina","hello, I'm the FY2 doctor",["open_id"]],
    ["cauda-equina","thank you for coming in",[]],
    ["cauda-equina","nice to meet you",[]],
    ["cauda-equina","is it okay if I sit down here",[]],
    ["paeds-fever-rash","hello, I'm the FY2 doctor",["open_id"]],
    ["paeds-fever-rash","thank you for coming in",[]],
    ["paeds-fever-rash","nice to meet you",[]],
    ["paeds-fever-rash","is it okay if I sit down here",[]],
    ["respect-dnacpr","hello, I'm the FY2 doctor",["open_id"]],
    ["respect-dnacpr","thank you for coming in",[]],
    ["respect-dnacpr","nice to meet you",[]],
    ["respect-dnacpr","is it okay if I sit down here",[]],
    ["duty-of-candour","hello, I'm the FY2 doctor",["open_id"]],
    ["duty-of-candour","thank you for coming in",[]],
    ["duty-of-candour","nice to meet you",[]],
    ["duty-of-candour","is it okay if I sit down here",[]],
    ["chest-pain-acs","can I check your observations",[]],
    ["chest-pain-acs","shall we take a little break",[]],
    ["chest-pain-acs","sorry, could you say that again",[]],
    ["chest-pain-acs","I'll just write that down",[]],
    ["chest-pain-acs","let me just check the computer",[]],
    ["chest-pain-acs","bear with me a second",[]],
    ["chest-pain-acs","is the room warm enough for you",[]],
    ["chest-pain-acs","would you like a glass of water",[]],
    ["chest-pain-acs","okay, let's carry on",[]],
    ["chest-pain-acs","I'll be back in a moment",[]],
    ["asthma-review","can I check your observations",[]],
    ["asthma-review","shall we take a little break",[]],
    ["asthma-review","sorry, could you say that again",[]],
    ["asthma-review","I'll just write that down",[]],
    ["asthma-review","let me just check the computer",[]],
    ["asthma-review","bear with me a second",[]],
    ["asthma-review","is the room warm enough for you",[]],
    ["asthma-review","would you like a glass of water",[]],
    ["asthma-review","okay, let's carry on",[]],
    ["asthma-review","I'll be back in a moment",[]],
    ["thunderclap-headache","can I check your observations",[]],
    ["thunderclap-headache","shall we take a little break",[]],
    ["thunderclap-headache","sorry, could you say that again",[]],
    ["thunderclap-headache","I'll just write that down",[]],
    ["thunderclap-headache","let me just check the computer",[]],
    ["thunderclap-headache","bear with me a second",[]],
    ["thunderclap-headache","is the room warm enough for you",[]],
    ["thunderclap-headache","would you like a glass of water",[]],
    ["thunderclap-headache","okay, let's carry on",[]],
    ["thunderclap-headache","I'll be back in a moment",[]],
    ["preop-assessment","can I check your observations",[]],
    ["preop-assessment","shall we take a little break",[]],
    ["preop-assessment","sorry, could you say that again",[]],
    ["preop-assessment","I'll just write that down",[]],
    ["preop-assessment","let me just check the computer",[]],
    ["preop-assessment","bear with me a second",[]],
    ["preop-assessment","is the room warm enough for you",[]],
    ["preop-assessment","would you like a glass of water",[]],
    ["preop-assessment","okay, let's carry on",[]],
    ["preop-assessment","I'll be back in a moment",[]],
    ["palpitations-thyroid","can I check your observations",[]],
    ["palpitations-thyroid","shall we take a little break",[]],
    ["palpitations-thyroid","sorry, could you say that again",[]],
    ["palpitations-thyroid","I'll just write that down",[]],
    ["palpitations-thyroid","let me just check the computer",[]],
    ["palpitations-thyroid","bear with me a second",[]],
    ["palpitations-thyroid","is the room warm enough for you",[]],
    ["palpitations-thyroid","would you like a glass of water",[]],
    ["palpitations-thyroid","okay, let's carry on",[]],
    ["palpitations-thyroid","I'll be back in a moment",[]],
    ["spinal-consent-cs","can I check your observations",[]],
    ["spinal-consent-cs","shall we take a little break",[]],
    ["spinal-consent-cs","sorry, could you say that again",[]],
    ["spinal-consent-cs","I'll just write that down",[]],
    ["spinal-consent-cs","let me just check the computer",[]],
    ["spinal-consent-cs","bear with me a second",[]],
    ["spinal-consent-cs","is the room warm enough for you",[]],
    ["spinal-consent-cs","would you like a glass of water",[]],
    ["spinal-consent-cs","okay, let's carry on",[]],
    ["spinal-consent-cs","I'll be back in a moment",[]],
    ["delirium-collateral","can I check your observations",[]],
    ["delirium-collateral","shall we take a little break",[]],
    ["delirium-collateral","sorry, could you say that again",[]],
    ["delirium-collateral","I'll just write that down",[]],
    ["delirium-collateral","let me just check the computer",[]],
    ["delirium-collateral","bear with me a second",[]],
    ["delirium-collateral","is the room warm enough for you",[]],
    ["delirium-collateral","would you like a glass of water",[]],
    ["delirium-collateral","okay, let's carry on",[]],
    ["delirium-collateral","I'll be back in a moment",[]],
    ["heart-failure-spikes","can I check your observations",[]],
    ["heart-failure-spikes","shall we take a little break",[]],
    ["heart-failure-spikes","sorry, could you say that again",[]],
    ["heart-failure-spikes","I'll just write that down",[]],
    ["heart-failure-spikes","let me just check the computer",[]],
    ["heart-failure-spikes","bear with me a second",[]],
    ["heart-failure-spikes","is the room warm enough for you",[]],
    ["heart-failure-spikes","would you like a glass of water",[]],
    ["heart-failure-spikes","okay, let's carry on",[]],
    ["heart-failure-spikes","I'll be back in a moment",[]],
    ["postop-dvt-pe","can I check your observations",[]],
    ["postop-dvt-pe","shall we take a little break",[]],
    ["postop-dvt-pe","sorry, could you say that again",[]],
    ["postop-dvt-pe","I'll just write that down",[]],
    ["postop-dvt-pe","let me just check the computer",[]],
    ["postop-dvt-pe","bear with me a second",[]],
    ["postop-dvt-pe","is the room warm enough for you",[]],
    ["postop-dvt-pe","would you like a glass of water",[]],
    ["postop-dvt-pe","okay, let's carry on",[]],
    ["postop-dvt-pe","I'll be back in a moment",[]],
    ["ectopic-pregnancy","can I check your observations",[]],
    ["ectopic-pregnancy","shall we take a little break",[]],
    ["ectopic-pregnancy","sorry, could you say that again",[]],
    ["ectopic-pregnancy","I'll just write that down",[]],
    ["ectopic-pregnancy","let me just check the computer",[]],
    ["ectopic-pregnancy","bear with me a second",[]],
    ["ectopic-pregnancy","is the room warm enough for you",[]],
    ["ectopic-pregnancy","would you like a glass of water",[]],
    ["ectopic-pregnancy","okay, let's carry on",[]],
    ["ectopic-pregnancy","I'll be back in a moment",[]],
    ["difficult-airway-preop","can I check your observations",[]],
    ["difficult-airway-preop","shall we take a little break",[]],
    ["difficult-airway-preop","sorry, could you say that again",[]],
    ["difficult-airway-preop","I'll just write that down",[]],
    ["difficult-airway-preop","let me just check the computer",[]],
    ["difficult-airway-preop","bear with me a second",[]],
    ["difficult-airway-preop","is the room warm enough for you",[]],
    ["difficult-airway-preop","would you like a glass of water",[]],
    ["difficult-airway-preop","okay, let's carry on",[]],
    ["difficult-airway-preop","I'll be back in a moment",[]],
    ["cauda-equina","can I check your observations",[]],
    ["cauda-equina","shall we take a little break",[]],
    ["cauda-equina","sorry, could you say that again",[]],
    ["cauda-equina","I'll just write that down",[]],
    ["cauda-equina","let me just check the computer",[]],
    ["cauda-equina","bear with me a second",[]],
    ["cauda-equina","is the room warm enough for you",[]],
    ["cauda-equina","would you like a glass of water",[]],
    ["cauda-equina","okay, let's carry on",[]],
    ["cauda-equina","I'll be back in a moment",[]],
    ["paeds-fever-rash","can I check your observations",[]],
    ["paeds-fever-rash","shall we take a little break",[]],
    ["paeds-fever-rash","sorry, could you say that again",[]],
    ["paeds-fever-rash","I'll just write that down",[]],
    ["paeds-fever-rash","let me just check the computer",[]],
    ["paeds-fever-rash","bear with me a second",[]],
    ["paeds-fever-rash","is the room warm enough for you",[]],
    ["paeds-fever-rash","would you like a glass of water",[]],
    ["paeds-fever-rash","okay, let's carry on",[]],
    ["paeds-fever-rash","I'll be back in a moment",[]],
    ["respect-dnacpr","can I check your observations",[]],
    ["respect-dnacpr","shall we take a little break",[]],
    ["respect-dnacpr","sorry, could you say that again",[]],
    ["respect-dnacpr","I'll just write that down",[]],
    ["respect-dnacpr","let me just check the computer",[]],
    ["respect-dnacpr","bear with me a second",[]],
    ["respect-dnacpr","is the room warm enough for you",[]],
    ["respect-dnacpr","would you like a glass of water",[]],
    ["respect-dnacpr","okay, let's carry on",[]],
    ["respect-dnacpr","I'll be back in a moment",[]],
    ["duty-of-candour","can I check your observations",[]],
    ["duty-of-candour","shall we take a little break",[]],
    ["duty-of-candour","sorry, could you say that again",[]],
    ["duty-of-candour","I'll just write that down",[]],
    ["duty-of-candour","let me just check the computer",[]],
    ["duty-of-candour","bear with me a second",[]],
    ["duty-of-candour","is the room warm enough for you",[]],
    ["duty-of-candour","would you like a glass of water",[]],
    ["duty-of-candour","okay, let's carry on",[]],
    ["duty-of-candour","I'll be back in a moment",[]],
    ["chest-pain-acs","sorry to keep you waiting",[]],
    ["chest-pain-acs","sorry I'm a bit late",[]],
    ["chest-pain-acs","can I get you a glass of water",[]],
    ["chest-pain-acs","it's quite warm in here today",[]],
    ["chest-pain-acs","I'll check your obs in a bit",[]],
    ["chest-pain-acs","thanks for waiting",[]],
    ["chest-pain-acs","let me pull the curtain round",[]],
    ["chest-pain-acs","is it alright if I examine you later",[]],
    ["chest-pain-acs","I'll just grab a chair",[]],
    ["chest-pain-acs","no rush, take your time to settle",[]],
    ["asthma-review","sorry to keep you waiting",[]],
    ["asthma-review","sorry I'm a bit late",[]],
    ["asthma-review","can I get you a glass of water",[]],
    ["asthma-review","it's quite warm in here today",[]],
    ["asthma-review","I'll check your obs in a bit",[]],
    ["asthma-review","thanks for waiting",[]],
    ["asthma-review","let me pull the curtain round",[]],
    ["asthma-review","is it alright if I examine you later",[]],
    ["asthma-review","I'll just grab a chair",[]],
    ["asthma-review","no rush, take your time to settle",[]],
    ["thunderclap-headache","sorry to keep you waiting",[]],
    ["thunderclap-headache","sorry I'm a bit late",[]],
    ["thunderclap-headache","can I get you a glass of water",[]],
    ["thunderclap-headache","it's quite warm in here today",[]],
    ["thunderclap-headache","I'll check your obs in a bit",[]],
    ["thunderclap-headache","thanks for waiting",[]],
    ["thunderclap-headache","let me pull the curtain round",[]],
    ["thunderclap-headache","is it alright if I examine you later",[]],
    ["thunderclap-headache","I'll just grab a chair",[]],
    ["thunderclap-headache","no rush, take your time to settle",[]],
    ["preop-assessment","sorry to keep you waiting",[]],
    ["preop-assessment","sorry I'm a bit late",[]],
    ["preop-assessment","can I get you a glass of water",[]],
    ["preop-assessment","it's quite warm in here today",[]],
    ["preop-assessment","I'll check your obs in a bit",[]],
    ["preop-assessment","thanks for waiting",[]],
    ["preop-assessment","let me pull the curtain round",[]],
    ["preop-assessment","is it alright if I examine you later",[]],
    ["preop-assessment","I'll just grab a chair",[]],
    ["preop-assessment","no rush, take your time to settle",[]],
    ["palpitations-thyroid","sorry to keep you waiting",[]],
    ["palpitations-thyroid","sorry I'm a bit late",[]],
    ["palpitations-thyroid","can I get you a glass of water",[]],
    ["palpitations-thyroid","it's quite warm in here today",[]],
    ["palpitations-thyroid","I'll check your obs in a bit",[]],
    ["palpitations-thyroid","thanks for waiting",[]],
    ["palpitations-thyroid","let me pull the curtain round",[]],
    ["palpitations-thyroid","is it alright if I examine you later",[]],
    ["palpitations-thyroid","I'll just grab a chair",[]],
    ["palpitations-thyroid","no rush, take your time to settle",[]],
    ["spinal-consent-cs","sorry to keep you waiting",[]],
    ["spinal-consent-cs","sorry I'm a bit late",[]],
    ["spinal-consent-cs","can I get you a glass of water",[]],
    ["spinal-consent-cs","it's quite warm in here today",[]],
    ["spinal-consent-cs","I'll check your obs in a bit",[]],
    ["spinal-consent-cs","thanks for waiting",[]],
    ["spinal-consent-cs","let me pull the curtain round",[]],
    ["spinal-consent-cs","is it alright if I examine you later",[]],
    ["spinal-consent-cs","I'll just grab a chair",[]],
    ["spinal-consent-cs","no rush, take your time to settle",[]],
    ["delirium-collateral","sorry to keep you waiting",[]],
    ["delirium-collateral","sorry I'm a bit late",[]],
    ["delirium-collateral","can I get you a glass of water",[]],
    ["delirium-collateral","it's quite warm in here today",[]],
    ["delirium-collateral","I'll check your obs in a bit",[]],
    ["delirium-collateral","thanks for waiting",[]],
    ["delirium-collateral","let me pull the curtain round",[]],
    ["delirium-collateral","is it alright if I examine you later",[]],
    ["delirium-collateral","I'll just grab a chair",[]],
    ["delirium-collateral","no rush, take your time to settle",[]],
    ["heart-failure-spikes","sorry to keep you waiting",[]],
    ["heart-failure-spikes","sorry I'm a bit late",[]],
    ["heart-failure-spikes","can I get you a glass of water",[]],
    ["heart-failure-spikes","it's quite warm in here today",[]],
    ["heart-failure-spikes","I'll check your obs in a bit",[]],
    ["heart-failure-spikes","thanks for waiting",[]],
    ["heart-failure-spikes","let me pull the curtain round",[]],
    ["heart-failure-spikes","is it alright if I examine you later",[]],
    ["heart-failure-spikes","I'll just grab a chair",[]],
    ["heart-failure-spikes","no rush, take your time to settle",["ice_empathy"]],
    ["postop-dvt-pe","sorry to keep you waiting",[]],
    ["postop-dvt-pe","sorry I'm a bit late",[]],
    ["postop-dvt-pe","can I get you a glass of water",[]],
    ["postop-dvt-pe","it's quite warm in here today",[]],
    ["postop-dvt-pe","I'll check your obs in a bit",[]],
    ["postop-dvt-pe","thanks for waiting",[]],
    ["postop-dvt-pe","let me pull the curtain round",[]],
    ["postop-dvt-pe","is it alright if I examine you later",[]],
    ["postop-dvt-pe","I'll just grab a chair",[]],
    ["postop-dvt-pe","no rush, take your time to settle",[]],
    ["ectopic-pregnancy","sorry to keep you waiting",[]],
    ["ectopic-pregnancy","sorry I'm a bit late",[]],
    ["ectopic-pregnancy","can I get you a glass of water",[]],
    ["ectopic-pregnancy","it's quite warm in here today",[]],
    ["ectopic-pregnancy","I'll check your obs in a bit",[]],
    ["ectopic-pregnancy","thanks for waiting",[]],
    ["ectopic-pregnancy","let me pull the curtain round",[]],
    ["ectopic-pregnancy","is it alright if I examine you later",[]],
    ["ectopic-pregnancy","I'll just grab a chair",[]],
    ["ectopic-pregnancy","no rush, take your time to settle",[]],
    ["difficult-airway-preop","sorry to keep you waiting",[]],
    ["difficult-airway-preop","sorry I'm a bit late",[]],
    ["difficult-airway-preop","can I get you a glass of water",[]],
    ["difficult-airway-preop","it's quite warm in here today",[]],
    ["difficult-airway-preop","I'll check your obs in a bit",[]],
    ["difficult-airway-preop","thanks for waiting",[]],
    ["difficult-airway-preop","let me pull the curtain round",[]],
    ["difficult-airway-preop","is it alright if I examine you later",[]],
    ["difficult-airway-preop","I'll just grab a chair",[]],
    ["difficult-airway-preop","no rush, take your time to settle",[]],
    ["cauda-equina","sorry to keep you waiting",[]],
    ["cauda-equina","sorry I'm a bit late",[]],
    ["cauda-equina","can I get you a glass of water",[]],
    ["cauda-equina","it's quite warm in here today",[]],
    ["cauda-equina","I'll check your obs in a bit",[]],
    ["cauda-equina","thanks for waiting",[]],
    ["cauda-equina","let me pull the curtain round",[]],
    ["cauda-equina","is it alright if I examine you later",[]],
    ["cauda-equina","I'll just grab a chair",[]],
    ["cauda-equina","no rush, take your time to settle",[]],
    ["paeds-fever-rash","sorry to keep you waiting",[]],
    ["paeds-fever-rash","sorry I'm a bit late",[]],
    ["paeds-fever-rash","can I get you a glass of water",[]],
    ["paeds-fever-rash","it's quite warm in here today",[]],
    ["paeds-fever-rash","I'll check your obs in a bit",[]],
    ["paeds-fever-rash","thanks for waiting",[]],
    ["paeds-fever-rash","let me pull the curtain round",[]],
    ["paeds-fever-rash","is it alright if I examine you later",[]],
    ["paeds-fever-rash","I'll just grab a chair",[]],
    ["paeds-fever-rash","no rush, take your time to settle",[]],
    ["respect-dnacpr","sorry to keep you waiting",[]],
    ["respect-dnacpr","sorry I'm a bit late",[]],
    ["respect-dnacpr","can I get you a glass of water",[]],
    ["respect-dnacpr","it's quite warm in here today",[]],
    ["respect-dnacpr","I'll check your obs in a bit",[]],
    ["respect-dnacpr","thanks for waiting",[]],
    ["respect-dnacpr","let me pull the curtain round",[]],
    ["respect-dnacpr","is it alright if I examine you later",[]],
    ["respect-dnacpr","I'll just grab a chair",[]],
    ["respect-dnacpr","no rush, take your time to settle",[]],
    ["duty-of-candour","sorry to keep you waiting",[]],
    ["duty-of-candour","sorry I'm a bit late",[]],
    ["duty-of-candour","can I get you a glass of water",[]],
    ["duty-of-candour","it's quite warm in here today",[]],
    ["duty-of-candour","I'll check your obs in a bit",[]],
    ["duty-of-candour","thanks for waiting",[]],
    ["duty-of-candour","let me pull the curtain round",[]],
    ["duty-of-candour","is it alright if I examine you later",[]],
    ["duty-of-candour","I'll just grab a chair",[]],
    ["duty-of-candour","no rush, take your time to settle",[]],
    ["paeds-fever-rash","can I get you a glass of water",["rf_rash_perfusion"]],
    ["paeds-fever-rash","would you like a glass of water",["rf_rash_perfusion"]],
    ["preop-assessment","would you like a glass of water",["plan_fasting"]],
    ["preop-assessment","can I get you a glass of water",["plan_fasting"]],
    ["postop-dvt-pe","is the room warm enough for you",["hpc_calf"]],
    ["postop-dvt-pe","it's quite warm in here today",["hpc_calf"]],
    ["duty-of-candour","can I check your observations",["plan_clinical_safety"]],
    ["duty-of-candour","sorry, could you say that again",["plan_apology"]],
    ["duty-of-candour","sorry to keep you waiting",["plan_apology"]],
    ["duty-of-candour","sorry I'm a bit late",["plan_apology"]],
    ["spinal-consent-cs","your blood pressure can drop, which happens to about one in five",["rf_common_risks"]]
  ];
  const collisions = [];
  for (const [sid, u, allowed] of spokenNegative) {
    const extra = hits(sid, u).filter((id) => !allowed.includes(id));
    if (extra.length) collisions.push({ sid, u, extra });
  }
  check("Spoken NLU v2: " + spokenNegative.length + " casual-phrase collision checks trigger no unrelated checklist item",
    collisions.length === 0, collisions);
}

const browser = await chromium.launch({
  executablePath: "/usr/bin/google-chrome",
  args: ["--no-sandbox", "--disable-gpu"]
});

try {
  /* 1. Mobile 390x844 Light + Dark */
  for (const scheme of ["light", "dark"]) {
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      colorScheme: scheme,
      isMobile: true,
      hasTouch: true
    });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
    page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text()); });

    await page.goto(BASE + "/OSCE_Stations.html", { waitUntil: "networkidle" });
    await page.evaluate((s) => document.documentElement.setAttribute("data-scheme", s), scheme);
    await page.waitForTimeout(200);

    const lobbyCheck = await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll("#osceApp button")).filter((b) => b.offsetParent !== null);
      const small = btns.filter((b) => b.getBoundingClientRect().height < 43.5).map((b) => ({ t: b.textContent.trim().slice(0, 30), h: b.getBoundingClientRect().height }));
      const pillTexts = Array.from(document.querySelectorAll(".osce-filter-pill")).map((p) => p.textContent.replace(/\s+/g, " ").trim());
      return {
        sw: document.documentElement.scrollWidth,
        vw: window.innerWidth,
        cards: document.querySelectorAll(".osce-station-card").length,
        pills: pillTexts.length,
        pillTexts,
        small
      };
    });

    check("Mobile " + scheme + " lobby: 15 stations rendered", lobbyCheck.cards === 15, lobbyCheck);
    check("Mobile " + scheme + " lobby: 5 filter pills rendered", lobbyCheck.pills === 5, lobbyCheck);
    check("Mobile " + scheme + " lobby: zero horizontal overflow", lobbyCheck.sw <= lobbyCheck.vw, lobbyCheck);
    check("Mobile " + scheme + " lobby: all tap targets >= 44px", lobbyCheck.small.length === 0, lobbyCheck.small);

    /* Test filter pills */
    await page.click('[data-filter-cat="ae"]');
    const aeCount = await page.locator(".osce-station-card").count();
    await page.click('[data-filter-cat="gp"]');
    const gpCount = await page.locator(".osce-station-card").count();
    await page.click('[data-filter-cat="ward"]');
    const wardCount = await page.locator(".osce-station-card").count();
    await page.click('[data-filter-cat="anaesthetics"]');
    const anaesCount = await page.locator(".osce-station-card").count();
    await page.click('[data-filter-cat="all"]');
    const allCount = await page.locator(".osce-station-card").count();

    check("Mobile " + scheme + " filters: counts match (5/2/5/3/15)",
      aeCount === 5 && gpCount === 2 && wardCount === 5 && anaesCount === 3 && allCount === 15,
      { aeCount, gpCount, wardCount, anaesCount, allCount });

    /* Start Station 12: Cauda Equina on mobile */
    await page.click('[data-start-station="cauda-equina"]');
    await page.waitForTimeout(180);

    const cesQuestions = [
      "Hello, I am the FY2 doctor. Can you confirm your full name and date of birth?",
      "Tell me about your back pain: when did it start, where does it go, and how severe is it?",
      "Have you noticed any numbness around your bottom or groin when wiping after the toilet?",
      "Have you had any trouble passing urine, feeling your bladder fill, or dribbling?",
      "Have you had any loss of bowel control or weakness in your legs?",
      "Have you had any fever, weight loss, history of cancer or recent spinal injections? Any medical conditions, medications or allergies?",
      "What were you worried might be causing this?",
      "Your symptoms suggest suspected Cauda Equina Syndrome. I am arranging an emergency MRI spine, calling the neurosurgery team now, keeping you nil by mouth and giving you pain relief."
    ];

    for (const q of cesQuestions) {
      await page.fill("#osceTextInput", q);
      await page.click('#osceTextForm button[type="submit"]');
      await page.waitForTimeout(60);
    }

    const cesCheck = await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll("#osceApp button")).filter((b) => b.offsetParent !== null);
      const small = btns.filter((b) => b.getBoundingClientRect().height < 43.5).map((b) => ({ t: b.textContent.trim().slice(0, 30), h: b.getBoundingClientRect().height }));
      const st = window.OSCEEngine.getState();
      const strip = document.getElementById("osceProgressStrip");
      const touched = document.querySelectorAll(".osce-dom-pill.is-touched, .osce-dom-pill.is-complete").length;
      return {
        sw: document.documentElement.scrollWidth,
        vw: window.innerWidth,
        msgCount: st.messages.length,
        coveredCount: Object.keys(st.covered).length,
        hasStrip: !!strip,
        touched,
        small
      };
    });

    check("Mobile " + scheme + " Cauda Equina NLU: covered >= 9 items & live domain strip updated", cesCheck.coveredCount >= 9 && cesCheck.hasStrip && cesCheck.touched >= 5, cesCheck);
    check("Mobile " + scheme + " Cauda Equina talk: zero horizontal overflow", cesCheck.sw <= cesCheck.vw, cesCheck);
    check("Mobile " + scheme + " Cauda Equina talk: all tap targets >= 44px", cesCheck.small.length === 0, cesCheck.small);

    /* Run Post-Void Bladder Scan exam */
    await page.click('[data-switch-tab="exam"]');
    await page.waitForTimeout(120);
    await page.click('[data-run-exam="ex-bladder-scan"]');
    await page.waitForTimeout(1650);
    const scanDone = await page.evaluate(() => !!window.OSCEEngine.getState().examsDone["ex-bladder-scan"]);
    check("Mobile " + scheme + " Cauda Equina exam: Post-void bladder scan completed", scanDone, { scanDone });

    /* Finish & mark, then check debrief + persisted lobby badge */
    await page.click('[data-end-station="1"]');
    /* Finish & mark asks for a second tap to confirm. */
    if (await page.locator('[data-end-station="1"][data-confirm-end="1"]').count()) await page.locator('[data-end-station="1"]').first().click();
    await page.waitForTimeout(180);
    const mDebrief = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      vw: window.innerWidth,
      covered: document.querySelectorAll(".osce-check-item.is-covered").length
    }));
    check("Mobile " + scheme + " Cauda Equina debrief: >= 10 items covered & zero overflow", mDebrief.covered >= 10 && mDebrief.sw <= mDebrief.vw, mDebrief);

    await page.click('[data-back-lobby="1"]');
    /* Leaving an active station asks for a second tap to confirm. */
    if (await page.locator('[data-back-lobby="1"]').first().innerText({ timeout: 1000 }).catch(() => "") === "Tap again to leave") await page.locator('[data-back-lobby="1"]').first().click();
    await page.waitForTimeout(150);
    const badgeVisible = await page.locator('[data-station-id="cauda-equina"] .osce-completion-badge').count();
    check("Mobile " + scheme + " lobby: completion badge persisted", badgeVisible === 1, { badgeVisible });

    /* Test Station 15: Duty of Candour NLU on mobile */
    await page.click('[data-start-station="duty-of-candour"]');
    await page.waitForTimeout(150);
    const candourQuestions = [
      "Hello Mrs Clarke, I am the ward doctor. Can you confirm your full name and date of birth?",
      "Are you having any chest pain, shortness of breath, dizziness or did you fall?",
      "I want to be completely honest: you were accidentally given a double morning dose of ramipril and amlodipine two hours ago.",
      "I am truly sorry this mistake happened to you. We take full responsibility as a team.",
      "Please stay in bed and use the call bell. We have fixed your drug chart, will hold the next doses, monitor your blood pressure, give fluids if needed and check your kidney blood test.",
      "We will submit a Datix incident report to prevent this happening to anyone else, give you a written summary, update your husband if you wish and share PALS details. What questions or worries do you have?"
    ];
    for (const q of candourQuestions) {
      await page.fill("#osceTextInput", q);
      await page.click('#osceTextForm button[type="submit"]');
      await page.waitForTimeout(60);
    }
    const candourCov = await page.evaluate(() => Object.keys(window.OSCEEngine.getState().covered).length);
    check("Mobile " + scheme + " Duty of Candour NLU: >= 8 checklist items covered", candourCov >= 8, { candourCov });

    await page.click('[data-back-lobby="1"]');
    /* Leaving an active station asks for a second tap to confirm. */
    if (await page.locator('[data-back-lobby="1"]').first().innerText({ timeout: 1000 }).catch(() => "") === "Tap again to leave") await page.locator('[data-back-lobby="1"]').first().click();
    await page.waitForTimeout(100);
    check("Mobile " + scheme + ": zero console/page errors", errors.length === 0, errors);

    await ctx.close();
  }

  /* 2. Desktop 1280x800 Light + Dark */
  for (const scheme of ["light", "dark"]) {
    const ctx = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      colorScheme: scheme
    });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
    page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text()); });

    await page.goto(BASE + "/OSCE_Stations.html", { waitUntil: "networkidle" });
    await page.evaluate((s) => document.documentElement.setAttribute("data-scheme", s), scheme);
    await page.waitForTimeout(200);

    /* Verify Exam mode hides Live Domain Progress Strip */
    await page.click('[data-set-mode="exam"]');
    await page.waitForTimeout(100);
    await page.click('[data-start-station="respect-dnacpr"]');
    await page.waitForTimeout(150);
    const examStripHidden = await page.evaluate(() => !document.getElementById("osceProgressStrip"));
    check("Desktop " + scheme + " Exam mode: Live Domain Progress Strip hidden", examStripHidden, { examStripHidden });

    await page.click('[data-back-lobby="1"]');
    /* Leaving an active station asks for a second tap to confirm. */
    if (await page.locator('[data-back-lobby="1"]').first().innerText({ timeout: 1000 }).catch(() => "") === "Tap again to leave") await page.locator('[data-back-lobby="1"]').first().click();
    await page.waitForTimeout(120);
    await page.click('[data-set-mode="practice"]');
    await page.waitForTimeout(120);

    /* Start Station 11: Difficult Airway Pre-Op Plan */
    await page.click('[data-start-station="difficult-airway-preop"]');
    await page.waitForTimeout(180);

    /* Test Speech Speed toggle (1.0x -> 1.15x -> 0.9x -> 1.0x) */
    const sp0 = await page.locator('[data-cycle-speed="1"]').textContent();
    await page.click('[data-cycle-speed="1"]');
    const sp1 = await page.locator('[data-cycle-speed="1"]').textContent();
    await page.click('[data-cycle-speed="1"]');
    const sp2 = await page.locator('[data-cycle-speed="1"]').textContent();
    await page.click('[data-cycle-speed="1"]');
    const sp3 = await page.locator('[data-cycle-speed="1"]').textContent();
    check("Desktop " + scheme + " Speech Speed toggle cycles 1.0x -> 1.15x -> 0.9x -> 1.0x",
      sp0.includes("1.0x") && sp1.includes("1.15x") && sp2.includes("0.9x") && sp3.includes("1.0x"),
      { sp0, sp1, sp2, sp3 });

    const airwayQuestions = [
      "Hello, I am the anaesthetics doctor. Can you confirm your full name and date of birth?",
      "Tell me about your previous appendicectomy and what happened with your airway and the alert card.",
      "Do you snore loudly, stop breathing in your sleep or feel sleepy during the day? Any acid reflux, neck stiffness or loose teeth?",
      "What medical conditions do you have, what medications do you take, and do you have any allergies?",
      "What are you most worried about with the anaesthetic?",
      "Because of your alert card and airway exam, the safest plan is awake tracheal intubation using a flexible camera, with videolaryngoscopy as backup.",
      "We spray local anaesthetic numbing spray into your throat and give gentle calming sedation while you keep breathing oxygen on your own so you will not choke.",
      "Common side effects are a sore throat or hoarse voice; rarer risks include dental damage, failed intubation or very rarely an emergency front of the neck airway. Please fast 6 hours for food and milky drinks, and 2 hours for clear water."
    ];

    for (const q of airwayQuestions) {
      await page.fill("#osceTextInput", q);
      await page.click('#osceTextForm button[type="submit"]');
      await page.waitForTimeout(70);
    }

    const airwayCheck = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      vw: window.innerWidth,
      covered: Object.keys(window.OSCEEngine.getState().covered).length,
      touched: document.querySelectorAll(".osce-dom-pill.is-touched, .osce-dom-pill.is-complete").length
    }));
    check("Desktop " + scheme + " Difficult Airway NLU: >= 10 items covered & >= 5 domains touched",
      airwayCheck.covered >= 10 && airwayCheck.touched >= 5, airwayCheck);
    check("Desktop " + scheme + " Difficult Airway talk: zero horizontal overflow", airwayCheck.sw <= airwayCheck.vw, airwayCheck);

    if (scheme === "light") {
      await page.evaluate(() => {
        const toast = document.getElementById("osceToast");
        if (toast) toast.hidden = true;
        const el = document.querySelector(".osce-topbar");
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY - 64;
          window.scrollTo(0, Math.max(0, top));
        }
      });
      await page.waitForTimeout(150);
      await page.screenshot({ path: path.join(SHOTS, "osce-v3-difficult-airway.png"), fullPage: false });
    }

    /* Run Airway Alert Card & Bedside Airway Exam */
    await page.click('[data-switch-tab="exam"]');
    await page.waitForTimeout(120);
    await page.click('[data-run-exam="ex-alert-card"]');
    await page.waitForTimeout(1650);
    await page.click('[data-run-exam="ex-airway"]');
    await page.waitForTimeout(1650);

    await page.click('[data-end-station="1"]');
    /* Finish & mark asks for a second tap to confirm. */
    if (await page.locator('[data-end-station="1"][data-confirm-end="1"]').count()) await page.locator('[data-end-station="1"]').first().click();
    await page.waitForTimeout(180);
    const dDebrief = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      vw: window.innerWidth,
      covered: document.querySelectorAll(".osce-check-item.is-covered").length,
      band: document.querySelector(".osce-band-title")?.textContent || ""
    }));
    check("Desktop " + scheme + " Difficult Airway debrief: Clear Pass (>= 12 items) & zero overflow",
      dDebrief.covered >= 12 && dDebrief.band.includes("Clear Pass") && dDebrief.sw <= dDebrief.vw, dDebrief);

    /* Return to lobby and capture lobby screenshot with 15 stations + filter pills + persisted badge */
    await page.click('[data-back-lobby="1"]');
    /* Leaving an active station asks for a second tap to confirm. */
    if (await page.locator('[data-back-lobby="1"]').first().innerText({ timeout: 1000 }).catch(() => "") === "Tap again to leave") await page.locator('[data-back-lobby="1"]').first().click();
    await page.waitForTimeout(180);
    if (scheme === "light") {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(120);
      await page.screenshot({ path: path.join(SHOTS, "osce-v3-lobby-15.png"), fullPage: false });
    }

    /* Quick smoke-check remaining new stations load & respond cleanly (13 & 14) */
    for (const sid of ["paeds-fever-rash", "respect-dnacpr"]) {
      await page.click('[data-start-station="' + sid + '"]');
      await page.waitForTimeout(80);
      await page.fill("#osceTextInput", "Hello, I am the doctor. Can you confirm your name and date of birth?");
      await page.click('#osceTextForm button[type="submit"]');
      await page.waitForTimeout(60);
      const ok = await page.evaluate(() => window.OSCEEngine.getState().messages.length >= 3);
      check("Desktop " + scheme + " smoke " + sid + ": loads & responds", ok, { sid });
      await page.click('[data-back-lobby="1"]');
    /* Leaving an active station asks for a second tap to confirm. */
    if (await page.locator('[data-back-lobby="1"]').first().innerText({ timeout: 1000 }).catch(() => "") === "Tap again to leave") await page.locator('[data-back-lobby="1"]').first().click();
      /* Leaving an active station asks for a second tap to confirm. */
      if (await page.locator('[data-back-lobby="1"]').first().innerText({ timeout: 1000 }).catch(() => "") === "Tap again to leave") await page.locator('[data-back-lobby="1"]').first().click();
      await page.waitForTimeout(80);
    }

    /* Phase 2 polish: natural spoken NLU stress-test across all 15 stations + Example phrasing + Copy debrief */
    const nluSamples = [
      ["chest-pain-acs", "open_id", "hi I'm Ed one of the junior doctors can I check your name and date of birth"],
      ["chest-pain-acs", "open_q", "what's brought you in today"],
      ["chest-pain-acs", "hpc_char_sev", "how bad is it out of ten"],
      ["chest-pain-acs", "ice_concerns", "anything you're particularly worried about"],
      ["chest-pain-acs", "bg_dhx_allergy", "do you take any regular pills or have any allergies"],
      ["asthma-review", "open_q", "what's brought you in to see me today"],
      ["asthma-review", "plan_dx", "your asthma isn't well controlled at the moment"],
      ["thunderclap-headache", "open_q", "what's brought you into A&E today"],
      ["thunderclap-headache", "hpc_meningism", "have you been throwing up"],
      ["preop-assessment", "hpc_prev_anaes", "have you been put under before"],
      ["preop-assessment", "ice_exp", "anything specific you wanted to ask me today"],
      ["palpitations-thyroid", "open_q", "what's brought you in to see me today"],
      ["spinal-consent-cs", "bg_prev_fasting", "no food for six hours and sips of water up to two hours before"],
      ["delirium-collateral", "open_id", "hi I'm Ed one of the doctors can I check your name"],
      ["delirium-collateral", "hpc_meds_pinch", "any new prescriptions or chemist medicines"],
      ["heart-failure-spikes", "hpc_perception", "what have the doctors told you so far about why we did the heart scan"],
      ["heart-failure-spikes", "rf_safetynet", "let us know if your weight jumps up quickly or your breathing gets worse"],
      ["postop-dvt-pe", "hpc_vte_risk", "were you given blood thinning jabs after the op"],
      ["ectopic-pregnancy", "rf_ddx", "does it sting when you pee"],
      ["difficult-airway-preop", "ice_concerns", "what worries you most about the anaesthetic"],
      ["cauda-equina", "rf_bladder", "are you having trouble having a wee"],
      ["paeds-fever-rash", "rf_rash_perfusion", "did you do the tumbler test on the spots"],
      ["respect-dnacpr", "plan_cpr_honest", "pushing on the chest can break ribs and rarely works in severe lung disease"],
      ["duty-of-candour", "plan_datix", "we will fill in an incident form to learn from this"]
    ];
    const nluMisses = [];
    for (const [sid, expectedId, utterance] of nluSamples) {
      await page.click('[data-start-station="' + sid + '"]');
      await page.waitForTimeout(30);
      await page.fill("#osceTextInput", utterance);
      await page.click('#osceTextForm button[type="submit"]');
      await page.waitForTimeout(30);
      const cov = await page.evaluate((id) => !!window.OSCEEngine.getState().covered[id], expectedId);
      if (!cov) nluMisses.push({ sid, expectedId, utterance });
      await page.click('[data-back-lobby="1"]');
    /* Leaving an active station asks for a second tap to confirm. */
    if (await page.locator('[data-back-lobby="1"]').first().innerText({ timeout: 1000 }).catch(() => "") === "Tap again to leave") await page.locator('[data-back-lobby="1"]').first().click();
      /* Leaving an active station asks for a second tap to confirm. */
      if (await page.locator('[data-back-lobby="1"]').first().innerText({ timeout: 1000 }).catch(() => "") === "Tap again to leave") await page.locator('[data-back-lobby="1"]').first().click();
      await page.waitForTimeout(30);
    }
    check("Desktop " + scheme + " NLU spoken stress-test: 24/24 natural phrasings across all 15 stations",
      nluMisses.length === 0, nluMisses);

    /* Verify Example phrasing on missed items + Copy debrief summary button */
    await page.click('[data-start-station="chest-pain-acs"]');
    await page.waitForTimeout(60);
    await page.fill("#osceTextInput", "hi I'm Ed one of the junior doctors can I check your name and date of birth");
    await page.click('#osceTextForm button[type="submit"]');
    await page.waitForTimeout(40);
    await page.fill("#osceTextInput", "what's brought you in today and how bad is it out of ten");
    await page.click('#osceTextForm button[type="submit"]');
    await page.waitForTimeout(40);
    await page.click('[data-end-station="1"]');
    /* Finish & mark asks for a second tap to confirm. */
    if (await page.locator('[data-end-station="1"][data-confirm-end="1"]').count()) await page.locator('[data-end-station="1"]').first().click();
    await page.waitForTimeout(140);

    const debriefPolish = await page.evaluate(() => {
      const missed = document.querySelectorAll(".osce-check-item.is-missed").length;
      const examples = document.querySelectorAll(".osce-check-item.is-missed .osce-check-example").length;
      const copyBtn = document.querySelector('[data-copy-debrief="1"]');
      const rect = copyBtn ? copyBtn.getBoundingClientRect() : null;
      return { missed, examples, hasCopy: !!copyBtn, h: rect ? rect.height : 0, sw: document.documentElement.scrollWidth, vw: window.innerWidth };
    });
    check("Desktop " + scheme + " Debrief: every missed item has Example phrasing & Copy button >= 44px",
      debriefPolish.missed > 0 && debriefPolish.examples === debriefPolish.missed && debriefPolish.hasCopy && debriefPolish.h >= 44 && debriefPolish.sw <= debriefPolish.vw,
      debriefPolish);

    await page.click('[data-copy-debrief="1"]');
    await page.waitForTimeout(80);
    const copiedLabel = await page.locator('[data-copy-debrief="1"]').textContent();
    check("Desktop " + scheme + " Debrief: Copy button shows ✓ Copied feedback",
      (copiedLabel || "").includes("Copied"), { copiedLabel });

    if (scheme === "light") {
      await page.evaluate(() => {
        const toast = document.getElementById("osceToast");
        if (toast) toast.hidden = true;
        window.scrollTo(0, 0);
      });
      await page.waitForTimeout(120);
      await page.screenshot({ path: path.join(SHOTS, "sim-polish-osce-debrief.png"), fullPage: false });
    }

    check("Desktop " + scheme + ": zero console/page errors", errors.length === 0, errors);
    await ctx.close();
  }
} finally {
  await browser.close();
  server.close();
}

const failed = results.filter((r) => !r.ok);
console.log("\nSummary: " + (results.length - failed.length) + " passed, " + failed.length + " failed, " + results.length + " total");
process.exit(failed.length ? 1 : 0);
