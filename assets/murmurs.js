/* Cardiac Murmurs: pressure traces, phonocardiogram, manoeuvres, Test yourself.
   Teaching schematic. Pressure keyframes follow the textbook cardiac cycle (Guyton and Hall, Ch. 9)
   at 72 beats per minute, warped to a recording's measured S1 and S2 when a clip is paired.
   Murmur shapes are standard phonocardiogram schematics (diamond, plateau, decrescendo,
   diastolic rumble, machinery), matching the official Michigan library drawing when a
   clip is paired, or the usual textbook shape when there is no recording. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var T = 60 / 72;               /* one beat in seconds */
  var N = 600;                   /* samples per beat for drawing */

  /* ---------- pressure keyframes [time s, mmHg]; first and last value match (periodic) ---------- */
  var K = {
    nLV: [[0,8],[0.03,10],[0.06,82],[0.10,112],[0.15,122],[0.22,115],[0.28,100],[0.30,92],[0.33,40],[0.35,6],[0.40,2],[0.50,3],[0.70,5],[0.77,9],[T,8]],
    nAo: [[0,82],[0.06,80],[0.10,108],[0.15,119],[0.22,114],[0.28,101],[0.30,96],[0.315,91],[0.33,96],[0.45,93],[0.60,88],[0.75,84],[T,82]],
    nLA: [[0,7],[0.03,5],[0.05,7],[0.10,3],[0.25,7],[0.33,10],[0.35,9],[0.42,4],[0.60,5],[0.70,6],[0.76,10],[T,7]],
    nRV: [[0,4],[0.03,5],[0.06,14],[0.10,23],[0.15,26],[0.22,24],[0.28,19],[0.30,15],[0.33,5],[0.36,1],[0.45,1],[0.70,3],[0.77,5],[T,4]],
    asLV: [[0,12],[0.03,14],[0.06,82],[0.10,140],[0.18,178],[0.24,160],[0.28,120],[0.30,96],[0.33,45],[0.35,8],[0.40,4],[0.50,6],[0.70,9],[0.77,14],[T,12]],
    asAo: [[0,82],[0.06,78],[0.12,96],[0.20,106],[0.27,102],[0.30,97],[0.32,95],[0.34,96],[0.45,92],[0.60,88],[0.75,84],[T,82]],
    asLA: [[0,10],[0.03,7],[0.05,9],[0.10,5],[0.25,9],[0.33,12],[0.35,11],[0.42,6],[0.60,7],[0.70,8],[0.76,15],[T,10]],
    mrLV: [[0,10],[0.03,12],[0.06,70],[0.10,105],[0.15,116],[0.22,110],[0.28,96],[0.30,88],[0.33,40],[0.36,8],[0.40,4],[0.50,5],[0.70,7],[0.77,11],[T,10]],
    mrAo: [[0,80],[0.06,78],[0.08,79],[0.11,102],[0.15,113],[0.22,108],[0.28,97],[0.30,92],[0.315,88],[0.33,92],[0.45,89],[0.60,85],[0.75,82],[T,80]],
    mrLA: [[0,9],[0.03,8],[0.06,14],[0.12,24],[0.22,32],[0.30,37],[0.34,36],[0.37,30],[0.45,14],[0.60,10],[0.70,9],[0.76,13],[T,9]],
    trRV: [[0,5],[0.03,6],[0.06,14],[0.10,24],[0.15,28],[0.22,26],[0.28,20],[0.30,16],[0.33,6],[0.36,2],[0.45,2],[0.70,4],[0.77,7],[T,5]],
    trPA: [[0,11],[0.06,10],[0.08,10.5],[0.12,22],[0.16,26],[0.22,24],[0.28,19],[0.30,17],[0.32,15],[0.34,16],[0.50,13],[0.70,12],[T,11]],
    trRA: [[0,6],[0.03,5],[0.06,8],[0.12,12],[0.22,14],[0.30,15],[0.34,13],[0.38,8],[0.45,4],[0.65,4],[0.70,5],[0.76,8],[T,6]],
    hcLV: [[0,12],[0.03,14],[0.06,82],[0.10,118],[0.16,142],[0.22,165],[0.27,130],[0.30,95],[0.33,42],[0.35,8],[0.40,4],[0.50,6],[0.70,9],[0.77,14],[T,12]],
    hcAo: [[0,82],[0.06,78],[0.10,112],[0.14,120],[0.20,112],[0.27,102],[0.30,96],[0.315,91],[0.33,96],[0.45,92],[0.60,88],[0.75,84],[T,82]],
    arLV: [[0,30],[0.03,32],[0.05,60],[0.07,95],[0.11,140],[0.16,152],[0.22,140],[0.28,110],[0.30,96],[0.33,40],[0.35,10],[0.40,12],[0.50,18],[0.65,24],[0.77,28],[T,30]],
    arAo: [[0,48],[0.03,46],[0.05,45],[0.07,90],[0.11,135],[0.16,148],[0.22,135],[0.28,110],[0.30,100],[0.315,90],[0.33,82],[0.40,70],[0.50,62],[0.65,54],[0.77,50],[T,48]],
    msLV: [[0,18],[0.03,22],[0.06,82],[0.10,108],[0.15,116],[0.22,110],[0.28,96],[0.30,90],[0.33,40],[0.36,4],[0.45,3],[0.60,4],[0.70,5],[0.78,8],[T,18]],
    msLA: [[0,20],[0.03,18],[0.05,20],[0.10,16],[0.25,22],[0.33,28],[0.36,27],[0.42,23],[0.55,19],[0.70,18],[0.77,26],[T,20]],
    nPA: [[0,10],[0.06,9],[0.08,10],[0.12,20],[0.16,25],[0.22,22],[0.28,16],[0.30,14],[0.32,12],[0.34,13],[0.50,12],[0.70,11],[T,10]],
    asdRV: [[0,4],[0.03,5],[0.06,16],[0.10,28],[0.15,32],[0.22,30],[0.28,22],[0.30,16],[0.33,6],[0.36,2],[0.45,2],[0.70,3],[0.77,5],[T,4]],
    asdPA: [[0,10],[0.06,9],[0.08,10],[0.12,20],[0.16,24],[0.22,22],[0.28,16],[0.30,14],[0.32,12],[0.34,13],[0.50,12],[0.70,11],[T,10]],
    psRV: [[0,6],[0.03,8],[0.06,20],[0.10,55],[0.16,80],[0.22,70],[0.28,45],[0.30,28],[0.33,10],[0.36,3],[0.45,2],[0.70,4],[0.77,7],[T,6]],
    psPA: [[0,9],[0.06,8],[0.09,9],[0.13,18],[0.17,22],[0.22,20],[0.28,15],[0.30,13],[0.32,11],[0.34,12],[0.50,11],[0.70,10],[T,9]],
    coaProx: [[0,95],[0.06,92],[0.10,140],[0.15,158],[0.22,150],[0.28,130],[0.30,120],[0.32,110],[0.34,112],[0.45,108],[0.60,102],[0.75,98],[T,95]],
    coaDist: [[0,72],[0.08,70],[0.14,88],[0.20,100],[0.26,96],[0.32,88],[0.36,84],[0.50,80],[0.70,75],[T,72]],
    tofRV: [[0,8],[0.03,10],[0.06,70],[0.10,110],[0.15,122],[0.22,115],[0.28,100],[0.30,80],[0.33,20],[0.36,4],[0.45,3],[0.70,5],[0.77,9],[T,8]],
    tofPA: [[0,10],[0.08,9],[0.12,16],[0.16,20],[0.22,18],[0.28,14],[0.30,12],[0.34,11],[0.50,10],[0.70,10],[T,10]]
  };

  /* trace styles: colour token, width, dash */
  var STY = {
    Ao: { label: "Aorta", tok: "a", w: 2.5, dash: "" },
    PA: { label: "Pulmonary artery", short: "PA", tok: "a", w: 2.5, dash: "" },
    LV: { label: "Left ventricle", short: "LV", tok: "d", w: 3, dash: "" },
    RV: { label: "Right ventricle", short: "RV", tok: "d", w: 3, dash: "" },
    LA: { label: "Left atrium", short: "LA", tok: "c", w: 2.5, dash: "7 4" },
    RA: { label: "Right atrium", short: "RA", tok: "c", w: 2.5, dash: "7 4" },
    RVv: { label: "Right ventricle", short: "RV", tok: "e", w: 2.5, dash: "9 3 2 3" },
    AoP: { label: "Proximal aorta", short: "Prox. Ao", tok: "a", w: 2.5, dash: "" },
    AoD: { label: "Distal aorta", short: "Distal Ao", tok: "e", w: 2.5, dash: "7 4" }
  };

  var LEFT_EV = { s1: ["MV closes", 0.03], avo: ["AV opens", 0.06], s2: ["AV closes", 0.30], mvo: ["MV opens", 0.35] };

  var M = {
    normal: {
      name: "Normal heart sounds", short: "Normal", group: "normal", side: "left",
      traces: [["Ao", "nAo"], ["LV", "nLV"], ["LA", "nLA"]], ymax: 140, pair: null,
      timing: "No murmur", shape: "S1 and S2 only",
      character: "S1 is closure of the mitral and tricuspid valves; S2 is closure of the aortic (A2) then pulmonary (P2) valves.",
      where: "Listen at all four areas", loc: "all", radiation: "Not applicable", rad: null,
      position: "Breathe in to hear S2 split",
      why: "With normal valves, flow stays smooth (laminar), so there is no murmur. Inspiration draws more blood into the right heart and delays pulmonary valve closure, so A2 and P2 move apart: physiological splitting of S2.",
      assoc: ["S2 splits on inspiration and closes up on expiration"], causes: [], severity: [],
      eff: { insp: ["split", "S2 splits: P2 comes later because right ventricular filling rises."], valsalva: ["none", "No murmur to change."], squat: ["none", "No murmur to change."], handgrip: ["none", "No murmur to change."] },
      s1: 0.8, s2: 0.75
    },
    as: {
      name: "Aortic stenosis", short: "AS", group: "systolic", side: "left",
      traces: [["Ao", "asAo"], ["LV", "asLV"], ["LA", "asLA"]], ymax: 200, pair: ["LV", "Ao"], win: [0.06, 0.30], ref: 0, gamma: 1, loud: 1,
      pairText: "LV pressure above aortic pressure during ejection",
      timing: "Ejection systolic: starts after S1 and ends before S2", shape: "Crescendo-decrescendo (diamond); peaks later as the stenosis worsens",
      character: "Harsh", where: "Aortic area: 2nd intercostal space, right sternal edge", loc: "aortic",
      radiation: "To the carotids", rad: "carotids", position: "Diaphragm; louder in expiration",
      why: "During ejection the ventricle has to push blood through a narrow valve, so LV pressure rises well above aortic pressure. The gradient builds and then falls with ejection, which gives the diamond shape. When ejection stops, flow stops, so the murmur ends before S2.",
      assoc: ["Slow-rising, low-volume pulse", "Narrow pulse pressure", "Soft or absent A2 when severe", "Heaving, undisplaced apex beat (pressure load)", "Ejection click if the valve is still mobile, for example a bicuspid valve"],
      causes: ["Calcific degeneration in older adults", "Bicuspid aortic valve", "Rheumatic heart disease"],
      severity: ["Soft or absent A2", "Late-peaking murmur", "Slow-rising pulse and narrow pulse pressure", "Loudness does not track severity: a failing ventricle can make a severe stenosis quieter"],
      eff: { insp: ["none", "Left-sided: no louder on inspiration; louder in expiration."], valsalva: ["softer", "Less venous return, so less flow across the valve."], squat: ["louder", "More venous return and stroke volume, so more flow."], handgrip: ["softer", "Higher afterload reduces the flow and gradient across the valve."] },
      s1: 0.8, s2: 0.4, snd: { f: 230, q: 0.8, g: 1 }, pitch: 3
    },
    mr: {
      name: "Mitral regurgitation", short: "MR", group: "systolic", side: "left",
      traces: [["Ao", "mrAo"], ["LV", "mrLV"], ["LA", "mrLA"]], ymax: 140, pair: ["LV", "LA"], win: [0.03, 0.345], ref: 40, gamma: 0.5, loud: 0.85,
      ev: { avo: ["AV opens", 0.08], mvo: ["MV opens", 0.34] },
      pairText: "LV pressure above left atrial pressure for the whole of systole",
      timing: "Pansystolic: from S1 up to S2, and may run just past A2", shape: "Plateau: even through systole",
      character: "Blowing, high pitched", where: "Mitral area (apex): 5th intercostal space, mid-clavicular line", loc: "mitral",
      radiation: "To the left axilla", rad: "axilla", position: "Left lateral position, diaphragm, expiration",
      why: "From the moment the mitral valve should close, LV pressure is far above left atrial pressure, so blood leaks back for the whole of systole. The gradient is large and steady, so the murmur is flat from S1 to S2. The left atrium fills from behind, giving a tall v wave.",
      assoc: ["Soft S1", "S3 if regurgitation is severe (volume load)", "Displaced, volume-loaded apex beat", "Atrial fibrillation is common"],
      causes: ["Degenerative valve disease, including mitral valve prolapse", "Functional regurgitation from a dilated left ventricle", "Ischaemic: papillary muscle dysfunction or rupture after myocardial infarction", "Rheumatic heart disease", "Infective endocarditis"],
      severity: ["An S3 and a displaced apex suggest a large volume load", "Loudness is a poor guide to severity"],
      eff: { insp: ["none", "Left-sided: no louder on inspiration; louder in expiration."], valsalva: ["softer", "Less venous return and a smaller ventricle, so less regurgitation."], squat: ["louder", "More venous return and higher afterload."], handgrip: ["louder", "Higher afterload pushes more blood back into the atrium."] },
      s1: 0.5, s2: 0.75, snd: { f: 480, q: 0.9, g: 0.8 }, pitch: 2
    },
    tr: {
      name: "Tricuspid regurgitation", short: "TR", group: "systolic", side: "right",
      traces: [["PA", "trPA"], ["RV", "trRV"], ["RA", "trRA"]], ymax: 40, pair: ["RV", "RA"], win: [0.03, 0.335], ref: 8, gamma: 0.5, loud: 0.7,
      ev: { s1: ["TV closes", 0.03], avo: ["PV opens", 0.075], s2: ["PV closes", 0.30], mvo: ["TV opens", 0.335] },
      pairText: "RV pressure above right atrial pressure for the whole of systole",
      timing: "Pansystolic", shape: "Plateau", character: "Blowing",
      where: "Tricuspid area: left lower sternal edge, 4th to 5th intercostal space", loc: "tricuspid",
      radiation: "Usually little; heard best at the lower sternal edge", rad: null, position: "Supine; louder on inspiration",
      why: "Right ventricular pressure is above right atrial pressure for the whole of systole, so blood leaks back into the atrium. Pressures are much lower than on the left (note the 0 to 40 mmHg scale). Inspiration draws more blood into the right heart, so the murmur gets louder: Carvallo's sign.",
      assoc: ["Giant v waves (cv waves) in the jugular venous pulse", "Pulsatile liver", "Peripheral oedema and ascites"],
      causes: ["Functional: right ventricular dilatation, often from pulmonary hypertension or left heart disease", "Infective endocarditis, for example in people who inject drugs", "Rheumatic heart disease", "Carcinoid syndrome"],
      severity: ["Large cv waves and a pulsatile liver suggest significant regurgitation"],
      eff: { insp: ["louder", "Carvallo's sign: inspiration increases venous return to the right heart."], valsalva: ["softer", "Less venous return."], squat: ["louder", "More venous return."], handgrip: ["none", "Little effect on the right heart."] },
      s1: 0.75, s2: 0.75, snd: { f: 400, q: 0.9, g: 0.7 }, pitch: 2
    },
    vsd: {
      name: "Ventricular septal defect", short: "VSD", group: "congenital", side: "left",
      traces: [["Ao", "nAo"], ["LV", "nLV"], ["RVv", "nRV"]], ymax: 140, pair: ["LV", "RVv"], win: [0.03, 0.31], ref: 30, gamma: 0.5, loud: 1,
      pairText: "LV pressure above RV pressure for the whole of systole",
      timing: "Pansystolic", shape: "Plateau", character: "Harsh; often loud, sometimes with a thrill",
      where: "Left sternal edge, 3rd to 4th intercostal space", loc: "lse",
      radiation: "Often heard widely over the precordium", rad: null, position: "Supine",
      why: "LV systolic pressure is far higher than RV pressure, so blood jets through the defect from left to right for the whole of systole. A small defect can make a loud murmur because the jet is narrow and fast.",
      assoc: ["Palpable thrill (grade 4 or more)", "A large defect can lead to pulmonary hypertension; the murmur may then soften as the gradient falls"],
      causes: ["Congenital (most common)", "Acquired: septal rupture after myocardial infarction"],
      severity: ["A loud murmur does not mean a large defect"],
      eff: { insp: ["none", "No consistent change."], valsalva: ["softer", "Less venous return and flow."], squat: ["louder", "Higher afterload increases the left-to-right gradient."], handgrip: ["louder", "Higher LV pressure increases left-to-right flow."] },
      s1: 0.75, s2: 0.75, snd: { f: 300, q: 0.7, g: 1 }, pitch: 3
    },
    hocm: {
      name: "Hypertrophic obstructive cardiomyopathy (HOCM)", short: "HOCM", group: "systolic", side: "left",
      traces: [["Ao", "hcAo"], ["LV", "hcLV"], ["LA", "asLA"]], ymax: 220, pair: ["LV", "Ao"], win: [0.06, 0.30], ref: 0, gamma: 1, loud: 0.95, dynamic: true,
      pairText: "LV pressure above aortic pressure, rising as the outflow tract narrows",
      timing: "Ejection systolic, often peaking in mid to late systole", shape: "Crescendo-decrescendo with a later peak",
      character: "Harsh", where: "Left sternal edge, 3rd to 4th intercostal space", loc: "lse",
      radiation: "Usually little radiation to the carotids, unlike aortic stenosis", rad: null, position: "Louder on standing or during Valsalva",
      why: "The thickened septum and the mitral leaflet drawn forward in systole (systolic anterior motion) narrow the outflow tract as the ventricle empties. The obstruction is dynamic: the smaller the ventricle, the bigger the gradient. That is why the gradient here peaks later in systole.",
      assoc: ["Jerky pulse", "Double apical impulse", "Often with mitral regurgitation from systolic anterior motion", "Family history of sudden cardiac death"],
      causes: ["Inherited cardiomyopathy, most often from variants in sarcomere protein genes"],
      severity: ["An outflow gradient of 30 mmHg or more defines obstruction; 50 mmHg or more is the usual threshold for treatment to relieve it (ESC 2023)"],
      eff: { insp: ["none", "No consistent change."], valsalva: ["louder", "Less preload makes the ventricle smaller, which narrows the outflow tract."], squat: ["softer", "More preload and afterload keep the outflow tract wider."], handgrip: ["softer", "Higher afterload keeps the ventricle larger."] },
      s1: 0.75, s2: 0.7, snd: { f: 250, q: 0.8, g: 0.95 }, pitch: 3
    },
    innocent: {
      name: "Innocent flow murmur", short: "Innocent", group: "normal", side: "left",
      traces: [["Ao", "nAo"], ["LV", "nLV"], ["LA", "nLA"]], ymax: 140, pair: ["LV", "Ao"], win: [0.06, 0.22], ref: 5, gamma: 1, loud: 0.35,
      pairText: "A tiny early difference between LV and aortic pressure as flow accelerates",
      timing: "Early to mid systolic, short", shape: "Short, soft crescendo-decrescendo",
      character: "Soft (grade 1 to 2); may sound vibratory or musical", where: "Left sternal edge or pulmonary area", loc: "pulmonary",
      radiation: "None", rad: null, position: "Often changes with posture",
      why: "The valves are normal, but brisk flow across the outflow tracts can be enough for a soft, short murmur, especially in high-flow states such as childhood, pregnancy, fever or anaemia. The heart sounds are normal.",
      assoc: ["Normal heart sounds and normal splitting of S2", "No thrill, no symptoms, normal pulses"],
      causes: ["Common in children", "High-output states: pregnancy, fever, anaemia, thyrotoxicosis"],
      severity: ["Features that are not innocent: diastolic timing, grade 3 or louder or a thrill, symptoms, abnormal heart sounds"],
      eff: { insp: ["variable", "May vary with breathing."], valsalva: ["softer", "Less venous return, so less flow."], squat: ["variable", "May vary with posture."], handgrip: ["none", "Little change."] },
      s1: 0.75, s2: 0.75, snd: { f: 170, q: 1.4, g: 0.45 }, pitch: 3
    },
    ar: {
      name: "Aortic regurgitation", short: "AR", group: "diastolic", side: "left",
      traces: [["Ao", "arAo"], ["LV", "arLV"]], ymax: 180, pair: ["Ao", "LV"], win: [0.30, T + 0.02], ref: 0, gamma: 1.4, loud: 0.65,
      ev: { avo: ["AV opens", 0.045] },
      pairText: "Aortic pressure above LV pressure through diastole",
      timing: "Early diastolic: starts at S2", shape: "Decrescendo",
      character: "High pitched, blowing", where: "Left sternal edge, 3rd to 4th intercostal space", loc: "lse",
      radiation: "Down the left sternal edge", rad: null, position: "Sitting forward, breath held in expiration, diaphragm",
      why: "After the aortic valve closes, aortic pressure is far higher than LV pressure. Blood leaks back straight away, so the murmur starts at S2. As the aorta empties and the ventricle fills, the gradient falls and the murmur fades: decrescendo. Left atrial pressure is left off this view to keep the gradient clear.",
      assoc: ["Collapsing (water-hammer) pulse", "Wide pulse pressure", "Displaced, volume-loaded apex beat", "Austin Flint murmur: a mid-diastolic rumble at the apex in severe regurgitation", "Ejection systolic flow murmur from the large stroke volume"],
      causes: ["Aortic root dilatation, for example Marfan syndrome or hypertension", "Bicuspid aortic valve", "Infective endocarditis", "Rheumatic heart disease", "Aortic dissection (acute regurgitation)"],
      severity: ["Wide pulse pressure with a low diastolic pressure", "Austin Flint murmur", "In acute severe regurgitation the murmur can be short and quiet"],
      eff: { insp: ["none", "Left-sided: no louder on inspiration; louder in expiration."], valsalva: ["softer", "Less venous return and flow."], squat: ["louder", "Higher afterload raises aortic diastolic pressure."], handgrip: ["louder", "Higher afterload increases the back-leak."] },
      s1: 0.75, s2: 0.75, snd: { f: 650, q: 1, g: 0.6 }, pitch: 1
    },
    ms: {
      name: "Mitral stenosis", short: "MS", group: "diastolic", side: "left",
      traces: [["Ao", "nAo"], ["LV", "msLV"], ["LA", "msLA"]], ymax: 140, pair: ["LA", "LV"], win: [0.36, T + 0.025], ref: 0, gamma: 1, loud: 1.15, os: 0.36,
      ev: { s1: ["MV closes", 0.025], mvo: ["MV opens", 0.355] },
      pairText: "Left atrial pressure above LV pressure through diastole",
      timing: "Mid-diastolic, after an opening snap; presystolic accentuation in sinus rhythm", shape: "Low rumble that fades, then builds again just before S1 (atrial contraction)",
      character: "Low-pitched rumble", where: "Apex", loc: "mitral",
      radiation: "None; localised to the apex", rad: null, position: "Left lateral position, bell, expiration; easier to hear after exercise",
      why: "The narrowed mitral valve holds pressure back in the left atrium, so left atrial pressure stays above LV pressure through diastole. The stiff valve snaps open (opening snap) and the gradient drives a low rumble. Atrial contraction raises the gradient again just before S1, if the heart is in sinus rhythm.",
      assoc: ["Loud S1", "Opening snap", "Malar flush", "Atrial fibrillation is common, and presystolic accentuation is then lost", "Tapping, undisplaced apex beat"],
      causes: ["Rheumatic heart disease (most common)", "Mitral annular calcification in older adults"],
      severity: ["A shorter interval from S2 to the opening snap means higher left atrial pressure and more severe stenosis", "A longer murmur means more severe stenosis"],
      eff: { insp: ["none", "Left-sided: no louder on inspiration; louder in expiration."], valsalva: ["softer", "Less venous return, so less flow across the valve."], squat: ["louder", "More venous return."], handgrip: ["variable", "Inconsistent; exercise and a faster heart rate make it louder."] },
      s1: 1.0, s2: 0.75, snd: { f: 95, q: 0.7, g: 1.3 }, pitch: 5
    },
    asd: {
      name: "Atrial septal defect", short: "ASD", group: "congenital", side: "right",
      traces: [["PA", "asdPA"], ["RV", "asdRV"]], ymax: 40, pair: ["RV", "PA"], win: [0.075, 0.26], ref: 0, gamma: 1, loud: 0.45, split: "fixed",
      ev: { s1: ["TV closes", 0.03], avo: ["PV opens", 0.075], s2: ["PV closes", 0.32], mvo: ["TV opens", 0.35] },
      pairText: "A modest gradient as extra pulmonary flow crosses a normal pulmonary valve",
      timing: "Ejection systolic", shape: "Soft crescendo-decrescendo",
      character: "Soft; from increased pulmonary flow, not from flow across the defect itself",
      where: "Upper left sternal edge (pulmonary area)", loc: "pulmonary",
      radiation: "Little", rad: null, position: "Supine; the key sign is a fixed split of S2",
      why: "The defect lets blood pass from the left atrium to the right atrium, so the right heart handles a larger volume. That extra flow across a normal pulmonary valve makes a soft ejection systolic murmur at the upper left sternal edge. Right ventricular ejection stays prolonged through the respiratory cycle, so A2 and P2 stay apart: a fixed split S2. The atrial defect itself is usually silent because the pressure difference across it is small.",
      assoc: ["Fixed splitting of S2 (does not close on expiration)", "A mid-diastolic flow rumble at the lower left sternal edge may appear if pulmonary (and therefore tricuspid) flow is high"],
      causes: ["Congenital: ostium secundum, ostium primum or sinus venosus defects"],
      severity: ["A fixed split S2 and a pulmonary flow murmur suggest a sizeable shunt, but imaging is needed to quantify it"],
      eff: { insp: ["fixed", "The split stays fixed: A2 and P2 remain apart on inspiration and expiration. The flow murmur may change a little."], valsalva: ["softer", "Less venous return, so less pulmonary flow."], squat: ["louder", "More venous return increases pulmonary flow."], handgrip: ["none", "No consistent change."] },
      s1: 0.75, s2: 0.7, hint: "S2 is widely split and stays split when the patient breathes out (fixed split)."
    },
    pda: {
      name: "Patent ductus arteriosus", short: "PDA", group: "congenital", side: "left",
      traces: [["Ao", "nAo"], ["PA", "nPA"]], ymax: 140, pair: ["Ao", "PA"], win: [0, T], ref: 0, gamma: 1, loud: 0.7, machinery: true,
      ev: { s1: ["MV closes", 0.03], avo: ["AV opens", 0.06], s2: ["AV closes", 0.30], mvo: ["MV opens", 0.35] },
      pairText: "Aortic pressure stays above pulmonary artery pressure through systole and diastole",
      timing: "Continuous: starts after S1, runs through S2, and fades in diastole", shape: "Machinery: builds towards S2, then fades",
      character: "Rough, machinery-like", where: "Under the left clavicle (left infraclavicular area)", loc: "infraclav",
      radiation: "Towards the left sternal edge or the back", rad: null, position: "Sitting or lying; diaphragm",
      why: "A patent ductus joins the descending aorta to the pulmonary artery. In the usual case, without pulmonary hypertension, aortic pressure is higher than pulmonary pressure in both systole and diastole, so flow (and the murmur) is continuous. Classically the murmur is loudest around S2. If pulmonary pressure rises, the diastolic part softens and may disappear.",
      assoc: ["Collapsing pulse and a wide pulse pressure if the shunt is large", "A loud P2 if pulmonary pressure is high"],
      causes: ["Persistent arterial duct after birth", "More common in preterm infants"],
      severity: ["A large shunt can cause volume load of the left heart and, later, pulmonary hypertension"],
      eff: { insp: ["none", "Not a classic right-heart chamber murmur, so inspiration does not reliably change it."], valsalva: ["softer", "Less venous return may reduce flow, but this is not a standard bedside test for PDA."], squat: ["variable", "Higher afterload may increase left-to-right flow; the effect is not as well standardised as for valve lesions."], handgrip: ["variable", "Higher systemic resistance may increase left-to-right flow; treat this as uncertain."] },
      s1: 0.75, s2: 0.75, hint: "The murmur is continuous and often described as machinery-like, under the left clavicle."
    },
    coa: {
      name: "Coarctation of the aorta", short: "CoA", group: "congenital", side: "left",
      traces: [["AoP", "coaProx"], ["AoD", "coaDist"]], ymax: 180, pair: ["AoP", "AoD"], win: [0.08, 0.34], ref: 0, gamma: 1, loud: 0.8,
      ev: { s1: ["MV closes", 0.03], avo: ["AV opens", 0.06], s2: ["AV closes", 0.30], mvo: ["MV opens", 0.35] },
      pairText: "A systolic pressure drop from the proximal aorta to the aorta beyond the coarctation",
      timing: "Systolic, and may spill a little into diastole if the narrowing is severe", shape: "Ejection systolic; not a classic diamond in every patient",
      character: "Often harsh", where: "Left infraclavicular area, or the back between the scapulae", loc: "infraclav",
      radiation: "To the back, between the scapulae", rad: "back", position: "Listen at the front and over the back",
      why: "A narrowing of the descending aorta, usually just after the left subclavian artery, forces a pressure drop during ejection. That gradient drives a systolic murmur, heard best under the left clavicle or over the back. Blood pressure is higher in the arms than in the legs, and the femoral pulse is delayed and weakened (radio-femoral delay). If large collaterals form, they can add a continuous murmur.",
      assoc: ["Radio-femoral delay", "Hypertension in the arms, with lower pressure in the legs", "A bicuspid aortic valve is often also present", "Continuous murmurs over the back or chest wall if collateral arteries are well developed"],
      causes: ["Congenital narrowing of the thoracic aorta"],
      severity: ["A large arm-to-leg pressure difference and well-developed collaterals suggest a tighter narrowing, but imaging is needed to quantify it"],
      eff: { insp: ["none", "No consistent change with breathing."], valsalva: ["none", "These standard valve manoeuvres are not a reliable test for coarctation."], squat: ["none", "These standard valve manoeuvres are not a reliable test for coarctation."], handgrip: ["none", "These standard valve manoeuvres are not a reliable test for coarctation."] },
      s1: 0.75, s2: 0.75, hint: "There is radio-femoral delay, and the blood pressure is higher in the arms than in the legs."
    },
    ps: {
      name: "Pulmonary stenosis", short: "PS", group: "congenital", side: "right",
      traces: [["PA", "psPA"], ["RV", "psRV"]], ymax: 100, pair: ["RV", "PA"], win: [0.075, 0.30], ref: 0, gamma: 1, loud: 1, split: "wide", click: 0.08,
      ev: { s1: ["TV closes", 0.03], avo: ["PV opens", 0.075], s2: ["PV closes", 0.33], mvo: ["TV opens", 0.36] },
      pairText: "RV pressure above pulmonary artery pressure during ejection",
      timing: "Ejection systolic: starts after S1 and ends before S2", shape: "Crescendo-decrescendo (diamond)",
      character: "Harsh", where: "Upper left sternal edge (pulmonary area)", loc: "pulmonary",
      radiation: "Towards the left neck or the back, not typically to the right carotids in the way aortic stenosis is", rad: null, position: "Louder on inspiration",
      why: "The right ventricle has to push blood through a narrow pulmonary valve, so RV pressure rises above pulmonary artery pressure during ejection. The gradient rises and falls with flow, giving a diamond-shaped murmur. A mobile valve may produce an ejection click as it opens. Pulmonary closure is delayed, so S2 is widely split, and P2 may be soft if the stenosis is severe.",
      assoc: ["Ejection click (earlier, and sometimes softer, on inspiration)", "Wide splitting of S2", "Soft P2 when severe", "A right ventricular heave if the ventricle is pressure-loaded"],
      causes: ["Congenital (most common)", "May occur as part of other congenital lesions, including tetralogy of Fallot"],
      severity: ["A later peak, a softer P2 and a higher RV-to-PA gradient suggest more severe stenosis", "Loudness alone is a poor guide"],
      eff: { insp: ["louder", "A right-sided murmur: inspiration increases venous return to the right heart."], valsalva: ["softer", "Less venous return, so less flow across the valve."], squat: ["louder", "More venous return and stroke volume."], handgrip: ["none", "Little consistent effect on the right heart."] },
      s1: 0.75, s2: 0.55, p2: 0.4, hint: "There may be an ejection click, and S2 is widely split. The murmur is louder on inspiration."
    },
    tof: {
      name: "Tetralogy of Fallot", short: "ToF", group: "congenital", side: "right",
      traces: [["LV", "nLV"], ["RVv", "tofRV"], ["PA", "tofPA"]], ymax: 140, pair: ["RVv", "PA"], win: [0.06, 0.24], ref: 0, gamma: 1, loud: 0.85, split: "single",
      ev: { s1: ["TV closes", 0.03], avo: ["PV opens", 0.06], s2: ["AV closes", 0.30], mvo: ["TV opens", 0.35] },
      pairText: "A systolic gradient from the high-pressure RV (at systemic pressure) to the pulmonary artery; LV and RV systolic pressures are similar because of the large VSD",
      timing: "Ejection systolic, often shorter when the obstruction is more severe", shape: "Crescendo-decrescendo, ending before S2",
      character: "Harsh", where: "Upper left sternal edge (pulmonary area)", loc: "pulmonary",
      radiation: "Little; not a pansystolic VSD murmur", rad: null, position: "The murmur may get louder when squatting increases pulmonary flow",
      why: "Tetralogy combines a large VSD, overriding aorta, right ventricular outflow obstruction and right ventricular hypertrophy. Because the VSD is large, LV and RV systolic pressures equalise, so there is little gradient across the defect and the VSD itself is quiet. The murmur is an ejection systolic sound from flow through the obstructed right ventricular outflow tract. P2 is soft or inaudible, so S2 is single (A2 only).",
      assoc: ["Single S2", "Cyanosis (degree varies with the severity of outflow obstruction)", "Clubbing in longer-standing cyanosis", "Squatting in older children, which raises systemic resistance and pulmonary flow"],
      causes: ["Congenital: the four features above, with right ventricular outflow obstruction at valvar, subvalvar or both levels"],
      severity: ["A shorter, softer murmur can mean tighter outflow obstruction and less pulmonary flow, often with more cyanosis"],
      eff: { insp: ["variable", "The murmur comes from the right ventricular outflow tract, but tetralogy physiology is not a simple right-sided valve lesion, so the effect of inspiration is not used as a standard test."], valsalva: ["softer", "Less venous return may reduce pulmonary flow."], squat: ["louder", "Squatting raises systemic resistance, reduces right-to-left shunting and increases pulmonary flow, so the outflow murmur may get louder."], handgrip: ["louder", "Higher systemic resistance may increase pulmonary flow, similar in direction to squatting; this is less often described than squatting itself."] },
      s1: 0.75, s2: 0.7, hint: "S2 is single. The murmur comes from right ventricular outflow obstruction, not from the VSD."
    }
  };
  var ORDER = {
    normal: ["normal", "innocent"],
    systolic: ["as", "mr", "tr", "hocm"],
    diastolic: ["ar", "ms"],
    congenital: ["vsd", "asd", "pda", "coa", "ps", "tof"]
  };
  var GROUP_LABEL = { normal: "Normal and innocent", systolic: "Systolic", diastolic: "Diastolic", congenital: "Congenital" };

  var MANS = [
    { id: "rest", label: "At rest", note: "Quiet breathing, lying at about 45 degrees." },
    { id: "insp", label: "Breath in", note: "Inspiration increases venous return to the right heart." },
    { id: "valsalva", label: "Valsalva", note: "Strain against a closed airway: venous return and preload fall." },
    { id: "squat", label: "Squat", note: "Squatting from standing: venous return and afterload rise." },
    { id: "handgrip", label: "Handgrip", note: "Sustained handgrip: afterload rises." }
  ];
  var GAIN = { louder: 1.4, softer: 0.5, none: 1, variable: 1, split: 1, fixed: 1 };
  var EFF_WORD = { louder: "Louder", softer: "Softer", none: "Little change", variable: "Variable", split: "S2 splits", fixed: "Split stays fixed" };
  var HOCM_DYN = { rest: 1, insp: 1, valsalva: 1.5, squat: 0.55, handgrip: 0.6 };

  /* ---------- maths ---------- */
  function monotone(keys) {
    var n = keys.length, xs = [], ys = [], d = [], m = [], i;
    for (i = 0; i < n; i++) { xs.push(keys[i][0]); ys.push(keys[i][1]); }
    for (i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (i = 1; i < n - 1; i++) m[i] = (d[i - 1] * d[i] <= 0) ? 0 : (d[i - 1] + d[i]) / 2;
    for (i = 0; i < n - 1; i++) {
      if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
      var a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b;
      if (s > 9) { var tau = 3 / Math.sqrt(s); m[i] = tau * a * d[i]; m[i + 1] = tau * b * d[i]; }
    }
    return function (x) {
      x = ((x % T) + T) % T;
      var k = 0; while (k < n - 2 && x > xs[k + 1]) k++;
      var h = xs[k + 1] - xs[k], t = (x - xs[k]) / h, t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * ys[k] + (t3 - 2 * t2 + t) * h * m[k] + (-2 * t3 + 3 * t2) * ys[k + 1] + (t3 - t2) * h * m[k + 1];
    };
  }
  var FN = {}; Object.keys(K).forEach(function (k) { FN[k] = monotone(K[k]); });
  function smooth(e0, e1, x) { var t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); }

  /* ---------- state ---------- */
  var S = { id: "as", man: "rest", anim: false, test: null };

  function events(m) {
    var ev = {}; Object.keys(LEFT_EV).forEach(function (k) { ev[k] = LEFT_EV[k].slice(); });
    if (m.ev) Object.keys(m.ev).forEach(function (k) { ev[k] = m.ev[k]; });
    return ev;
  }
  function effOf(m, man) { return man === "rest" ? ["none", ""] : m.eff[man]; }
  function splitOf(m, man) {
    if (m.split === "single") return 0;
    if (m.split === "fixed") return 0.04;
    if (m.split === "wide") return man === "insp" ? 0.055 : 0.04;
    return man === "insp" ? 0.04 : 0.015;
  }

  function clipMapForLesion(id) {
    var hs = window.__heartSounds, sync = window.HeartSoundSync;
    if (!hs || !sync || typeof hs.primaryClipForLesion !== "function") return null;
    var c = hs.primaryClipForLesion(id);
    if (!c || !sync.clips[c.id]) return null;
    return sync.clips[c.id];
  }
  function warpSpec(m, map) {
    var ev0 = events(m);
    var s1 = ev0.s1[1], s2tb = ev0.s2[1];
    var s2d = (map && map.s2Present && map.sysFrac != null) ? (s1 + map.sysFrac * T) : s2tb;
    return { s1: s1, s2tb: s2tb, s2d: s2d, active: Math.abs(s2d - s2tb) > 0.004 };
  }
  function toTextbook(td, w) {
    if (!w || !w.active) return ((td % T) + T) % T;
    td = ((td % T) + T) % T;
    if (td <= w.s1) return td;
    if (td <= w.s2d) return w.s1 + (td - w.s1) / Math.max(1e-6, w.s2d - w.s1) * (w.s2tb - w.s1);
    return w.s2tb + (td - w.s2d) / Math.max(1e-6, T - w.s2d) * (T - w.s2tb);
  }
  function toDisplay(tt, w) {
    if (!w || !w.active) return ((tt % T) + T) % T;
    tt = ((tt % T) + T) % T;
    if (tt <= w.s1) return tt;
    if (tt <= w.s2tb) return w.s1 + (tt - w.s1) / Math.max(1e-6, w.s2tb - w.s1) * (w.s2d - w.s1);
    return w.s2d + (tt - w.s2tb) / Math.max(1e-6, T - w.s2tb) * (T - w.s2d);
  }


  /* Standard phonocardiogram shapes, drawn in our style. Windows are in
     display time and already follow the warped S1/S2 (and OS or click). */
  var SCHEME = {
    as: { kind: "diamond", from: "avo", to: "s2", peakU: 0.50 },
    mr: { kind: "plateau", from: "s1", to: "s2" },
    tr: { kind: "plateau", from: "s1", to: "s2" },
    vsd: { kind: "plateau", from: "s1", to: "s2" },
    hocm: { kind: "diamond", from: "avo", to: "s2", peakU: 0.72 },
    innocent: { kind: "diamond", from: "avo", to: "early-sys", peakU: 0.45 },
    ar: { kind: "decrescendo", from: "s2", to: "early-dias" },
    ms: { kind: "rumble", from: "os", to: "next-s1" },
    asd: { kind: "diamond", from: "avo", to: "pre-s2", peakU: 0.45 },
    pda: { kind: "machinery", from: "s1", to: "next-s1" },
    coa: { kind: "diamond", from: "avo", to: "s2", peakU: 0.55 },
    ps: { kind: "diamond", from: "click", to: "s2", peakU: 0.50 },
    tof: { kind: "diamond", from: "avo", to: "s2", peakU: 0.50 }
  };
  function schemeTime(key, ev, clickT, osT) {
    if (key === "s1") return ev.s1[1];
    if (key === "s2") return ev.s2[1];
    if (key === "avo") return ev.avo ? ev.avo[1] : ev.s1[1] + 0.03;
    if (key === "mvo") return ev.mvo ? ev.mvo[1] : ev.s2[1] + 0.05;
    if (key === "click") return clickT != null ? clickT : (ev.avo ? ev.avo[1] : ev.s1[1] + 0.04);
    if (key === "os") return osT != null ? osT : (ev.mvo ? ev.mvo[1] : ev.s2[1] + 0.05);
    if (key === "next-s1") return ev.s1[1] + T;
    return 0;
  }
  function shapeY(kind, u, peakU) {
    u = Math.max(0, Math.min(1, u));
    if (kind === "plateau") {
      var edge = 0.06;
      if (u < edge) return Math.sin((u / edge) * Math.PI / 2);
      if (u > 1 - edge) return Math.sin(((1 - u) / edge) * Math.PI / 2);
      return 1;
    }
    if (kind === "decrescendo") {
      var att = 0.06;
      var y = Math.pow(1 - u, 1.2);
      if (u < att) y *= Math.sin((u / att) * Math.PI / 2);
      return y;
    }
    if (kind === "rumble") {
      /* After the opening snap, a diastolic murmur that builds towards the
         next S1 (presystolic accentuation), as in the Michigan MS drawing. */
      var y = 0.28 + 0.72 * Math.pow(u, 1.15);
      var att = 0.07;
      if (u < att) y *= Math.sin((u / att) * Math.PI / 2);
      return y;
    }
    if (kind === "machinery") {
      /* Continuous, louder around S2: peakU is the phase of S2 in the window. */
      var pk = peakU == null ? 0.36 : peakU;
      var d = Math.abs(u - pk);
      return 0.28 + 0.72 * Math.exp(-0.5 * (d / 0.22) * (d / 0.22));
    }
    /* diamond / crescendo-decrescendo, slightly rounded like the library schematics */
    var pk = peakU == null ? 0.5 : peakU;
    var y = u <= pk ? (u / Math.max(1e-6, pk)) : (1 - (u - pk) / Math.max(1e-6, 1 - pk));
    return Math.sin(Math.max(0, y) * Math.PI / 2);
  }
  function paintScheme(env, t0, t1, amp, kind, peakU) {
    if (!(amp > 0) || t1 <= t0) return;
    for (var i = 0; i < N; i++) {
      var t = i / N * T, tt = t;
      if (t1 > T && t < (t1 - T)) tt = t + T;
      if (tt < t0 || tt > t1) continue;
      var u = (tt - t0) / (t1 - t0);
      var y = shapeY(kind, u, peakU) * amp;
      if (y > env[i]) env[i] = y;
    }
  }
  function schemeEnv(id, ev, man, clickT, osT, m) {
    var env = new Array(N).fill(0);
    var spec = SCHEME[id];
    if (!spec || !m.pair) return env;
    var t0 = schemeTime(spec.from, ev, clickT, osT);
    var t1;
    if (spec.to === "early-sys") t1 = t0 + 0.16;
    else if (spec.to === "early-dias") {
      var dias = ev.s1[1] + T - ev.s2[1];
      t1 = ev.s2[1] + Math.min(0.16, 0.36 * Math.max(0.08, dias));
    } else if (spec.to === "pre-s2") t1 = ev.s2[1] - 0.04;
    else t1 = schemeTime(spec.to, ev, clickT, osT);
    /* Keep a small gap so S1/S2 spindles stay clean, except a plateau which
       runs from S1 to S2 as in the library holosystolic drawing. */
    if (spec.kind !== "plateau" && spec.kind !== "machinery") {
      if (spec.from === "s2" || spec.from === "os" || spec.from === "click" || spec.from === "avo") t0 += 0.008;
      if (spec.to === "s2" || spec.to === "pre-s2") t1 -= 0.006;
    }
    var loud = (m.loud || 1) * GAIN[effOf(m, man)[0]];
    if (m.dynamic) {
      var dyn = HOCM_DYN[man];
      loud = (m.loud || 1) * Math.min(1.5, Math.max(0.5, dyn));
    }
    loud = Math.min(1.15, Math.max(0.2, loud));
    var peakU = spec.peakU;
    if (spec.kind === "machinery") {
      var s2 = ev.s2[1];
      if (s2 < t0) s2 += T;
      peakU = (s2 - t0) / Math.max(1e-6, t1 - t0);
    }
    paintScheme(env, t0, t1, loud, spec.kind, peakU);
    return env;
  }

  /* sampled model for the current murmur and manoeuvre */
  function model(id, man) {
    var m = M[id], tr = {}, i, t, tTb;
    var map = clipMapForLesion(id);
    var w = warpSpec(m, map);
    m.traces.forEach(function (p) { tr[p[0]] = []; });
    var dyn = m.dynamic ? HOCM_DYN[man] : 1;
    for (i = 0; i < N; i++) {
      t = i / N * T;
      tTb = toTextbook(t, w);
      m.traces.forEach(function (p) {
        var v = FN[p[1]](tTb);
        if (dyn !== 1 && p[0] === "LV") {
          var ao = FN["hcAo"](tTb), sysTb = tTb >= 0.06 && tTb <= 0.30;
          if (sysTb && v > ao) v = ao + (v - ao) * dyn;
        }
        tr[p[0]].push(v);
      });
    }
    var env = new Array(N).fill(0), grad = new Array(N).fill(0), gmax = 0;
    if (m.pair) {
      var hi = tr[m.pair[0]], lo = tr[m.pair[1]];
      for (i = 0; i < N; i++) {
        t = i / N * T;
        var tt = (m.win[1] > T && t < m.win[0]) ? t + T : t;
        var w0 = toDisplay(m.win[0] % T, w), w1 = m.win[1];
        if (m.win[1] > T) w1 = T + toDisplay(m.win[1] - T, w);
        else w1 = m.win[1] >= T ? T : toDisplay(m.win[1], w); /* a whole-beat window ends at T, not 0 */
        if (w1 > T && t < w0) tt = t + T;
        else tt = t;
        if (tt < w0 || tt > w1) continue;
        var g = Math.max(0, hi[i] - lo[i]);
        if (!m.machinery) g *= smooth(w0, w0 + 0.012, tt) * (1 - smooth(w1 - 0.008, w1, tt));
        grad[i] = g; if (g > gmax) gmax = g;
      }
      var ref = m.ref || gmax || 1;
    }
    var ev = events(m);
    ev.s2 = [ev.s2[0], w.s2d];
    if (ev.avo) ev.avo = [ev.avo[0], toDisplay(ev.avo[1], w)];
    if (ev.mvo) ev.mvo = [ev.mvo[0], toDisplay(ev.mvo[1], w)];
    /* Paired library phonocardiograms on this page are drawn with a single S2
       (or no S2, for this AS recording). Keep that, rather than a textbook split. */
    var split = map ? 0 : splitOf(m, man);
    var clickT = m.click != null ? toDisplay(m.click, w) : null;
    var osT = m.os != null ? toDisplay(m.os, w) : null;
    env = schemeEnv(id, ev, man, clickT, osT, m);
    return {
      m: m, tr: tr, env: env, grad: grad, gmax: gmax, ev: ev, split: split,
      map: map, s2Absent: !!(map && !map.s2Present), warp: w,
      clickT: clickT, osT: osT
    };
  }

  /* ---------- DOM helpers ---------- */
  function $(id) { return document.getElementById(id); }
  function el(tag, attrs, parent, text) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) if (attrs[k] !== undefined && attrs[k] !== null) e.setAttribute(k, attrs[k]);
    if (text !== undefined) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function tok() { return window.PhysioTheme ? PhysioTheme.tokens() : { a: "#184A63", b: "#0B6B5F", c: "#9A3412", d: "#1A2330", e: "#5C4A2E", text: "#1A2330", muted: "#4E5968", border: "#D4D0C8", grid: "#E4DFD6", surface: "#FFFFFF" }; }

  function showPlayhead() {
    if (S.test) return false;
    var hs = window.__heartSounds;
    return !!(hs && typeof hs.primaryClipForLesion === "function" && hs.primaryClipForLesion(S.id));
  }

  /* ---------- drawing ---------- */
  var geo = null;
  function spindle(svg, cx, base, hw, hh, fill) {
    var d = "M " + (cx - hw).toFixed(1) + " " + base.toFixed(1) +
      " C " + (cx - hw).toFixed(1) + " " + (base - hh).toFixed(1) + ", " +
      (cx + hw).toFixed(1) + " " + (base - hh).toFixed(1) + ", " +
      (cx + hw).toFixed(1) + " " + base.toFixed(1) +
      " C " + (cx + hw).toFixed(1) + " " + (base + hh).toFixed(1) + ", " +
      (cx - hw).toFixed(1) + " " + (base + hh).toFixed(1) + ", " +
      (cx - hw).toFixed(1) + " " + base.toFixed(1) + " Z";
    el("path", { d: d, fill: fill, stroke: "none" }, svg);
  }
  function testAudioMode() {
    return !!(S.test && S.test.mode && S.test.mode.indexOf("audio") === 0);
  }
  function testClipMap() {
    if (!testAudioMode() || !S.test.clip || !window.HeartSoundSync) return null;
    return HeartSoundSync.clips[S.test.clip] || null;
  }
  function quizViewerTime() {
    var hs = window.__heartSounds, map = testClipMap();
    if (!hs || !map || typeof hs.viewerTime !== "function") return 0;
    if (hs.viewerClipId && hs.viewerClipId() !== S.test.clip) return 0;
    return hs.viewerTime() || 0;
  }
  function drawQuizStrip(svg, L, R, W, phTop, phH, fs, c) {
    var map = testClipMap();
    var base = phTop + phH / 2 + 6, amp = phH / 2 - 14;
    el("line", { x1: L, x2: W - R, y1: base, y2: base, stroke: c.border, "stroke-width": 1 }, svg);
    el("text", { x: 4, y: phTop + 10, "font-size": fs - 1, fill: c.muted, "class": "mm-sans" }, svg, "Sound");
    var revealed = !!(S.test && S.test.answered);
    var note = "S1 is marked, timed to the recording, as the pulse would be. Listen for S2 and added sounds.";
    if (revealed && map && !map.s2Present) note = "S2 is not heard on this recording. S1 is marked, as the pulse would be.";
    else if (revealed) note = "S1 and S2 timed to this recording. See the phonocardiogram in the explanation panel.";
    if (!map || !map.s1 || !map.period) return;
    var period = map.period, beats = 3, inner = W - L - R, beatW = inner / beats;
    var s2off = null;
    if (revealed && map.s2Present && map.sysFrac != null) s2off = map.sysFrac * period;
    function xBeat(bi, dt) { return L + bi * beatW + (dt / period) * beatW; }
    var b;
    for (b = 0; b < beats; b++) {
      el("line", { x1: xBeat(b, 0), x2: xBeat(b, 0), y1: phTop + 8, y2: phTop + phH - 16, stroke: c.muted, "stroke-width": 1, "stroke-dasharray": "2 3" }, svg);
      spindle(svg, xBeat(b, 0), base, 7, Math.max(10, 0.85 * amp), c.d);
      if (s2off != null) {
        el("line", { x1: xBeat(b, s2off), x2: xBeat(b, s2off), y1: phTop + 8, y2: phTop + phH - 16, stroke: c.muted, "stroke-width": 1, "stroke-dasharray": "5 4" }, svg);
        spindle(svg, xBeat(b, s2off), base, 5.5, Math.max(8, 0.7 * amp), c.d);
      }
    }
    el("text", { x: xBeat(1, 0), y: phTop + 14, "text-anchor": "middle", "font-size": fs, "font-weight": 700, fill: c.text, "class": "mm-sans mm-halo" }, svg, "S1");
    if (s2off != null) el("text", { x: xBeat(1, s2off), y: phTop + 14, "text-anchor": "middle", "font-size": fs, "font-weight": 700, fill: c.text, "class": "mm-sans mm-halo" }, svg, "S2");
    var ay = phTop + phH + 4;
    el("line", { x1: L, x2: W - R, y1: ay, y2: ay, stroke: c.muted, "stroke-width": 1 }, svg);
    if (W < 420) {
      var noteLines = (revealed && map && !map.s2Present)
        ? ["S2 is not heard on this recording.", "S1 is marked, as the pulse would be."]
        : (revealed
          ? ["S1 and S2 timed to this recording.", "See the explanation panel below."]
          : ["S1 is marked, timed to the recording.", "Listen for S2 and added sounds."]);
      var nt = el("text", { x: (L + W - R) / 2, y: ay + 15, "text-anchor": "middle", "font-size": fs - 1, "font-weight": 600, fill: c.text, "class": "mm-sans" }, svg);
      noteLines.forEach(function (ln, li) { el("tspan", { x: (L + W - R) / 2, dy: li ? "14" : "0" }, nt, ln); });
    } else {
      el("text", { x: (L + W - R) / 2, y: ay + 16, "text-anchor": "middle", "font-size": fs - 1, "font-weight": 600, fill: c.text, "class": "mm-sans" }, svg, note);
    }
    var ph = el("g", { id: "mmQuizHead" }, svg);
    el("line", { x1: 0, x2: 0, y1: phTop, y2: phTop + phH - 2, stroke: c.text, "stroke-width": 2 }, ph);
    el("path", { d: "M -6 " + (phTop - 2) + " L 6 " + (phTop - 2) + " L 0 " + (phTop + 6) + " Z", fill: c.text }, ph);
    geo.quiz = { period: period, beatW: beatW, L: L, s2off: s2off, map: map };
    updateQuizPlayhead();
  }
  function updateQuizPlayhead() {
    var g = $("mmQuizHead");
    if (!g || !geo || !geo.quiz) return;
    var map = geo.quiz.map, period = geo.quiz.period;
    var t = quizViewerTime();
    if (window.HeartSoundSync && HeartSoundSync.wrapTime) t = HeartSoundSync.wrapTime(t, map);
    var s1 = map.s1, i = 0, phase = 0;
    if (s1 && s1.length && window.HeartSoundSync && HeartSoundSync.findBeat) {
      i = HeartSoundSync.findBeat(s1, period, t);
      if (i < 0) phase = 0;
      else if (i >= s1.length - 1) phase = Math.max(0, t - s1[i]);
      else phase = Math.max(0, t - s1[i]);
    }
    phase = phase % period;
    if (phase < 0) phase += period;
    var x = geo.quiz.L + geo.quiz.beatW + (phase / period) * geo.quiz.beatW;
    g.setAttribute("transform", "translate(" + x.toFixed(1) + ",0)");
  }
  function render(md) {
    var box = $("mmSvgBox"), svg = $("mmSvg");
    var W = Math.max(320, Math.min(760, Math.round(box.clientWidth || 700)));
    var narrow = W < 560;
    var L = narrow ? 40 : 50, R = narrow ? 50 : 66;
    var pTop = 26, pH = narrow ? 170 : 210, evH = 48, phTop = pTop + pH + evH + 10, phH = narrow ? 96 : 110, axisH = 42;
    var c = tok();
    if (!md) md = model(S.id, S.man);
    /* S2-absent note: on a phone, wrap it to the drawing width and start it
       below the axis label so the two never overlap. */
    var s2Lines = ["S2 may be soft, single or absent in severe AS, and is often still heard ", "in milder AS. This recording happens to have no audible S2."];
    if (md.s2Absent && narrow) {
      var s2Max = Math.max(20, Math.floor((W - L - 8) / (11 * 0.6))), s2Cur = "";
      var s2Words = s2Lines.join("").replace(/\s+$/, "").split(" ");
      s2Lines = [];
      s2Words.forEach(function (wd) {
        if (s2Cur && (s2Cur + " " + wd).length > s2Max) { s2Lines.push(s2Cur); s2Cur = wd; }
        else s2Cur = s2Cur ? s2Cur + " " + wd : wd;
      });
      if (s2Cur) s2Lines.push(s2Cur);
    }
    if (md.s2Absent) axisH = narrow ? 50 + 14 * s2Lines.length : 58;
    var H = phTop + phH + axisH;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.setAttribute("width", W); svg.setAttribute("height", H);
    svg.innerHTML = "";
    var m = md.m, quizStrip = testAudioMode() && (!S.test.answered || S.test.mode === "audio-clip");
    var masked = S.test && (S.test.mode === "audio-clip" || !S.test.answered);
    var fs = narrow ? 12 : 13;
    var x = function (t) { return L + (t / T) * (W - L - R); };
    var yP = function (p) { return pTop + pH - (p / m.ymax) * pH; };
    geo = { x: x, top: pTop, bottom: phTop + phH, W: W };

    if (window.PhysioTheme) PhysioTheme.ensurePatterns(svg);
    var defs = el("defs", {}, svg);
    var pat = el("pattern", { id: "mm-grad", patternUnits: "userSpaceOnUse", width: 7, height: 7, patternTransform: "rotate(45)" }, defs);
    el("rect", { width: 7, height: 7, fill: c.b, "fill-opacity": "0.16" }, pat);
    el("line", { x1: 0, y1: 0, x2: 0, y2: 7, stroke: c.b, "stroke-width": 2.2 }, pat);
    var patM = el("pattern", { id: "mm-murmur", patternUnits: "userSpaceOnUse", width: 6, height: 6, patternTransform: "rotate(-45)" }, defs);
    el("rect", { width: 6, height: 6, fill: c.b, "fill-opacity": "0.10" }, patM);
    el("line", { x1: 0, y1: 0, x2: 0, y2: 6, stroke: c.b, "stroke-width": 1.8 }, patM);

    var ev = md.ev;
    /* systole band */
    if (!quizStrip) {
      [[pTop, pH], [phTop, phH]].forEach(function (b) {
        el("rect", { x: x(ev.s1[1]), y: b[0], width: x(ev.s2[1]) - x(ev.s1[1]), height: b[1], fill: c.grid, "fill-opacity": "0.45" }, svg);
      });
      el("text", { x: (x(ev.s1[1]) + x(ev.s2[1])) / 2, y: pTop - 9, "text-anchor": "middle", "font-size": fs, "font-weight": 700, fill: c.text, "class": "mm-sans" }, svg, "Systole");
      el("text", { x: (x(ev.s2[1]) + x(T)) / 2, y: pTop - 9, "text-anchor": "middle", "font-size": fs, "font-weight": 700, fill: c.text, "class": "mm-sans" }, svg, "Diastole");
    }

    /* pressure axis */
    if (!masked) {
      var step = m.ymax <= 40 ? 10 : (m.ymax <= 140 ? 20 : 40);
      for (var p = 0; p <= m.ymax; p += step) {
        el("line", { x1: L, x2: W - R, y1: yP(p), y2: yP(p), stroke: c.grid, "stroke-width": 1 }, svg);
        el("text", { x: L - 6, y: yP(p) + 4, "text-anchor": "end", "font-size": fs - 1, fill: c.muted, "class": "mm-sans" }, svg, String(p));
      }
      el("text", { x: 4, y: pTop - 9, "font-size": fs - 1, fill: c.muted, "class": "mm-sans" }, svg, "mmHg");
    }
    el("line", { x1: L, x2: L, y1: pTop, y2: pTop + pH, stroke: c.muted, "stroke-width": 1 }, svg);

    /* valve events */
    var evKeys = masked ? ["s1", "s2"] : ["s1", "avo", "s2", "mvo"];
    if (!quizStrip) evKeys.forEach(function (k) {
      if (!ev[k]) return;
      var t = ev[k][1], xx = x(t);
      el("line", { x1: xx, x2: xx, y1: pTop, y2: phTop + phH, stroke: c.muted, "stroke-width": 1, "stroke-dasharray": "2 3" }, svg);
    });
    /* Closings stay as S1/S2 so they stay short. Openings use the event's own
       text (AV opens, MV opens, PV opens, TV opens) on a second row, nudged
       apart if neighbours would overlap. */
    var evFs = fs - 1, evRow = 16;
    if (!quizStrip) {
    function evLabW(s) { return Math.max(12, s.length * evFs * 0.56); }
    var evLabs = [];
    evKeys.forEach(function (k) {
      if (!ev[k]) return;
      var isOpen = (k === "avo" || k === "mvo");
      var lab = isOpen ? ev[k][0] : k.toUpperCase();
      if (k === "s2" && md.s2Absent && !masked) lab = ev[k][0];
      evLabs.push({ k: k, lab: lab, row: isOpen ? 1 : 0, x: x(ev[k][1]) });
    });
    evLabs.sort(function (a, b) { return a.row - b.row || a.x - b.x; });
    evLabs.forEach(function (lb, i) {
      var prev = evLabs[i - 1];
      if (!prev || prev.row !== lb.row) return;
      var need = (evLabW(prev.lab) + evLabW(lb.lab)) / 2 + 8;
      var gap = lb.x - prev.x;
      if (gap < need) {
        var mid = (prev.x + lb.x) / 2;
        prev.x = mid - need / 2;
        lb.x = mid + need / 2;
      }
    });
    evLabs.forEach(function (lb) {
      var hw = evLabW(lb.lab) / 2;
      lb.x = Math.max(L + hw, Math.min(W - R - hw, lb.x));
    });
    evLabs.forEach(function (lb) {
      el("text", { x: lb.x, y: pTop + pH + 14 + lb.row * evRow, "text-anchor": "middle", "font-size": evFs, "font-weight": 600, fill: c.text, "class": "mm-sans mm-halo" }, svg, lb.lab);
    });
    }

    if (masked) {
      el("rect", { x: L + 1, y: pTop + 1, width: W - L - R - 2, height: pH - 2, fill: c.surface, "fill-opacity": "0.92" }, svg);
      var maskMsg = "Pressure traces hidden until you answer";
      if (S.test && S.test.mode === "audio-clip" && S.test.answered) {
        var recDone = clipRecord(S.test.clip);
        maskMsg = recDone ? ("Library recording: " + recDone.title) : "Library recording identified";
      }
      el("text", { x: (L + W - R) / 2, y: pTop + pH / 2, "text-anchor": "middle", "font-size": fs + 1, "font-weight": 700, fill: c.text, "class": "mm-sans" }, svg, maskMsg);
    } else {
      /* gradient fill */
      if (m.pair && md.tr[m.pair[0]] && md.tr[m.pair[1]]) {
        var hi = md.tr[m.pair[0]], lo = md.tr[m.pair[1]], seg = [], segs = [];
        for (var i = 0; i <= N; i++) {
          var ii = i % N;
          if (i < N && md.grad[ii] > 0.4) seg.push(i); else if (seg.length) { segs.push(seg); seg = []; }
        }
        segs.forEach(function (sg) {
          var d = "", j;
          for (j = 0; j < sg.length; j++) d += (j ? " L " : "M ") + x(sg[j] / N * T).toFixed(1) + " " + yP(hi[sg[j]]).toFixed(1);
          for (j = sg.length - 1; j >= 0; j--) d += " L " + x(sg[j] / N * T).toFixed(1) + " " + yP(lo[sg[j]]).toFixed(1);
          el("path", { d: d + " Z", fill: "url(#mm-grad)", stroke: "none" }, svg);
        });
      }
      /* traces */
      m.traces.forEach(function (pr) {
        var st = STY[pr[0]], arr = md.tr[pr[0]], d = "";
        for (var i = 0; i <= N; i++) d += (i ? " L " : "M ") + x(i / N * T).toFixed(1) + " " + yP(arr[i % N]).toFixed(1);
        el("path", { d: d, fill: "none", stroke: c[st.tok], "stroke-width": st.w, "stroke-dasharray": st.dash || null, "stroke-linejoin": "round" }, svg);
      });
      /* right-end labels with simple de-overlap */
      var minGap = Math.ceil(fs * 1.5);
      var labs = m.traces.map(function (pr) { return { k: pr[0], y: yP(md.tr[pr[0]][N - 1]) }; }).sort(function (a, b) { return a.y - b.y; });
      for (var q = 1; q < labs.length; q++) if (labs[q].y - labs[q - 1].y < minGap) labs[q].y = labs[q - 1].y + minGap;
      var maxY = pTop + pH - 2;
      if (labs.length && labs[labs.length - 1].y > maxY) {
        labs[labs.length - 1].y = maxY;
        for (var q = labs.length - 2; q >= 0; q--) if (labs[q + 1].y - labs[q].y < minGap) labs[q].y = labs[q + 1].y - minGap;
      }
      labs.forEach(function (lb) {
        var st = STY[lb.k];
        var lt = el("text", { x: W - R + 6, y: lb.y + 4, "font-size": fs, "font-weight": 700, fill: c[st.tok], "class": "mm-sans" }, svg, st.short || "Aorta");
        /* keep long labels (e.g. Distal Ao) inside the drawing */
        try { var lw0 = lt.getComputedTextLength(), room = R - 8; if (lw0 > room) lt.setAttribute("font-size", Math.max(9, Math.floor(fs * room / lw0 * 10) / 10)); } catch (e) {}
      });
      /* gradient label */
      if (m.pair && md.gmax > 0) {
        var imax = 0; for (var g = 0; g < N; g++) if (md.grad[g] > md.grad[imax]) imax = g;
        var gx = x(imax / N * T), yHi = yP(md.tr[m.pair[0]][imax]), yLo = yP(md.tr[m.pair[1]][imax]);
        var gap = yLo - yHi, label = "Gradient", lw = label.length * fs * 0.55;
        var gxClamped = Math.max(L + lw / 2 + 2, Math.min(W - R - lw / 2 - 2, gx));
        if (gap > fs + 8) el("text", { x: gxClamped, y: (yHi + yLo) / 2 + 4, "text-anchor": "middle", "font-size": fs, "font-weight": 700, fill: c.text, "class": "mm-sans mm-halo" }, svg, label);
        else {
          var ly = Math.max(pTop + fs, yHi - 14);
          el("line", { x1: gx, x2: gx, y1: ly + 3, y2: yHi - 2, stroke: c.text, "stroke-width": 1 }, svg);
          el("text", { x: gxClamped, y: ly, "text-anchor": "middle", "font-size": fs, "font-weight": 700, fill: c.text, "class": "mm-sans mm-halo" }, svg, label);
        }
      }
    }

    if (quizStrip) {
      drawQuizStrip(svg, L, R, W, phTop, phH, fs, c);
    } else {
    /* phonocardiogram */
    var base = phTop + phH / 2 + 6, amp = phH / 2 - 12;
    el("line", { x1: L, x2: W - R, y1: base, y2: base, stroke: c.border, "stroke-width": 1 }, svg);
    el("text", { x: 4, y: phTop + 10, "font-size": fs - 1, fill: c.muted, "class": "mm-sans" }, svg, "Sound");
    if (m.pair) {
      var segsM = [], cur = [];
      for (var e = 0; e <= N; e++) {
        var vv = md.env[e % N];
        if (e < N && vv > 0.02) cur.push(e);
        else if (cur.length) { segsM.push(cur); cur = []; }
      }
      segsM.forEach(function (sg) {
        var d = "", j, ti, evv;
        for (j = 0; j < sg.length; j++) {
          ti = sg[j] / N * T; evv = md.env[sg[j]];
          d += (j ? " L " : "M ") + x(ti).toFixed(1) + " " + (base - evv * amp).toFixed(1);
        }
        for (j = sg.length - 1; j >= 0; j--) {
          ti = sg[j] / N * T; evv = md.env[sg[j]];
          d += " L " + x(ti).toFixed(1) + " " + (base + evv * amp).toFixed(1);
        }
        el("path", { d: d + " Z", fill: "url(#mm-murmur)", stroke: c.b, "stroke-width": 1.2, "stroke-linejoin": "round" }, svg);
      });
    }
    /* heart sounds, opening snap and ejection click: clean solid spindles */
    var sounds = soundList(md);
    sounds.forEach(function (s) {
      var hw = s.kind === "s1" ? 7 : (s.kind === "s2" ? 5.5 : 3.4);
      var hh = Math.max(8, s.a * amp);
      if (s.kind === "click" || s.kind === "os") hh *= 0.72;
      spindle(svg, x(s.t), base, hw, hh, c.d);
    });
    sounds.forEach(function (s) {
      if (!s.label) return;
      el("text", { x: x(s.t) + (s.dx || 0), y: phTop + 8, "text-anchor": "middle", "font-size": fs, "font-weight": 700, fill: c.text, "class": "mm-sans mm-halo" }, svg, s.label);
    });
    /* murmur shape label */
    if (m.pair && m.win && !masked) {
      var sum = 0, wsum = 0; for (var z = 0; z < N; z++) { var tz = z / N * T; if (m.win[1] > T && tz < m.win[0]) tz += T; sum += md.env[z] * tz; wsum += md.env[z]; }
      var tc = wsum ? (sum / wsum) % T : 0, txt = shapeWord(m), tw = txt.length * (fs - 1) * 0.52;
      var lx = Math.max(L + tw / 2, Math.min(W - R - tw / 2, x(tc)));
      el("text", { x: lx, y: phTop + phH - 2, "text-anchor": "middle", "font-size": fs - 1, "font-weight": 700, fill: c.text, "class": "mm-sans mm-halo" }, svg, txt);
    }
    /* time axis */
    var ay = phTop + phH + 4;
    el("line", { x1: L, x2: W - R, y1: ay, y2: ay, stroke: c.muted, "stroke-width": 1 }, svg);
    [0, 0.2, 0.4, 0.6, 0.8].forEach(function (t) {
      el("line", { x1: x(t), x2: x(t), y1: ay, y2: ay + 4, stroke: c.muted }, svg);
      el("text", { x: x(t), y: ay + 16, "text-anchor": "middle", "font-size": fs - 1, fill: c.muted, "class": "mm-sans" }, svg, t.toFixed(1));
    });
    el("text", { x: W - R, y: ay + 30, "text-anchor": "end", "font-size": fs - 1, fill: c.muted, "class": "mm-sans" }, svg, "Time (s), one beat");
    if (md.s2Absent) {
      var note = el("text", { x: L, y: ay + (narrow ? 48 : 28), "text-anchor": "start", "font-size": fs - 1, "font-weight": 600, fill: c.text, "class": "mm-sans" }, svg);
      s2Lines.forEach(function (ln, li) { el("tspan", { x: L, dy: li ? "14" : "0" }, note, li < s2Lines.length - 1 ? ln.replace(/\s*$/, " ") : ln); });
    }
    }

    /* playhead */
    var ph = el("g", { id: "mmPlayhead", visibility: showPlayhead() ? "visible" : "hidden" }, svg);
    el("line", { x1: 0, x2: 0, y1: pTop, y2: phTop + phH, stroke: c.text, "stroke-width": 2 }, ph);
    el("path", { d: "M -6 " + (pTop - 2) + " L 6 " + (pTop - 2) + " L 0 " + (pTop + 6) + " Z", fill: c.text }, ph);

    renderLegend(md, masked);
    var key = $("mmTraceKey");
    if (key) key.textContent = quizStrip
      ? "Solid shape: S1, and S2 when it is heard on the recording. The murmur is not shown."
      : "Solid shape: heart sounds (S1, S2). Hatched: murmur.";
    $("mm-svg-desc").textContent = describe(md, masked);
    var disc = $("mmDisclaimer");
    if (disc) {
      var cmap = !S.test ? clipMapForLesion(S.id) : null;
      var tail = " In this drawing the murmur follows the pressure difference across the valve or defect; real loudness also depends on flow, the valve and the chest wall.";
      disc.textContent = (cmap && cmap.hrBpm)
        ? ("Teaching schematic timed to the paired recording (about " + Math.round(cmap.hrBpm) + " per minute), not a measured pressure trace." + tail)
        : ("Teaching schematic over one beat at 72 per minute, not a measured trace." + tail);
    }
  }

  function shapeWord(m) {
    return {
      as: "Crescendo-decrescendo", hocm: "Late-peaking ejection", innocent: "Soft, short, early",
      mr: "Pansystolic plateau", tr: "Pansystolic plateau", vsd: "Pansystolic plateau",
      ar: "Early diastolic decrescendo", ms: "Diastolic rumble",
      asd: "Pulmonary flow murmur", pda: "Continuous machinery", coa: "Systolic (coarctation)",
      ps: "Crescendo-decrescendo", tof: "Ejection systolic (RVOT)"
    }[S.id] || "";
  }
  function soundList(md) {
    var m = md.m, ev = md.ev, list = [];
    list.push({ t: ev.s1[1], w: 0.022, a: m.s1, label: "S1", kind: "s1" });
    var clickT = md.clickT != null ? md.clickT : m.click;
    var osT = md.osT != null ? md.osT : m.os;
    if (clickT != null && (m.clickA == null || m.clickA > 0.02)) list.push({ t: clickT, w: 0.006, a: m.clickA != null ? m.clickA : 0.55, label: "EC", dx: 10, kind: "click" });
    if (md.s2Absent) {
      /* Recording has no audible S2: do not invent a second heart sound. */
    } else if (m.split === "single") {
      list.push({ t: ev.s2[1], w: 0.016, a: m.s2, label: "S2", kind: "s2" });
    } else if (md.split >= 0.03) {
      list.push({ t: ev.s2[1], w: 0.014, a: m.s2, label: "A2", dx: -8, kind: "s2" });
      list.push({ t: ev.s2[1] + md.split, w: 0.012, a: (m.p2 != null ? m.p2 : m.s2 * 0.75), label: "P2", dx: 8, kind: "s2" });
    } else {
      list.push({ t: ev.s2[1], w: 0.016, a: m.s2, label: "S2", kind: "s2" });
    }
    if (osT != null && (m.osA == null || m.osA > 0.02)) list.push({ t: osT, w: 0.007, a: m.osA != null ? m.osA : 0.6, label: "OS", dx: 10, kind: "os" });
    return list;
  }
  function renderLegend(md, masked) {
    var c = tok(), h = "";
    if (!masked) md.m.traces.forEach(function (pr) {
      var st = STY[pr[0]];
      h += '<span class="mm-key"><svg width="30" height="10" aria-hidden="true"><line x1="1" y1="5" x2="29" y2="5" stroke="' + c[st.tok] + '" stroke-width="' + st.w + '"' + (st.dash ? ' stroke-dasharray="' + st.dash + '"' : "") + '/></svg>' + esc(st.label) + "</span>";
    });
    if (md.m.pair && !masked) h += '<span class="mm-key"><svg width="22" height="14" aria-hidden="true"><rect x="1" y="1" width="20" height="12" fill="url(#mm-grad)" stroke="' + c.b + '"/></svg>Pressure gradient</span>';
    h += '<span class="mm-key"><svg width="22" height="14" aria-hidden="true"><path d="M4 7 C4 2, 18 2, 18 7 C18 12, 4 12, 4 7 Z" fill="' + c.d + '"/></svg>Heart sounds</span>';
    var hideMurmurKey = S.test && S.test.mode && S.test.mode.indexOf("audio") === 0 && !S.test.answered;
    if (md.m.pair && !hideMurmurKey) h += '<span class="mm-key"><svg width="22" height="14" aria-hidden="true"><defs><pattern id="mm-leg-hatch" patternUnits="userSpaceOnUse" width="4" height="4" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="4" stroke="' + c.b + '" stroke-width="1.6"/></pattern></defs><rect x="1" y="2" width="20" height="10" fill="url(#mm-leg-hatch)" stroke="' + c.b + '"/></svg>Murmur</span>';
    $("mmLegend").innerHTML = h;
  }
  function describe(md, masked) {
    var m = md.m, man = MANS.filter(function (x) { return x.id === S.man; })[0].label;
    var s = (masked ? "Mystery murmur" : m.name) + ", " + man.toLowerCase() + ". ";
    if (testAudioMode() && !S.test.answered) {
      var qm = testClipMap();
      if (S.test.mode === "audio-clip" && S.test.answered) return s + "Library recording identified. Sound strip timed to the recording.";
      return s + "Pressure traces hidden until you answer. Sound strip: S1 is marked, timed to the recording.";
    }
    if (S.test && S.test.mode === "audio-clip" && S.test.answered) return s + "Library recording identified. Sound strip timed to the recording.";
    if (masked) return s + "Pressure traces and valve labels hidden until you answer. Phonocardiogram shown below.";
    if (!masked) s += "Pressure traces: " + m.traces.map(function (p) { return STY[p[0]].label; }).join(", ") + ". ";
    if (m.pair && !masked) s += "Shaded gradient: " + m.pairText + ". ";
    var ev = md.ev || {}, evBits = ["s1", "avo", "s2", "mvo"].filter(function (k) { return ev[k]; }).map(function (k) {
      return (k === "s1" || k === "s2") ? k.toUpperCase() : ev[k][0];
    });
    if (evBits.length) s += "Valve events: " + evBits.join(", ") + ". ";
    var s2bit = md.s2Absent ? "no audible S2 on this recording" : (m.split === "single" || md.split < 0.03 ? "S2" : "split S2 (A2 then P2)");
    s += "Phonocardiogram, with solid black heart sounds and a hatched murmur if present: S1, " + (m.pair ? (masked ? "a murmur, " : shapeWord(m).toLowerCase().replace(/ murmur$/, "") + " murmur, ") : "") + s2bit + (m.os ? ", opening snap after S2" : "") + (m.click ? ", ejection click after S1" : "") + ".";
    return s;
  }

  /* ---------- side panel ---------- */
  function chest(m) {
    var c = tok(), on = m.loc;
    var areas = { aortic: [84, 64, "Aortic"], pulmonary: [128, 64, "Pulmonary"], infraclav: [142, 44, "Left infraclavicular"], lse: [122, 92, "Left sternal edge"], tricuspid: [118, 120, "Tricuspid"], mitral: [156, 136, "Mitral (apex)"] };
    var classic = { aortic: 1, pulmonary: 1, tricuspid: 1, mitral: 1 };
    var s = '<svg class="mm-chest" viewBox="0 0 220 196" role="img" aria-label="Chest diagram, facing the patient. R is the patient\'s right, L is the patient\'s left. ' + esc(m.where) + (m.rad === "carotids" ? ", radiates to the carotids" : m.rad === "axilla" ? ", radiates to the left axilla" : m.rad === "back" ? ", also heard in the back between the scapulae" : "") + '">';
    s += '<path d="M50 30 Q110 8 170 30 L186 70 L182 178 L38 178 L34 70 Z" fill="' + c.surface + '" stroke="' + c.muted + '" stroke-width="1.5"/>';
    s += '<path d="M70 26 Q88 22 102 30 M118 30 Q132 22 150 26" fill="none" stroke="' + c.muted + '" stroke-width="1.5"/>';
    s += '<rect x="102" y="30" width="16" height="100" rx="6" fill="' + c.grid + '" stroke="' + c.muted + '"/>';
    for (var r = 0; r < 4; r++) s += '<path d="M54 ' + (52 + r * 26) + ' Q80 ' + (60 + r * 26) + ' 100 ' + (54 + r * 26) + ' M120 ' + (54 + r * 26) + ' Q140 ' + (60 + r * 26) + ' 166 ' + (52 + r * 26) + '" fill="none" stroke="' + c.grid + '" stroke-width="2"/>';
    if (m.rad === "carotids") s += '<path d="M84 54 L80 14 M76 22 L80 12 L85 21" fill="none" stroke="' + c.text + '" stroke-width="2"/><text x="90" y="14" font-size="13" font-weight="700" fill="' + c.text + '" class="mm-sans">to carotids</text>';
    if (m.rad === "axilla") s += '<path d="M166 134 L198 112 M188 111 L199 111 L195 121" fill="none" stroke="' + c.text + '" stroke-width="2"/><text x="132" y="100" font-size="13" font-weight="700" fill="' + c.text + '" class="mm-sans">to axilla</text>';
    if (m.rad === "back") s += '<text x="110" y="192" text-anchor="middle" font-size="12" font-weight="700" fill="' + c.text + '" class="mm-sans">also between the scapulae</text>';
    Object.keys(areas).forEach(function (k) {
      var a = areas[k], hit = on === k || (on === "all" && classic[k]);
      if (hit) s += '<circle cx="' + a[0] + '" cy="' + a[1] + '" r="9" fill="' + c.b + '" fill-opacity="0.25" stroke="' + c.text + '" stroke-width="2.5"/><circle cx="' + a[0] + '" cy="' + a[1] + '" r="3" fill="' + c.text + '"/>';
      else s += '<circle cx="' + a[0] + '" cy="' + a[1] + '" r="4" fill="none" stroke="' + c.muted + '" stroke-width="1.5"/>';
    });
    s += '<text x="18" y="100" text-anchor="middle" font-size="14" font-weight="700" fill="' + c.text + '" class="mm-sans">R</text>';
    s += '<text x="202" y="100" text-anchor="middle" font-size="14" font-weight="700" fill="' + c.text + '" class="mm-sans">L</text>';
    s += "</svg>";
    return s;
  }
  function list(arr) { return "<ul>" + arr.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>"; }
  function effChips(m) {
    return '<ul class="mm-chips">' + ["insp", "valsalva", "squat", "handgrip"].map(function (k) {
      var e = m.eff[k], lab = MANS.filter(function (x) { return x.id === k; })[0].label;
      var mark = { louder: "\u25B2", softer: "\u25BC", none: "=", variable: "~", split: "\u2225", fixed: "\u2225" }[e[0]];
      return '<li class="mm-chip' + (S.man === k ? " is-on" : "") + '"><span class="mm-chip-k">' + esc(lab) + '</span> <span class="mm-chip-v"><span aria-hidden="true">' + mark + " </span>" + EFF_WORD[e[0]] + "</span></li>";
    }).join("") + "</ul>";
  }
  function renderExplain() {
    var p = $("explainPanel");
    if (S.test) { p.innerHTML = testHTML(); bindTest(); return; }
    var m = M[S.id], e = effOf(m, S.man), man = MANS.filter(function (x) { return x.id === S.man; })[0];
    var kick = (function () {
      if (m.group === "normal") return S.id === "innocent" ? "Innocent murmur" : "Baseline";
      var side = m.side === "right" ? " \u00b7 right heart" : " \u00b7 left heart";
      if (m.group === "congenital") return "Congenital" + side;
      return (m.group === "systolic" ? "Systolic murmur" : "Diastolic murmur") + side;
    })();
    var h = '<p class="explain-kicker">' + esc(kick) + "</p>";
    h += '<h2 class="explain-title">' + esc(m.name) + "</h2>";
    h += '<div class="mm-facts"><dl>' +
      "<dt>Timing</dt><dd>" + esc(m.timing) + "</dd>" +
      "<dt>Shape</dt><dd>" + esc(m.shape) + "</dd>" +
      "<dt>Character</dt><dd>" + esc(m.character) + "</dd>" +
      "<dt>Where</dt><dd>" + esc(m.where) + "</dd>" +
      "<dt>Radiation</dt><dd>" + esc(m.radiation) + "</dd>" +
      "<dt>Best heard</dt><dd>" + esc(m.position) + "</dd></dl>" + chest(m) + "</div>";
    h += '<div class="panel-block"><h3>Why it happens</h3><p>' + esc(m.why) + "</p></div>";
    h += '<div class="panel-block"><h3>' + (S.man === "rest" ? "Manoeuvres" : esc(man.label) + ": " + esc(EFF_WORD[e[0]].toLowerCase())) + "</h3>" +
      (S.man === "rest" ? "<p>Pick a manoeuvre to see the murmur change.</p>" : "<p>" + esc(e[1]) + "</p>") + effChips(m) + "</div>";
    if (m.assoc.length) h += '<details class="mm-note"><summary>Associated signs</summary>' + list(m.assoc) + "</details>";
    if (m.causes.length) h += '<details class="mm-note"><summary>Common causes</summary>' + list(m.causes) + "</details>";
    if (m.severity.length) h += '<details class="mm-note"><summary>Severity clues</summary>' + list(m.severity) + "</details>";
    if (window.__heartSounds && typeof window.__heartSounds.renderLesionClips === "function") {
      h += window.__heartSounds.renderLesionClips(S.id);
    }
    p.innerHTML = h;
    if (window.__heartSounds && typeof window.__heartSounds.syncButtons === "function") {
      window.__heartSounds.syncButtons();
    }
  }

  /* ---------- controls ---------- */
  function renderControls() {
    var g = $("murmurGroups"), h = "";
    ["normal", "systolic", "diastolic", "congenital"].forEach(function (grp) {
      h += '<div class="mm-group"><p class="scen-group-label" id="mmg-' + grp + '">' + GROUP_LABEL[grp] + '</p><div class="mm-row" role="group" aria-labelledby="mmg-' + grp + '">';
      ORDER[grp].forEach(function (id) {
        h += '<button type="button" class="scen-btn mm-btn" data-id="' + id + '" aria-pressed="' + (S.id === id) + '" aria-label="' + esc(M[id].name) + '" title="' + esc(M[id].name) + '"><span class="mm-btn-short">' + esc(M[id].short) + "</span></button>";
      });
      h += "</div></div>";
    });
    g.innerHTML = h;
    g.querySelectorAll(".mm-btn").forEach(function (b) { b.addEventListener("click", function () { select(b.getAttribute("data-id")); }); });
    var mb = $("manButtons"), mh = "";
    MANS.forEach(function (mn) { mh += '<button type="button" class="scen-btn mm-man" data-man="' + mn.id + '" aria-pressed="' + (S.man === mn.id) + '">' + esc(mn.label) + "</button>"; });
    mb.innerHTML = mh;
    mb.querySelectorAll(".mm-man").forEach(function (b) { b.addEventListener("click", function () { setMan(b.getAttribute("data-man")); }); });
    $("manNote").textContent = MANS.filter(function (x) { return x.id === S.man; })[0].note;
  }
  function zeros() { var a = new Array(N), i; for (i = 0; i < N; i++) a[i] = 0; return a; }
  function arrOf(md, key, fallback) { return md.tr[key] ? md.tr[key] : fallback; }
  function firstTrace(md) {
    var p = md.m.traces && md.m.traces[0];
    return (p && md.tr[p[0]]) ? md.tr[p[0]] : zeros();
  }
  function lerpEv(a, b, e) {
    var ev = {}, keys = {}, k, A, B, lab, ta, tb;
    Object.keys(a.ev).forEach(function (x) { keys[x] = 1; });
    Object.keys(b.ev).forEach(function (x) { keys[x] = 1; });
    for (k in keys) {
      A = a.ev[k]; B = b.ev[k];
      lab = (e < 0.5 ? (A || B) : (B || A))[0];
      ta = A ? A[1] : B[1];
      tb = B ? B[1] : A[1];
      ev[k] = [lab, GraphTween.lerp(ta, tb, e)];
    }
    return ev;
  }
  var TRACE_ROLE = {
    Ao: "art", PA: "art", AoP: "art", AoD: "art",
    LV: "vent", RV: "vent", RVv: "vent",
    LA: "atr", RA: "atr"
  };
  /* Match traces by name, then by label (RV with RVv), then by role
     (artery, ventricle, atrium), so a left-heart set morphs into the
     matching right-heart set. Leftover series fade to or from baseline
     rather than being paired with a different role. */
  function pairTraces(a, b) {
    var aList = a.m.traces.map(function (p) { return p[0]; });
    var bList = b.m.traces.map(function (p) { return p[0]; });
    var usedA = {}, usedB = {}, pairs = [];
    function take(ak, bk) {
      if (ak && usedA[ak]) return;
      if (bk && usedB[bk]) return;
      if (ak) usedA[ak] = 1;
      if (bk) usedB[bk] = 1;
      pairs.push([ak || null, bk || null]);
    }
    aList.forEach(function (k) { if (bList.indexOf(k) !== -1) take(k, k); });
    function lab(k) { return STY[k] && STY[k].label; }
    aList.forEach(function (ak) {
      if (usedA[ak]) return;
      bList.forEach(function (bk) {
        if (!usedA[ak] && !usedB[bk] && lab(ak) && lab(ak) === lab(bk)) take(ak, bk);
      });
    });
    aList.forEach(function (ak) {
      if (usedA[ak]) return;
      bList.forEach(function (bk) {
        if (!usedA[ak] && !usedB[bk] && TRACE_ROLE[ak] && TRACE_ROLE[ak] === TRACE_ROLE[bk]) take(ak, bk);
      });
    });
    aList.forEach(function (ak) { if (!usedA[ak]) take(ak, null); });
    bList.forEach(function (bk) { if (!usedB[bk]) take(null, bk); });
    return pairs;
  }
  function mixTraces(a, b, e) {
    var z = zeros(), tr = {}, traces = [], pairs = pairTraces(a, b);
    function disp(ak, bk) { return e < 0.5 ? (ak || bk) : (bk || ak); }
    pairs.forEach(function (pr) {
      var ak = pr[0], bk = pr[1], key = disp(ak, bk);
      if (!key) return;
      if (!bk && e >= 0.85) return;
      if (!ak && e <= 0.15) return;
      tr[key] = GraphTween.lerpArray(ak ? a.tr[ak] : z, bk ? b.tr[bk] : z, e);
      traces.push([key, key]);
    });
    return { tr: tr, traces: traces, pairs: pairs, disp: disp };
  }
  function mapPair(pair, pairs, disp) {
    if (!pair) return null;
    var out = pair.map(function (k) {
      var i, pr, key = null;
      for (i = 0; i < pairs.length; i++) {
        pr = pairs[i];
        if (pr[0] === k || pr[1] === k) { key = disp(pr[0], pr[1]); break; }
      }
      return key || k;
    });
    return out;
  }
  function recomputeGrad(tr, pair, win, machinery) {
    var grad = new Array(N).fill(0), gmax = 0, i, t, tt, g;
    if (!pair || !win || !tr[pair[0]] || !tr[pair[1]]) return { grad: grad, gmax: 0 };
    var hi = tr[pair[0]], lo = tr[pair[1]];
    for (i = 0; i < N; i++) {
      t = i / N * T;
      tt = (win[1] > T && t < win[0]) ? t + T : t;
      if (tt < win[0] || tt > win[1]) continue;
      g = Math.max(0, hi[i] - lo[i]);
      if (!machinery) g *= smooth(win[0], win[0] + 0.012, tt) * (1 - smooth(win[1] - 0.008, win[1], tt));
      grad[i] = g; if (g > gmax) gmax = g;
    }
    return { grad: grad, gmax: gmax };
  }
  function mixModel(a, b, e) {
    var L = GraphTween.lerp;
    var ma = a.m, mb = b.m;
    var mixed = mixTraces(a, b, e);
    var traces = mixed.traces;
    var srcPair = e < 0.5 ? (ma.pair || mb.pair) : (mb.pair || ma.pair);
    var pair = mapPair(srcPair, mixed.pairs, mixed.disp);
    /* Keep a murmur window whenever a pair is shown. Normal heart sounds
       have no window, so without a fallback the mixed model keeps the
       pair but drops win, and the phonocardiogram label then crashes
       halfway through the transition (which freezes the graph). */
    var win = e < 0.5 ? (ma.win || mb.win) : (mb.win || ma.win);
    var clickT = (a.clickT != null || b.clickT != null) ? L(a.clickT != null ? a.clickT : b.clickT, b.clickT != null ? b.clickT : a.clickT, e) : null;
    var osT = (a.osT != null || b.osT != null) ? L(a.osT != null ? a.osT : b.osT, b.osT != null ? b.osT : a.osT, e) : null;
    var m = Object.assign({}, e < 0.5 ? ma : mb, {
      ymax: L(ma.ymax, mb.ymax, e),
      traces: traces,
      pair: pair,
      win: win,
      s1: L(ma.s1, mb.s1, e),
      s2: L(ma.s2, mb.s2, e),
      p2: L(ma.p2 != null ? ma.p2 : ma.s2 * 0.75, mb.p2 != null ? mb.p2 : mb.s2 * 0.75, e),
      click: clickT,
      clickA: L(ma.click != null ? 0.55 : 0, mb.click != null ? 0.55 : 0, e),
      os: osT,
      osA: L(ma.os != null ? 0.6 : 0, mb.os != null ? 0.6 : 0, e)
    });
    /* Recompute the pressure-gradient hatch from the currently mapped traces
       and the displayed window, so a systolic pair is not painted with a
       continuous destination mask (and vice versa). The sound envelope still
       interpolates independently. */
    var g = recomputeGrad(mixed.tr, pair, win, e < 0.5 ? ma.machinery : mb.machinery);
    return {
      m: m,
      tr: mixed.tr,
      env: GraphTween.lerpArray(a.env, b.env, e),
      grad: g.grad,
      gmax: g.gmax,
      ev: lerpEv(a, b, e),
      split: L(a.split, b.split, e),
      s2Absent: e >= 0.5 ? !!b.s2Absent : !!a.s2Absent,
      map: e >= 0.5 ? b.map : a.map,
      warp: e >= 0.5 ? b.warp : a.warp,
      clickT: clickT,
      osT: osT
    };
  }
  var graphTw = window.GraphTween ? GraphTween.create({
    mix: mixModel,
    render: function (md) { render(md); loop(); }
  }) : null;

  function select(id) { S.id = id; refresh(); }
  function setMan(man) { S.man = man; refresh(); }
  var soundLesion = "as";
  function syncSound(id) {
    var btn = $("mmSoundBtn");
    var hs = window.__heartSounds;
    var next = id || S.id;
    var prev = soundLesion;
    if (btn) {
      btn.setAttribute("data-lesion", next);
      btn.setAttribute("data-hidden", S.test ? "true" : "false");
    }
    if (hs) {
      var nextClip = hs.primaryClipForLesion ? hs.primaryClipForLesion(next) : null;
      var wasPlaying = hs.viewerIsPlaying && hs.viewerIsPlaying();
      if (S.test) {
        if (!(testAudioMode() && S.test.clip && !S.test.answered) && hs.stopViewer) {
          hs.stopViewer();
        }
      } else if (prev !== next) {
        if (!nextClip) {
          if (hs.stopViewer) hs.stopViewer();
        } else if (wasPlaying) {
          hs.playViewer(nextClip.id);
        } else if (hs.stopViewer) {
          hs.stopViewer();
        }
      }
      if (typeof hs.syncButtons === "function") hs.syncButtons();
    }
    soundLesion = next;
  }
  function refresh(instant) {
    document.querySelectorAll(".mm-btn").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-id") === S.id)); });
    document.querySelectorAll(".mm-man").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-man") === S.man)); });
    $("manNote").textContent = MANS.filter(function (x) { return x.id === S.man; })[0].note;
    renderExplain();
    syncSound(S.id);
    var target = model(S.id, S.man);
    if (!graphTw || instant) {
      if (graphTw) graphTw.jump(target);
      else render(target);
    } else graphTw.go(target);
  }

  /* ---------- playhead: a pure function of the recording time ---------- */
  var raf = null;
  function s1ModelOf(md) { return (md && md.ev && md.ev.s1) ? md.ev.s1[1] : 0.03; }
  function s2ModelOf(md) { return (md && md.ev && md.ev.s2) ? md.ev.s2[1] : 0.30; }
  function audioModelTime() {
    if (S.test) return null;
    var hs = window.__heartSounds, sync = window.HeartSoundSync;
    if (!hs || !sync) return null;
    if (hs.quiz && hs.quiz.on) return null;
    var primary = hs.primaryClipForLesion && hs.primaryClipForLesion(S.id);
    if (!primary) return null;
    var map = sync.clips[primary.id];
    if (!map) return null;
    var t = 0;
    if (hs.viewerClipId && hs.viewerClipId() === primary.id && typeof hs.viewerTime === "function") {
      t = hs.viewerTime() || 0;
    }
    var md = graphTw && typeof graphTw.state === "function" ? graphTw.state() : null;
    if (!md) md = model(S.id, S.man);
    return sync.modelTime(t, map, T, s1ModelOf(md), s2ModelOf(md));
  }
  function phase() {
    var mt = audioModelTime();
    if (mt == null) return 0;
    return mt / T;
  }
  function updatePlayhead() {
    var p = $("mmPlayhead");
    if (!p || !geo) return;
    var show = showPlayhead();
    p.setAttribute("visibility", show ? "visible" : "hidden");
    if (!show) return;
    p.setAttribute("transform", "translate(" + geo.x(phase() * T).toFixed(1) + ",0)");
  }
  function loop() {
    if (raf) { cancelAnimationFrame(raf); raf = null; }
    updatePlayhead();
    updateQuizPlayhead();
    var hs = window.__heartSounds;
    var need = hs && hs.viewerIsPlaying && hs.viewerIsPlaying() && (showPlayhead() || (testAudioMode() && (!S.test.answered || S.test.mode === "audio-clip")));
    if (!need) return;
    (function step() {
      updatePlayhead();
      updateQuizPlayhead();
      if (hs.updateViewerScrub) hs.updateViewerScrub();
      if (hs.viewerIsPlaying && hs.viewerIsPlaying()) raf = requestAnimationFrame(step);
    })();
  }
  function status(msg) { var s = $("mmStatus"); s.hidden = !msg; s.textContent = msg || ""; }

  /* ---------- Test yourself (merged with the library recordings) ---------- */
  var POOL = ["as", "mr", "tr", "vsd", "hocm", "innocent", "ar", "ms", "asd", "pda", "coa", "ps", "tof"];
  var CLUE = { as: "squat", mr: "handgrip", tr: "insp", vsd: "handgrip", hocm: "valsalva", innocent: "valsalva", ar: "handgrip", ms: "squat", asd: "insp", pda: "insp", coa: "insp", ps: "insp", tof: "squat" };
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function clipRecord(id) {
    var hs = window.__heartSounds, i;
    if (!hs || !hs.clips) return null;
    for (i = 0; i < hs.clips.length; i++) if (hs.clips[i].id === id) return hs.clips[i];
    return null;
  }
  function confidentIds() {
    var sync = window.HeartSoundSync, out = [], id;
    if (!sync || !sync.clips) return out;
    for (id in sync.clips) if (Object.prototype.hasOwnProperty.call(sync.clips, id)) out.push(id);
    out.sort();
    return out;
  }
  function buildRound() {
    var hs = window.__heartSounds, items = [], used = {}, i, c, id;
    for (i = 0; i < POOL.length; i++) {
      id = POOL[i];
      c = hs && hs.primaryClipForLesion ? hs.primaryClipForLesion(id) : null;
      if (c && window.HeartSoundSync && HeartSoundSync.clips[c.id]) {
        items.push({ type: "audio-lesion", id: id, clip: c.id });
        used[c.id] = true;
      } else {
        items.push({ type: "diagram", id: id, clip: null });
      }
    }
    confidentIds().forEach(function (cid) {
      if (used[cid]) return;
      items.push({ type: "audio-clip", id: cid, clip: cid });
    });
    return shuffle(items);
  }
  function optionSet(item) {
    if (item.type === "audio-clip") {
      var ids = confidentIds().filter(function (x) { return x !== item.clip; });
      var pick = shuffle(ids).slice(0, 3).concat([item.clip]);
      return shuffle(pick);
    }
    var opts = shuffle(POOL.filter(function (x) {
      if (x === item.id) return false;
      if (item.type === "audio-lesion" && item.id === "mr" && (x === "vsd" || x === "tr")) return false;
      return true;
    })).slice(0, 3).concat([item.id]);
    return shuffle(opts);
  }
  function optionLabel(item, key) {
    if (item.type === "audio-clip") {
      var c = clipRecord(key);
      return c ? c.title : key;
    }
    return M[key] ? M[key].name : key;
  }
  /* Full-round tracking for the Progress page. Retry missed only rebuilds the
     round from the missed items (same objects), so results are merged back by item. */
  var murFullOrder = null;
  var murFullRecords = {};
  var murBestRecorded = false;
  function rememberMurFullRecord(item, ok) {
    if (!murFullOrder && S.test) murFullOrder = S.test.order;
    if (!murFullOrder) return;
    var idx = murFullOrder.indexOf(item);
    if (idx < 0) return;
    murFullRecords[idx] = { ok: !!ok };
    maybeRecordMurBest();
  }
  function maybeRecordMurBest() {
    if (murBestRecorded || !murFullOrder || !murFullOrder.length) return;
    var right = 0;
    for (var i = 0; i < murFullOrder.length; i++) {
      if (!murFullRecords[i]) return;
      if (murFullRecords[i].ok) right += 1;
    }
    murBestRecorded = true;
    recordStudyQuizBest("Cardiac_Murmurs", right, murFullOrder.length, "Cardiac Murmurs");
    /* Home streak and heatmap: one study activity per completed full quiz run. */
    if (window.PhysioStore && typeof window.PhysioStore.logActivity === "function") window.PhysioStore.logActivity("quiz");
  }

  function recomputeMurTest() {
    var q = S.test; if (!q) return;
    var done = 0, score = 0;
    for (var k = 0; k < q.order.length; k++) {
      var r = q.records[k];
      if (r) { done += 1; if (r.ok) score += 1; }
    }
    q.done = done;
    q.score = score;
  }
  function firstUnansweredMur() {
    var q = S.test; if (!q) return -1;
    for (var k = 0; k < q.order.length; k++) {
      if (!q.records[k]) return k;
    }
    return -1;
  }
  function loadMurQuestion(idx) {
    if (window.__heartSounds && window.__heartSounds.stopViewer) window.__heartSounds.stopViewer();
    var q = S.test;
    q.i = idx;
    if (idx >= q.order.length) {
      q.item = null;
      return;
    }
    var item = q.order[idx];
    q.item = item;
    q.mode = item.type;
    q.clip = item.clip;
    q.id = item.id;
    if (!q.optCache[idx]) q.optCache[idx] = optionSet(item);
    q.opts = q.optCache[idx];
    var rec = q.records[idx];
    if (rec) {
      q.answered = true;
      q.submitted = true;
      q.choice = rec.choice;
    } else {
      q.answered = false;
      q.submitted = false;
      q.choice = null;
    }
    if (item.type === "audio-clip") S.id = "normal";
    else S.id = item.id;
    S.man = "rest";
  }
  function newQuestion() {
    loadMurQuestion(S.test.i);
  }
  function startTest(forcedOrder) {
    if (window.__heartSounds && typeof window.__heartSounds.stop === "function") window.__heartSounds.stop();
    S.test = {
      order: forcedOrder && forcedOrder.length ? forcedOrder : buildRound(),
      i: 0, score: 0, done: 0,
      records: {}, optCache: {}, summaryFilter: "all"
    };
    if (forcedOrder && forcedOrder.length && murFullOrder) {
      /* Retry missed only: keep the full round so its score can be updated. */
      murBestRecorded = false;
    } else {
      murFullOrder = S.test.order;
      murFullRecords = {};
      murBestRecorded = false;
    }
    loadMurQuestion(0);
    $("testBanner").classList.add("is-on");
    var b = $("testToggle"); b.setAttribute("aria-pressed", "true"); b.querySelector(".test-cta-label").textContent = "Stop"; b.setAttribute("aria-label", "Stop Test yourself");
    $("toolControls").classList.add("is-testing");
    updateScore(); refresh();
    status(testAudioMode()
      ? "Test yourself: listen to the recording. S1 is marked as a timing reference. Choose an answer, then Submit."
      : "Test yourself: the pressure traces are hidden until you submit. Choose an answer, then Submit.");
    var p = $("explainPanel"); p.setAttribute("tabindex", "-1"); p.focus({ preventScroll: false });
  }
  function stopTest() {
    if (window.__heartSounds && window.__heartSounds.stopViewer) window.__heartSounds.stopViewer();
    S.test = null; $("testBanner").classList.remove("is-on");
    var b = $("testToggle"); b.setAttribute("aria-pressed", "false"); b.querySelector(".test-cta-label").textContent = "Start"; b.setAttribute("aria-label", "Start Test yourself");
    $("toolControls").classList.remove("is-testing"); $("testBannerScore").hidden = true; status(""); refresh();
  }
  function updateScore() {
    var s = $("testBannerScore");
    s.hidden = !S.test;
    if (S.test) s.textContent = S.test.done ? ("Score " + S.test.score + " / " + S.test.order.length) : ("Question " + (Math.min(S.test.i + 1, S.test.order.length)) + " of " + S.test.order.length);
  }
  function murNavHTML() {
    var q = S.test;
    var allDone = q.done === q.order.length;
    var h = '<div class="qr-nav" role="navigation" aria-label="Quiz questions">';
    q.order.forEach(function (_, idx) {
      var rec = q.records[idx];
      var isCur = q.i === idx;
      var cls = "qr-pill", mark = "", st = "Unanswered";
      if (rec) {
        if (rec.ok) { cls += " is-correct"; mark = " \u2713"; st = "Correct"; }
        else { cls += " is-wrong"; mark = " \u2715"; st = "Incorrect"; }
      }
      if (isCur) cls += " is-current";
      h += '<button type="button" class="' + cls + '" data-mq-jump="' + idx + '"' + (isCur ? ' aria-current="step"' : "") + ' aria-label="Question ' + (idx + 1) + ": " + st + '">' + (idx + 1) + mark + "</button>";
    });
    if (allDone) {
      var isSum = q.i >= q.order.length;
      h += '<button type="button" class="qr-pill qr-pill-summary' + (isSum ? " is-current" : "") + '" id="mqJumpSummary"' + (isSum ? ' aria-current="step"' : "") + ">Summary</button>";
    }
    h += "</div>";
    return h;
  }
  function testHTML() {
    var q = S.test, item = q.item || q.order[q.i];
    if (q.i >= q.order.length) {
      var pct = q.order.length ? Math.round((q.score / q.order.length) * 100) : 0;
      var missedItems = [];
      for (var mi = 0; mi < q.order.length; mi++) {
        if (q.records[mi] && !q.records[mi].ok) missedItems.push(q.order[mi]);
      }
      var sh = '<p class="explain-kicker">Test yourself! \u00b7 Summary</p><h2 class="explain-title">Quiz summary</h2>';
      sh += murNavHTML();
      sh += '<p class="predict-score">You scored ' + q.score + " / " + q.order.length + " \u00b7 " + pct + "%</p>";
      sh += '<div class="qr-bar-wrap"><div class="qr-bar" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100"><div class="qr-bar-fill" style="width:' + pct + '%"></div></div><div class="qr-bar-meta">\u2713 ' + q.score + " correct \u00b7 \u2715 " + missedItems.length + " missed</div></div>";
      sh += '<div class="predict-actions">';
      if (missedItems.length) sh += '<button type="button" id="tqRetryMissed">Retry missed only (' + missedItems.length + ")</button>";
      sh += '<button type="button" id="tqRestart"' + (missedItems.length ? ' class="secondary"' : "") + ">Try again</button>";
      sh += '<button type="button" class="secondary" id="tqReviewQ1">Review from Q1</button>';
      sh += '<button type="button" class="secondary" id="tqExit">Back to exploring</button></div>';
      sh += '<div class="qr-filters" role="group" aria-label="Filter review">';
      sh += '<button type="button" class="qr-filter-btn" data-mq-filter="all" aria-pressed="' + (q.summaryFilter === "all") + '">All (' + q.order.length + ")</button>";
      sh += '<button type="button" class="qr-filter-btn" data-mq-filter="missed" aria-pressed="' + (q.summaryFilter === "missed") + '">Missed only (' + missedItems.length + ")</button>";
      sh += "</div><div class='qr-rev-list'>";
      var shown = 0;
      q.order.forEach(function (it, idx) {
        var rec = q.records[idx];
        if (!rec) return;
        if (q.summaryFilter === "missed" && rec.ok) return;
        shown += 1;
        var corrKey = (it.type === "audio-clip") ? it.clip : it.id;
        var corrTitle = optionLabel(it, corrKey);
        var userTitle = optionLabel(it, rec.choice);
        sh += '<details class="qr-rev-item ' + (rec.ok ? "is-correct" : "is-wrong") + '"' + (rec.ok ? "" : " open") + ">";
        sh += '<summary class="qr-rev-sum"><span class="qr-badge ' + (rec.ok ? "is-correct" : "is-wrong") + '">' + (rec.ok ? "\u2713 Q" + (idx + 1) + " Correct" : "\u2715 Q" + (idx + 1) + " Missed") + "</span><span>" + esc(corrTitle) + "</span></summary>";
        sh += '<div class="qr-rev-body"><p><strong>Your answer:</strong> ' + esc(userTitle) + "</p>";
        if (!rec.ok) sh += "<p><strong>Correct answer:</strong> " + esc(corrTitle) + "</p>";
        if (it.type === "diagram" || it.type === "audio-lesion") {
          var mm2 = M[it.id];
          if (mm2) sh += "<p><strong>" + esc(mm2.timing) + ".</strong> " + esc(mm2.why) + "</p>";
        } else {
          var rec3 = clipRecord(it.clip);
          if (rec3) sh += "<p>" + esc(rec3.timing) + "</p>";
        }
        sh += '<div class="predict-actions"><button type="button" class="secondary" data-mq-jump="' + idx + '">Inspect on diagram</button></div>';
        sh += "</div></details>";
      });
      if (!shown) sh += "<p>No missed questions in this round.</p>";
      sh += "</div>";
      return sh;
    }
    var h = '<p class="explain-kicker">Test yourself! \u00b7 Question ' + (q.i + 1) + " of " + q.order.length + "</p>";
    h += murNavHTML();
    if (item.type === "audio-clip") {
      h += '<h2 class="explain-title">Which recording is this?</h2>';
    } else {
      h += '<h2 class="explain-title">Which murmur is this?</h2>';
    }
    h += '<p class="predict-score">' + (q.done ? ("Score " + q.score + " / " + q.order.length + " (" + q.done + " answered)") : "Choose an answer, then Submit") + "</p>";
    if (item.type === "audio-lesion" || item.type === "audio-clip") {
      h += '<div class="mm-test-player" id="mmTestPlayer">';
      h += '<button type="button" class="ds-btn ds-btn--primary" id="tqPlay">Play</button>';
      var siteNote = (item.type === "audio-lesion" && item.id === "mr") ? " Recorded at the apex (supine, bell)." : "";
      h += '<p class="mm-test-player-note">A University of Michigan library recording.' + siteNote + ' The strip marks S1, timed to the sound, as the pulse would in an exam. Listen for S2 and any added sounds.</p>';
      h += "</div>";
    } else {
      var m = M[item.id], cm = CLUE[item.id], ce = m.eff[cm], cl = MANS.filter(function (x) { return x.id === cm; })[0].label;
      h += '<div class="panel-block"><h3>Clues</h3><ul><li><strong>Loudest:</strong> ' + esc(m.where) + "</li><li><strong>Radiation:</strong> " + esc(m.radiation) + "</li><li><strong>" + esc(cl) + ":</strong> " + esc(EFF_WORD[ce[0]].toLowerCase()) + "</li>";
      if (m.hint) h += "<li>" + esc(m.hint) + "</li>";
      h += "</ul><p>Look at the phonocardiogram for the timing and shape of the murmur.</p></div>";
    }
    h += '<div class="predict-q"><p id="tq-label">Choose one</p><div class="predict-opts" role="group" aria-labelledby="tq-label">';
    q.opts.forEach(function (o) {
      var label = optionLabel(item, o);
      var mark = "", cls = "", verdict = "", aria = label;
      var selected = q.choice === o;
      if (q.answered) {
        var correct = (item.type === "audio-clip") ? item.clip : item.id;
        if (o === correct) {
          cls = "is-correct"; mark = "\u2713";
          verdict = '<span class="qr-badge is-correct">' + (q.choice === o ? "\u2713 Your answer" : "\u2713 Correct answer") + "</span>";
          aria += q.choice === o ? " (Your answer, correct)" : " (Correct answer)";
        } else if (o === q.choice) {
          cls = "is-wrong"; mark = "\u2715";
          verdict = '<span class="qr-badge is-wrong">\u2715 Your answer</span>';
          aria += " (Your answer, incorrect)";
        }
      } else if (selected) {
        cls = "is-selected"; mark = "\u2713"; verdict = '<span class="predict-verdict">Selected</span>'; aria += " (Selected)";
      }
      h += '<button type="button" class="' + cls + '" data-opt="' + o + '" aria-pressed="' + (selected ? "true" : "false") + '"' + (q.answered ? " disabled" : "") + ' aria-label="' + esc(aria) + '"><span class="predict-mark" aria-hidden="true">' + mark + '</span><span class="predict-opt-text">' + esc(label) + verdict + "</span></button>";
    });
    h += "</div></div>";
    var nextUnans = firstUnansweredMur();
    var allDone = q.done === q.order.length;
    if (!q.answered) {
      h += '<div class="predict-actions">';
      if (q.i > 0) h += '<button type="button" class="secondary" id="tqPrev">\u2190 Previous</button>';
      h += '<button type="button" id="tqSubmit"' + (q.choice ? "" : " disabled") + ">Submit</button>";
      h += "</div>";
    } else {
      var correct = (item.type === "audio-clip") ? item.clip : item.id;
      var ok = q.choice === correct;
      var title = optionLabel(item, correct);
      h += '<div class="panel-block"><h3>' + (ok ? "\u2713 Correct" : "\u2715 Not quite: it is " + esc(title)) + "</h3>";
      if (item.type === "diagram" || item.type === "audio-lesion") {
        var mm = M[item.id];
        if (mm) h += "<p><strong>" + esc(mm.timing) + ".</strong> " + esc(mm.why) + "</p>";
        var qmPost = testClipMap();
        if (qmPost && !qmPost.s2Present) h += "<p><strong>Recording note:</strong> S2 is not heard on this recording, a classic sign of severe aortic stenosis.</p>";
      } else {
        var rec2 = clipRecord(item.clip);
        if (rec2) {
          h += "<p>" + esc(rec2.timing) + "</p>";
          if (window.__heartSounds && typeof window.__heartSounds.figureFor === "function") {
            h += '<div class="hs-quiz-reveal">' + window.__heartSounds.figureFor(rec2) + "</div>";
          }
        }
      }
      h += "</div>";
      h += '<div class="predict-actions">';
      if (q.i > 0) h += '<button type="button" class="secondary" id="tqPrev">\u2190 Previous</button>';
      if (q.i + 1 < q.order.length) h += '<button type="button" id="tqNext">Next \u2192</button>';
      else if (allDone) h += '<button type="button" id="tqSummary">View summary</button>';
      if (nextUnans !== -1 && nextUnans !== q.i && nextUnans !== q.i + 1) {
        h += '<button type="button" class="secondary" id="tqBackUnans">Back to Q' + (nextUnans + 1) + " (unanswered)</button>";
      }
      if (allDone && q.i + 1 < q.order.length) h += '<button type="button" class="secondary" id="tqSummary">View summary</button>';
      h += '<button type="button" class="secondary" id="tqExit">Stop</button></div>';
    }
    return h;
  }
  function bindTestPlayer() {
    var btn = $("tqPlay");
    if (!btn || !S.test || !S.test.clip) return;
    var hs = window.__heartSounds;
    function syncPlay() {
      var on = hs && hs.viewerIsPlaying && hs.viewerIsPlaying() && hs.viewerClipId && hs.viewerClipId() === S.test.clip;
      btn.textContent = on ? "Pause" : "Play";
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    }
    btn.addEventListener("click", function () {
      if (!hs || !S.test.clip) return;
      if (hs.viewerIsPlaying && hs.viewerIsPlaying() && hs.viewerClipId() === S.test.clip) {
        hs.pauseViewer();
        loop();
      } else {
        hs.playViewer(S.test.clip).then(function () { loop(); syncPlay(); });
      }
      syncPlay();
    });
    syncPlay();
  }
  function jumpMurQuestion(idx) {
    loadMurQuestion(idx);
    updateScore();
    refresh();
  }
  function bindTest() {
    var p = $("explainPanel");
    p.querySelectorAll("[data-opt]").forEach(function (b) {
      b.addEventListener("click", function () {
        var q = S.test; if (!q || q.answered) return;
        q.choice = b.getAttribute("data-opt");
        renderExplain();
        var s = $("tqSubmit"); if (s) { s.disabled = false; s.focus(); }
      });
    });
    p.querySelectorAll("[data-mq-jump]").forEach(function (b) {
      b.addEventListener("click", function () { jumpMurQuestion(Number(b.getAttribute("data-mq-jump"))); });
    });
    p.querySelectorAll("[data-mq-filter]").forEach(function (b) {
      b.addEventListener("click", function () {
        S.test.summaryFilter = b.getAttribute("data-mq-filter");
        renderExplain();
      });
    });
    /* S-307: both the Summary pill and the View summary button open the summary. */
    ["mqJumpSummary", "tqSummary"].forEach(function (sid) { var jSum = $(sid); if (jSum) jSum.addEventListener("click", function () { jumpMurQuestion(S.test.order.length); }); });
    var prev = $("tqPrev");
    if (prev) prev.addEventListener("click", function () { if (S.test.i > 0) jumpMurQuestion(S.test.i - 1); });
    var backU = $("tqBackUnans");
    if (backU) backU.addEventListener("click", function () { var u = firstUnansweredMur(); if (u !== -1) jumpMurQuestion(u); });
    var sub = $("tqSubmit");
    if (sub) sub.addEventListener("click", function () {
      var q = S.test; if (!q || q.answered || !q.choice || q.records[q.i]) return;
      var item = q.item, correct = (item.type === "audio-clip") ? item.clip : item.id;
      var ok = q.choice === correct;
      q.records[q.i] = { choice: q.choice, ok: ok, correct: correct };
      if (window.PhysioStore && PhysioStore.recordCustomQuiz) PhysioStore.recordCustomQuiz("Cardiac_Murmurs", function () { return { q: q, M: M, CLUE: CLUE, MANS: MANS, EFF_WORD: EFF_WORD, optionLabel: optionLabel, clipRecord: clipRecord }; });
      rememberMurFullRecord(item, ok);
      q.answered = true; q.submitted = true;
      recomputeMurTest();
      if (window.__heartSounds && window.__heartSounds.pauseViewer) window.__heartSounds.pauseViewer();
      updateScore(); render(); renderExplain(); status("");
      var n = $("tqNext") || $("tqSummary"); if (n) n.focus();
    });
    var nx = $("tqNext");
    if (nx) nx.addEventListener("click", function () {
      jumpMurQuestion(S.test.i + 1);
      var f = p.querySelector("[data-opt]") || $("tqRestart");
      if (f) f.focus();
    });
    var rm = $("tqRetryMissed");
    if (rm) rm.addEventListener("click", function () {
      var missed = [];
      for (var k = 0; k < S.test.order.length; k++) {
        if (S.test.records[k] && !S.test.records[k].ok) missed.push(S.test.order[k]);
      }
      if (missed.length) startTest(missed);
    });
    var rq1 = $("tqReviewQ1");
    if (rq1) rq1.addEventListener("click", function () { jumpMurQuestion(0); });
    var ex = $("tqExit"); if (ex) ex.addEventListener("click", stopTest);
    var rs = $("tqRestart"); if (rs) rs.addEventListener("click", function () { startTest(); });
    bindTestPlayer();
  }

  /* ---------- revise: vivas, numbers, tabs ---------- */
  var VIVAS = [
    ["What makes a murmur, and why does its timing tell you the lesion?", "Turbulent flow through a narrowed or leaking valve or defect. Flow, and so the murmur, only happens while a pressure gradient drives blood across the lesion, so the murmur sits wherever that gradient exists in the cardiac cycle: LV above aorta during ejection in aortic stenosis, LV above left atrium throughout systole in mitral regurgitation."],
    ["Why is the murmur of aortic stenosis crescendo-decrescendo, and why does it end before S2?", "The gradient between the LV and the aorta rises and falls with ejection. Once ejection stops, there is no forward flow, so the murmur stops before the aortic valve closes."],
    ["Why is mitral regurgitation pansystolic?", "LV pressure is above left atrial pressure from the moment the mitral valve should close (S1) until after the aortic valve closes (S2), so regurgitant flow, and the murmur, lasts the whole of systole."],
    ["Which signs suggest severe aortic stenosis?", "Soft or absent A2, a late-peaking murmur, a slow-rising pulse and a narrow pulse pressure. Loudness alone is not a good guide, because a failing ventricle generates less flow."],
    ["Describe the murmur of mitral stenosis and how you would bring it out.", "Loud S1, an opening snap after S2, then a low-pitched mid-diastolic rumble at the apex, with presystolic accentuation in sinus rhythm. Listen with the bell, with the patient on their left side, in expiration; exercise makes it easier to hear. A shorter S2 to opening snap interval suggests more severe stenosis."],
    ["How do you tell a right-sided murmur from a left-sided one at the bedside?", "Right-sided murmurs get louder on inspiration (Carvallo's sign in tricuspid regurgitation) because venous return to the right heart rises. Left-sided murmurs are louder in expiration."],
    ["Why does the HOCM murmur get louder with Valsalva, when most murmurs get softer?", "Valsalva reduces preload, so the ventricle is smaller and the outflow tract narrower, which increases the dynamic obstruction. Squatting or handgrip increase preload or afterload and make it softer."],
    ["What features suggest a murmur is innocent?", "Soft (grade 1 to 2), short, systolic, no radiation, normal heart sounds, no thrill and no symptoms. Diastolic murmurs, loud murmurs or a thrill, symptoms, or abnormal heart sounds need investigating."],
    ["Why is the murmur of an atrial septal defect heard at the pulmonary area, and what happens to S2?", "The murmur is from increased flow across a normal pulmonary valve, not from flow across the defect itself. Right ventricular ejection stays prolonged through the breathing cycle, so S2 is widely and fixedly split."],
    ["Why is the murmur of a patent ductus arteriosus continuous?", "The duct joins the aorta to the pulmonary artery. When pulmonary pressure is lower than aortic pressure in both systole and diastole, flow (and the murmur) continues through S2. It is often described as a machinery murmur, loudest around S2, under the left clavicle."],
    ["What associated signs help you recognise coarctation of the aorta?", "Radio-femoral delay, higher blood pressure in the arms than in the legs, and a systolic murmur under the left clavicle or between the scapulae. Collaterals may add a continuous murmur. A bicuspid aortic valve is often also present."],
    ["In tetralogy of Fallot, why is the murmur not from the VSD, and what does S2 sound like?", "The VSD is large, so LV and RV systolic pressures equalise and there is little gradient across the defect. The murmur is an ejection systolic sound from right ventricular outflow obstruction. P2 is soft or inaudible, so S2 is single."]
  ];
  var NUMS = [
    ["Aortic pressure", "About 120 / 80 mmHg", "Guyton and Hall, Ch. 9"],
    ["Pulmonary artery pressure", "About 25 / 8 mmHg", "Guyton and Hall, pulmonary circulation chapter"],
    ["Right ventricular systolic pressure", "About 25 mmHg", "Guyton and Hall, pulmonary circulation chapter"],
    ["Left atrial mean pressure", "About 2 mmHg (range 1 to 5) lying down", "Guyton and Hall, pulmonary circulation chapter"],
    ["Heart rate used in the drawing", "72 per minute, so one beat is about 0.83 s", "Guyton and Hall, Ch. 9"],
    ["Murmur grading (Levine)", "Grade 1 to 6; grade 4 and above has a palpable thrill", "Macleod's Clinical Examination"],
    ["Severe aortic stenosis", "Peak velocity 4 m/s or more, mean gradient 40 mmHg or more, valve area under 1.0 cm\u00b2", "ESC/EACTS 2021"],
    ["Clinically significant mitral stenosis", "Valve area 1.5 cm\u00b2 or less", "ESC/EACTS 2021"],
    ["Severe primary mitral regurgitation", "Effective regurgitant orifice area 40 mm\u00b2 or more; regurgitant volume 60 mL or more", "ESC/EACTS 2021"],
    ["Severe aortic regurgitation", "Effective regurgitant orifice area 30 mm\u00b2 or more; regurgitant volume 60 mL or more", "ESC/EACTS 2021"],
    ["HOCM outflow obstruction", "Peak gradient 30 mmHg or more; 50 mmHg or more is the usual threshold for treatment", "ESC 2023 cardiomyopathy guideline"]
  ];
  function renderRevise() {
    $("vivaList").innerHTML = VIVAS.map(function (v, i) {
      return '<details class="hy-details"><summary><span class="viva-q">' + (i + 1) + ". " + esc(v[0]) + '</span></summary><div class="details-body viva-a">' + esc(v[1]) + "</div></details>";
    }).join("");
    $("numsWrap").innerHTML = '<table class="nums-table"><caption class="visually-hidden">Key numbers for heart pressures and murmurs, with sources</caption><thead><tr><th scope="col">Item</th><th scope="col">Value</th></tr></thead><tbody>' +
      NUMS.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th><td><div class="val">' + esc(r[1]) + '</div><div class="src">' + esc(r[2]) + "</div></td></tr>"; }).join("") + "</tbody></table>";
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.revise-tabs [role="tab"]'));
    function act(tab, focus) {
      tabs.forEach(function (t) { var on = t === tab; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; $(t.getAttribute("aria-controls")).hidden = !on; });
      if (focus) tab.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { act(t, false); });
      t.addEventListener("keydown", function (e) {
        var j = null;
        if (e.key === "ArrowRight") j = (i + 1) % tabs.length; else if (e.key === "ArrowLeft") j = (i - 1 + tabs.length) % tabs.length; else if (e.key === "Home") j = 0; else if (e.key === "End") j = tabs.length - 1;
        if (j !== null) { e.preventDefault(); act(tabs[j], true); }
      });
    });
  }

  /* ---------- init ---------- */
  function init() {
    renderControls(); refresh(true); renderRevise();
    $("testToggle").addEventListener("click", function () { if (S.test) stopTest(); else startTest(); });
    var soundBtn = $("mmSoundBtn");
    if (soundBtn) {
      soundBtn.addEventListener("click", function () {
        if (S.test || soundBtn.disabled) return;
        var hs = window.__heartSounds;
        if (!hs || typeof hs.primaryClipForLesion !== "function") return;
        var clip = hs.primaryClipForLesion(S.id);
        if (!clip) return;
        if (hs.viewerIsPlaying && hs.viewerIsPlaying() && hs.viewerClipId && hs.viewerClipId() === clip.id) {
          hs.pauseViewer();
          loop();
          return;
        }
        hs.playViewer(clip.id).then(function () { loop(); });
      });
    }
    document.querySelectorAll(".try-btn[data-murmur]").forEach(function (b) {
      b.addEventListener("click", function () { S.id = b.getAttribute("data-murmur"); S.man = b.getAttribute("data-man"); refresh(); });
    });
    var rt = null;
    window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { render(graphTw && graphTw.state()); loop(); }, 120); });
    window.addEventListener("themechange", function () { render(graphTw && graphTw.state()); renderExplain(); loop(); });
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && window.__heartSounds && window.__heartSounds.resumeContext) {
        window.__heartSounds.resumeContext();
        loop();
      }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  window.MurmurTool = {
    model: model, M: M, T: T, N: N, state: S, render: render,
    phase: phase, audioModelTime: audioModelTime, tickPlayhead: loop, showPlayhead: showPlayhead,
    newQuestion: newQuestion, refresh: refresh, startTest: startTest, stopTest: stopTest,
    preview: function (fromId, fromMan, toId, toMan, t) {
      var a = model(fromId, fromMan), b = model(toId, toMan);
      var e = (window.GraphTween ? GraphTween.easeInOut : function (x) { return x; })(Math.max(0, Math.min(1, t)));
      render(mixModel(a, b, e));
    }
  };
  /* Best quiz score for the Progress page, same shape and rules as
     recordBest in assets/physio-tool.js: physiolab:v1:study.quizzes is
     { Slug: { best, bestPct, total, attempts, lastPct, title, at, completed } }
     and an existing higher best is never lowered. */
  function recordStudyQuizBest(slug, right, total, title) {
    if (!total) return;
    var KEY = "study.quizzes", map = null;
    try {
      if (window.PhysioStore) map = window.PhysioStore.get(KEY, null);
      else { var raw = localStorage.getItem("physiolab:v1:" + KEY); map = raw ? JSON.parse(raw) : null; }
    } catch (e) { map = null; }
    if (!map || typeof map !== "object" || Array.isArray(map)) map = {};
    var prev = map[slug] && typeof map[slug] === "object" ? map[slug] : null;
    var prevPct = null;
    if (prev) {
      if (typeof prev.bestPct === "number") prevPct = prev.bestPct;
      else if (typeof prev.pct === "number") prevPct = prev.pct;
      else if (prev.total) prevPct = Math.round((prev.best || prev.score || 0) / prev.total * 100);
    }
    var pct = Math.round(right / total * 100);
    var entry = prev ? Object.assign({}, prev) : {};
    entry.attempts = (Number(entry.attempts) || 0) + 1;
    entry.lastPct = pct;
    entry.title = title || entry.title || slug;
    entry.at = Date.now();
    if (prevPct == null || pct > prevPct) {
      entry.best = right;
      entry.bestPct = pct;
      entry.total = total;
    } else {
      entry.bestPct = prevPct;
      if (typeof entry.best !== "number" && prev.total) entry.best = Math.round(prevPct / 100 * prev.total);
      if (!entry.total) entry.total = total;
    }
    entry.completed = true;
    map[slug] = entry;
    try {
      if (window.PhysioStore) window.PhysioStore.set(KEY, map);
      else localStorage.setItem("physiolab:v1:" + KEY, JSON.stringify(map));
    } catch (e) {}
  }
})();
