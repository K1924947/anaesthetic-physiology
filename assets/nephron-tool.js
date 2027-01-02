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
        { id: "ca", name: "Carbonic anhydrase", side: "apical", shape: "hex", role: "Luminal CA IV and intracellular CA II convert H+ + HCO3- ↔ CO2 + H2O." },
        { id: "aqp1", name: "Aquaporin 1 (AQP1)", side: "apical", shape: "capsule", role: "Constitutive apical water channel. Water then leaves across the basolateral membrane through AQP1." },
        { id: "mrp", name: "MRP2/4 & MATE", side: "apical", shape: "diamond", role: "Apical exit of organic anions (MRP2, MRP4) and organic cations (MATE1, MATE2-K) into the lumen." },
        { id: "nak-pct", name: "Na+/K+ ATPase", side: "basolateral", shape: "square", role: "Pumps 3 Na+ out / 2 K+ in, powering all apical Na+-coupled uptake." },
        { id: "nbce1", name: "NBCe1 (Na+/3 HCO3-)", side: "basolateral", shape: "circle", role: "Exports reclaimed bicarbonate and sodium to the peritubular blood." },
        { id: "oat", name: "OAT1/3 & OCT2", side: "basolateral", shape: "diamond", role: "First step of secretion: organic anions (OAT1/3) and cations (OCT2) enter the cell from the blood, then leave across the apical membrane." },
        { id: "aqp1-baso", name: "Aquaporin 1 (AQP1)", side: "basolateral", shape: "capsule", role: "Constitutive basolateral water channel, so water reabsorbed apically can leave into the blood." }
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
      secretes: "Paracrine signals: adenosine (when NaCl is high → constricts afferent arteriole) and PGE2/PGI2 (when NaCl is low → stimulates renin)",
      hormones: "Controls renin release from granular juxtaglomerular cells and tubuloglomerular feedback (TGF)",
      pearl: "Loop diuretics block macula densa NKCC2, tricking it into sensing low NaCl and driving renin release; SGLT2 inhibitors increase NaCl delivery and restore TGF.",
      cellLabel: "Macula densa sensor cell",
      transporters: [
        { id: "md-nkcc2", name: "NKCC2 (NaCl sensor)", side: "apical", shape: "circle", role: "Detects luminal Cl- and Na+ concentration arriving from the loop of Henle." },
        { id: "md-romk", name: "ROMK", side: "apical", shape: "capsule", role: "Recycles K+ to keep NKCC2 sensing active." },
        { id: "md-ado", name: "Adenosine / ATP signal", side: "basolateral", shape: "hex", role: "High NaCl delivery → adenosine constricts afferent arteriole (TGF), lowering GFR." },
        { id: "md-pge", name: "PGE2 → Renin release", side: "basolateral", shape: "hex", role: "Low NaCl delivery → COX-2/PGE2 stimulates juxtaglomerular renin release." }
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
        { id: "mr", name: "Na+/K+ ATPase", side: "basolateral", shape: "square", role: "Pumps 3 Na+ out to the blood and 2 K+ into the cell. Aldosterone, acting through the mineralocorticoid receptor, upregulates this pump, ENaC and ROMK." },
        { id: "aqp34-ccd", name: "Aquaporin 3 and 4", side: "basolateral", shape: "capsule", role: "Constitutive basolateral water exit after water enters through apical AQP2." },
        { id: "ae1", name: "AE1 (Cl-/HCO3-)", side: "basolateral", shape: "diamond", role: "Alpha-intercalated cell: HCO3- leaves to the blood in exchange for Cl-, balancing H+ pumped into the lumen." },
        { id: "v2-ccd", name: "V2 receptor (ADH)", side: "basolateral", shape: "hex", role: "Gs-cAMP-PKA pathway traffics AQP2 to the apical membrane. Blocked by tolvaptan; activated by desmopressin." }
      ]
    },
    {
      id: "mcd",
      short: "Medullary CD",
      name: "Medullary collecting duct",
      naShare: "Final ~1 to 2% of filtered Na+",
      waterPerm: "Variable: ADH (via V2 → AQP2) concentrates urine up to ~1200 mOsm/kg; without ADH urine stays dilute (~50 mOsm/kg)",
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
      targetText: "Collecting duct (CCD & MCD) basolateral V2 receptor agonist → inserts AQP2 & activates UT-A1/3",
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

  /* Follow the filtrate: one idea per step, in the order fluid travels. */
  var FLOW = [
    { id: "glomerulus", line: "Plasma is filtered into Bowman's space. The filtrate starts at about 300 mOsm/kg, close to plasma." },
    { id: "pct", line: "About 65% of filtered Na+ is reabsorbed together with water, so the tubular fluid stays at about 300 mOsm/kg." },
    { id: "tdl", line: "Water leaves into the salty medulla, so the fluid concentrates and reaches about 1200 mOsm/kg at the hairpin." },
    { id: "tal-thin", line: "The wall lets NaCl out but not water, so the fluid begins to dilute as it rises." },
    { id: "tal-thick", line: "NKCC2 removes more NaCl and water cannot follow, so the fluid leaves this segment at about 100 mOsm/kg." },
    { id: "macula-densa", line: "The macula densa senses the NaCl arriving here and adjusts filtration and renin release." },
    { id: "dct", line: "NCC reabsorbs more NaCl and the wall stays impermeable to water, so the fluid can dilute further." },
    { id: "ccd", line: "Aldosterone sets how much Na+ leaves through ENaC. ADH decides whether aquaporin 2 lets water leave." },
    { id: "mcd", line: "With ADH, water leaves and urine can reach about 1200 mOsm/kg. Without ADH, urine stays dilute, about 50 mOsm/kg." }
  ];

  var reducedMotion = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var state = {
    segId: "pct",
    drugId: null,
    compareMode: false,
    drugA: "loop",
    drugB: "thiazide",
    quizActive: false,
    flowOn: false,
    flowStep: 0,
    animPlaying: !reducedMotion,
    cellVisible: true,
    tabVisible: true,
    selectedTrId: null,
    buildMode: false,
    buildStep: 0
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

  /* ===================== RENDER NEPHRON SVG (anatomical hero) ===================== */
  /* Layouts are drawn in their own coordinate space so text renders near 1:1 on phones. */
  var NEPHRON_LAYOUTS = {
    wide: {
      W: 960, H: 720, fs: 16, small: 14,
      band1: 300, band2: 500,
      zoneX: 16,
      glom: { cx: 236, cy: 168, r: 46, bow: 60 },
      paths: {
        "pct": "M 292 190 C 330 236, 392 226, 398 184 C 404 142, 352 118, 330 150 C 310 180, 352 206, 384 184 C 424 156, 470 150, 470 196 C 470 236, 424 262, 404 292 L 404 330",
        "tdl": "M 404 330 L 404 612 C 404 652, 470 652, 470 612 L 470 520",
        "tal-thin": "M 470 520 L 470 470",
        "tal-thick": "M 470 470 L 470 330 C 470 262, 392 236, 312 214",
        "dct": "M 306 150 C 330 104, 392 92, 430 118 C 470 144, 520 104, 566 124 C 604 140, 636 150, 664 176",
        "ccd": "M 664 176 L 664 330",
        "mcd": "M 664 330 L 664 676"
      },
      md: { cx: 300, cy: 206, r: 13 },
      afferent: "M 150 60 C 160 96, 176 112, 196 124",
      efferent: "M 206 112 C 190 96, 170 100, 150 128 C 132 156, 150 200, 176 214",
      cap: "M 150 128 C 120 190, 140 250, 170 280 C 200 310, 330 300, 360 330 L 372 600 C 372 690, 520 690, 520 600 L 510 330 C 540 300, 600 290, 640 300",
      merge: "M 880 190 C 880 300, 820 380, 664 420",
      merge2: "M 800 150 C 800 200, 760 214, 664 226",
      urine: { x: 664, y: 704 },
      labels: {
        "glomerulus": { x: 236, y: 62, a: "middle" },
        "pct": { x: 520, y: 214, a: "start", lead: [474, 210] },
        "tdl": { x: 250, y: 470, a: "end", lead: [398, 466] },
        "tal-thin": { x: 560, y: 540, a: "start", lead: [476, 500] },
        "tal-thick": { x: 560, y: 372, a: "start", lead: [478, 368] },
        "macula-densa": { x: 150, y: 262, a: "start", lead: [292, 218] },
        "dct": { x: 470, y: 60, a: "middle", lead: [470, 112] },
        "ccd": { x: 700, y: 262, a: "start", lead: [670, 258] },
        "mcd": { x: 700, y: 560, a: "start", lead: [670, 556] }
      },
      drugAt: {
        "glomerulus": [236, 168], "pct": [404, 300], "tdl": [404, 560], "tal-thin": [470, 496],
        "tal-thick": [470, 330], "macula-densa": [300, 206], "dct": [566, 124], "ccd": [664, 250], "mcd": [664, 560]
      },
      names: {
        "glomerulus": "Glomerulus", "pct": "Proximal convoluted tubule", "tdl": "Thin descending limb",
        "tal-thin": "Thin ascending limb", "tal-thick": "Thick ascending limb", "macula-densa": "Macula densa",
        "dct": "Distal convoluted tubule", "ccd": "Cortical collecting duct", "mcd": "Medullary collecting duct"
      }
    },
    phone: {
      W: 340, H: 640, fs: 12.5, small: 11.5,
      band1: 262, band2: 440,
      zoneX: 8,
      glom: { cx: 92, cy: 132, r: 30, bow: 40 },
      paths: {
        "pct": "M 130 146 C 150 176, 188 170, 190 142 C 192 116, 160 104, 150 124 C 142 142, 166 154, 182 142 C 204 126, 226 128, 224 156 C 222 180, 196 196, 176 216 L 156 262",
        "tdl": "M 156 262 L 156 548 C 156 584, 250 584, 250 548 L 250 470",
        "tal-thin": "M 250 470 L 250 420",
        "tal-thick": "M 250 420 L 250 262 C 250 214, 190 196, 138 184",
        "dct": "M 128 112 C 146 84, 184 80, 206 98 C 228 116, 252 92, 276 108 C 290 118, 298 126, 306 138",
        "ccd": "M 306 138 L 306 262",
        "mcd": "M 306 262 L 306 600"
      },
      md: { cx: 130, cy: 178, r: 9 },
      afferent: "M 40 52 C 46 78, 56 90, 68 100",
      efferent: "M 74 92 C 62 80, 48 86, 38 104 C 28 124, 40 150, 56 160",
      cap: "M 40 104 C 22 150, 34 200, 56 222 C 80 244, 150 236, 166 262 L 172 540 C 172 610, 250 610, 250 540 L 246 262 C 262 240, 286 236, 300 244",
      merge: "M 334 160 C 334 250, 330 330, 306 360",
      merge2: "M 334 120 C 326 140, 318 146, 306 150",
      urine: { x: 306, y: 626 },
      labels: {
        "glomerulus": { x: 92, y: 50, a: "middle", lead: [92, 90] },
        "pct": { x: 236, y: 196, a: "start", lead: [214, 164] },
        "tdl": { x: 146, y: 400, a: "end", lead: [152, 396] },
        "tal-thin": { x: 264, y: 448, a: "start", lines: ["Thin", "ascending"], lead: [254, 446] },
        "tal-thick": { x: 203, y: 328, a: "middle", lines: ["Thick", "ascending"], lead: [246, 340] },
        "macula-densa": { x: 8, y: 214, a: "start", lead: [124, 186] },
        "dct": { x: 250, y: 48, a: "middle", lead: [236, 96] },
        "ccd": { x: 296, y: 214, a: "end", lead: [302, 210] },
        "mcd": { x: 286, y: 548, a: "end", lead: [302, 530] }
      },
      drugAt: {
        "glomerulus": [92, 132], "pct": [186, 240], "tdl": [186, 500], "tal-thin": [232, 446],
        "tal-thick": [232, 262], "macula-densa": [130, 178], "dct": [214, 78], "ccd": [306, 200], "mcd": [306, 520]
      },
      names: {
        "glomerulus": "Glomerulus", "pct": "PCT", "tdl": "Thin descending",
        "tal-thin": "Thin ascending", "tal-thick": "Thick ascending", "macula-densa": "Macula densa",
        "dct": "DCT", "ccd": "Cortical CD", "mcd": "Medullary CD"
      }
    }
  };

  function textWidth(str, fs) {
    return String(str).length * fs * 0.56;
  }

  function markerName(drug, compact) {
    if (compact) {
      var short = {
        acetazolamide: "Acetazolamide",
        mannitol: "Mannitol",
        loop: "Furosemide",
        thiazide: "Thiazide",
        amiloride: "Amiloride",
        mra: "Spironolactone",
        sglt2i: "SGLT2 inhibitor",
        tolvaptan: "Tolvaptan",
        desmopressin: "Desmopressin"
      };
      if (short[drug.id]) return short[drug.id];
    }
    return drug.name.split(" / ")[0].split(" (")[0];
  }

  function drawDrugMarker(svg, L, p, segId, text, colour, dashed, stack) {
    var at = L.drugAt[segId];
    if (!at) return;
    var fs = L.fs;
    var w = Math.max(64, textWidth(text, fs) + 18);
    var h = fs + 12;
    var x = at[0] + 16;
    var y = at[1] - h / 2 + stack * (h + 6);
    if (x + w > L.W - 4) x = at[0] - 16 - w;
    if (x < 4) x = 4;
    if (y < 4) y = 4;
    /* S-347: on phones, put cortical collecting duct drug names below the segment labels. */
    if (L === NEPHRON_LAYOUTS.phone && segId === "ccd") {
      y = 225 + stack * (h + 6);
      x = Math.max(4, at[0] - 16 - w);
      at = [at[0], 240];
    }
    var tipX = x > at[0] ? x : x + w;
    svg.appendChild(el("line", {
      x1: at[0], y1: at[1], x2: tipX, y2: y + h / 2,
      stroke: colour, "stroke-width": 2.5, "stroke-dasharray": dashed ? "2 4" : "7 4"
    }));
    svg.appendChild(el("circle", { cx: at[0], cy: at[1], r: 6, fill: colour, stroke: p.surface, "stroke-width": 2 }));
    svg.appendChild(el("rect", {
      x: x, y: y, width: w, height: h, rx: 8, fill: colour,
      stroke: p.surface, "stroke-width": 2,
      "stroke-dasharray": dashed ? "3 3" : null
    }));
    svg.appendChild(el("text", {
      x: x + w / 2, y: y + h / 2 + fs * 0.36, "text-anchor": "middle",
      fill: "#FFFFFF", "font-size": fs, "font-weight": "700"
    }, text));
  }

  function setHot(id, on) {
    var svg = document.getElementById("nephronSvg");
    if (!svg) return;
    svg.querySelectorAll("[data-seg]").forEach(function (g) {
      g.classList.toggle("is-hot", on && g.getAttribute("data-seg") === id);
    });
    svg.querySelectorAll(".nt-label").forEach(function (t) {
      t.classList.toggle("is-hot", on && t.getAttribute("data-for") === id);
    });
  }

  function renderNephronSvg() {
    var svg = document.getElementById("nephronSvg");
    if (!svg) return;
    var p = getPalette();
    var compact = isCompact();
    var L = compact ? NEPHRON_LAYOUTS.phone : NEPHRON_LAYOUTS.wide;
    var W = L.W, H = L.H;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.innerHTML = "";

    var drugs = activeDrugs();
    var flowId = state.flowOn ? FLOW[state.flowStep].id : null;

    svg.appendChild(el("rect", { x: 0, y: 0, width: W, height: L.band1, fill: p.cortexBg }));
    svg.appendChild(el("rect", { x: 0, y: L.band1, width: W, height: L.band2 - L.band1, fill: p.outerMedBg }));
    svg.appendChild(el("rect", { x: 0, y: L.band2, width: W, height: H - L.band2, fill: p.innerMedBg }));
    svg.appendChild(el("line", { x1: 0, y1: L.band1, x2: W, y2: L.band1, stroke: p.border, "stroke-width": 1.5, "stroke-dasharray": "6 4" }));
    svg.appendChild(el("line", { x1: 0, y1: L.band2, x2: W, y2: L.band2, stroke: p.border, "stroke-width": 1.5, "stroke-dasharray": "4 4" }));

    var zoneText = compact
      ? [["Cortex ~300", 18], ["Outer medulla ~600", L.band1 + 18], ["Inner medulla ~1200", L.band2 + 18]]
      : [["Cortex (~300 mOsm/kg)", 24], ["Outer medulla (~600 mOsm/kg)", L.band1 + 24], ["Inner medulla (~1200 mOsm/kg)", L.band2 + 24]];
    zoneText.forEach(function (z) {
      svg.appendChild(el("text", {
        x: L.zoneX, y: z[1], fill: p.muted, "font-size": L.small, "font-weight": "700",
        "paint-order": "stroke", stroke: p.surface, "stroke-width": 3, "stroke-linejoin": "round"
      }, z[0]));
    });

    /* Context: arterioles, peritubular capillaries and vasa recta, neighbouring collecting ducts that merge */
    svg.appendChild(el("path", { d: L.cap, fill: "none", stroke: p.grey, "stroke-width": compact ? 2 : 2.5, "stroke-dasharray": "4 5", opacity: "0.6" }));
    svg.appendChild(el("path", { d: L.afferent, fill: "none", stroke: p.grey, "stroke-width": compact ? 5 : 7, "stroke-linecap": "round", opacity: "0.75" }));
    svg.appendChild(el("path", { d: L.efferent, fill: "none", stroke: p.grey, "stroke-width": compact ? 4 : 5.5, "stroke-linecap": "round", opacity: "0.75" }));
    svg.appendChild(el("path", { d: L.merge, fill: "none", stroke: p.grey, "stroke-width": compact ? 8 : 11, "stroke-linecap": "round", opacity: "0.55" }));
    svg.appendChild(el("path", { d: L.merge2, fill: "none", stroke: p.grey, "stroke-width": compact ? 7 : 10, "stroke-linecap": "round", opacity: "0.55" }));

    var order = ["pct", "tdl", "tal-thin", "tal-thick", "dct", "ccd", "mcd", "glomerulus", "macula-densa"];
    order.forEach(function (id) {
      var seg = getSeg(id);
      var isSel = state.segId === id;
      var isFlow = flowId === id;
      var hitA = drugHitsSeg(drugs.a, id);
      var hitB = drugHitsSeg(drugs.b, id);
      var strokeCol = isSel ? p.blue : p.grey;
      var thin = id === "tdl" || id === "tal-thin";
      var thick = id === "tal-thick";
      var baseW = thin ? (compact ? 3.5 : 6) : thick ? (compact ? 18 : 22) : (compact ? 10 : 14);
      var strokeW = isSel ? baseW + 3 : baseW;

      var group = el("g", {
        class: "nt-seg-hit",
        tabindex: "0",
        role: "button",
        "aria-pressed": isSel ? "true" : "false",
        "aria-label": seg.name + (hitA ? ", targeted by " + drugs.a.name : "") + (hitB ? ", targeted by " + drugs.b.name : "")
      });

      if (id === "glomerulus") {
        var G = L.glom;
        group.appendChild(el("circle", { cx: G.cx, cy: G.cy, r: G.bow + 8, fill: "transparent" }));
        /* Bowman's capsule */
        group.appendChild(el("circle", {
          class: "nt-seg-focus", cx: G.cx, cy: G.cy, r: G.bow,
          fill: p.surface, stroke: strokeCol, "stroke-width": isSel ? 4 : 2.5
        }));
        /* Glomerular tuft */
        group.appendChild(el("circle", {
          cx: G.cx, cy: G.cy, r: G.r,
          fill: isSel ? p.blue : p.grey, "fill-opacity": isSel ? "0.28" : "0.18",
          stroke: strokeCol, "stroke-width": 2
        }));
        var tuft = compact ? 7 : 11;
        group.appendChild(el("path", {
          d: "M " + (G.cx - tuft * 2) + " " + G.cy + " q " + tuft + " " + (-tuft * 1.6) + " " + (tuft * 2) + " 0 q " + tuft + " " + (tuft * 1.6) + " " + (tuft * 2) + " 0",
          fill: "none", stroke: strokeCol, "stroke-width": 2
        }));
        group.appendChild(el("path", {
          d: "M " + (G.cx - tuft * 1.6) + " " + (G.cy + tuft) + " q " + tuft + " " + (-tuft * 1.2) + " " + (tuft * 1.8) + " 0 q " + tuft + " " + (tuft * 1.2) + " " + (tuft * 1.6) + " 0",
          fill: "none", stroke: strokeCol, "stroke-width": 2
        }));
        if (hitA) group.appendChild(el("circle", { cx: G.cx, cy: G.cy, r: G.bow + 5, fill: "none", stroke: p.orange, "stroke-width": 3.5, "stroke-dasharray": "7 4" }));
        if (hitB) group.appendChild(el("circle", { cx: G.cx, cy: G.cy, r: G.bow + 10, fill: "none", stroke: p.magenta, "stroke-width": 3.5, "stroke-dasharray": "2 4" }));
        if (isFlow) group.appendChild(el("circle", { cx: G.cx, cy: G.cy, r: G.bow + 14, fill: "none", stroke: p.blue, "stroke-width": 3, "stroke-dasharray": "2 5" }));
      } else if (id === "macula-densa") {
        var M = L.md;
        group.appendChild(el("circle", { cx: M.cx, cy: M.cy, r: Math.max(M.r + 12, 22), fill: "transparent" }));
        group.appendChild(el("circle", {
          class: "nt-seg-focus", cx: M.cx, cy: M.cy, r: M.r,
          fill: isSel ? p.blue : p.surface, stroke: strokeCol, "stroke-width": isSel ? 4 : 2.5
        }));
        if (hitA) group.appendChild(el("circle", { cx: M.cx, cy: M.cy, r: M.r + 5, fill: "none", stroke: p.orange, "stroke-width": 3.5, "stroke-dasharray": "7 4" }));
        if (hitB) group.appendChild(el("circle", { cx: M.cx, cy: M.cy, r: M.r + 9, fill: "none", stroke: p.magenta, "stroke-width": 3.5, "stroke-dasharray": "2 4" }));
        if (isFlow) group.appendChild(el("circle", { cx: M.cx, cy: M.cy, r: M.r + 13, fill: "none", stroke: p.blue, "stroke-width": 3, "stroke-dasharray": "2 5" }));
      } else {
        var d = L.paths[id];
        group.appendChild(el("path", { d: d, fill: "none", stroke: "transparent", "stroke-width": Math.max(32, strokeW + 16), "stroke-linecap": "round", "stroke-linejoin": "round" }));
        group.appendChild(el("path", {
          class: "nt-seg-focus", d: d, fill: "none", stroke: strokeCol,
          "stroke-width": strokeW, "stroke-linecap": "round", "stroke-linejoin": "round"
        }));
        group.appendChild(el("path", {
          d: d, fill: "none", stroke: p.surface,
          "stroke-width": Math.max(2, strokeW - (thin ? 3 : 7)),
          "stroke-linecap": "round", "stroke-linejoin": "round", opacity: isSel ? "0.45" : "0.75"
        }));
        if (hitA) group.appendChild(el("path", {
          d: d, fill: "none", stroke: p.orange, "stroke-width": strokeW + 5, "stroke-dasharray": "9 5",
          "stroke-linecap": "butt", "stroke-linejoin": "round", opacity: "0.95"
        }));
        if (hitB) group.appendChild(el("path", {
          d: d, fill: "none", stroke: p.magenta, "stroke-width": strokeW + 9, "stroke-dasharray": "2 6",
          "stroke-linecap": "butt", "stroke-linejoin": "round", opacity: "0.95"
        }));
        if (isFlow) group.appendChild(el("path", {
          d: d, fill: "none", stroke: p.blue, "stroke-width": strokeW + 13, "stroke-dasharray": "1 7",
          "stroke-linecap": "round", opacity: "0.9"
        }));
      }

      group.setAttribute("data-seg", id);
      group.addEventListener("mouseenter", function () { setHot(id, true); });
      group.addEventListener("mouseleave", function () { setHot(id, false); });
      group.addEventListener("click", function () { selectSegment(id); });
      group.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          selectSegment(id);
        }
      });
      svg.appendChild(group);
    });

    /* Direct labels, with leader lines where the label sits away from the segment */
    Object.keys(L.labels).forEach(function (id) {
      var lb = L.labels[id];
      var isSel = state.segId === id || flowId === id;
      if (lb.lead) {
        svg.appendChild(el("line", {
          x1: lb.lead[0], y1: lb.lead[1],
          x2: lb.a === "end" ? lb.x + 3 : (lb.a === "start" ? lb.x - 3 : lb.x),
          y2: lb.a === "middle" ? lb.y + 4 : lb.y - 4,
          stroke: isSel ? p.blue : p.muted, "stroke-width": 1.4
        }));
      }
      var lab = el("text", {
        class: "nt-label",
        "data-for": id,
        tabindex: "0",
        role: "button",
        "aria-label": "Highlight " + (L.names[id] || id),
        x: lb.x, y: lb.y, "text-anchor": lb.a,
        fill: isSel ? p.blue : p.text,
        "font-size": L.fs, "font-weight": isSel ? "700" : "600",
        "paint-order": "stroke", stroke: p.surface, "stroke-width": 4, "stroke-linejoin": "round"
      });
      if (lb.lines) {
        lb.lines.forEach(function (line, li) {
          lab.appendChild(el("tspan", { x: lb.x, dy: li === 0 ? 0 : L.fs + 2 }, line));
        });
      } else {
        lab.textContent = L.names[id];
      }
      lab.addEventListener("mouseenter", function () { setHot(id, true); });
      lab.addEventListener("mouseleave", function () { setHot(id, false); });
      lab.addEventListener("focus", function () { setHot(id, true); });
      lab.addEventListener("blur", function () { setHot(id, false); });
      lab.addEventListener("click", function () { selectSegment(id); setHot(id, true); });
      lab.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); selectSegment(id); setHot(id, true); }
      });
      svg.appendChild(lab);
    });

    svg.appendChild(el("text", {
      x: L.urine.x, y: L.urine.y, "text-anchor": "middle", fill: p.muted,
      "font-size": L.small, "font-weight": "600"
    }, "To urine"));

    /* Drug markers drawn on top, pointing at the drug site */
    if (drugs.a) {
      var nameA = markerName(drugs.a, compact);
      var tagA = (state.compareMode ? "A: " : "") + nameA;
      drawDrugMarker(svg, L, p, drugs.a.segmentId, tagA, p.orange, false, 0);
    }
    if (drugs.b) {
      var nameB = markerName(drugs.b, compact);
      var same = drugs.a && drugs.a.segmentId === drugs.b.segmentId;
      drawDrugMarker(svg, L, p, drugs.b.segmentId, "B: " + nameB, p.magenta, true, same ? 1 : 0);
    }
  }

  /* ===================== RENDER TUBULAR CELL SVG ===================== */
  /* dir: lc = lumen to cell, cl = cell to lumen, cb = cell to blood, bc = blood to cell, lb = lumen to blood (paracellular) */
  var ION_FLOW = {
    "fen-endo": [["Fluid", "cl"]],
    "gbm": [["Fluid", "cl"]],
    "podocytes": [["Fluid", "bc"]],
    "starling": [["Fluid", "bc"]],
    "nhe3": [["Na+", "lc"], ["H+", "cl"]],
    "sglt2": [["Na+", "lc"], ["Glc", "lc"]],
    "ca": [],
    "aqp1": [["H2O", "lc"]],
    "mrp": [["Drugs", "cl"]],
    "nak-pct": [["3 Na+", "cb"], ["2 K+", "bc"]],
    "nbce1": [["Na+", "cb"], ["3 HCO3-", "cb"]],
    "oat": [["Drugs", "bc"]],
    "aqp1-baso": [["H2O", "cb"]],
    "aqp1-tdl": [["H2O", "lc"]],
    "osm-grad": [["H2O", "cb"]],
    "clck1": [["Cl-", "lc"]],
    "no-aqp-thin": [],
    "nkcc2": [["Na+", "lc"], ["K+", "lc"], ["2 Cl-", "lc"]],
    "romk-tal": [["K+", "cl"]],
    "para-camg": [["Ca2+", "lb"], ["Mg2+", "lb"]],
    "thp": [["THP", "cl"]],
    "nak-tal": [["3 Na+", "cb"], ["2 K+", "bc"]],
    "clckb": [["Cl-", "cb"]],
    "md-nkcc2": [["Na+", "lc"], ["Cl-", "lc"]],
    "md-romk": [["K+", "cl"]],
    "md-ado": [],
    "md-pge": [],
    "ncc": [["Na+", "lc"], ["Cl-", "lc"]],
    "trpv5": [["Ca2+", "lc"]],
    "trpm6": [["Mg2+", "lc"]],
    "nak-dct": [["3 Na+", "cb"], ["2 K+", "bc"]],
    "ncx1": [["Ca2+", "cb"], ["3 Na+", "bc"]],
    "enac": [["Na+", "lc"]],
    "romk-bk": [["K+", "cl"]],
    "aqp2-ccd": [["H2O", "lc"]],
    "h-atpase": [["H+", "cl"]],
    "pendrin": [["HCO3-", "cl"], ["Cl-", "lc"]],
    "mr": [["3 Na+", "cb"], ["2 K+", "bc"]],
    "aqp34-ccd": [["H2O", "cb"]],
    "ae1": [["HCO3-", "cb"], ["Cl-", "bc"]],
    "v2-ccd": [],
    "aqp2-mcd": [["H2O", "lc"]],
    "uta1": [["Urea", "lc"]],
    "h-mcd": [["H+", "cl"], ["Na+", "lc"]],
    "v2-mcd": [["H2O", "cb"]]
  };

  /* Transporter metadata for icons, info cards and Build-the-cell mode */
  var TR_META = {
    "fen-endo": {
      kind: "channel", moves: "Water and small solutes pass from capillary blood towards Bowman's space",
      drives: "Net Starling filtration pressure (~10 mmHg)", matters: "Holds back blood cells while letting plasma filtrate pass freely.",
      drugId: null, buildLine: "Fenestrated endothelium lets plasma water and small solutes pass while retaining blood cells."
    },
    "gbm": {
      kind: "enzyme", moves: "Size- and charge-selective barrier to filtrate",
      drives: "Net filtration pressure across capillary wall", matters: "Negative charge repels albumin; loss causes proteinuria.",
      drugId: null, buildLine: "The negatively charged glomerular basement membrane repels albumin."
    },
    "podocytes": {
      kind: "channel", moves: "Final filtration slits into Bowman's space",
      drives: "Net Starling filtration pressure", matters: "Slit diaphragms (nephrin) form the final barrier against protein loss.",
      drugId: null, buildLine: "Podocyte foot processes form slit diaphragms, the final barrier to protein."
    },
    "starling": {
      kind: "enzyme", moves: "Net plasma filtration (~120 mL/min, ~180 L/day)",
      drives: "Glomerular capillary hydrostatic pressure (~55 mmHg) minus Bowman's pressure and oncotic pressure",
      matters: "Afferent and efferent arteriolar tone controls GFR.",
      drugId: null, buildLine: "Start with Starling forces: capillary hydrostatic pressure drives plasma water into Bowman's space."
    },
    "nak-pct": {
      kind: "pump", moves: "3 Na+ out to blood, 2 K+ into the cell",
      drives: "Direct ATP hydrolysis (primary active transport)",
      matters: "Creates the low intracellular Na+ (~12 mmol/L) and negative cell voltage that power almost all PCT reabsorption.",
      drugId: null, buildLine: "Start here: the basolateral Na+/K+ ATPase spends ATP to pump 3 Na+ out and 2 K+ in, keeping cell Na+ low."
    },
    "nhe3": {
      kind: "antiporter", moves: "Na+ from lumen into cell; H+ from cell into lumen",
      drives: "Low intracellular Na+ set up by the basolateral Na+/K+ ATPase",
      matters: "Reabsorbs ~80 to 85% of filtered HCO3- indirectly by secreting H+ into the lumen.",
      drugId: "acetazolamide", drugNote: "Indirectly slowed by acetazolamide (carbonic anhydrase inhibitor)",
      buildLine: "Next, NHE3 uses the low cell Na+ to pull Na+ in and push H+ into the lumen to reclaim filtered HCO3-."
    },
    "ca": {
      kind: "enzyme", moves: "Catalyses H+ + HCO3- ↔ H2CO3 ↔ H2O + CO2 (luminal CA IV and cell CA II)",
      drives: "Enzyme catalysis speeding spontaneous equilibrium",
      matters: "Without CA IV and CA II, luminal H+ builds up and HCO3- reabsorption stalls.",
      drugId: "acetazolamide", drugNote: "Blocked directly by acetazolamide",
      buildLine: "Luminal CA IV converts H+ + HCO3- to CO2 + H2O so CO2 diffuses into the cell, where CA II regenerates HCO3-."
    },
    "nbce1": {
      kind: "symporter", moves: "1 Na+ and 3 HCO3- together from cell to blood",
      drives: "Negative intracellular potential and intracellular HCO3- generated by CA II",
      matters: "Completes bicarbonate reclamation to the blood; defects cause proximal renal tubular acidosis (type 2 RTA).",
      drugId: null, buildLine: "Basolateral NBCe1 exports the regenerated HCO3- together with Na+ back into the blood."
    },
    "sglt2": {
      kind: "symporter", moves: "Na+ and glucose together from lumen into cell (then glucose exits to blood via basolateral GLUT2)",
      drives: "Low intracellular Na+ set up by the basolateral Na+/K+ ATPase",
      matters: "Reabsorbs ~90% of filtered glucose in the early PCT (SGLT1 takes the rest). Saturates above ~10 to 11 mmol/L plasma glucose.",
      drugId: "sglt2i", drugNote: "Blocked by SGLT2 inhibitors (dapagliflozin, empagliflozin)",
      buildLine: "SGLT2 uses the same Na+ gradient to pull filtered glucose into the cell (blocked by SGLT2 inhibitors)."
    },
    "aqp1": {
      kind: "aquaporin", moves: "H2O from lumen into cell",
      drives: "Local osmotic gradient created by Na+ and solute reabsorption",
      matters: "Always open (constitutive), keeping PCT fluid isotonic (~300 mOsm/kg) as ~65% of water is reabsorbed.",
      drugId: "mannitol", drugNote: "Water uptake opposed osmotically by mannitol in the lumen",
      buildLine: "Water follows the reabsorbed solutes through constitutive apical AQP1 water pores."
    },
    "aqp1-baso": {
      kind: "aquaporin", moves: "H2O from cell into blood / interstitium",
      drives: "Osmotic gradient into peritubular capillaries",
      matters: "Completes isotonic water reabsorption across the PCT.",
      drugId: null, buildLine: "Water exits across the basolateral membrane through AQP1 into the peritubular blood."
    },
    "oat": {
      kind: "antiporter", moves: "Organic anions (loop/thiazide diuretics, NSAIDs, urate) from blood into cell",
      drives: "Intracellular alpha-ketoglutarate gradient coupled to Na+/K+ ATPase",
      matters: "First step delivering protein-bound loop and thiazide diuretics into the tubule; NSAIDs compete here.",
      drugId: null, buildLine: "Basolateral OAT1/3 pulls protein-bound drugs (including furosemide and thiazides) from blood into the cell."
    },
    "mrp": {
      kind: "antiporter", moves: "Organic anions and cations (drugs, urate) from cell into lumen",
      drives: "ATP hydrolysis (MRP2/4) or H+ exchange (MATE)",
      matters: "Delivers loop and thiazide diuretics into the tubular fluid so they can reach TAL and DCT.",
      drugId: null, buildLine: "Apical MRP2/4 and MATE secrete those drugs into the lumen so they travel downstream to their targets."
    },
    "aqp1-tdl": {
      kind: "aquaporin", moves: "H2O from lumen into cell",
      drives: "Hyperosmolar medullary interstitium (300 to 1200 mOsm/kg)",
      matters: "Concentrates tubular fluid as it descends into the medulla; almost no NaCl is reabsorbed here.",
      drugId: "mannitol", drugNote: "Opposed osmotically by mannitol, trapping water in the lumen",
      buildLine: "The thin descending limb is packed with AQP1 pores, letting water leave down the medullary osmotic gradient."
    },
    "osm-grad": {
      kind: "aquaporin", moves: "H2O from cell into medullary interstitium",
      drives: "High medullary interstitial osmolality maintained by TAL NaCl and urea",
      matters: "Water leaves passively so luminal fluid equilibrates with the medulla (up to ~1200 mOsm/kg).",
      drugId: "mannitol", drugNote: "Mannitol holds water in the lumen by raising luminal osmolality",
      buildLine: "Water exits basolaterally into the hyperosmolar medulla, concentrating the luminal fluid."
    },
    "clck1": {
      kind: "channel", moves: "Cl- passively from lumen towards interstitium (Na+ follows paracellularly)",
      drives: "High luminal NaCl concentration built up during descent",
      matters: "Begins diluting the tubular fluid passively without ATP.",
      drugId: null, buildLine: "In the thin ascending limb, ClC-K1 lets Cl- diffuse out passively (with paracellular Na+) down its concentration gradient."
    },
    "no-aqp-thin": {
      kind: "enzyme", moves: "Blocks water movement (water-impermeable membrane)",
      drives: "Absence of aquaporin channels",
      matters: "Separates solute exit from water, starting the countercurrent dilution.",
      drugId: null, buildLine: "With no aquaporins, water stays behind in the lumen while NaCl leaves, diluting the fluid."
    },
    "nak-tal": {
      kind: "pump", moves: "3 Na+ out to blood, 2 K+ into the cell",
      drives: "Direct ATP hydrolysis",
      matters: "Keeps intracellular Na+ low to power NKCC2, which reabsorbs ~25% of filtered Na+.",
      drugId: null, buildLine: "Start here: basolateral Na+/K+ ATPase spends ATP to pump 3 Na+ out and 2 K+ in, creating low cell Na+."
    },
    "nkcc2": {
      kind: "symporter", moves: "1 Na+, 1 K+ and 2 Cl- together from lumen into cell",
      drives: "Low intracellular Na+ set up by the basolateral Na+/K+ ATPase",
      matters: "Main engine of the countercurrent multiplier; water cannot follow, so the lumen becomes dilute and the medulla hyperosmolar.",
      drugId: "loop", drugNote: "Blocked by loop diuretics (furosemide, bumetanide)",
      buildLine: "NKCC2 uses that low cell Na+ to pull 1 Na+, 1 K+ and 2 Cl- in from the lumen (blocked by loop diuretics)."
    },
    "clckb": {
      kind: "channel", moves: "Cl- from cell out to blood",
      drives: "High intracellular Cl- and negative cell voltage",
      matters: "Exports Cl- brought in by NKCC2; mutations in CLC-Kb or barttin cause Bartter syndrome.",
      drugId: null, buildLine: "Basolateral CLC-Kb lets the extra Cl- exit into the blood, completing transcellular NaCl reabsorption."
    },
    "romk-tal": {
      kind: "channel", moves: "K+ from cell back into the lumen",
      drives: "High intracellular K+ maintained by Na+/K+ ATPase and NKCC2",
      matters: "Recycles K+ for NKCC2 and makes the lumen electrically positive (+5 to +10 mV).",
      drugId: null, buildLine: "Apical ROMK recycles K+ back into the lumen, creating a lumen-positive electrical charge."
    },
    "para-camg": {
      kind: "paracellular", moves: "Ca2+ and Mg2+ from lumen to blood between cells through tight junctions",
      drives: "Lumen-positive voltage created by ROMK K+ recycling (via claudin-16/19)",
      matters: "Reabsorbs ~25% of filtered Ca2+ and ~60% of Mg2+. Loop diuretics abolish the lumen-positive charge, causing Ca2+ and Mg2+ loss.",
      drugId: "loop", drugNote: "Indirectly abolished by loop diuretics (loss of lumen-positive voltage)",
      buildLine: "That lumen-positive voltage pushes positively charged Ca2+ and Mg2+ between cells through the tight junction."
    },
    "thp": {
      kind: "enzyme", moves: "Uromodulin (Tamm-Horsfall protein) secreted into lumen",
      drives: "Constitutive apical secretion by TAL cells",
      matters: "Forms the matrix of hyaline urinary casts and helps defend against urinary tract infection.",
      drugId: null, buildLine: "TAL cells also secrete uromodulin (Tamm-Horsfall protein) into the lumen."
    },
    "md-nkcc2": {
      kind: "symporter", moves: "Na+ and Cl- (with K+) from lumen into macula densa cell",
      drives: "Low intracellular Na+ and luminal NaCl delivery",
      matters: "Senses distal NaCl delivery for tubuloglomerular feedback (TGF).",
      drugId: "loop", drugNote: "Blocked by loop diuretics (blunts TGF and stimulates renin); more NaCl reaches here with SGLT2 inhibitors",
      buildLine: "Macula densa NKCC2 samples luminal NaCl delivery as fluid leaves the thick ascending limb."
    },
    "md-romk": {
      kind: "channel", moves: "K+ back into lumen",
      drives: "Intracellular K+ gradient",
      matters: "Recycles K+ so macula densa NKCC2 can keep sensing NaCl.",
      drugId: null, buildLine: "Apical ROMK recycles K+ so NKCC2 can keep sensing luminal NaCl."
    },
    "md-ado": {
      kind: "enzyme", moves: "Paracrine ATP / adenosine released towards afferent arteriole",
      drives: "High NaCl uptake via NKCC2",
      matters: "High NaCl delivery triggers afferent arteriolar constriction (TGF), lowering GFR back to normal.",
      drugId: null, buildLine: "When NaCl delivery is high, ATP/adenosine constricts the afferent arteriole to steady GFR."
    },
    "md-pge": {
      kind: "enzyme", moves: "Paracrine PGE2 released towards juxtaglomerular granular cells",
      drives: "Low NaCl delivery (via COX-2)",
      matters: "Low NaCl delivery stimulates renin release; NSAIDs block COX-2 and blunt this response.",
      drugId: null, buildLine: "When NaCl delivery is low, PGE2 triggers renin release from juxtaglomerular cells."
    },
    "nak-dct": {
      kind: "pump", moves: "3 Na+ out to blood, 2 K+ into the cell",
      drives: "Direct ATP hydrolysis",
      matters: "Maintains the low intracellular Na+ that powers NCC and basolateral NCX1.",
      drugId: null, buildLine: "Start here: basolateral Na+/K+ ATPase pumps 3 Na+ out and 2 K+ in, keeping cell Na+ low."
    },
    "ncc": {
      kind: "symporter", moves: "1 Na+ and 1 Cl- together from lumen into cell",
      drives: "Low intracellular Na+ set up by the basolateral Na+/K+ ATPase",
      matters: "Reabsorbs ~5 to 10% of filtered Na+ in a water-impermeable diluting segment. Gitelman syndrome mimics thiazides.",
      drugId: "thiazide", drugNote: "Blocked by thiazide and thiazide-like diuretics (bendroflumethiazide, indapamide)",
      buildLine: "Apical NCC uses that Na+ gradient to pull Na+ and Cl- in from the lumen (blocked by thiazides)."
    },
    "ncx1": {
      kind: "antiporter", moves: "Ca2+ out to blood in exchange for 3 Na+ entering from blood (plus Cl- exits via CLC-Kb)",
      drives: "Basolateral Na+ gradient set by Na+/K+ ATPase",
      matters: "Blocking NCC lowers cell Na+ further, speeding basolateral NCX1 so thiazides spare Ca2+ (unlike loops).",
      drugId: null, buildLine: "Basolateral NCX1 uses Na+ entering from blood to push Ca2+ out to blood; Cl- exits via CLC-Kb."
    },
    "trpv5": {
      kind: "channel", moves: "Ca2+ from lumen into cell",
      drives: "Low intracellular Ca2+ maintained by NCX1 and PMCA; upregulated by PTH",
      matters: "Active transcellular Ca2+ reabsorption; enhanced during thiazide therapy (hypocalciuria).",
      drugId: "thiazide", drugNote: "Ca2+ reabsorption is indirectly increased by thiazides",
      buildLine: "Apical TRPV5 lets Ca2+ enter the cell down its gradient, stimulated by PTH and enhanced by thiazides."
    },
    "trpm6": {
      kind: "channel", moves: "Mg2+ from lumen into cell",
      drives: "Negative intracellular voltage",
      matters: "Fine-tunes final Mg2+ reabsorption; downregulated during chronic thiazide use, causing hypomagnesaemia.",
      drugId: null, buildLine: "Apical TRPM6 reabsorbs Mg2+ down the cell's negative electrical gradient."
    },
    "mr": {
      kind: "pump", moves: "3 Na+ out to blood, 2 K+ into cell (upregulated by aldosterone via mineralocorticoid receptor)",
      drives: "Direct ATP hydrolysis; transcription increased by aldosterone binding MR",
      matters: "Powers principal-cell Na+ uptake via ENaC and K+ secretion via ROMK.",
      drugId: "mra", drugNote: "Aldosterone MR signalling blocked by spironolactone and eplerenone",
      buildLine: "Start here: basolateral Na+/K+ ATPase (boosted by aldosterone via MR) pumps 3 Na+ out and 2 K+ in."
    },
    "enac": {
      kind: "channel", moves: "Na+ from lumen into principal cell",
      drives: "Low intracellular Na+ and negative cell voltage",
      matters: "Electrogenic Na+ entry leaves the lumen negatively charged, pulling K+ and H+ out into the lumen.",
      drugId: "amiloride", drugNote: "Blocked directly by amiloride (and downregulated by spironolactone)",
      buildLine: "Apical ENaC lets Na+ enter the principal cell, leaving the lumen negatively charged (blocked by amiloride)."
    },
    "romk-bk": {
      kind: "channel", moves: "K+ from principal cell out into lumen",
      drives: "High intracellular K+ plus the lumen-negative voltage created by ENaC",
      matters: "Main site of regulated K+ excretion; high distal Na+ delivery (loops, thiazides) and aldosterone drive K+ wasting.",
      drugId: "mra", drugNote: "K+ secretion reduced by spironolactone and amiloride (potassium-sparing)",
      buildLine: "That lumen-negative charge pulls K+ out through apical ROMK and flow-sensitive BK channels."
    },
    "v2-ccd": {
      kind: "receptor", moves: "ADH binds basolateral V2 receptor → cAMP/PKA signal to insert AQP2",
      drives: "Circulating ADH (vasopressin) binding Gs-coupled V2 receptor",
      matters: "Controls whether the collecting duct reabsorbs free water or excretes dilute urine.",
      drugId: "tolvaptan", drugNote: "Blocked by tolvaptan; activated by desmopressin (DDAVP)",
      buildLine: "Basolateral V2 receptors bind ADH and signal via cAMP to insert AQP2 pores into the apical membrane."
    },
    "aqp2-ccd": {
      kind: "aquaporin", moves: "H2O from lumen into principal cell",
      drives: "Osmotic gradient once AQP2 is inserted by ADH",
      matters: "Without ADH (or with tolvaptan), AQP2 stays inside vesicles and urine stays dilute.",
      drugId: "tolvaptan", drugNote: "Insertion prevented by tolvaptan; promoted by desmopressin",
      buildLine: "When AQP2 is in the apical membrane, water enters the principal cell down its osmotic gradient."
    },
    "aqp34-ccd": {
      kind: "aquaporin", moves: "H2O from principal cell out to blood",
      drives: "Osmotic gradient into peritubular interstitium",
      matters: "Constitutively open basolateral exit route for water entering via AQP2.",
      drugId: null, buildLine: "Water exits to the blood through always-open basolateral AQP3 and AQP4 pores."
    },
    "h-atpase": {
      kind: "pump", moves: "H+ pumped from alpha-intercalated cell into lumen (plus H+/K+ ATPase)",
      drives: "Direct ATP hydrolysis; stimulated by aldosterone and lumen-negative voltage",
      matters: "Acidifies urine and generates new HCO3- for the blood; defects cause distal RTA (type 1).",
      drugId: "mra", drugNote: "Aldosterone stimulation reduced by spironolactone",
      buildLine: "In alpha-intercalated cells, apical H+ ATPase pumps H+ into the lumen to acidify urine."
    },
    "ae1": {
      kind: "antiporter", moves: "HCO3- out to blood in exchange for Cl- entering from blood",
      drives: "Intracellular HCO3- generated as H+ is pumped into the lumen",
      matters: "Exports newly generated HCO3- to blood in alpha-intercalated cells.",
      drugId: null, buildLine: "Basolateral AE1 exports the matching HCO3- into the blood in exchange for Cl-."
    },
    "pendrin": {
      kind: "antiporter", moves: "HCO3- from beta-intercalated cell into lumen; Cl- from lumen into cell",
      drives: "High intracellular HCO3- during metabolic alkalosis",
      matters: "Allows the kidney to excrete excess bicarbonate in metabolic alkalosis (H+ exits basolaterally).",
      drugId: null, buildLine: "In beta-intercalated cells, apical pendrin reverses the polarity, secreting HCO3- in exchange for Cl-."
    },
    "v2-mcd": {
      kind: "receptor", moves: "ADH activates V2 → inserts AQP2 & UT-A1/3; water exits via AQP3/4",
      drives: "Circulating ADH binding basolateral V2 receptor",
      matters: "Sets final urine osmolality from ~50 mOsm/kg (no ADH) up to ~1200 mOsm/kg (maximal ADH).",
      drugId: "desmopressin", drugNote: "Activated by desmopressin (DDAVP); blocked by tolvaptan",
      buildLine: "Start with basolateral V2 receptors: ADH triggers AQP2 and urea-channel activation, while AQP3/4 lets water exit."
    },
    "aqp2-mcd": {
      kind: "aquaporin", moves: "H2O from lumen into medullary collecting duct cell",
      drives: "Steep inner medullary osmotic gradient (~1200 mOsm/kg)",
      matters: "Final free-water reabsorption concentrating urine.",
      drugId: "tolvaptan", drugNote: "Blocked indirectly by tolvaptan; inserted by desmopressin",
      buildLine: "Apical AQP2 lets water leave the lumen into the hyperosmolar inner medulla."
    },
    "uta1": {
      kind: "channel", moves: "Urea from lumen into inner medullary interstitium",
      drives: "High luminal urea concentration left after water removal; activated by ADH",
      matters: "Urea recycling provides roughly half of the ~1200 mOsm/kg inner medullary gradient.",
      drugId: "desmopressin", drugNote: "Activated by ADH and desmopressin",
      buildLine: "ADH also activates UT-A1/UT-A3 so urea recycles into the inner medulla, sustaining the ~1200 mOsm/kg gradient."
    },
    "h-mcd": {
      kind: "pump", moves: "H+ into lumen; fine Na+ salvage into cell",
      drives: "Direct ATP hydrolysis (H+ ATPase) and Na+ gradient",
      matters: "Completes final urine acidification (pH down to ~4.5) and fine Na+ balance.",
      drugId: null, buildLine: "Finally, apical H+ ATPase and ENaC complete urine acidification and final Na+ salvage."
    }
  };

  var BUILD_ORDER = {
    "glomerulus": ["starling", "fen-endo", "gbm", "podocytes"],
    "pct": ["nak-pct", "nhe3", "ca", "nbce1", "sglt2", "aqp1", "aqp1-baso", "oat", "mrp"],
    "tdl": ["aqp1-tdl", "osm-grad"],
    "tal-thin": ["clck1", "no-aqp-thin"],
    "tal-thick": ["nak-tal", "nkcc2", "clckb", "romk-tal", "para-camg", "thp"],
    "macula-densa": ["md-nkcc2", "md-romk", "md-ado", "md-pge"],
    "dct": ["nak-dct", "ncc", "ncx1", "trpv5", "trpm6"],
    "ccd": ["mr", "enac", "romk-bk", "v2-ccd", "aqp2-ccd", "aqp34-ccd", "h-atpase", "ae1", "pendrin"],
    "mcd": ["v2-mcd", "aqp2-mcd", "uta1", "h-mcd"]
  };

  var KIND_LABEL = {
    pump: "ATPase pump",
    channel: "Channel (pore)",
    aquaporin: "Aquaporin (water pore)",
    symporter: "Cotransporter (symporter)",
    antiporter: "Exchanger (antiporter)",
    paracellular: "Tight junction (paracellular)",
    receptor: "Receptor (signalling)",
    enzyme: "Enzyme / barrier"
  };

  /* Consistent ion token style (colour + shape + outline dash + text label, never colour alone) */
  function isDarkScheme() {
    return document.documentElement.getAttribute("data-scheme") === "dark";
  }

  function getIonSpec(rawIon, p) {
    var k = rawIon.replace(/^[0-9]+\s*/, "");
    if (k === "Na+") return { label: rawIon, shape: "circle", stroke: p.blue, fill: p.surface, dash: null };
    if (k === "K+") return { label: rawIon, shape: "circle", stroke: p.orange, fill: p.surface, dash: "3 2" };
    if (k === "Cl-") return { label: rawIon, shape: "square", stroke: p.text, fill: p.surface, dash: null };
    if (k === "H+") return { label: rawIon, shape: "diamond", stroke: p.magenta, fill: p.surface, dash: null };
    if (k === "HCO3-") return { label: rawIon, shape: "pill", stroke: p.blue, fill: p.surface, dash: "4 2" };
    if (k === "Ca2+") return { label: rawIon, shape: "square", stroke: p.orange, fill: p.surface, dash: null };
    if (k === "Mg2+") return { label: rawIon, shape: "square", stroke: p.magenta, fill: p.surface, dash: "3 2" };
    if (k === "Glc" || k === "Glucose") return { label: "Glc", shape: "pill", stroke: p.text, fill: p.surface, dash: null };
    if (k === "H2O") return { label: "H2O", shape: "pill", stroke: p.blue, fill: p.surface, dash: "2 2" };
    return { label: rawIon, shape: "pill", stroke: p.grey, fill: p.surface, dash: null };
  }

  function drawIonToken(parent, x, y, rawIon, p, compact, overrideCol) {
    var spec = getIonSpec(rawIon, p);
    var col = overrideCol || spec.stroke;
    var fs = compact ? 12.2 : 11.8;
    var txtW = Math.max(26, spec.label.length * (fs * 0.63) + 10);
    var h = compact ? 21 : 21;
    var g = el("g", { transform: "translate(" + x.toFixed(1) + "," + y.toFixed(1) + ")" });
    var baseAttrs = { fill: spec.fill, stroke: col, "stroke-width": 1.8 };
    if (spec.dash) baseAttrs["stroke-dasharray"] = spec.dash;

    if (spec.shape === "circle" && spec.label.length <= 3) {
      var r = Math.max(10.5, txtW / 2);
      g.appendChild(el("circle", Object.assign({ cx: 0, cy: 0, r: r }, baseAttrs)));
    } else if (spec.shape === "diamond" && spec.label.length <= 3) {
      var dr = 12;
      g.appendChild(el("polygon", Object.assign({
        points: "0," + (-dr) + " " + dr + ",0 0," + dr + " " + (-dr) + ",0"
      }, baseAttrs)));
    } else if (spec.shape === "square") {
      g.appendChild(el("rect", Object.assign({
        x: -txtW / 2, y: -h / 2, width: txtW, height: h, rx: 3.5
      }, baseAttrs)));
    } else {
      g.appendChild(el("rect", Object.assign({
        x: -txtW / 2, y: -h / 2, width: txtW, height: h, rx: h / 2
      }, baseAttrs)));
    }
    g.appendChild(el("text", {
      x: 0, y: 4, "text-anchor": "middle",
      fill: col, "font-size": fs, "font-weight": "700"
    }, spec.label));
    parent.appendChild(g);
    return g;
  }

  function arrowHead(svg, x, y, dir, colour) {
    var s = 7;
    var pts = dir > 0
      ? (x + "," + y + " " + (x - s) + "," + (y - s * 0.68) + " " + (x - s) + "," + (y + s * 0.68))
      : (x + "," + y + " " + (x + s) + "," + (y - s * 0.68) + " " + (x + s) + "," + (y + s * 0.68));
    svg.appendChild(el("polygon", { points: pts, fill: colour }));
  }

  /* Draw phospholipid bilayer along a vertical membrane, skipping occupied transporter y-bands */
  function drawLipidBilayer(svg, memX, yTop, yBot, gaps, p) {
    var g = el("g", { class: "nt-bilayer", "aria-hidden": "true" });
    var step = 14;
    var headCol = p.blue;
    var tailCol = p.grey;
    for (var y = yTop + 5; y <= yBot - 5; y += step) {
      var skip = false;
      for (var i = 0; i < gaps.length; i++) {
        if (Math.abs(y - gaps[i]) < 21) { skip = true; break; }
      }
      if (skip) continue;
      g.appendChild(el("line", { x1: memX - 4.5, y1: y, x2: memX + 4.5, y2: y, stroke: tailCol, "stroke-width": 1, opacity: "0.35" }));
      g.appendChild(el("circle", { cx: memX - 5, cy: y, r: 2.5, fill: p.surface, stroke: headCol, "stroke-width": 1, opacity: "0.5" }));
      g.appendChild(el("circle", { cx: memX + 5, cy: y, r: 2.5, fill: p.surface, stroke: headCol, "stroke-width": 1, opacity: "0.5" }));
    }
    svg.appendChild(g);
  }

  /* Draw tight junction claudin stitches between adjacent cells */
  function drawTightJunction(svg, cellX, cellRight, yGap, p, highlightCol) {
    var g = el("g", { class: "nt-tj", "aria-hidden": "true" });
    var col = highlightCol || p.grey;
    /* Claudin cross-bars near apical corner of the intercellular cleft */
    for (var i = 0; i < 3; i++) {
      var x = cellX + 10 + i * 10;
      g.appendChild(el("line", { x1: x, y1: yGap - 6, x2: x + 5, y2: yGap + 6, stroke: col, "stroke-width": 1.8 }));
      g.appendChild(el("line", { x1: x + 5, y1: yGap - 6, x2: x, y2: yGap + 6, stroke: col, "stroke-width": 1.8 }));
    }
    /* Subtle basolateral cleft line */
    g.appendChild(el("line", {
      x1: cellX + 42, y1: yGap, x2: cellRight - 8, y2: yGap,
      stroke: col, "stroke-width": 1.2, "stroke-dasharray": "4 4", opacity: "0.5"
    }));
    svg.appendChild(g);
  }

  /* Distinct textbook-style SVG icon per transporter kind */
  function drawTransporterIcon(parent, kind, cx, cy, isApical, strokeCol, fillCol, p, blockedPattern, isBlocked, isActivated) {
    var g = el("g", { class: "nt-tr-icon" });
    var sw = 2.2;
    var fill = blockedPattern ? ("url(#" + blockedPattern + ")") : fillCol;
    var innerDir = isApical ? 1 : -1; /* pointing into the cell */

    if (kind === "channel") {
      /* Two transmembrane barrel subunits with a clear central pore gap */
      g.appendChild(el("rect", { x: cx - 15, y: cy - 16, width: 30, height: 11, rx: 5, fill: fill, stroke: strokeCol, "stroke-width": sw }));
      g.appendChild(el("rect", { x: cx - 15, y: cy + 5, width: 30, height: 11, rx: 5, fill: fill, stroke: strokeCol, "stroke-width": sw }));
      /* Central open pore lane */
      g.appendChild(el("rect", { x: cx - 14, y: cy - 4.5, width: 28, height: 9, fill: p.cellFill, opacity: "0.9" }));
      g.appendChild(el("line", { x1: cx - 13, y1: cy, x2: cx + 13, y2: cy, stroke: strokeCol, "stroke-width": 1.4, "stroke-dasharray": "3 2" }));
    } else if (kind === "aquaporin") {
      /* Hourglass water pore: flared ends, pinched central selectivity waist */
      var pathTop = "M" + (cx - 16) + "," + (cy - 15) +
        " Q" + cx + "," + (cy - 4) + " " + (cx + 16) + "," + (cy - 15) +
        " L" + (cx + 16) + "," + (cy - 6) +
        " Q" + cx + "," + (cy - 1.5) + " " + (cx - 16) + "," + (cy - 6) + " Z";
      var pathBot = "M" + (cx - 16) + "," + (cy + 15) +
        " Q" + cx + "," + (cy + 4) + " " + (cx + 16) + "," + (cy + 15) +
        " L" + (cx + 16) + "," + (cy + 6) +
        " Q" + cx + "," + (cy + 1.5) + " " + (cx - 16) + "," + (cy + 6) + " Z";
      g.appendChild(el("path", { d: pathTop, fill: fill, stroke: strokeCol, "stroke-width": sw, "stroke-linejoin": "round" }));
      g.appendChild(el("path", { d: pathBot, fill: fill, stroke: strokeCol, "stroke-width": sw, "stroke-linejoin": "round" }));
      /* Central water droplet dot */
      g.appendChild(el("circle", { cx: cx, cy: cy, r: 2.5, fill: strokeCol }));
    } else if (kind === "pump") {
      /* Powered ATPase gate block + cytosolic ATP lightning badge */
      g.appendChild(el("rect", { x: cx - 15, y: cy - 16, width: 30, height: 32, rx: 6, fill: fill, stroke: strokeCol, "stroke-width": sw }));
      /* Gate bars */
      g.appendChild(el("line", { x1: cx - 7, y1: cy - 8, x2: cx + 7, y2: cy - 8, stroke: strokeCol, "stroke-width": 1.6 }));
      g.appendChild(el("line", { x1: cx - 7, y1: cy + 8, x2: cx + 7, y2: cy + 8, stroke: strokeCol, "stroke-width": 1.6 }));
      /* Lightning bolt glyph in centre */
      var bx = cx, by = cy;
      g.appendChild(el("polygon", {
        points: (bx + 2) + "," + (by - 7) + " " + (bx - 4) + "," + (by + 0.5) + " " + (bx) + "," + (by + 0.5) + " " + (bx - 2) + "," + (by + 7) + " " + (bx + 4) + "," + (by - 0.5) + " " + (bx) + "," + (by - 0.5),
        fill: strokeCol
      }));
      /* Cytosolic ATP → ADP badge pill (placed below pump, clear of label) */
      var atpX = cx + innerDir * 49;
      var atpY = cy + 25;
      var pillInk = isDarkScheme() ? "#121921" : "#FFFFFF";
      g.appendChild(el("rect", { x: atpX - 39, y: atpY - 9, width: 78, height: 18, rx: 8, fill: strokeCol }));
      g.appendChild(el("text", { x: atpX, y: atpY + 3.8, "text-anchor": "middle", fill: pillInk, "font-size": 12.2, "font-weight": "700" }, "ATP→ADP"));
    } else if (kind === "symporter") {
      /* Rounded carrier with two parallel same-direction chevrons */
      g.appendChild(el("rect", { x: cx - 16, y: cy - 15, width: 32, height: 30, rx: 14, fill: fill, stroke: strokeCol, "stroke-width": sw }));
      var d = innerDir; /* both ions move together: usually into cell on apical, out on basolateral (nbce1) */
      if (!isApical) d = 1; /* NBCe1 moves cell → blood (right) */
      [-5.5, 5.5].forEach(function (dy) {
        g.appendChild(el("polyline", {
          points: (cx - 6 * d) + "," + (cy + dy - 3.2) + " " + (cx + 1 * d) + "," + (cy + dy) + " " + (cx - 6 * d) + "," + (cy + dy + 3.2),
          fill: "none", stroke: strokeCol, "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round"
        }));
        g.appendChild(el("polyline", {
          points: (cx + 1 * d) + "," + (cy + dy - 3.2) + " " + (cx + 8 * d) + "," + (cy + dy) + " " + (cx + 1 * d) + "," + (cy + dy + 3.2),
          fill: "none", stroke: strokeCol, "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round"
        }));
      });
    } else if (kind === "antiporter") {
      /* Pinched carrier with two opposing chevrons */
      var pth = "M" + (cx - 15) + "," + (cy - 14) +
        " Q" + cx + "," + (cy - 18) + " " + (cx + 15) + "," + (cy - 14) +
        " L" + (cx + 11) + "," + cy + " L" + (cx + 15) + "," + (cy + 14) +
        " Q" + cx + "," + (cy + 18) + " " + (cx - 15) + "," + (cy + 14) +
        " L" + (cx - 11) + "," + cy + " Z";
      g.appendChild(el("path", { d: pth, fill: fill, stroke: strokeCol, "stroke-width": sw, "stroke-linejoin": "round" }));
      /* Top arrow right, bottom arrow left */
      g.appendChild(el("line", { x1: cx - 7, y1: cy - 5.5, x2: cx + 6, y2: cy - 5.5, stroke: strokeCol, "stroke-width": 2 }));
      g.appendChild(el("polyline", { points: (cx + 3) + "," + (cy - 9) + " " + (cx + 7.5) + "," + (cy - 5.5) + " " + (cx + 3) + "," + (cy - 2), fill: "none", stroke: strokeCol, "stroke-width": 2, "stroke-linecap": "round" }));
      g.appendChild(el("line", { x1: cx + 7, y1: cy + 5.5, x2: cx - 6, y2: cy + 5.5, stroke: strokeCol, "stroke-width": 2 }));
      g.appendChild(el("polyline", { points: (cx - 3) + "," + (cy + 2) + " " + (cx - 7.5) + "," + (cy + 5.5) + " " + (cx - 3) + "," + (cy + 9), fill: "none", stroke: strokeCol, "stroke-width": 2, "stroke-linecap": "round" }));
    } else if (kind === "receptor") {
      /* Cupped Y-shaped GPCR facing basolateral blood side */
      g.appendChild(el("rect", { x: cx - 10, y: cy - 13, width: 20, height: 26, rx: 5, fill: fill, stroke: strokeCol, "stroke-width": sw }));
      /* Ligand binding cup on outer side */
      var cupX = cx - innerDir * 12;
      g.appendChild(el("path", {
        d: "M" + cupX + "," + (cy - 9) + " Q" + (cupX - innerDir * 8) + "," + cy + " " + cupX + "," + (cy + 9),
        fill: "none", stroke: strokeCol, "stroke-width": 2.6, "stroke-linecap": "round"
      }));
      g.appendChild(el("circle", { cx: cupX - innerDir * 5, cy: cy, r: 3.5, fill: strokeCol }));
      /* Intracellular cAMP stub */
      g.appendChild(el("line", {
        x1: cx + innerDir * 10, y1: cy, x2: cx + innerDir * 22, y2: cy,
        stroke: strokeCol, "stroke-width": 2, "stroke-dasharray": "3 2"
      }));
    } else if (kind === "paracellular") {
      /* Tight junction claudin gate */
      g.appendChild(el("rect", { x: cx - 14, y: cy - 12, width: 28, height: 24, rx: 5, fill: fill, stroke: strokeCol, "stroke-width": sw, "stroke-dasharray": "4 2" }));
      g.appendChild(el("line", { x1: cx - 8, y1: cy - 6, x2: cx + 8, y2: cy + 6, stroke: strokeCol, "stroke-width": 1.8 }));
      g.appendChild(el("line", { x1: cx + 8, y1: cy - 6, x2: cx - 8, y2: cy + 6, stroke: strokeCol, "stroke-width": 1.8 }));
    } else {
      /* Enzyme / barrier hexagon */
      var pts = [];
      var r = 14;
      for (var i = 0; i < 6; i++) {
        var ang = (Math.PI / 3) * i - Math.PI / 6;
        pts.push((cx + r * Math.cos(ang)).toFixed(1) + "," + (cy + r * Math.sin(ang)).toFixed(1));
      }
      g.appendChild(el("polygon", { points: pts.join(" "), fill: fill, stroke: strokeCol, "stroke-width": sw }));
      g.appendChild(el("circle", { cx: cx, cy: cy, r: 4.5, fill: "none", stroke: strokeCol, "stroke-width": 1.6 }));
    }

    /* Clear BLOCKED cross / prohibition bar when a drug blocks this transporter */
    if (isBlocked) {
      g.appendChild(el("circle", { cx: cx, cy: cy, r: 17, fill: "none", stroke: strokeCol, "stroke-width": 2.6, "stroke-dasharray": "4 2" }));
      g.appendChild(el("line", { x1: cx - 13, y1: cy - 13, x2: cx + 13, y2: cy + 13, stroke: strokeCol, "stroke-width": 3.4, "stroke-linecap": "round" }));
      g.appendChild(el("line", { x1: cx + 13, y1: cy - 13, x2: cx - 13, y2: cy + 13, stroke: strokeCol, "stroke-width": 3.4, "stroke-linecap": "round" }));
    } else if (isActivated) {
      g.appendChild(el("circle", { cx: cx, cy: cy, r: 19, fill: "none", stroke: strokeCol, "stroke-width": 2.2 }));
    }

    parent.appendChild(g);
  }

  /* Draw ion tracks + static tokens (paused/reduced-motion/blocked) + gliding CSS-animated tokens */
  function drawIonFlows(parent, t, memX, cy, isApical, colour, compact, p, W, cellX, cellRight, isBlocked, isActivated) {
    var flows = ION_FLOW[t.id] || [];
    if (!flows.length) return;
    var n = flows.length;
    var gap = n >= 3 ? (compact ? 22 : 23) : (compact ? 23 : 25);
    if (compact && t.id === "para-camg") gap = 30;

    flows.forEach(function (f, i) {
      var ion = f[0], dir = f[1];
      var y = cy + (i - (n - 1) / 2) * gap;
      var x1, x2, headDir;

      if (dir === "lb") {
        x1 = 14; x2 = W - 14; headDir = 1;
      } else if (isApical) {
        var edgeA = memX - 18;
        if (dir === "lc") { x1 = 10; x2 = edgeA; headDir = 1; }
        else { x1 = edgeA; x2 = 12; headDir = -1; }
      } else {
        var edgeB = memX + 18;
        if (dir === "cb") { x1 = edgeB; x2 = W - 12; headDir = 1; }
        else { x1 = W - 10; x2 = edgeB; headDir = -1; }
      }

      /* Static directional track */
      parent.appendChild(el("line", {
        x1: x1, y1: y,
        x2: x2 - headDir * 6, y2: y,
        stroke: isBlocked ? p.grey : colour,
        "stroke-width": isBlocked ? 1.8 : 2.3,
        "stroke-dasharray": isBlocked ? "3 4" : null,
        opacity: isBlocked ? "0.55" : "0.9"
      }));
      arrowHead(parent, x2, y, headDir, isBlocked ? p.grey : colour);

      var midX = dir === "lb" ? cellX / 2 : (x1 + x2) / 2;

      if (isBlocked) {
        /* Halted ion token with muted stroke */
        var halted = drawIonToken(parent, midX, y, ion, p, compact, dir === "lb" ? null : p.grey);
        if (dir !== "lb") halted.setAttribute("opacity", "0.75");
        return;
      }

      /* Static token (visible when paused or prefers-reduced-motion) */
      var statWrap = el("g", { class: "nt-ion-static" });
      drawIonToken(statWrap, midX, y, ion, p, compact, null);
      parent.appendChild(statWrap);

      /* Animated gliding ion token (CSS transform translateX in SVG user units) */
      var pad = dir === "lb" ? 26 : 16;
      var animStart = headDir > 0 ? Math.min(x1 + pad, midX) : Math.max(x1 - pad, midX);
      var animEnd = headDir > 0 ? Math.max(x2 - pad, midX) : Math.min(x2 + pad, midX);
      var dx = animEnd - animStart;
      var dur = dir === "lb" ? "3.4s" : (isActivated ? "1.9s" : "2.6s");
      var delay = (-0.7 - i * 0.55).toFixed(2) + "s";

      var mover = el("g", {
        class: "nt-ion-mover",
        style: "--nt-dx:" + dx.toFixed(1) + "px;--nt-dur:" + dur + ";--nt-delay:" + delay + ";"
      });
      drawIonToken(mover, animStart, y, ion, p, compact, null);
      parent.appendChild(mover);
    });
  }

  function wrapShortLabel(name, maxChars) {
    if (name.length <= maxChars) return [name];
    var idx = name.lastIndexOf(" ", maxChars);
    if (idx < 5) idx = name.indexOf(" ");
    if (idx === -1) return [name];
    return [name.slice(0, idx), name.slice(idx + 1)];
  }

  function syncCellAnimClass() {
    var svg = document.getElementById("cellSvg");
    if (!svg) return;
    var shouldPlay = state.animPlaying && state.cellVisible && state.tabVisible && !reducedMotion;
    svg.classList.toggle("is-anim-paused", !shouldPlay);
    var btn = document.getElementById("cellAnimToggle");
    if (btn) {
      btn.setAttribute("aria-pressed", state.animPlaying ? "true" : "false");
      btn.textContent = state.animPlaying ? "Pause animation" : "Play animation";
    }
  }

  function getBuildList(seg) {
    var ord = BUILD_ORDER[seg.id];
    if (!ord) return seg.transporters.slice();
    var out = [];
    ord.forEach(function (id) {
      for (var i = 0; i < seg.transporters.length; i++) {
        if (seg.transporters[i].id === id) { out.push(seg.transporters[i]); break; }
      }
    });
    seg.transporters.forEach(function (t) {
      if (out.indexOf(t) === -1) out.push(t);
    });
    return out;
  }

  function renderBuildBar(seg) {
    var bar = document.getElementById("cellBuildBar");
    var toggleBtn = document.getElementById("cellBuildToggle");
    if (toggleBtn) {
      toggleBtn.setAttribute("aria-pressed", state.buildMode ? "true" : "false");
      toggleBtn.textContent = state.buildMode ? "Exit build mode" : "Build the cell";
    }
    if (!bar) return;
    bar.hidden = !state.buildMode;
    if (!state.buildMode) return;

    var order = getBuildList(seg);
    if (state.buildStep >= order.length) state.buildStep = order.length - 1;
    if (state.buildStep < 0) state.buildStep = 0;
    var cur = order[state.buildStep];
    var meta = TR_META[cur.id] || {};

    var titleEl = document.getElementById("cellBuildTitle");
    var stepEl = document.getElementById("cellBuildStep");
    var textEl = document.getElementById("cellBuildText");
    var backBtn = document.getElementById("cellBuildBack");
    var nextBtn = document.getElementById("cellBuildNext");

    if (titleEl) titleEl.textContent = cur.name;
    if (stepEl) stepEl.textContent = "Step " + (state.buildStep + 1) + " of " + order.length;
    if (textEl) textEl.textContent = meta.buildLine || cur.role;
    if (backBtn) backBtn.disabled = state.buildStep === 0;
    if (nextBtn) nextBtn.textContent = state.buildStep === order.length - 1 ? "Done (show all)" : "Next transporter";
  }

  function renderTransporterInfo(seg) {
    var card = document.getElementById("trInfoCard");
    if (!card) return;
    if (!state.selectedTrId) {
      card.className = "nt-tr-info";
      card.innerHTML = '<p class="nt-tr-info-hint">Tap or focus any transporter in the cell diagram to see what moves, what drives it, why it matters and which drug blocks it.</p>';
      return;
    }
    var tr = null;
    for (var i = 0; i < seg.transporters.length; i++) {
      if (seg.transporters[i].id === state.selectedTrId) { tr = seg.transporters[i]; break; }
    }
    if (!tr) {
      state.selectedTrId = null;
      renderTransporterInfo(seg);
      return;
    }
    var meta = TR_META[tr.id] || {};
    var drugs = activeDrugs();
    var hitA = drugs.a && drugs.a.targetIds.indexOf(tr.id) !== -1;
    var hitB = drugs.b && drugs.b.targetIds.indexOf(tr.id) !== -1;
    var activeHit = hitA ? drugs.a : (hitB ? drugs.b : null);
    var isBlocked = activeHit && activeHit.actionTag.indexOf("ACTIVATES") !== 0;

    card.className = "nt-tr-info is-active" + (isBlocked ? " is-blocked" : "");
    var kindText = KIND_LABEL[meta.kind] || tr.shape;
    var sideText = tr.id === "para-camg" ? "Paracellular (tight junction)" : (tr.side === "apical" ? "Apical (lumen)" : "Basolateral (blood)");
    var drugObj = meta.drugId ? getDrug(meta.drugId) : null;
    var drugText = meta.drugNote || (drugObj ? ("Targeted by " + drugObj.name) : "No routine diuretic directly targets this transporter");

    var badgeHtml = "";
    if (activeHit) {
      badgeHtml = '<span class="nt-tr-hit' + (hitB && !hitA ? ' nt-tr-hit--b' : '') + '">' + esc(activeHit.actionTag) + '</span>';
    }

    var drugBtnHtml = "";
    if (drugObj) {
      var isAlreadyOn = (!state.compareMode && state.drugId === drugObj.id);
      drugBtnHtml = '<div class="nt-tr-info-drug-row">' +
        '<button type="button" class="pt-btn pt-btn--secondary nt-tool-btn" id="trTryDrugBtn" data-drug="' + esc(drugObj.id) + '">' +
        (isAlreadyOn ? ("Clear " + esc(drugObj.name)) : ("Overlay " + esc(drugObj.name))) +
        '</button></div>';
    }

    card.innerHTML =
      '<div class="nt-tr-info-head">' +
        '<h3 class="nt-tr-info-name">' + esc(tr.name) + '</h3>' +
        '<span class="nt-badge">' + esc(sideText + " · " + kindText) + '</span>' +
        badgeHtml +
      '</div>' +
      '<div class="nt-tr-info-grid">' +
        '<p class="nt-tr-info-item"><span class="nt-tr-info-label">What moves</span>' + esc(meta.moves || tr.role) + '</p>' +
        '<p class="nt-tr-info-item"><span class="nt-tr-info-label">What drives it</span>' + esc(meta.drives || "Electrochemical gradient") + '</p>' +
        '<p class="nt-tr-info-item"><span class="nt-tr-info-label">Why it matters</span>' + esc(meta.matters || tr.role) + '</p>' +
        '<p class="nt-tr-info-item"><span class="nt-tr-info-label">Drug target</span>' + esc(drugText) + '</p>' +
      '</div>' +
      drugBtnHtml;

    var tryBtn = document.getElementById("trTryDrugBtn");
    if (tryBtn) {
      tryBtn.addEventListener("click", function () {
        var did = tryBtn.getAttribute("data-drug");
        selectDrug(did);
      });
    }
  }

  function renderIconLegend() {
    var box = document.getElementById("cellIconLegend");
    if (!box) return;
    var p = getPalette();
    var items = [
      { kind: "channel", label: "Channel (pore)" },
      { kind: "pump", label: "ATPase pump" },
      { kind: "symporter", label: "Cotransporter" },
      { kind: "antiporter", label: "Exchanger" },
      { kind: "aquaporin", label: "Aquaporin" }
    ];
    box.innerHTML = "";
    items.forEach(function (it) {
      var span = document.createElement("span");
      span.className = "nt-icon-legend-item";
      var mini = el("svg", { viewBox: "-22 -20 52 54", "aria-hidden": "true" });
      drawTransporterIcon(mini, it.kind, 0, 0, true, p.blue, p.surface, p, null, false, false);
      if (it.kind === "pump") {
        /* The labelled ATP badge is unreadable in the miniature key. */
        var icon = mini.querySelector(".nt-tr-icon");
        icon.removeChild(icon.lastChild);
        icon.removeChild(icon.lastChild);
      }
      span.appendChild(mini);
      var lbl = document.createElement("span");
      lbl.textContent = it.label;
      span.appendChild(lbl);
      box.appendChild(span);
    });
  }

  function selectTransporter(trId) {
    state.selectedTrId = trId;
    var seg = getSeg(state.segId);
    renderCellSvg(seg);
    renderTransporterInfo(seg);
    document.querySelectorAll("#segTransporters li[data-tr]").forEach(function (li) {
      li.classList.toggle("is-selected-li", li.getAttribute("data-tr") === trId);
    });
  }

  function renderCellSvg(seg) {
    var svg = document.getElementById("cellSvg");
    if (!svg) return;
    var p = getPalette();
    var compact = isCompact();
    var drugs = activeDrugs();

    /* Determine visible transporters (all, or subset in Build-the-cell mode) */
    var visibleIds = null;
    if (state.buildMode) {
      var bOrder = getBuildList(seg);
      visibleIds = {};
      for (var bi = 0; bi <= Math.min(state.buildStep, bOrder.length - 1); bi++) {
        visibleIds[bOrder[bi].id] = true;
      }
    }
    var visibleTransporters = seg.transporters.filter(function (t) {
      return !visibleIds || visibleIds[t.id];
    });

    var paraItem = null;
    var apical = [];
    var baso = [];
    visibleTransporters.forEach(function (t) {
      if (t.id === "para-camg") paraItem = t;
      else if (t.side === "apical") apical.push(t);
      else baso.push(t);
    });

    var W = compact ? 360 : 720;
    var cellX = compact ? 110 : 185;
    var cellW = compact ? 140 : 350;
    var cellRight = cellX + cellW;

    var hasParaSlot = !!paraItem;
    var topHeaderH = 44;
    var showVolt = seg.id === "tal-thick" && (!visibleIds || visibleIds["romk-tal"]);
    function cellLabelLines(name) {
      var bracket = name.indexOf(" (");
      if (compact && bracket > 0 && (name.length > 13 || name.indexOf(" ", bracket + 1) !== -1)) {
        var rest = name.slice(bracket + 1);
        if (name.slice(0, bracket).length <= 14) {
          if (rest.length <= 14) return [name.slice(0, bracket), rest];
        }
      }
      return wrapShortLabel(name, compact ? 14 : 22);
    }
    function drugTargets(t) {
      return !!((drugs.a && drugs.a.targetIds.indexOf(t.id) !== -1) || (drugs.b && drugs.b.targetIds.indexOf(t.id) !== -1));
    }
    var paraReduced = !!(paraItem && drugTargets(paraItem));
    var paraCy = compact ? 74 : 58;
    var paraTitleY = compact ? 42 : 25;
    var paraLabelY = compact ? 110 : 82;
    var paraEnd = paraLabelY + (paraReduced ? 35 : 11);
    var tjCorridorH = hasParaSlot ? paraEnd : (showVolt ? 40 : 18);
    var cellY = topHeaderH + tjCorridorH;

    function rowBounds(t) {
      var n = (ION_FLOW[t.id] || []).length;
      var gap = n >= 3 ? (compact ? 22 : 23) : (compact ? 23 : 25);
      var flow = n ? (n - 1) / 2 * gap + 11 : 0;
      var lines = cellLabelLines(t.name).length;
      var base = -((lines - 1) * 7) + 4;
      var top = Math.max(21, flow, -base + 14);
      var bottom = Math.max(21, flow, base + (lines - 1) * 15 + 4);
      if ((TR_META[t.id] || {}).kind === "pump") bottom = Math.max(bottom, 35);
      if (drugTargets(t)) bottom = Math.max(bottom, base + lines * 15 + 16);
      if (compact && (TR_META[t.id] || {}).kind === "pump" && drugTargets(t)) bottom = Math.max(bottom, 58);
      if (compact) {
        top = Math.max(top, 26);
        bottom = Math.max(bottom, 26);
      }
      return { top: top, bottom: bottom };
    }

    /* Pack each membrane tightly, giving each transporter only the height it needs. */
    var placed = [];
    var apicalGaps = [];
    var basoGaps = [];
    function placeSide(items, initial) {
      var cursor = initial;
      items.forEach(function (it) {
        var b = rowBounds(it.t);
        var cy = cellY + cursor + b.top;
        placed.push({ t: it.t, apical: it.apical, cy: cy });
        if (it.apical) apicalGaps.push(cy); else basoGaps.push(cy);
        cursor += b.top + b.bottom + (compact ? 5 : 9);
      });
      return cursor;
    }
    var apicalItems = apical.map(function (t) { return { t: t, apical: true }; });
    var basoItems = baso.map(function (t) { return { t: t, apical: false }; });
    var usedH = compact
      ? placeSide(apicalItems.concat(basoItems), 6)
      : Math.max(placeSide(apicalItems, 6), placeSide(basoItems, 6));
    var cellH = Math.max(52, usedH + 2);
    var cellBottom = cellY + cellH;
    var H = cellBottom + 21;

    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.style.setProperty("--nt-cell-ratio", (W / H).toFixed(4));
    svg.innerHTML = "";

    /* Defs: diagonal hatch patterns for blocked transporters */
    var defs = el("defs");
    function makeHatch(id, col, deg) {
      var pat = el("pattern", { id: id, width: 7, height: 7, patternUnits: "userSpaceOnUse", patternTransform: "rotate(" + deg + ")" });
      pat.appendChild(el("rect", { width: 7, height: 7, fill: p.surface }));
      pat.appendChild(el("line", { x1: 0, y1: 0, x2: 0, y2: 7, stroke: col, "stroke-width": 2.4, opacity: "0.7" }));
      return pat;
    }
    defs.appendChild(makeHatch("nt-hatch-a", p.orange, 45));
    defs.appendChild(makeHatch("nt-hatch-b", p.magenta, -45));
    svg.appendChild(defs);

    /* Background compartments: Lumen (left) and Interstitium/Blood (right) */
    svg.appendChild(el("rect", { x: 0, y: 0, width: cellX, height: H, fill: p.lumenFill }));
    svg.appendChild(el("rect", { x: cellRight, y: 0, width: W - cellRight, height: H, fill: p.interFill }));

    /* Neighbouring epithelial cell caps above & below to frame tight junctions */
    svg.appendChild(el("rect", {
      x: cellX, y: topHeaderH, width: cellW, height: 4, rx: 2,
      fill: p.cellFill, stroke: p.grey, "stroke-width": 1.2, opacity: "0.55"
    }));
    svg.appendChild(el("rect", {
      x: cellX, y: cellBottom + 14, width: cellW, height: 5, rx: 2,
      fill: p.cellFill, stroke: p.grey, "stroke-width": 1.2, opacity: "0.55"
    }));

    /* Main tubular epithelial cell cytosol */
    svg.appendChild(el("rect", {
      x: cellX, y: cellY, width: cellW, height: cellH, rx: 12,
      fill: p.cellFill, stroke: p.blue, "stroke-width": 1.4, opacity: "0.95"
    }));

    /* Compartment headers */
    var hFs = compact ? 12.5 : 14.5;
    svg.appendChild(el("text", { x: cellX / 2, y: 20, "text-anchor": "middle", fill: p.text, "font-size": hFs, "font-weight": "700" }, compact ? "Lumen" : "Tubular lumen"));
    svg.appendChild(el("text", { x: cellX / 2, y: 35, "text-anchor": "middle", fill: p.muted, "font-size": compact ? 12.2 : 12.5 }, "(Apical)"));
    svg.appendChild(el("text", { x: cellX + cellW / 2, y: 24, "text-anchor": "middle", fill: p.blue, "font-size": hFs, "font-weight": "700" }, compact ? seg.short + " cell" : seg.cellLabel));
    var rMid = cellRight + (W - cellRight) / 2;
    svg.appendChild(el("text", { x: rMid, y: 20, "text-anchor": "middle", fill: p.text, "font-size": hFs, "font-weight": "700" }, compact ? "Blood" : "Interstitium / Blood"));
    svg.appendChild(el("text", { x: rMid, y: 35, "text-anchor": "middle", fill: p.muted, "font-size": compact ? 12.2 : 12.5 }, "(Basolateral)"));

    /* Draw phospholipid bilayers & tight junctions */
    drawLipidBilayer(svg, cellX, cellY + 6, cellBottom - 6, apicalGaps, p);
    drawLipidBilayer(svg, cellRight, cellY + 6, cellBottom - 6, basoGaps, p);
    drawTightJunction(svg, cellX, cellRight, cellY - 7, p, hasParaSlot ? p.blue : null);
    drawTightJunction(svg, cellX, cellRight, cellBottom + 7, p, null);

    /* TAL lumen-positive voltage indicator when ROMK is visible */
    if (showVolt) {
      var loopOn = (drugs.a && drugs.a.id === "loop") || (drugs.b && drugs.b.id === "loop");
      var vCol = loopOn ? p.grey : p.blue;
      var vTxt = loopOn ? "Lumen +ve voltage lost" : "Lumen +ve voltage (+8 mV)";
      var vw = loopOn ? 184 : 200;
      var vy = topHeaderH + (compact ? 7 : 9);
      svg.appendChild(el("text", { x: 10, y: vy + 15, "text-anchor": "start", fill: vCol, "font-size": 12.2, "font-weight": "700" }, vTxt));
    }

    /* Render paracellular transporter in top tight junction corridor (TAL Ca2+/Mg2+) */
    if (paraItem) {
      renderOneTransporter(svg, paraItem, true, topHeaderH + paraCy, cellX + cellW / 2, true);
    }

    /* Render membrane transporters */
    placed.forEach(function (it) {
      var memX = it.apical ? cellX : cellRight;
      renderOneTransporter(svg, it.t, it.apical, it.cy, memX, false);
    });

    function renderOneTransporter(svgRoot, t, isApical, cy, memX, isPara) {
      var meta = TR_META[t.id] || {};
      var kind = meta.kind || "channel";
      var hitA = drugs.a && drugs.a.targetIds.indexOf(t.id) !== -1;
      var hitB = drugs.b && drugs.b.targetIds.indexOf(t.id) !== -1;
      var hitDrug = hitA ? drugs.a : (hitB ? drugs.b : null);
      var isActivated = !!(hitDrug && hitDrug.actionTag.indexOf("ACTIVATES") === 0);
      var isBlocked = !!(hitDrug && !isActivated);

      var strokeCol = hitA ? p.orange : (hitB ? p.magenta : p.blue);
      var arrowCol = hitA ? p.orange : (hitB ? p.magenta : p.text);
      var hatchId = isBlocked ? (hitA ? "nt-hatch-a" : "nt-hatch-b") : null;
      var isSel = state.selectedTrId === t.id;

      var node = el("g", {
        class: "nt-tr-node" + (isSel ? " is-selected" : ""),
        role: "button",
        tabindex: "0",
        "data-tr": t.id,
        "aria-label": t.name + " (" + (KIND_LABEL[kind] || kind) + (isBlocked ? ", " + (isPara ? "reduced by " : "blocked by ") + hitDrug.name : "") + "). Tap for details."
      });

      /* Focus ring & generous >= 44px hit target */
      var hitX = isPara ? cellX + 8 : (isApical ? memX - 24 : memX - 110);
      var hitW = isPara ? cellW - 16 : (compact ? 132 : 138);
      if (isApical && !isPara) hitX = memX - 24;
      if (!isApical && !isPara) hitX = memX - hitW + 24;
      var bounds = isPara ? null : rowBounds(t);
      var hitY = isPara ? cy - (compact ? 28 : 23) : cy - bounds.top;
      var hitH = isPara ? (compact ? 56 : 46) : bounds.top + bounds.bottom;

      node.appendChild(el("rect", {
        class: "nt-tr-focus",
        x: hitX, y: hitY, width: hitW, height: hitH, rx: 10,
        fill: "transparent", stroke: "transparent", "stroke-width": 2, opacity: "0"
      }));

      /* Ion arrows and animated tokens. Draw paracellular ions above the junction marker so their labels remain readable. */
      if (!isPara) drawIonFlows(node, t, memX, cy, isApical, arrowCol, compact, p, W, cellX, cellRight, isBlocked, isActivated);

      /* Transporter icon. Furosemide reduces paracellular transport indirectly, so keep its hatched route without a blocking cross. */
      drawTransporterIcon(node, kind, memX, cy, isApical, strokeCol, p.surface, p, hatchId, isBlocked && !isPara, isActivated);
      if (isPara) drawIonFlows(node, t, memX, cy, isApical, arrowCol, compact, p, W, cellX, cellRight, isBlocked, isActivated);

      /* Label inside cell (or centred above tight junction for paracellular) */
      var nameLines = isPara ? [] : cellLabelLines(t.name);
      var labelX = isPara ? (compact ? W / 2 : W - 8) : (isApical ? cellX + 24 : cellRight - 24);
      var anchor = isPara ? (compact ? "middle" : "end") : (isApical ? "start" : "end");
      var fs = compact ? 12.5 : 13.5;
      var baseTextY = isPara ? (topHeaderH + paraTitleY) : (cy - ((nameLines.length - 1) * 7) + 4);

      nameLines.forEach(function (ln, li) {
        node.appendChild(el("text", {
          x: labelX, y: baseTextY + li * 15,
          "text-anchor": anchor,
          fill: hitA ? p.orange : (hitB ? p.magenta : p.text),
          "font-size": fs,
          "font-weight": (hitA || hitB || isSel) ? "700" : "600",
          "paint-order": "stroke", stroke: isPara ? p.lumenFill : p.cellFill, "stroke-width": 3.5, "stroke-linejoin": "round"
        }, ln));
      });

      /* Drug blocked / activated badge */
      if (isPara && (hitA || hitB)) {
        var reducedTxt = "Less Ca2+/Mg2+ reabsorbed";
        var rw = 204;
        var rx0 = cellX + cellW / 2 - rw / 2;
        var ry0 = topHeaderH + paraLabelY;
        var rCol = hitA ? p.orange : p.magenta;
        node.appendChild(el("text", { x: cellX + cellW / 2, y: ry0 + 14, "text-anchor": "middle", fill: rCol, "font-size": 12.2, "font-weight": "700" }, reducedTxt));
      } else if (hitA || hitB) {
        var badgeTxt = hitA
          ? (state.compareMode ? "A: " + drugs.a.actionTag : drugs.a.actionTag)
          : ("B: " + drugs.b.actionTag);
        var bCol = hitA ? p.orange : p.magenta;
        var bFs = compact ? 12.2 : 11.5;
        var bw = Math.max(82, badgeTxt.length * (bFs * 0.62) + 16);
        var rectX = isPara ? (cellX + cellW / 2 - bw / 2) : (isApical ? cellX + 22 : cellRight - 22 - bw);
        var badgeY = isPara ? (cy + 10) : (baseTextY + nameLines.length * 15 - 4);
        /* S-348: on phones, keep the drug tag on its own line below ATP -> ADP. */
        if (compact && kind === "pump" && !isPara) badgeY = Math.max(badgeY, cy + 38);
        var bInk = isDarkScheme() ? "#121921" : "#FFFFFF";
        node.appendChild(el("rect", { x: rectX, y: badgeY, width: bw, height: 20, rx: 9, fill: bCol }));
        node.appendChild(el("text", { x: rectX + bw / 2, y: badgeY + 14, "text-anchor": "middle", fill: bInk, "font-size": bFs, "font-weight": "700" }, badgeTxt));
      }

      svgRoot.appendChild(node);
      if (!isPara) {
        /* Extend the selection outline around long names and ATP badges. */
        var focusRect = node.querySelector(".nt-tr-focus");
        var left = hitX, right = hitX + hitW;
        Array.prototype.forEach.call(node.querySelectorAll(":scope > text, :scope > rect:not(.nt-tr-focus), .nt-tr-icon > rect, .nt-tr-icon > text"), function (child) {
          var box = child.getBBox();
          left = Math.min(left, box.x - 12);
          right = Math.max(right, box.x + box.width + 12);
        });
        left = Math.max(left, isApical ? hitX : cellX + 4);
        right = Math.min(right, isApical ? cellRight - 4 : hitX + hitW);
        focusRect.setAttribute("x", left.toFixed(1));
        focusRect.setAttribute("width", (right - left).toFixed(1));
      }
      node.addEventListener("click", function () { selectTransporter(t.id); });
      node.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          selectTransporter(t.id);
        }
      });

    }

    syncCellAnimClass();
  }


  /* Summary strip: bars only where the existing segment text gives a percentage. */
  var SUMMARY = {
    "glomerulus": { bars: [], chips: [] },
    "pct": {
      bars: [
        { ion: "Na+", pct: 65, text: "Na+ ~65%", dir: "reabsorbed" },
        { ion: "Water", pct: 65, text: "Water ~65%", dir: "reabsorbed" },
        { ion: "HCO3-", pct: 82.5, text: "HCO3- ~80 to 85%", dir: "reabsorbed" },
        { ion: "Glucose", pct: 100, text: "Glucose ~100%", dir: "reabsorbed" },
        { ion: "K+", pct: 65, text: "K+ ~65%", dir: "reabsorbed" },
        { ion: "Ca2+", pct: 65, text: "Ca2+ ~65%", dir: "reabsorbed" }
      ],
      chips: ["Amino acids ~100% reabsorbed", "Phosphate reabsorbed", "H+ secreted"]
    },
    "tdl": {
      bars: [{ ion: "Water", pct: 17.5, text: "Water ~15 to 20%", dir: "reabsorbed" }],
      chips: []
    },
    "tal-thin": { bars: [], chips: ["NaCl reabsorbed", "Urea enters the lumen"] },
    "tal-thick": {
      bars: [
        { ion: "Na+", pct: 25, text: "Na+ ~25%", dir: "reabsorbed" },
        { ion: "K+", pct: 25, text: "K+ ~25%", dir: "reabsorbed" },
        { ion: "Cl-", pct: 25, text: "Cl- ~25%", dir: "reabsorbed" },
        { ion: "Ca2+", pct: 22.5, text: "Ca2+ ~20 to 25%", dir: "reabsorbed" },
        { ion: "Mg2+", pct: 55, text: "Mg2+ ~50 to 60%", dir: "reabsorbed" }
      ],
      chips: ["K+ recycled into lumen"]
    },
    "macula-densa": { bars: [], chips: ["Samples luminal NaCl"] },
    "dct": {
      bars: [
        { ion: "Na+", pct: 5, text: "Na+ ~5%", dir: "reabsorbed" },
        { ion: "Cl-", pct: 5, text: "Cl- ~5%", dir: "reabsorbed" },
        { ion: "Ca2+", pct: 9, text: "Ca2+ ~8 to 10%", dir: "reabsorbed" },
        { ion: "Mg2+", pct: 10, text: "Mg2+ ~10%", dir: "reabsorbed" }
      ],
      chips: ["K+ secreted (late DCT)"]
    },
    "ccd": { bars: [], chips: ["Na+ reabsorbed", "Cl- reabsorbed", "K+ secreted", "H+ secreted", "HCO3- secreted"] },
    "mcd": { bars: [], chips: ["Water reabsorbed (with ADH)", "Urea reabsorbed", "Na+ reabsorbed", "H+ secreted"] }
  };

  function waterChip(seg) {
    var w = seg.waterPerm || "";
    if (/^Impermeable/i.test(w)) return "Water: impermeable";
    if (/^High/i.test(w)) return "Water: high permeability";
    if (/^Variable/i.test(w)) return "Water: variable, depends on ADH";
    if (/^Freely filtered/i.test(w)) return "Water: freely filtered";
    return "Water: " + w;
  }

  function renderSummaryStrip(seg) {
    var sum = SUMMARY[seg.id] || { bars: [], chips: [] };
    var bars = sum.bars.map(function (b) {
      var arrow = b.dir === "secreted" ? "←" : "→";
      return '<div class="nt-sum-row">' +
        '<span class="nt-sum-ion">' + esc(b.ion) + '</span>' +
        '<span class="nt-sum-track" aria-hidden="true"><span class="nt-sum-fill" style="width:' + Math.max(4, Math.min(100, b.pct)) + '%"></span></span>' +
        '<span class="nt-sum-val">' + esc(b.text.indexOf(b.ion + " ") === 0 ? b.text.slice(b.ion.length + 1) : b.text) + ' <span class="nt-sum-dir">' + arrow + ' ' + esc(b.dir) + '</span></span>' +
      '</div>';
    }).join("");
    var chips = sum.chips.map(function (c) {
      return '<span class="nt-sum-chip">' + esc(c) + '</span>';
    }).join("");
    return '<div class="nt-summary">' +
      '<h3 class="nt-summary-title">What this segment handles</h3>' +
      (bars ? '<div class="nt-sum-bars">' + bars + '</div>' : '') +
      '<div class="nt-sum-chips">' + chips + '<span class="nt-sum-chip nt-sum-chip--water">' + esc(waterChip(seg)) + '</span></div>' +
      '<p class="nt-sum-line"><span class="nt-sum-k">Hormones</span> ' + esc(seg.hormones) + '</p>' +
      '<p class="nt-sum-pearl"><span class="nt-sum-k">Clinical pearl</span> ' + esc(seg.pearl) + '</p>' +
    '</div>';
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

    renderBuildBar(seg);
    renderCellSvg(seg);
    renderTransporterInfo(seg);
    renderIconLegend();

    var factsEl = document.getElementById("segFacts");
    if (factsEl) {
      factsEl.innerHTML = renderSummaryStrip(seg);
    }

    var trEl = document.getElementById("segTransporters");
    if (trEl) {
      var items = seg.transporters.map(function (t) {
        var meta = TR_META[t.id] || {};
        var hitA = drugs.a && drugs.a.targetIds.indexOf(t.id) !== -1;
        var hitB = drugs.b && drugs.b.targetIds.indexOf(t.id) !== -1;
        var isSel = state.selectedTrId === t.id;
        var cls = "is-clickable" + (hitA ? " is-targeted" : (hitB ? " is-targeted-b" : "")) + (isSel ? " is-selected-li" : "");
        var hitBadge = "";
        if (hitA) hitBadge += '<span class="nt-tr-hit">' + esc((state.compareMode ? "Drug A · " : "") + drugs.a.actionTag) + '</span>';
        if (hitB) hitBadge += '<span class="nt-tr-hit nt-tr-hit--b">Drug B · ' + esc(drugs.b.actionTag) + '</span>';
        var kindTxt = KIND_LABEL[meta.kind] || t.shape;
        var sideTxt = t.id === "para-camg" ? "Paracellular" : (t.side === "apical" ? "Apical (lumen)" : "Basolateral (blood)");
        return '<li class="' + cls + '" data-tr="' + esc(t.id) + '" tabindex="0" role="button">' +
          '<div class="nt-tr-head">' +
            '<span class="nt-tr-name">' + esc(t.name) + '</span>' +
            '<span class="nt-tr-side">' + esc(sideTxt + " · " + kindTxt) + '</span>' +
            hitBadge +
          '</div>' +
          '<span>' + esc(t.role) + '</span>' +
        '</li>';
      }).join("");
      var wasOpen = !!(trEl.querySelector("details") && trEl.querySelector("details").open);
      trEl.innerHTML = '<details class="nt-tr-disclosure"' + (wasOpen ? " open" : "") + '>' +
        '<summary>All transporters in this segment (' + seg.transporters.length + ')</summary>' +
        '<p class="nt-sum-line"><span class="nt-sum-k">Reabsorbs</span> ' + esc(seg.reabsorbs) + '</p>' +
        '<p class="nt-sum-line"><span class="nt-sum-k">Secretes</span> ' + esc(seg.secretes) + '</p>' +
        '<ul class="nt-transporter-list" aria-label="Transporters in ' + esc(seg.name) + '">' + items + '</ul>' +
      '</details>';
      trEl.querySelectorAll("li[data-tr]").forEach(function (li) {
        li.addEventListener("click", function () { selectTransporter(li.getAttribute("data-tr")); });
        li.addEventListener("keydown", function (ev) {
          if (ev.key === "Enter" || ev.key === " ") {
            ev.preventDefault();
            selectTransporter(li.getAttribute("data-tr"));
          }
        });
      });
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
    state.selectedTrId = null;
    state.buildStep = 0;
    if (state.buildMode) {
      var ord = getBuildList(getSeg(id));
      if (ord.length) state.selectedTrId = ord[0].id;
    }
    if (state.flowOn) {
      for (var i = 0; i < FLOW.length; i++) if (FLOW[i].id === id) state.flowStep = i;
    }
    renderAll();
  }

  function renderFlow() {
    var label = document.getElementById("flowStepLabel");
    var text = document.getElementById("flowText");
    var back = document.getElementById("flowBack");
    var next = document.getElementById("flowNext");
    if (!label || !text || !back || !next) return;
    if (!state.flowOn) {
      label.textContent = "Not started";
      text.textContent = "Walk from the glomerulus to the collecting duct. Each step highlights one segment and says what changes in the tubular fluid.";
      back.disabled = true;
      next.textContent = "Start";
      return;
    }
    var step = FLOW[state.flowStep];
    label.textContent = "Step " + (state.flowStep + 1) + " of " + FLOW.length + ": " + getSeg(step.id).name;
    text.textContent = step.line;
    back.disabled = state.flowStep === 0;
    next.textContent = state.flowStep === FLOW.length - 1 ? "Finish" : "Next";
  }

  function selectDrug(id) {
    state.compareMode = false;
    state.drugId = (state.drugId === id) ? null : id;
    var d = getDrug(state.drugId);
    if (d) {
      state.segId = d.segmentId;
      state.buildMode = false;
      state.buildStep = 0;
      state.selectedTrId = d.targetIds && d.targetIds.length ? d.targetIds[0] : null;
    }
    renderAll();
  }

  function renderAll() {
    renderNephronSvg();
    renderSegmentPanel();
    renderDrugPanel();
    renderFlow();
  }

  /* ===================== INIT ===================== */
  var cellLayoutDesktop = null;
  function arrangeCellLayout() {
    var detail = document.getElementById("segmentDetail");
    var drugDetail = document.getElementById("drugDetail");
    if (!detail || !drugDetail) return;
    var desktop = window.innerWidth >= 900;
    if (cellLayoutDesktop === desktop) return;
    cellLayoutDesktop = desktop;
    var drugCard = drugDetail.parentElement;
    var layout = document.getElementById("cellLayout");
    if (!layout) {
      layout = document.createElement("div");
      layout.id = "cellLayout";
      layout.className = "nt-cell-layout";
      var main = document.createElement("div");
      main.className = "nt-cell-main";
      var side = document.createElement("div");
      side.className = "nt-cell-side";
      var heading = document.createElement("div");
      heading.className = "nt-cell-heading";
      var picker = document.createElement("div");
      picker.className = "nt-drug-picker";
      heading.appendChild(document.getElementById("segDetailTitle").parentElement);
      heading.appendChild(detail.querySelector(".nt-cell-toolbar"));
      [drugCard.querySelector(".nt-drug-controls"), document.getElementById("singleDrugBar"), document.getElementById("compareDrugBar")].forEach(function (node) {
        if (node) picker.appendChild(node);
      });
      layout.appendChild(main);
      layout.appendChild(side);
      detail.insertBefore(layout, detail.firstChild);
      document.getElementById("segPills").parentElement.classList.add("nt-seg-card");
      drugCard.classList.add("nt-drug-card");
      /* Keep the picker in the layout even before the first arrangement. */
      main.appendChild(heading);
      side.appendChild(picker);
    }
    var mainCol = layout.querySelector(".nt-cell-main");
    var sideCol = layout.querySelector(".nt-cell-side");
    var pickerEl = detail.querySelector(".nt-drug-picker") || drugCard.querySelector(".nt-drug-picker");
    var build = document.getElementById("cellBuildBar");
    var diagram = detail.querySelector(".nt-cell-svg-wrap");
    var info = document.getElementById("trInfoCard");
    var legend = document.getElementById("cellIconLegend");
    var headingEl = detail.querySelector(".nt-cell-heading");
    var focused = document.activeElement;
    if (desktop) {
      layout.insertBefore(headingEl, mainCol);
      [diagram, legend].forEach(function (node) { mainCol.appendChild(node); });
      [build, info, pickerEl].forEach(function (node) { sideCol.appendChild(node); });
    } else {
      [headingEl, build, diagram, info, pickerEl, legend].forEach(function (node) { mainCol.appendChild(node); });
    }
    if (focused && focused !== document.activeElement && focused.focus) focused.focus({ preventScroll: true });
  }

  function init() {
    arrangeCellLayout();
    window.addEventListener("resize", arrangeCellLayout);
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

    var flowNext = document.getElementById("flowNext");
    var flowBack = document.getElementById("flowBack");
    if (flowNext) flowNext.addEventListener("click", function () {
      if (!state.flowOn) {
        state.flowOn = true;
        state.flowStep = 0;
      } else if (state.flowStep >= FLOW.length - 1) {
        state.flowOn = false;
        state.flowStep = 0;
      } else {
        state.flowStep += 1;
      }
      if (state.flowOn) state.segId = FLOW[state.flowStep].id;
      renderAll();
    });
    if (flowBack) flowBack.addEventListener("click", function () {
      if (!state.flowOn || state.flowStep === 0) return;
      state.flowStep -= 1;
      state.segId = FLOW[state.flowStep].id;
      renderAll();
    });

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
      var animBtn = document.getElementById("cellAnimToggle");
    if (animBtn) {
      animBtn.addEventListener("click", function () {
        state.animPlaying = !state.animPlaying;
        syncCellAnimClass();
      });
    }

    var buildToggle = document.getElementById("cellBuildToggle");
    if (buildToggle) {
      buildToggle.addEventListener("click", function () {
        state.buildMode = !state.buildMode;
        state.buildStep = 0;
        if (state.buildMode) {
          var ord = getBuildList(getSeg(state.segId));
          state.selectedTrId = ord.length ? ord[0].id : null;
        }
        renderSegmentPanel();
      });
    }

    var buildBack = document.getElementById("cellBuildBack");
    var buildNext = document.getElementById("cellBuildNext");
    var buildShowAll = document.getElementById("cellBuildShowAll");
    if (buildBack) {
      buildBack.addEventListener("click", function () {
        if (!state.buildMode || state.buildStep <= 0) return;
        state.buildStep -= 1;
        var ord = getBuildList(getSeg(state.segId));
        state.selectedTrId = ord[state.buildStep] ? ord[state.buildStep].id : null;
        renderSegmentPanel();
      });
    }
    if (buildNext) {
      buildNext.addEventListener("click", function () {
        if (!state.buildMode) return;
        var ord = getBuildList(getSeg(state.segId));
        if (state.buildStep >= ord.length - 1) {
          state.buildMode = false;
          state.buildStep = 0;
        } else {
          state.buildStep += 1;
          state.selectedTrId = ord[state.buildStep] ? ord[state.buildStep].id : null;
        }
        renderSegmentPanel();
      });
    }
    if (buildShowAll) {
      buildShowAll.addEventListener("click", function () {
        state.buildMode = false;
        state.buildStep = 0;
        renderSegmentPanel();
      });
    }

    var cellEl = document.getElementById("cellSvg");
    if (cellEl && typeof IntersectionObserver !== "undefined") {
      var io = new IntersectionObserver(function (entries) {
        if (!entries || !entries.length) return;
        state.cellVisible = entries[0].isIntersecting;
        syncCellAnimClass();
      }, { threshold: 0.05 });
      io.observe(cellEl);
    }

    document.addEventListener("visibilitychange", function () {
      state.tabVisible = !document.hidden;
      syncCellAnimClass();
    });

    renderAll();
    });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-scheme", "data-theme", "class"] });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
