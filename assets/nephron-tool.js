(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  function el(tag, attrs, text) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (attrs[k] !== null && attrs[k] !== undefined) node.setAttribute(k, String(attrs[k]));
      });
    }
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function isCompact() {
    return window.innerWidth <= 540;
  }

  function getPalette() {
    var cs = getComputedStyle(document.documentElement);
    var dark = document.documentElement.getAttribute("data-scheme") === "dark";
    return {
      dark: dark,
      bg: cs.getPropertyValue("--surface-2").trim() || (dark ? "#162028" : "#F5F7F9"),
      surface: cs.getPropertyValue("--surface").trim() || (dark ? "#101820" : "#FFFFFF"),
      text: cs.getPropertyValue("--text").trim() || (dark ? "#EEF2F6" : "#1B242C"),
      muted: cs.getPropertyValue("--muted").trim() || (dark ? "#A6B4C2" : "#51606E"),
      border: cs.getPropertyValue("--border").trim() || (dark ? "#2A3947" : "#D4DCE3"),
      /* One colour per family: blue (selected/primary), orange (Drug A), magenta (Drug B), grey (structure) */
      blue: dark ? "#5BB4E5" : "#184A63",
      orange: dark ? "#F2994A" : "#C85A17",
      magenta: dark ? "#F06BA8" : "#9B1B5A",
      grey: cs.getPropertyValue("--series-e").trim() || (dark ? "#7F91A3" : "#647485"),
      cortexBg: dark ? "#18232C" : "#F4F7FA",
      outerMedBg: dark ? "#141D25" : "#EBF0F5",
      innerMedBg: dark ? "#101820" : "#E1E9F0",
      cellFill: dark ? "#1C2935" : "#FFFFFF",
      lumenFill: dark ? "#152330" : "#EAF3F8",
      interFill: dark ? "#221E26" : "#F9F3F0"
    };
  }

  /* ===================== NEPHRON SEGMENTS ===================== */
  var SEGMENTS = [
    {
      id: "glomerulus",
      short: "Glomerulus",
      name: "Glomerulus and Bowman's capsule",
      naShare: "Filters ~100% (~25,000 mmol/day)",
      waterPerm: "Freely filtered across glomerular barrier (~180 L/day)",
      reabsorbs: "None (ultrafiltration only: water, electrolytes, glucose, amino acids, urea pass; plasma proteins retained)",
      secretes: "None (filtration driven by net Starling forces)",
      hormones: "Angiotensin II (constricts efferent > afferent arteriole), prostaglandins & nitric oxide (afferent dilation), ANP (afferent dilation + efferent constriction)",
      pearl: "Net filtration pressure = PGC minus (PBS + piGC). Constricting the efferent arteriole raises filtration fraction; NSAIDs block afferent prostaglandin dilation and can drop GFR in volume-depleted patients.",
      cellLabel: "Glomerular filtration barrier",
      transporters: [
        { id: "fen-endo", name: "Fenestrated endothelium", side: "apical", shape: "capsule", role: "Passes water and small solutes while blocking blood cells." },
        { id: "gbm", name: "Glomerular basement membrane", side: "apical", shape: "hex", role: "Negatively charged heparan sulphate repels albumin." },
        { id: "podocytes", name: "Podocyte slit diaphragm", side: "basolateral", shape: "capsule", role: "Final size-selective barrier into Bowman's space." },
        { id: "starling", name: "Net Starling filtration", side: "basolateral", shape: "hex", role: "PGC (~45 to 60 mmHg) opposed by Bowman's pressure and oncotic pressure." }
      ]
    },
    {
      id: "pct",
      short: "PCT",
      name: "Proximal convoluted tubule (PCT)",
      naShare: "Approximately 65% of filtered Na+",
      waterPerm: "High (constitutive via apical and basolateral AQP1; isosmotic ~300 mOsm/kg)",
      reabsorbs: "Approximately 65% of Na+ and water, ~80 to 85% of HCO3-, ~100% of glucose and amino acids, ~65% of K+ and Ca2+, phosphate",
      secretes: "H+ (via NHE3), organic anions (OAT1/3: urate, loop & thiazide diuretics, NSAIDs, penicillins), organic cations (OCT2: creatinine, metformin), NH4+",
      hormones: "Angiotensin II (stimulates NHE3, increasing Na+ and HCO3- uptake); PTH (inhibits Na+/phosphate cotransport)",
      pearl: "Loop and thiazide diuretics are heavily protein-bound and reach the lumen mainly by PCT organic anion (OAT) secretion, so NSAIDs and uraemia compete with them.",
      cellLabel: "PCT epithelial cell",
      transporters: [
        { id: "nhe3", name: "NHE3 (Na+/H+)", side: "apical", shape: "diamond", role: "Major Na+ entry and H+ secretion driving HCO3- reclamation." },
        { id: "sglt2", name: "SGLT2 & SGLT1", side: "apical", shape: "circle", role: "SGLT2 (early PCT, 1:1, ~90% glucose); SGLT1 (late PCT, 2:1, ~10% glucose)." },
        { id: "ca", name: "Carbonic anhydrase", side: "apical", shape: "hex", role: "Luminal CA IV and intracellular CA II convert H+ + HCO3- <-> CO2 + H2O." },
        { id: "aqp1", name: "Aquaporin 1 (AQP1)", side: "apical", shape: "capsule", role: "Constitutive water channel (apical & basolateral) keeping fluid isosmotic." },
        { id: "nak-pct", name: "Na+/K+ ATPase", side: "basolateral", shape: "square", role: "Pumps 3 Na+ out / 2 K+ in, powering all apical Na+-coupled uptake." },
        { id: "nbce1", name: "NBCe1 (Na+/3 HCO3-)", side: "basolateral", shape: "circle", role: "Exports reclaimed bicarbonate and sodium to the peritubular blood." },
        { id: "oat", name: "OAT1/3 & OCT2", side: "basolateral", shape: "diamond", role: "Active organic anion and cation secretion into the tubular lumen." }
      ]
    },
    {
      id: "tdl",
      short: "Thin desc.",
      name: "Thin descending limb of Henle",
      naShare: "Minimal active Na+ transport",
      waterPerm: "High (constitutive AQP1); passive water exit concentrates lumen up to ~1200 mOsm/kg",
      reabsorbs: "Water passively down the medullary osmotic gradient (~15 to 20% of filtered water)",
      secretes: "Minimal active secretion; small passive urea entry in deep nephrons",
      hormones: "No major direct hormonal regulation (depends on medullary gradient built by TAL and urea)",
      pearl: "Mannitol stays trapped inside the lumen here, holding water osmotically and washing out the medullary gradient.",
      cellLabel: "Thin descending limb cell",
      transporters: [
        { id: "aqp1-tdl", name: "Aquaporin 1 (AQP1)", side: "apical", shape: "capsule", role: "Abundant apical and basolateral water channels allow rapid passive water exit." },
        { id: "osm-grad", name: "Osmotic water exit", side: "basolateral", shape: "hex", role: "Hyperosmolar medullary interstitium draws water out; tubular fluid peaks at ~1200 mOsm/kg." }
      ]
    },
    {
      id: "tal-thin",
      short: "Thin asc.",
      name: "Thin ascending limb of Henle",
      naShare: "Passive NaCl exit (small share)",
      waterPerm: "Impermeable to water (no aquaporins)",
      reabsorbs: "Passive NaCl diffusion out into the inner medulla down its concentration gradient",
      secretes: "Urea enters passively down its gradient from the inner medullary interstitium",
      hormones: "No major direct hormonal control",
      pearl: "Because fluid arrives with a higher NaCl concentration than the surrounding inner medulla (which is rich in urea), NaCl diffuses out passively without ATP.",
      cellLabel: "Thin ascending limb cell",
      transporters: [
        { id: "clck1", name: "ClC-K1 channel", side: "apical", shape: "capsule", role: "High passive Cl- permeability; Na+ follows paracellularly." },
        { id: "no-aqp-thin", name: "Water-impermeable wall", side: "basolateral", shape: "hex", role: "Tight barrier to water begins diluting the luminal fluid." }
      ]
    },
    {
      id: "tal-thick",
      short: "TAL",
      name: "Thick ascending limb (TAL)",
      naShare: "Approximately 25% of filtered Na+",
      waterPerm: "Impermeable to water (diluting segment; lumen drops to ~100 mOsm/kg)",
      reabsorbs: "Approximately 25% of Na+, K+, Cl- (transcellular), plus ~20 to 25% of Ca2+ and ~50 to 60% of Mg2+ (paracellular)",
      secretes: "K+ recycled into lumen via ROMK; Tamm-Horsfall protein (uromodulin) secreted into lumen",
      hormones: "ADH and PTH stimulate NKCC2 and paracellular divalent cation reabsorption",
      pearl: "ROMK K+ recycling creates a lumen-positive voltage (~+8 to +10 mV) that pushes Ca2+ and Mg2+ between cells; loop diuretics abolish this voltage.",
      cellLabel: "Thick ascending limb cell",
      transporters: [
        { id: "nkcc2", name: "NKCC2 (Na+/K+/2Cl-)", side: "apical", shape: "circle", role: "Electroneutral cotransporter reabsorbing ~25% of filtered Na+. Target of loop diuretics." },
        { id: "romk-tal", name: "ROMK (K+ recycling)", side: "apical", shape: "capsule", role: "Recycles K+ back into lumen, creating the +8 to +10 mV lumen-positive potential." },
        { id: "para-camg", name: "Paracellular Ca2+ & Mg2+", side: "apical", shape: "hex", role: "Driven between cells (claudin-16/19) by the lumen-positive charge." },
        { id: "thp", name: "Tamm-Horsfall protein", side: "apical", shape: "hex", role: "Uromodulin secreted into the lumen; forms the matrix of hyaline urinary casts." },
        { id: "nak-tal", name: "Na+/K+ ATPase", side: "basolateral", shape: "square", role: "Maintains low intracellular Na+ to power NKCC2." },
        { id: "clckb", name: "CLC-Kb (+ barttin)", side: "basolateral", shape: "capsule", role: "Basolateral Cl- exit channel; mutations cause Bartter syndrome type III/IV." }
      ]
    },
    {
      id: "macula-densa",
      short: "Macula densa",
      name: "Macula densa (juxtaglomerular apparatus)",
      naShare: "Sensor segment (negligible bulk share)",
      waterPerm: "Impermeable to water",
      reabsorbs: "Samples luminal NaCl via NKCC2 to gauge upstream filtration rate",
      secretes: "Paracrine signals: adenosine (when NaCl is high -> constricts afferent arteriole) and PGE2/PGI2 (when NaCl is low -> stimulates renin)",
      hormones: "Controls renin release from granular juxtaglomerular cells and tubuloglomerular feedback (TGF)",
      pearl: "Loop diuretics block macula densa NKCC2, tricking it into sensing low NaCl and driving renin release; SGLT2 inhibitors increase NaCl delivery and restore TGF.",
      cellLabel: "Macula densa sensor cell",
      transporters: [
        { id: "md-nkcc2", name: "NKCC2 (NaCl sensor)", side: "apical", shape: "circle", role: "Detects luminal Cl- and Na+ concentration arriving from the loop of Henle." },
        { id: "md-romk", name: "ROMK", side: "apical", shape: "capsule", role: "Recycles K+ to keep NKCC2 sensing active." },
        { id: "md-ado", name: "Adenosine / ATP signal", side: "basolateral", shape: "hex", role: "High NaCl delivery -> adenosine constricts afferent arteriole (TGF), lowering GFR." },
        { id: "md-pge", name: "PGE2 -> Renin release", side: "basolateral", shape: "hex", role: "Low NaCl delivery -> COX-2/PGE2 stimulates juxtaglomerular renin release." }
      ]
    },
    {
      id: "dct",
      short: "DCT",
      name: "Distal convoluted tubule (DCT)",
      naShare: "Approximately 5% of filtered Na+",
      waterPerm: "Impermeable to water (further dilutes urine)",
      reabsorbs: "Approximately 5% of Na+ and Cl- (via NCC), ~8 to 10% of Ca2+ (via TRPV5), ~10% of Mg2+ (via TRPM6)",
      secretes: "Late DCT begins modest K+ secretion alongside the connecting tubule",
      hormones: "PTH and active vitamin D (1,25(OH)2D) stimulate Ca2+ reabsorption via TRPV5; aldosterone acts on late DCT",
      pearl: "Thiazides block NCC, lowering intracellular Na+ and speeding basolateral Na+/Ca2+ exchange (NCX1), which increases Ca2+ uptake via TRPV5 and lowers urinary Ca2+.",
      cellLabel: "Early DCT epithelial cell",
      transporters: [
        { id: "ncc", name: "NCC (Na+/Cl-)", side: "apical", shape: "circle", role: "Electroneutral NaCl cotransporter. Target of thiazide and thiazide-like diuretics." },
        { id: "trpv5", name: "TRPV5 (Ca2+ channel)", side: "apical", shape: "capsule", role: "Regulated apical Ca2+ entry stimulated by PTH; exported via basolateral NCX1/PMCA." },
        { id: "trpm6", name: "TRPM6 (Mg2+ channel)", side: "apical", shape: "capsule", role: "Fine transcellular Mg2+ reabsorption; downregulated during chronic thiazide use." },
        { id: "nak-dct", name: "Na+/K+ ATPase", side: "basolateral", shape: "square", role: "Drives NCC and sets up the gradient for basolateral Na+/Ca2+ exchange." },
        { id: "ncx1", name: "NCX1 & CLC-Kb", side: "basolateral", shape: "diamond", role: "Exports Ca2+ (3 Na+ in / 1 Ca2+ out) and Cl- into peritubular blood." }
      ]
    },
    {
      id: "ccd",
      short: "Cortical CD",
      name: "Connecting tubule and cortical collecting duct",
      naShare: "Approximately 2 to 5% of filtered Na+",
      waterPerm: "Variable: low without ADH; high with ADH (V2 receptor inserts AQP2)",
      reabsorbs: "Na+ (principal cells via ENaC), Cl- (paracellular & beta-intercalated), water (with ADH), K+ (alpha-intercalated in K+ depletion)",
      secretes: "K+ (principal cells via ROMK & flow-dependent BK), H+ (alpha-intercalated via H+ ATPase & H+/K+ ATPase), HCO3- (beta-intercalated via pendrin)",
      hormones: "Aldosterone (upregulates ENaC, ROMK, Na+/K+ ATPase & H+ ATPase); ADH via V2 receptor (inserts AQP2); ANP (inhibits ENaC)",
      pearl: "ENaC reabsorbs positively charged Na+ without Cl-, making the lumen electrically negative and pulling K+ (principal cells) and H+ (alpha-intercalated cells) into the urine.",
      cellLabel: "Principal cell (top) & Intercalated cells (bottom)",
      transporters: [
        { id: "enac", name: "ENaC (Na+ channel)", side: "apical", shape: "capsule", role: "Principal cell Na+ entry; creates lumen-negative voltage. Blocked by amiloride." },
        { id: "romk-bk", name: "ROMK & BK (K+ channels)", side: "apical", shape: "capsule", role: "Principal cell K+ secretion; BK channels open when tubular flow rate rises." },
        { id: "aqp2-ccd", name: "AQP2 (ADH-regulated)", side: "apical", shape: "capsule", role: "Inserted into apical membrane when ADH activates basolateral V2 receptors." },
        { id: "h-atpase", name: "H+ ATPase & H+/K+ ATPase", side: "apical", shape: "square", role: "Alpha-intercalated cell: secretes H+ and generates new HCO3- (stimulated by aldosterone)." },
        { id: "pendrin", name: "Pendrin (Cl-/HCO3-)", side: "apical", shape: "diamond", role: "Beta-intercalated cell: secretes HCO3- and reabsorbs Cl- during metabolic alkalosis." },
        { id: "mr", name: "Aldosterone (MR) & Na+/K+ ATPase", side: "basolateral", shape: "square", role: "Mineralocorticoid receptor upregulates ENaC, ROMK and Na+/K+ ATPase. Blocked by spironolactone/eplerenone." },
        { id: "v2-ccd", name: "V2 receptor (ADH)", side: "basolateral", shape: "hex", role: "Gs-cAMP-PKA pathway traffics AQP2 to the apical membrane. Blocked by tolvaptan; activated by desmopressin." }
      ]
    },
    {
      id: "mcd",
      short: "Medullary CD",
      name: "Medullary collecting duct",
      naShare: "Final ~1 to 2% of filtered Na+",
      waterPerm: "Variable: ADH (via V2 -> AQP2) concentrates urine up to ~1200 mOsm/kg; without ADH urine stays dilute (~50 mOsm/kg)",
      reabsorbs: "Water (with ADH), urea (inner MCD via UT-A1/UT-A3, recycling urea into the inner medulla), final Na+ (ENaC)",
      secretes: "H+ (via H+ ATPase) for final urine acidification (urine pH down to ~4.5)",
      hormones: "ADH (inserts AQP2 and activates UT-A1/UT-A3 urea transporters); ANP (inhibits ENaC)",
      pearl: "ADH activates both AQP2 and inner medullary urea transporters (UT-A1/3), so urea recycles into the interstitium and contributes roughly half of the inner medullary ~1200 mOsm/kg gradient.",
      cellLabel: "Medullary collecting duct cell",
      transporters: [
        { id: "aqp2-mcd", name: "AQP2 (water channel)", side: "apical", shape: "capsule", role: "Final water reabsorption into the hyperosmolar inner medulla when ADH is present." },
        { id: "uta1", name: "UT-A1 / UT-A3 (urea)", side: "apical", shape: "capsule", role: "ADH-activated urea reabsorption recycling urea to sustain medullary hyperosmolality." },
        { id: "h-mcd", name: "H+ ATPase & ENaC", side: "apical", shape: "square", role: "Final urine acidification and fine Na+ salvage." },
        { id: "v2-mcd", name: "V2 receptor & AQP3/4", side: "basolateral", shape: "hex", role: "V2 receptor triggers AQP2 insertion; water exits basolaterally via constitutive AQP3/4." }
      ]
    }
  ];

  /* ===================== DRUGS ===================== */
  var DRUGS = [
    {
      id: "acetazolamide",
      name: "Acetazolamide",
      drugClass: "Carbonic anhydrase inhibitor",
      segmentId: "pct",
      targetIds: ["ca", "nhe3"],
      actionTag: "BLOCKS CA",
      targetText: "PCT luminal CA IV and intracellular CA II (indirectly slows NHE3)",
      na: "Modest natriuresis (weak diuretic: downstream TAL/DCT/CD reclaim most extra Na+)",
      k: "Wastes K+ (increased distal Na+ and non-reabsorbed HCO3- delivery)",
      ca: "Minimal direct change (alkaline urine can favour calcium phosphate stones)",
      mg: "Minimal direct change",
      acidBase: "Hyperchloraemic non-anion-gap metabolic acidosis (urinary HCO3- loss)",
      urine: "Modestly increased volume; alkaline urine (pH rises); self-limiting within days as filtered HCO3- falls",
      adverse: "Metabolic acidosis, hypokalaemia, paraesthesiae, renal stones (calcium phosphate), sulfonamide hypersensitivity (BNF).",
      downstream: "Although the PCT handles ~65% of filtered Na+, acetazolamide is a weak diuretic because the thick ascending limb and DCT strongly increase Na+ reabsorption downstream. The extra Na+ and poorly reabsorbed HCO3- that do reach the collecting duct drive K+ secretion via ENaC/ROMK."
    },
    {
      id: "mannitol",
      name: "Mannitol",
      drugClass: "Osmotic diuretic",
      segmentId: "tdl",
      secondarySegments: ["pct"],
      targetIds: ["osm-grad", "aqp1-tdl", "aqp1"],
      actionTag: "OSMOTIC",
      targetText: "Freely filtered at glomerulus; acts primarily in PCT and thin descending limb",
      na: "Increases Na+ and water excretion (limits passive water and Na+ reabsorption)",
      k: "Increases urinary K+ loss (high tubular flow activates collecting duct BK channels)",
      ca: "Increases urinary Ca2+ excretion",
      mg: "Increases urinary Mg2+ excretion",
      acidBase: "Minimal direct acid-base shift (transient dilution acidosis possible)",
      urine: "Markedly increased urine volume; washes out medullary gradient, impairing concentration",
      adverse: "Initial intravascular volume expansion (can precipitate pulmonary oedema in heart failure), followed by dehydration and hypernatraemia; contraindicated in anuria (BNF).",
      downstream: "Mannitol is non-reabsorbable, so it holds water inside the PCT and thin descending limb. High flow reaches the collecting duct and opens flow-dependent BK channels, wasting K+, while washing out the medullary osmotic gradient."
    },
    {
      id: "loop",
      name: "Furosemide / Bumetanide",
      drugClass: "Loop diuretic",
      segmentId: "tal-thick",
      secondarySegments: ["macula-densa"],
      targetIds: ["nkcc2", "para-camg", "md-nkcc2"],
      actionTag: "BLOCKS NKCC2",
      targetText: "Thick ascending limb NKCC2 (and macula densa NKCC2); secreted into PCT via OAT1/3",
      na: "Potent natriuresis (TAL normally reabsorbs ~25% of filtered Na+)",
      k: "Marked K+ wasting (hypokalaemia)",
      ca: "Increases urinary Ca2+ loss (hypocalcaemia risk) by abolishing lumen-positive potential",
      mg: "Increases urinary Mg2+ loss (hypomagnesaemia) by abolishing lumen-positive potential",
      acidBase: "Metabolic alkalosis (contraction + aldosterone + distal H+ secretion)",
      urine: "Large volume; impairs BOTH urine concentration (destroys medullary gradient) and dilution",
      adverse: "Hypokalaemia, hypomagnesaemia, dehydration, hypotension, hyperuricaemia/gout, reversible or permanent ototoxicity at high IV doses (BNF).",
      downstream: "Massive Na+ and water delivery hits the DCT and cortical collecting duct. Principal cells take up Na+ via ENaC (creating lumen-negative charge), driving K+ loss via ROMK/BK, while volume depletion and macula densa NKCC2 block elevate aldosterone, stimulating alpha-intercalated H+ ATPase. Chronically, the DCT hypertrophies ('diuretic braking'), which is why adding a thiazide restores synergy."
    },
    {
      id: "thiazide",
      name: "Bendroflumethiazide / Indapamide",
      drugClass: "Thiazide / thiazide-like diuretic",
      segmentId: "dct",
      targetIds: ["ncc", "trpv5"],
      actionTag: "BLOCKS NCC",
      targetText: "Early DCT NCC (Na+/Cl- cotransporter); secreted into PCT via OAT1/3",
      na: "Moderate natriuresis (DCT normally reabsorbs ~5% of filtered Na+)",
      k: "K+ wasting (hypokalaemia)",
      ca: "Reduces urinary Ca2+ (hypocalciuria; can cause mild hypercalcaemia) via enhanced NCX1/TRPV5 and proximal uptake",
      mg: "Increases urinary Mg2+ loss (hypomagnesaemia, TRPM6 downregulation)",
      acidBase: "Metabolic alkalosis (volume contraction + aldosterone + distal H+ secretion)",
      urine: "Moderate volume increase; impairs urine DILUTION (diluting segment) while preserving medullary concentration gradient (so risks hyponatraemia)",
      adverse: "Hyponatraemia (especially in older adults), hypokalaemia, hypomagnesaemia, hypercalcaemia, hyperuricaemia/gout, mild hyperglycaemia (BNF).",
      downstream: "Blocking NCC delivers extra Na+ directly into the adjacent connecting tubule and cortical collecting duct, driving ENaC-mediated K+ and H+ loss. Because the loop of Henle still builds the medullary gradient, ADH can still reabsorb water while diluting capacity is lost, making thiazides a classic cause of hyponatraemia."
    },
    {
      id: "amiloride",
      name: "Amiloride",
      drugClass: "Potassium-sparing diuretic (ENaC blocker)",
      segmentId: "ccd",
      targetIds: ["enac"],
      actionTag: "BLOCKS ENaC",
      targetText: "Cortical collecting duct & connecting tubule principal cell ENaC",
      na: "Mild natriuresis (collecting duct handles ~2 to 5% of filtered Na+)",
      k: "Spares K+ (hyperkalaemia risk) by reducing lumen-negative electrical driving force",
      ca: "Mildly reduces urinary Ca2+ excretion",
      mg: "Mildly spares Mg2+",
      acidBase: "Mild hyperchloraemic metabolic acidosis (reduced lumen-negative drive for H+ secretion)",
      urine: "Small increase in urine volume; minimal effect on medullary concentrating gradient",
      adverse: "Hyperkalaemia (especially with ACEi/ARB, CKD or K+ supplements), metabolic acidosis, hyponatraemia (BNF).",
      downstream: "Amiloride acts at the final Na+-reabsorbing site, so there is no major downstream Na+ salvage segment. By flattening the lumen-negative voltage, it directly opposes the K+ wasting caused by upstream loop or thiazide diuretics."
    },
    {
      id: "mra",
      name: "Spironolactone / Eplerenone",
      drugClass: "Mineralocorticoid receptor antagonist (MRA)",
      segmentId: "ccd",
      targetIds: ["mr", "enac", "romk-bk", "h-atpase"],
      actionTag: "BLOCKS MR",
      targetText: "Principal & intercalated cell intracellular mineralocorticoid receptor (competitively blocks aldosterone)",
      na: "Mild natriuresis (downregulates ENaC and basolateral Na+/K+ ATPase)",
      k: "Spares K+ (hyperkalaemia risk) by downregulating ENaC and ROMK",
      ca: "Minimal direct change",
      mg: "Mildly spares Mg2+",
      acidBase: "Mild hyperchloraemic metabolic acidosis (reduces aldosterone-driven alpha-intercalated H+ ATPase)",
      urine: "Mild volume increase; slow onset (2 to 3 days) because it acts via gene transcription",
      adverse: "Hyperkalaemia (monitor U&Es closely, especially with ACEi/ARB/CKD); spironolactone also causes gynaecomastia and anti-androgenic effects (eplerenone is more selective) (BNF).",
      downstream: "Because MRAs block aldosterone's transcriptional programme at the collecting duct, they are most effective in high-aldosterone states (cirrhosis with ascites, heart failure, primary hyperaldosteronism) and counteract the K+ and H+ wasting triggered by upstream diuretics."
    },
    {
      id: "sglt2i",
      name: "Dapagliflozin / Empagliflozin",
      drugClass: "SGLT2 inhibitor",
      segmentId: "pct",
      secondarySegments: ["macula-densa"],
      targetIds: ["sglt2", "md-nkcc2"],
      actionTag: "BLOCKS SGLT2",
      targetText: "Early PCT SGLT2 (~90% of glucose reabsorption); indirectly activates macula densa TGF",
      na: "Mild natriuresis plus osmotic diuresis from glycosuria",
      k: "Neutral or minimal K+ shift (less RAAS activation than loops/thiazides)",
      ca: "Minimal direct clinical change",
      mg: "Mildly increases or preserves serum Mg2+",
      acidBase: "Risk of euglycaemic diabetic ketoacidosis (ketogenesis, not primary tubular acidosis)",
      urine: "Modest osmotic diuresis with glycosuria (~60 to 80 g glucose/day in hyperglycaemia)",
      adverse: "Genital mycotic infections, UTI, volume depletion/hypotension, rare euglycaemic DKA (pause during acute illness/peri-operatively per BNF/NICE) and Fournier's gangrene.",
      downstream: "Blocking SGLT2 sends more NaCl to the macula densa, which senses it via NKCC2 and releases adenosine to constrict the afferent arteriole (restoring tubuloglomerular feedback). This lowers intraglomerular pressure and explains their renal-protective benefit in CKD and heart failure."
    },
    {
      id: "tolvaptan",
      name: "Tolvaptan",
      drugClass: "Vasopressin V2 receptor antagonist (vaptan)",
      segmentId: "ccd",
      secondarySegments: ["mcd"],
      targetIds: ["v2-ccd", "aqp2-ccd", "v2-mcd", "aqp2-mcd"],
      actionTag: "BLOCKS V2",
      targetText: "Collecting duct (CCD & MCD) basolateral V2 receptor, preventing AQP2 insertion",
      na: "Electrolyte-sparing aquaresis (raises serum Na+ by excreting free water, not Na+)",
      k: "Minimal direct K+ change",
      ca: "Minimal direct change",
      mg: "Minimal direct change",
      acidBase: "No direct acid-base effect",
      urine: "Large volume of dilute urine (aquaresis; urine osmolality drops sharply)",
      adverse: "Overly rapid correction of serum Na+ risking osmotic demyelination syndrome (initiate in hospital with frequent Na+ checks), thirst/hypernatraemia, and idiosyncratic hepatotoxicity (BNF).",
      downstream: "By blocking V2 receptors along both cortical and medullary collecting ducts, tolvaptan removes water permeability without touching Na+ transporters. Free water is excreted while electrolytes are retained, raising serum Na+."
    },
    {
      id: "desmopressin",
      name: "Desmopressin (DDAVP)",
      drugClass: "Selective V2 receptor agonist (comparison)",
      segmentId: "mcd",
      secondarySegments: ["ccd"],
      targetIds: ["v2-mcd", "aqp2-mcd", "uta1", "v2-ccd", "aqp2-ccd"],
      actionTag: "ACTIVATES V2",
      targetText: "Collecting duct (CCD & MCD) basolateral V2 receptor agonist -> inserts AQP2 & activates UT-A1/3",
      na: "No direct Na+ block, but free-water retention dilutes serum Na+ (hyponatraemia risk)",
      k: "Minimal direct K+ change",
      ca: "Minimal direct change",
      mg: "Minimal direct change",
      acidBase: "No direct acid-base effect",
      urine: "Small volume of highly concentrated urine (antidiuresis; urine osmolality rises towards ~1200 mOsm/kg)",
      adverse: "Dilutional hyponatraemia and water intoxication (seizures if fluid intake is not restricted), headache, fluid retention (BNF).",
      downstream: "Included as the physiological opposite of tolvaptan: activating V2 receptors inserts AQP2 channels across the collecting duct and increases inner medullary urea recycling (UT-A1/3), maximising free-water reabsorption."
    }
  ];

  /* ===================== QUIZ (10 QUESTIONS) ===================== */
  var QUIZ = [
    {
      prompt: "Approximately what percentage of filtered sodium is reabsorbed by the proximal convoluted tubule (PCT) and thick ascending limb (TAL) respectively?",
      options: [
        "PCT ~65% and TAL ~25%",
        "PCT ~25% and TAL ~65%",
        "PCT ~50% and TAL ~40%",
        "PCT ~85% and TAL ~5%"
      ],
      answer: 0,
      explain: "Under normal conditions the PCT reabsorbs approximately 65% of filtered Na+ (isosmotic), the thick ascending limb approximately 25%, the DCT approximately 5%, and the collecting duct approximately 2 to 5%."
    },
    {
      prompt: "Why do loop diuretics (furosemide, bumetanide) increase urinary calcium and magnesium excretion?",
      options: [
        "They directly block apical TRPV5 and TRPM6 channels in the DCT",
        "Blocking NKCC2 abolishes the ROMK-generated lumen-positive potential in the TAL that drives paracellular Ca2+ and Mg2+ reabsorption",
        "They inhibit parathyroid hormone secretion from the parathyroid glands",
        "They chelate calcium and magnesium in the proximal tubule"
      ],
      answer: 1,
      explain: "In the thick ascending limb, apical K+ recycling via ROMK creates a lumen-positive electrical potential (~+8 to +10 mV) that pushes divalent cations (Ca2+ and Mg2+) between cells via claudin-16/19. Loop diuretics block NKCC2, collapse this potential, and increase Ca2+ and Mg2+ loss."
    },
    {
      prompt: "Which diuretic class reduces urinary calcium excretion (hypocalciuria) and can cause mild hypercalcaemia?",
      options: [
        "Loop diuretics (furosemide)",
        "Carbonic anhydrase inhibitors (acetazolamide)",
        "Thiazide and thiazide-like diuretics (bendroflumethiazide, indapamide)",
        "Osmotic diuretics (mannitol)"
      ],
      answer: 2,
      explain: "Thiazides block NCC in the early DCT. Lower intracellular Na+ enhances basolateral Na+/Ca2+ exchange (NCX1), pulling more Ca2+ into the cell through apical TRPV5. Mild volume contraction also increases proximal Ca2+ reabsorption."
    },
    {
      prompt: "A patient on long-term furosemide develops hypokalaemia and a metabolic alkalosis. What is the key downstream mechanism in the cortical collecting duct?",
      options: [
        "Direct inhibition of collecting duct H+ ATPase by furosemide",
        "Increased distal Na+ delivery drives ENaC uptake (lumen-negative potential) and aldosterone stimulates ROMK, BK and alpha-intercalated H+ ATPase",
        "Enhanced beta-intercalated pendrin activity secreting excess bicarbonate",
        "Reduced aldosterone secretion due to volume expansion"
      ],
      answer: 1,
      explain: "Extra Na+ arriving at the cortical collecting duct is taken up through ENaC, making the lumen electrically negative and pulling K+ out via ROMK and flow-activated BK channels. Volume depletion and macula densa NKCC2 blockade raise aldosterone, further upregulating ENaC, ROMK and alpha-intercalated H+ ATPase."
    },
    {
      prompt: "What acid-base disturbance is classically caused by acetazolamide?",
      options: [
        "Hypokalaemic metabolic alkalosis",
        "Hyperchloraemic non-anion-gap metabolic acidosis",
        "High anion-gap metabolic acidosis",
        "Primary respiratory acidosis"
      ],
      answer: 1,
      explain: "Acetazolamide inhibits proximal tubular carbonic anhydrase (luminal CA IV and intracellular CA II), preventing bicarbonate reclamation. Urinary HCO3- loss produces a hyperchloraemic non-anion-gap metabolic acidosis with alkaline urine."
    },
    {
      prompt: "How do amiloride and spironolactone differ in their mechanism of action in the cortical collecting duct?",
      options: [
        "Amiloride blocks NCC in the DCT; spironolactone blocks NKCC2 in the TAL",
        "Amiloride directly blocks apical ENaC; spironolactone competitively blocks the intracellular mineralocorticoid receptor",
        "Amiloride blocks V2 receptors; spironolactone blocks aquaporin 2 directly",
        "Both drugs cause hypokalaemia by increasing lumen negativity"
      ],
      answer: 1,
      explain: "Amiloride directly blocks apical ENaC channels in principal cells (fast onset). Spironolactone (and eplerenone) antagonise the intracellular mineralocorticoid receptor, downregulating transcription of ENaC, ROMK and Na+/K+ ATPase (slower onset, 2 to 3 days)."
    },
    {
      prompt: "By what mechanism do SGLT2 inhibitors (dapagliflozin, empagliflozin) lower intraglomerular pressure?",
      options: [
        "Direct vasodilation of the efferent arteriole via V2 receptors",
        "Increased NaCl delivery to the macula densa activates tubuloglomerular feedback (adenosine), constricting the afferent arteriole",
        "Direct blockade of basolateral Na+/K+ ATPase in the glomerulus",
        "Complete inhibition of proximal bicarbonate reabsorption"
      ],
      answer: 1,
      explain: "Blocking SGLT2 in the early PCT leaves more NaCl in the lumen to reach the macula densa. Macula densa NKCC2 senses the higher NaCl load and triggers adenosine release, which constricts the afferent arteriole and reduces glomerular hyperfiltration."
    },
    {
      prompt: "Compare tolvaptan and desmopressin (DDAVP) at the collecting duct:",
      options: [
        "Tolvaptan blocks V2 receptors (causing dilute aquaresis and raising serum Na+); desmopressin activates V2 receptors (inserting AQP2 and concentrating urine)",
        "Tolvaptan activates V2 receptors; desmopressin blocks V2 receptors",
        "Both drugs block NKCC2 and cause marked natriuresis",
        "Tolvaptan causes dilutional hyponatraemia; desmopressin causes hypernatraemia"
      ],
      answer: 0,
      explain: "Tolvaptan is a selective V2 receptor antagonist that prevents AQP2 insertion, causing electrolyte-sparing free-water excretion (aquaresis) and raising serum Na+. Desmopressin is a selective V2 agonist that inserts AQP2 and concentrates urine, risking dilutional hyponatraemia if fluid intake is excessive."
    },
    {
      prompt: "Which transporter in beta-intercalated cells of the cortical collecting duct secretes bicarbonate into the lumen during metabolic alkalosis?",
      options: [
        "Apical H+ ATPase",
        "Apical pendrin (Cl-/HCO3- exchanger)",
        "Apical ENaC",
        "Basolateral NBCe1"
      ],
      answer: 1,
      explain: "Beta-intercalated cells express apical pendrin (a Cl-/HCO3- exchanger) and basolateral H+ ATPase, allowing them to secrete HCO3- and reclaim Cl- in response to metabolic alkalosis. Alpha-intercalated cells do the opposite, secreting H+ via apical H+ ATPase and H+/K+ ATPase."
    },
    {
      prompt: "How do furosemide and bendroflumethiazide primarily reach their luminal target transporters, and why do NSAIDs blunt their effect?",
      options: [
        "They are freely filtered at the glomerulus; NSAIDs block glomerular fenestrations",
        "They are secreted into the PCT lumen via organic anion transporters (OAT1/3); NSAIDs compete for OAT secretion and inhibit renal prostaglandins",
        "They diffuse across the collecting duct from the urine back into the blood",
        "They are secreted by alpha-intercalated cells via pendrin"
      ],
      answer: 1,
      explain: "Loop and thiazide diuretics are >95% protein-bound in plasma, so glomerular filtration is minimal. They reach the lumen via active secretion by PCT organic anion transporters (OAT1/3). NSAIDs compete at OATs and block vasodilatory renal prostaglandins, blunting diuresis."
    }
  ];

  /* ===================== STATE ===================== */
  var state = {
    segId: "pct",
    drugId: null,
    compareMode: false,
    drugA: "loop",
    drugB: "thiazide",
    quizActive: false
  };

  function getSeg(id) {
    for (var i = 0; i < SEGMENTS.length; i++) if (SEGMENTS[i].id === id) return SEGMENTS[i];
    return SEGMENTS[1];
  }

  function getDrug(id) {
    if (!id) return null;
    for (var i = 0; i < DRUGS.length; i++) if (DRUGS[i].id === id) return DRUGS[i];
    return null;
  }

  function activeDrugs() {
    if (state.quizActive) return { a: null, b: null };
    if (state.compareMode) return { a: getDrug(state.drugA), b: getDrug(state.drugB) };
    return { a: getDrug(state.drugId), b: null };
  }

  function drugHitsSeg(drug, segId) {
    if (!drug) return false;
    if (drug.segmentId === segId) return "primary";
    if (drug.secondarySegments && drug.secondarySegments.indexOf(segId) !== -1) return "secondary";
    return false;
  }

  /* ===================== RENDER NEPHRON SVG ===================== */
  function renderNephronSvg() {
    var svg = document.getElementById("nephronSvg");
    if (!svg) return;
    var p = getPalette();
    var compact = isCompact();
    var W = compact ? 360 : 720;
    var H = compact ? 390 : 430;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.innerHTML = "";

    var drugs = activeDrugs();
    var band1Y = compact ? 198 : 208;
    var band2Y = compact ? 294 : 316;

    /* Background zones: Cortex, Outer medulla, Inner medulla */
    svg.appendChild(el("rect", { x: 0, y: 0, width: W, height: band1Y, fill: p.cortexBg }));
    svg.appendChild(el("rect", { x: 0, y: band1Y, width: W, height: band2Y - band1Y, fill: p.outerMedBg }));
    svg.appendChild(el("rect", { x: 0, y: band2Y, width: W, height: H - band2Y, fill: p.innerMedBg }));

    svg.appendChild(el("line", { x1: 0, y1: band1Y, x2: W, y2: band1Y, stroke: p.border, "stroke-width": 1.5, "stroke-dasharray": "6 4" }));
    svg.appendChild(el("line", { x1: 0, y1: band2Y, x2: W, y2: band2Y, stroke: p.border, "stroke-width": 1.5, "stroke-dasharray": "4 4" }));

    /* Zone & osmolality labels */
    var zFs = compact ? 13 : 15;
    var zX = compact ? 8 : 14;
    svg.appendChild(el("text", { x: zX, y: compact ? 18 : 22, fill: p.muted, "font-size": zFs, "font-weight": "700" }, "Cortex (~300 mOsm/kg)"));

    /* Peritubular capillary / vasa recta subtle context */
    var capPath = compact
      ? "M 54 110 C 86 126, 98 164, 96 220 L 96 332 C 96 364, 154 364, 154 332 L 154 214 C 154 172, 232 162, 258 176"
      : "M 108 118 C 160 132, 184 166, 186 226 L 186 364 C 186 398, 286 398, 286 364 L 286 220 C 286 168, 434 156, 496 172";
    svg.appendChild(el("path", {
      d: capPath, fill: "none", stroke: p.grey, "stroke-width": compact ? 2 : 2.5,
      "stroke-dasharray": "4 5", opacity: "0.55"
    }));
    svg.appendChild(el("text", {
      x: compact ? 16 : 24, y: compact ? 366 : 412,
      fill: p.muted, "font-size": compact ? 12.5 : 15
    }, "Dashed grey: peritubular capillary / vasa recta"));

    /* Segment geometries (desktop vs compact phone) */
    var geoms = compact ? {
      "glomerulus": { type: "circle", cx: 48, cy: 84, r: 22, lx: 48, ly: 48, anchor: "middle", label: "Glom." },
      "pct":        { d: "M 70 84 C 98 54, 112 114, 134 86 C 150 66, 152 128, 126 144 C 108 156, 114 184, 114 202", lx: 120, ly: 56, anchor: "middle", label: "PCT" },
      "tdl":        { d: "M 114 202 L 114 334 C 114 358, 142 358, 142 334", lx: 64, ly: 266, anchor: "middle", label: "Thin desc." },
      "tal-thin":   { d: "M 142 334 L 142 292", lx: 186, ly: 334, anchor: "middle", label: "Thin asc." },
      "tal-thick":  { d: "M 142 292 L 142 178 C 142 148, 168 134, 184 116", lx: 196, ly: 240, anchor: "middle", label: "TAL" },
      "macula-densa": { type: "circle", cx: 184, cy: 112, r: 10, lx: 196, ly: 92, anchor: "start", label: "MD" },
      "dct":        { d: "M 194 112 C 216 86, 236 132, 258 106 C 272 90, 286 108, 294 128", lx: 248, ly: 76, anchor: "middle", label: "DCT" },
      "ccd":        { d: "M 294 128 L 294 202", lx: 326, ly: 164, anchor: "middle", label: "CCD" },
      "mcd":        { d: "M 294 202 L 294 364", lx: 326, ly: 274, anchor: "middle", label: "MCD" }
    } : {
      "glomerulus": { type: "circle", cx: 96, cy: 96, r: 30, lx: 96, ly: 52, anchor: "middle", label: "Glomerulus" },
      "pct":        { d: "M 126 96 C 176 52, 206 134, 252 94 C 282 68, 288 138, 238 156 C 204 168, 214 192, 214 212", lx: 222, ly: 58, anchor: "middle", label: "PCT (~65% Na+)" },
      "tdl":        { d: "M 214 212 L 214 358 C 214 388, 266 388, 266 358", lx: 146, ly: 284, anchor: "middle", label: "Thin descending" },
      "tal-thin":   { d: "M 266 358 L 266 314", lx: 330, ly: 356, anchor: "middle", label: "Thin ascending" },
      "tal-thick":  { d: "M 266 314 L 266 184 C 266 150, 316 136, 352 116", lx: 344, ly: 254, anchor: "middle", label: "Thick ascending (~25%)" },
      "macula-densa": { type: "circle", cx: 354, cy: 112, r: 12, lx: 354, ly: 86, anchor: "middle", label: "Macula densa" },
      "dct":        { d: "M 366 112 C 414 82, 448 136, 496 106 C 530 86, 560 108, 578 132", lx: 484, ly: 76, anchor: "middle", label: "DCT (~5%)" },
      "ccd":        { d: "M 578 132 L 578 212", lx: 644, ly: 174, anchor: "middle", label: "Cortical CD" },
      "mcd":        { d: "M 578 212 L 578 386", lx: 646, ly: 294, anchor: "middle", label: "Medullary CD" }
    };

    /* Collecting duct final arrow to renal pelvis */
    var cdX = compact ? 294 : 578;
    var cdEnd = compact ? 376 : 400;
    svg.appendChild(el("text", { x: cdX, y: cdEnd + 8, fill: p.muted, "font-size": compact ? 12.5 : 15, "text-anchor": "middle", "font-weight": "600" }, "To urine"));

    /* Draw each interactive segment */
    SEGMENTS.forEach(function (seg) {
      var g = geoms[seg.id];
      if (!g) return;
      var isSel = state.segId === seg.id;
      var hitA = drugHitsSeg(drugs.a, seg.id);
      var hitB = drugHitsSeg(drugs.b, seg.id);

      var strokeCol = isSel ? p.blue : p.grey;
      var baseW = (seg.id === "tdl" || seg.id === "tal-thin") ? (compact ? 6 : 8) : (compact ? 11 : 14);
      var strokeW = isSel ? baseW + 3 : baseW;

      var group = el("g", {
        class: "nt-seg-hit",
        tabindex: "0",
        role: "button",
        "aria-pressed": isSel ? "true" : "false",
        "aria-label": seg.name + (hitA ? ", targeted by " + drugs.a.name : "") + (hitB ? ", targeted by " + drugs.b.name : "")
      });

      /* Wide invisible hit target for easy phone tapping (>= 44px effective) */
      if (g.type === "circle") {
        group.appendChild(el("circle", { cx: g.cx, cy: g.cy, r: Math.max(g.r + 10, 24), fill: "transparent" }));
        group.appendChild(el("circle", {
          class: "nt-seg-focus",
          cx: g.cx, cy: g.cy, r: g.r,
          fill: isSel ? p.blue : p.surface,
          "fill-opacity": isSel ? "0.22" : "0.9",
          stroke: strokeCol,
          "stroke-width": isSel ? 4 : 2.5
        }));
      } else {
        group.appendChild(el("path", { d: g.d, fill: "none", stroke: "transparent", "stroke-width": 32, "stroke-linecap": "round" }));
        /* Outer border casing */
        group.appendChild(el("path", {
          class: "nt-seg-focus",
          d: g.d, fill: "none",
          stroke: strokeCol,
          "stroke-width": strokeW,
          "stroke-linecap": "round",
          "stroke-linejoin": "round"
        }));
        /* Inner lumen highlight */
        group.appendChild(el("path", {
          d: g.d, fill: "none",
          stroke: p.surface,
          "stroke-width": Math.max(2, strokeW - 6),
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
          opacity: isSel ? "0.45" : "0.7"
        }));
      }

      /* Drug A dashed overlay + marker badge A */
      if (hitA) {
        if (g.type === "circle") {
          group.appendChild(el("circle", {
            cx: g.cx, cy: g.cy, r: g.r + 5, fill: "none",
            stroke: p.orange, "stroke-width": 3.5, "stroke-dasharray": "6 3"
          }));
        } else {
          group.appendChild(el("path", {
            d: g.d, fill: "none", stroke: p.orange,
            "stroke-width": strokeW + 4, "stroke-dasharray": "8 4",
            "stroke-linecap": "round", "stroke-linejoin": "round", opacity: "0.9"
          }));
        }
      }

      /* Drug B dotted overlay */
      if (hitB) {
        if (g.type === "circle") {
          group.appendChild(el("circle", {
            cx: g.cx, cy: g.cy, r: g.r + 9, fill: "none",
            stroke: p.magenta, "stroke-width": 3.5, "stroke-dasharray": "2 4"
          }));
        } else {
          group.appendChild(el("path", {
            d: g.d, fill: "none", stroke: p.magenta,
            "stroke-width": strokeW + 7, "stroke-dasharray": "2 5",
            "stroke-linecap": "round", "stroke-linejoin": "round", opacity: "0.9"
          }));
        }
      }

      /* Segment text label with crisp background halo */
      var lblFs = compact ? 13 : 15.5;
      var txt = el("text", {
        x: g.lx, y: g.ly,
        "text-anchor": g.anchor,
        fill: isSel ? p.blue : p.text,
        "font-size": lblFs,
        "font-weight": isSel ? "700" : "600",
        "paint-order": "stroke",
        stroke: p.surface,
        "stroke-width": 4,
        "stroke-linejoin": "round"
      }, g.label);
      group.appendChild(txt);

      /* Marker pill for Drug A / Drug B */
      if (hitA === "primary" || hitB === "primary") {
        var bx = g.lx;
        var by = g.ly + (compact ? 15 : 17);
        if (hitA === "primary") {
          var labelA = state.compareMode ? "Drug A" : drugs.a.actionTag;
          var badgeFsA = compact ? 12.5 : 15;
          var pillW = Math.max(66, labelA.length * (compact ? 7.6 : 9) + 14);
          group.appendChild(el("rect", { x: bx - pillW / 2, y: by - 13, width: pillW, height: compact ? 20 : 22, rx: 9, fill: p.orange }));
          group.appendChild(el("text", { x: bx, y: by + 2, "text-anchor": "middle", fill: "#FFFFFF", "font-size": badgeFsA, "font-weight": "700" }, labelA));
          by += compact ? 23 : 26;
        }
        if (hitB === "primary") {
          var labelB = "Drug B";
          var badgeFsB = compact ? 12.5 : 15;
          var pillWB = compact ? 64 : 74;
          group.appendChild(el("rect", { x: bx - pillWB / 2, y: by - 13, width: pillWB, height: compact ? 20 : 22, rx: 9, fill: p.magenta }));
          group.appendChild(el("text", { x: bx, y: by + 2, "text-anchor": "middle", fill: "#FFFFFF", "font-size": badgeFsB, "font-weight": "700" }, labelB));
        }
      }

      group.addEventListener("click", function () { selectSegment(seg.id); });
      group.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          selectSegment(seg.id);
        }
      });
      svg.appendChild(group);
    });

    /* Zone labels drawn last, with a halo in the band colour, so the tubule does not strike through the text. */
    [[band1Y, p.outerMedBg, compact ? "Outer medulla (~600)" : "Outer medulla (~600 mOsm/kg)"], [band2Y, p.innerMedBg, compact ? "Inner medulla (~1200)" : "Inner medulla (~1200 mOsm/kg)"]].forEach(function (z) {
      var zt = el("text", { x: zX, y: z[0] + (compact ? 17 : 20), fill: p.muted, "font-size": zFs, "font-weight": "700" }, z[2]);
      svg.appendChild(zt);
      var bb = zt.getBBox();
      svg.insertBefore(el("rect", { x: bb.x - 3, y: bb.y - 1, width: bb.width + 6, height: bb.height + 2, rx: 3, fill: z[1] }), zt);
    });
  }

  /* ===================== RENDER TUBULAR CELL SVG ===================== */
  function drawShape(svg, shape, cx, cy, r, fill, stroke, dash) {
    var attrs = { fill: fill, stroke: stroke, "stroke-width": 2.2 };
    if (dash) attrs["stroke-dasharray"] = dash;
    if (shape === "circle") {
      attrs.cx = cx; attrs.cy = cy; attrs.r = r;
      svg.appendChild(el("circle", attrs));
    } else if (shape === "square") {
      attrs.x = cx - r; attrs.y = cy - r; attrs.width = r * 2; attrs.height = r * 2; attrs.rx = 3;
      svg.appendChild(el("rect", attrs));
    } else if (shape === "diamond") {
      attrs.points = [cx + "," + (cy - r - 1), (cx + r + 1) + "," + cy, cx + "," + (cy + r + 1), (cx - r - 1) + "," + cy].join(" ");
      svg.appendChild(el("polygon", attrs));
    } else if (shape === "capsule") {
      attrs.x = cx - r - 2; attrs.y = cy - r * 0.72; attrs.width = (r + 2) * 2; attrs.height = r * 1.44; attrs.rx = r * 0.72;
      svg.appendChild(el("rect", attrs));
    } else {
      /* hex */
      var pts = [];
      for (var i = 0; i < 6; i++) {
        var ang = (Math.PI / 3) * i - Math.PI / 6;
        pts.push((cx + (r + 1) * Math.cos(ang)).toFixed(1) + "," + (cy + (r + 1) * Math.sin(ang)).toFixed(1));
      }
      attrs.points = pts.join(" ");
      svg.appendChild(el("polygon", attrs));
    }
  }

  function renderCellSvg(seg) {
    var svg = document.getElementById("cellSvg");
    if (!svg) return;
    var p = getPalette();
    var compact = isCompact();
    var apical = seg.transporters.filter(function (t) { return t.side === "apical"; });
    var baso = seg.transporters.filter(function (t) { return t.side === "basolateral"; });
    var maxRows = Math.max(apical.length, baso.length, 2);

    var W = compact ? 360 : 520;
    var rowStep = compact ? 56 : 52;
    /* Give each transporter its own row so apical and basolateral names cannot run into each other. */
    maxRows = Math.max(apical.length ? (apical.length - 1) * 2 + 1 : 0, baso.length ? (baso.length - 1) * 2 + 2 : 0, 2);
    rowStep = compact ? 44 : 40;
    var topPad = compact ? 56 : 54;
    /* Desktop: a long cell title gets its own line above the column headers. */
    var titleAbove = !compact && seg.cellLabel && seg.cellLabel.length > 30;
    var titleShift = titleAbove ? 18 : 0;
    var H = Math.max(compact ? 250 : 260, topPad + maxRows * rowStep + 26) + titleShift;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.innerHTML = "";

    var drugs = activeDrugs();
    var cellX = compact ? 92 : 136;
    var cellW = compact ? 176 : 248;
    var cellY = 40 + titleShift;
    var cellH = H - 54;

    /* Three columns: Lumen (left), Tubular cell (centre), Interstitium/Blood (right) */
    svg.appendChild(el("rect", { x: 0, y: 0, width: cellX, height: H, fill: p.lumenFill }));
    svg.appendChild(el("rect", { x: cellX + cellW, y: 0, width: W - (cellX + cellW), height: H, fill: p.interFill }));
    svg.appendChild(el("rect", { x: cellX, y: cellY, width: cellW, height: cellH, rx: 14, fill: p.cellFill, stroke: p.blue, "stroke-width": 2.5 }));

    /* Column headers */
    var hFs = compact ? 13 : 14.5;
    svg.appendChild(el("text", { x: cellX / 2, y: 24 + titleShift, "text-anchor": "middle", fill: p.text, "font-size": hFs, "font-weight": "700" }, compact ? "Lumen" : "Tubular lumen"));
    svg.appendChild(el("text", { x: cellX / 2, y: 38 + titleShift, "text-anchor": "middle", fill: p.muted, "font-size": compact ? 12.5 : 13.5 }, "(Apical)"));

    svg.appendChild(el("text", { x: titleAbove ? W / 2 : cellX + cellW / 2, y: titleAbove ? 18 : 24, "text-anchor": "middle", fill: p.blue, "font-size": hFs, "font-weight": "700" }, compact ? seg.short + " cell" : seg.cellLabel));

    var rMid = cellX + cellW + (W - (cellX + cellW)) / 2;
    svg.appendChild(el("text", { x: rMid, y: 24 + titleShift, "text-anchor": "middle", fill: p.text, "font-size": hFs, "font-weight": "700" }, compact ? "Blood" : "Interstitium"));
    svg.appendChild(el("text", { x: rMid, y: 38 + titleShift, "text-anchor": "middle", fill: p.muted, "font-size": compact ? 12.5 : 13.5 }, "(Basolateral)"));

    function renderSide(list, isApical) {
      var memX = isApical ? cellX : cellX + cellW;
      var fs = compact ? 12.5 : 14;
      list.forEach(function (t, idx) {
        var cy = topPad + 20 + idx * rowStep + titleShift;
        cy = topPad + 20 + (isApical ? idx * 2 : idx * 2 + 1) * rowStep;
        var hitA = drugs.a && drugs.a.targetIds.indexOf(t.id) !== -1;
        var hitB = drugs.b && drugs.b.targetIds.indexOf(t.id) !== -1;

        var shapeFill = hitA ? p.orange : (hitB ? p.magenta : p.surface);
        var shapeStroke = hitA ? p.orange : (hitB ? p.magenta : p.blue);
        var dash = hitA ? "4 2" : (hitB ? "2 3" : null);

        /* Membrane crossing indicator arrow */
        var arrowX1 = isApical ? memX - 24 : memX - 18;
        var arrowX2 = isApical ? memX + 20 : memX + 24;
        svg.appendChild(el("line", {
          x1: arrowX1, y1: cy, x2: arrowX2, y2: cy,
          stroke: hitA ? p.orange : (hitB ? p.magenta : p.muted),
          "stroke-width": 2,
          "stroke-dasharray": t.shape === "hex" ? "3 3" : null
        }));

        drawShape(svg, t.shape, memX, cy, compact ? 10 : 11, shapeFill, shapeStroke, dash);

        /* Label inside cell or outer side */
        var labelX = isApical ? memX + 16 : memX - 16;
        var anchor = isApical ? "start" : "end";
        var shortName = compact && t.name.length > 18 ? t.name.split(" (")[0] : t.name;
        svg.appendChild(el("text", {
          x: labelX, y: cy + 4,
          "text-anchor": anchor,
          fill: hitA ? p.orange : (hitB ? p.magenta : p.text),
          "font-size": fs,
          "font-weight": (hitA || hitB) ? "700" : "600",
          "paint-order": "stroke",
          stroke: p.cellFill,
          "stroke-width": 3.5,
          "stroke-linejoin": "round"
        }, shortName));

        /* Drug badge right under the transporter if targeted */
        if (hitA || hitB) {
          var badgeTxt = hitA ? (state.compareMode ? "A: " + drugs.a.actionTag : drugs.a.actionTag) : ("B: " + drugs.b.actionTag);
          var bCol = hitA ? p.orange : p.magenta;
          var bx = isApical ? memX - 4 : memX + 4;
          var cBadgeFs = compact ? 12.5 : 13.5;
          var bw = Math.max(72, badgeTxt.length * (compact ? 7.4 : 8) + 12);
          var rectX = isApical ? Math.max(4, bx - bw) : Math.min(W - bw - 4, bx);
          svg.appendChild(el("rect", { x: rectX, y: cy + 12, width: bw, height: 20, rx: 8, fill: bCol }));
          svg.appendChild(el("text", { x: rectX + bw / 2, y: cy + 26, "text-anchor": "middle", fill: "#FFFFFF", "font-size": cBadgeFs, "font-weight": "700" }, badgeTxt));
        }
      });
    }

    renderSide(apical, true);
    renderSide(baso, false);
  }

  /* ===================== RENDER SEGMENT PANEL ===================== */
  function renderSegmentPanel() {
    var seg = getSeg(state.segId);
    var drugs = activeDrugs();

    var activeBadge = document.getElementById("activeSegBadge");
    if (activeBadge) activeBadge.textContent = seg.name;

    var titleEl = document.getElementById("segDetailTitle");
    if (titleEl) titleEl.textContent = seg.name;

    var naBadge = document.getElementById("segNaBadge");
    if (naBadge) naBadge.textContent = seg.naShare;

    renderCellSvg(seg);

    var factsEl = document.getElementById("segFacts");
    if (factsEl) {
      factsEl.innerHTML =
        '<div class="nt-facts">' +
          '<div class="nt-fact"><span class="nt-fact-label">Reabsorbs</span><span class="nt-fact-val">' + esc(seg.reabsorbs) + '</span></div>' +
          '<div class="nt-fact"><span class="nt-fact-label">Secretes</span><span class="nt-fact-val">' + esc(seg.secretes) + '</span></div>' +
          '<div class="nt-fact"><span class="nt-fact-label">Water permeability</span><span class="nt-fact-val">' + esc(seg.waterPerm) + '</span></div>' +
          '<div class="nt-fact"><span class="nt-fact-label">Hormones acting here</span><span class="nt-fact-val">' + esc(seg.hormones) + '</span></div>' +
        '</div>' +
        '<p class="nt-pearl"><strong>Clinical pearl:</strong> ' + esc(seg.pearl) + '</p>';
    }

    var trEl = document.getElementById("segTransporters");
    if (trEl) {
      var shapeLabel = { circle: "Circle: Cotransporter", diamond: "Diamond: Exchanger", square: "Square: ATPase pump", capsule: "Capsule: Channel", hex: "Hexagon: Enzyme / paracellular" };
      var items = seg.transporters.map(function (t) {
        var hitA = drugs.a && drugs.a.targetIds.indexOf(t.id) !== -1;
        var hitB = drugs.b && drugs.b.targetIds.indexOf(t.id) !== -1;
        var cls = hitA ? "is-targeted" : (hitB ? "is-targeted-b" : "");
        var hitBadge = "";
        if (hitA) hitBadge += '<span class="nt-tr-hit">' + esc((state.compareMode ? "Drug A · " : "") + drugs.a.actionTag) + '</span>';
        if (hitB) hitBadge += '<span class="nt-tr-hit nt-tr-hit--b">Drug B · ' + esc(drugs.b.actionTag) + '</span>';
        return '<li class="' + cls + '">' +
          '<div class="nt-tr-head">' +
            '<span class="nt-tr-name">' + esc(t.name) + '</span>' +
            '<span class="nt-tr-side">' + (t.side === "apical" ? "Apical (lumen)" : "Basolateral (blood)") + ' · ' + esc(shapeLabel[t.shape] || t.shape) + '</span>' +
            hitBadge +
          '</div>' +
          '<span>' + esc(t.role) + '</span>' +
        '</li>';
      }).join("");
      trEl.innerHTML = '<ul class="nt-transporter-list" aria-label="Transporters in ' + esc(seg.name) + '">' + items + '</ul>';
    }

    /* Update segment pills */
    document.querySelectorAll("#segPills button").forEach(function (btn) {
      var active = btn.getAttribute("data-seg") === state.segId;
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  /* ===================== RENDER DRUG PANEL ===================== */
  function renderDrugPanel() {
    var drugs = activeDrugs();
    var badge = document.getElementById("nephronDrugBadge");
    var detail = document.getElementById("drugDetail");
    var singleBar = document.getElementById("singleDrugBar");
    var compareBar = document.getElementById("compareDrugBar");
    var cmpBtn = document.getElementById("compareToggle");

    if (cmpBtn) cmpBtn.setAttribute("aria-pressed", state.compareMode ? "true" : "false");
    if (singleBar) singleBar.hidden = state.compareMode;
    if (compareBar) compareBar.hidden = !state.compareMode;

    document.querySelectorAll("#drugPills button").forEach(function (btn) {
      btn.setAttribute("aria-pressed", !state.compareMode && btn.getAttribute("data-drug") === state.drugId ? "true" : "false");
    });

    if (state.compareMode && drugs.a && drugs.b) {
      if (badge) {
        badge.className = "nt-badge nt-badge--drug";
        badge.textContent = "Comparing: " + drugs.a.name.split(" /")[0] + " vs " + drugs.b.name.split(" /")[0];
      }
      if (detail) {
        var rows = [
          ["Class", drugs.a.drugClass, drugs.b.drugClass],
          ["Primary segment", getSeg(drugs.a.segmentId).name, getSeg(drugs.b.segmentId).name],
          ["Target transporter", drugs.a.targetText, drugs.b.targetText],
          ["Sodium (Na+)", drugs.a.na, drugs.b.na],
          ["Potassium (K+)", drugs.a.k, drugs.b.k],
          ["Calcium (Ca2+)", drugs.a.ca, drugs.b.ca],
          ["Magnesium (Mg2+)", drugs.a.mg, drugs.b.mg],
          ["Acid-base", drugs.a.acidBase, drugs.b.acidBase],
          ["Urine volume & concentration", drugs.a.urine, drugs.b.urine],
          ["Key adverse effects (BNF)", drugs.a.adverse, drugs.b.adverse]
        ];
        detail.innerHTML =
          '<div class="nt-compare-wrap">' +
            '<table class="nt-compare-table">' +
              '<thead><tr>' +
                '<th scope="col">Feature</th>' +
                '<th scope="col"><span class="nt-badge nt-badge--drug">A</span> ' + esc(drugs.a.name) + '</th>' +
                '<th scope="col"><span class="nt-badge nt-badge--drug-b">B</span> ' + esc(drugs.b.name) + '</th>' +
              '</tr></thead>' +
              '<tbody>' + rows.map(function (r) {
                return '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td></tr>';
              }).join("") + '</tbody>' +
            '</table>' +
          '</div>' +
          '<div class="nt-downstream">' +
            '<p class="nt-downstream-title">Why the downstream segment matters</p>' +
            '<p><strong>' + esc(drugs.a.name) + ':</strong> ' + esc(drugs.a.downstream) + '</p>' +
            '<p style="margin-top:8px;"><strong>' + esc(drugs.b.name) + ':</strong> ' + esc(drugs.b.downstream) + '</p>' +
          '</div>';
      }
      return;
    }

    if (!drugs.a) {
      if (badge) {
        badge.className = "nt-badge";
        badge.textContent = "No drug selected";
      }
      if (detail) {
        detail.innerHTML =
          '<p class="ds-small" style="margin:0;">Select any diuretic or renal drug above to highlight its site on the nephron and its target transporter in the cell diagram, or turn on <strong>Compare two drugs</strong> to inspect two classes side by side.</p>' +
          '<div class="nt-downstream">' +
            '<p class="nt-downstream-title">Why the downstream segment matters</p>' +
            '<p>Diuretics acting upstream of the collecting duct (PCT, TAL or DCT) deliver extra Na+ and water to the cortical collecting duct. Principal cells reabsorb some of that extra Na+ via ENaC, making the lumen electrically negative and driving K+ wasting (ROMK/BK) and H+ secretion (alpha-intercalated H+ ATPase). Chronic upstream blockade also causes compensatory hypertrophy of downstream segments.</p>' +
          '</div>';
      }
      return;
    }

    var d = drugs.a;
    var seg = getSeg(d.segmentId);
    if (badge) {
      badge.className = "nt-badge nt-badge--drug";
      badge.textContent = d.name + " · " + d.actionTag;
    }
    if (detail) {
      detail.innerHTML =
        '<div class="nt-card-head" style="margin-bottom:6px;">' +
          '<h3 class="nt-card-title">' + esc(d.name) + '</h3>' +
          '<span class="nt-badge nt-badge--drug">' + esc(d.drugClass) + ' · ' + esc(d.actionTag) + '</span>' +
        '</div>' +
        '<p class="ds-small" style="margin:0 0 8px;"><strong>Site and target:</strong> ' + esc(d.targetText) + '.</p>' +
        '<div class="nt-effects-grid">' +
          '<div class="nt-eff"><span class="nt-eff-k">Sodium (Na+)</span><span class="nt-eff-v">' + esc(d.na) + '</span></div>' +
          '<div class="nt-eff"><span class="nt-eff-k">Potassium (K+)</span><span class="nt-eff-v">' + esc(d.k) + '</span></div>' +
          '<div class="nt-eff"><span class="nt-eff-k">Calcium (Ca2+)</span><span class="nt-eff-v">' + esc(d.ca) + '</span></div>' +
          '<div class="nt-eff"><span class="nt-eff-k">Magnesium (Mg2+)</span><span class="nt-eff-v">' + esc(d.mg) + '</span></div>' +
          '<div class="nt-eff"><span class="nt-eff-k">Acid-base</span><span class="nt-eff-v">' + esc(d.acidBase) + '</span></div>' +
          '<div class="nt-eff"><span class="nt-eff-k">Urine volume & conc.</span><span class="nt-eff-v">' + esc(d.urine) + '</span></div>' +
        '</div>' +
        '<div class="nt-adverse"><strong>Key adverse effects (BNF):</strong> ' + esc(d.adverse) + '</div>' +
        '<div class="nt-downstream">' +
          '<p class="nt-downstream-title">Why the downstream segment matters</p>' +
          '<p>' + esc(d.downstream) + '</p>' +
        '</div>' +
        (state.segId !== seg.id
          ? '<button type="button" class="pt-btn pt-btn--secondary nt-jump-btn" id="jumpSegBtn">Inspect ' + esc(seg.name) + ' cell diagram</button>'
          : '');

      var jumpBtn = document.getElementById("jumpSegBtn");
      if (jumpBtn) {
        jumpBtn.addEventListener("click", function () {
          selectSegment(seg.id);
          var elSec = document.getElementById("segmentDetail");
          if (elSec) elSec.scrollIntoView({ behavior: "smooth", block: "nearest" });
        });
      }
    }
  }

  /* ===================== ACTIONS ===================== */
  function selectSegment(id) {
    state.segId = id;
    renderAll();
  }

  function selectDrug(id) {
    state.compareMode = false;
    state.drugId = (state.drugId === id) ? null : id;
    var d = getDrug(state.drugId);
    if (d) state.segId = d.segmentId;
    renderAll();
  }

  function renderAll() {
    renderNephronSvg();
    renderSegmentPanel();
    renderDrugPanel();
  }

  /* ===================== INIT ===================== */
  function init() {
    var segPills = document.getElementById("segPills");
    if (segPills) {
      segPills.innerHTML = "";
      SEGMENTS.forEach(function (seg) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "nt-pill";
        btn.setAttribute("data-seg", seg.id);
        btn.setAttribute("aria-pressed", seg.id === state.segId ? "true" : "false");
        btn.textContent = seg.short;
        btn.addEventListener("click", function () { selectSegment(seg.id); });
        segPills.appendChild(btn);
      });
    }

    var drugPills = document.getElementById("drugPills");
    if (drugPills) {
      drugPills.innerHTML = "";
      DRUGS.forEach(function (d) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "nt-pill nt-pill--drug";
        btn.setAttribute("data-drug", d.id);
        btn.setAttribute("aria-pressed", "false");
        btn.innerHTML = '<span>' + esc(d.name) + '</span> <span class="nt-pill-tag">' + esc(getSeg(d.segmentId).short) + '</span>';
        btn.addEventListener("click", function () { selectDrug(d.id); });
        drugPills.appendChild(btn);
      });
    }

    var selA = document.getElementById("compareSelectA");
    var selB = document.getElementById("compareSelectB");
    if (selA && selB) {
      DRUGS.forEach(function (d) {
        var oA = document.createElement("option");
        oA.value = d.id;
        oA.textContent = d.name + " (" + getSeg(d.segmentId).short + ")";
        selA.appendChild(oA);
        var oB = document.createElement("option");
        oB.value = d.id;
        oB.textContent = d.name + " (" + getSeg(d.segmentId).short + ")";
        selB.appendChild(oB);
      });
      selA.value = state.drugA;
      selB.value = state.drugB;
      selA.addEventListener("change", function () {
        state.drugA = selA.value;
        var d = getDrug(state.drugA);
        if (d) state.segId = d.segmentId;
        renderAll();
      });
      selB.addEventListener("change", function () {
        state.drugB = selB.value;
        var d = getDrug(state.drugB);
        if (d) state.segId = d.segmentId;
        renderAll();
      });
    }

    var cmpToggle = document.getElementById("compareToggle");
    if (cmpToggle) {
      cmpToggle.addEventListener("click", function () {
        state.compareMode = !state.compareMode;
        if (state.compareMode) {
          var d = getDrug(state.drugA);
          if (d) state.segId = d.segmentId;
        }
        renderAll();
      });
    }

    var clearBtn = document.getElementById("clearDrugBtn");
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        state.compareMode = false;
        state.drugId = null;
        renderAll();
      });
    }

    renderAll();

    var rzTimer = null;
    var rzCompact = isCompact();
    window.addEventListener("resize", function () {
      clearTimeout(rzTimer);
      rzTimer = setTimeout(function () {
        if (isCompact() === rzCompact) return;
        rzCompact = isCompact();
        renderAll();
      }, 120);
    });

    if (window.PhysioTool) {
      window.PhysioTool.initReviseTabs();
      window.PhysioTool.initQuiz({
        questions: QUIZ,
        onQuestion: function () {
          state.quizActive = true;
          renderAll();
        }
      });
      var qBox = document.getElementById("quizBox");
      if (qBox) {
        var qObs = new MutationObserver(function () {
          var open = !qBox.hidden;
          if (state.quizActive !== open) {
            state.quizActive = open;
            renderAll();
          }
        });
        qObs.observe(qBox, { attributes: true, attributeFilter: ["hidden"] });
      }
    }

    var obs = new MutationObserver(function () {
      renderAll();
    });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-scheme", "data-theme", "class"] });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
