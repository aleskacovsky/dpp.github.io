// Vzorovy bateriovy pas (EV baterie) podle datove struktury tridy + validace proti JSON Schema EU 1.0.0
// pouziti: node sample.js <slozka se semantickymi artefakty> <vystupni slozka>
const fs = require("fs"), path = require("path");
const Ajv2020 = require("ajv/dist/2020"), addFormats = require("ajv-formats");
const [SEM, OUT] = process.argv.slice(2);

const R = "https://repository.product-passport.ec.europa.eu";
const MU = u => `${R}/core/vocabs/measurement-unit#${u}`;
const uv = (u, v) => ({ unit: MU(u), value: v });
const temp = (lo, hi) => ({ observedCharacteristic: `${R}/core/vocabs/observed-characteristic#temperature`, lowerBound: lo, upperBound: hi, unit: MU("degreeCelsius") });
const doc = (title, url, lang = "cs-CZ") => ({ resourceTitle: title, contentType: "application/pdf", url, language: lang });
const bins = arr => arr.map(([l, u, v]) => ({ lowerBound: l, upperBound: u, binValue: v }));

const core = {
  digitalProductPassportId: "https://pas.example.com/dpp/batteries/passport/SN-2027-000123",
  uniqueProductIdentifier: "https://pas.example.com/dpp/batteries/SN-2027-000123",
  granularity: `${R}/core/vocabs/granularity-level#item`,
  dppStatus: `${R}/core/vocabs/instance-status#validStatus`,
  lastUpdate: "2027-03-15T09:30:00Z",
  contentSpecificationIds: [`${R}/core/1.0.0`, `${R}/product/batteries/1.0.0`, `${R}/product/batteries/subgroup/evb/1.0.0`],
};

const pub = {
  registrantIdentity: "Vzorová Baterie s.r.o.",
  manufacturerIdentification: { manufacturerName: "Vzorová Baterie s.r.o.", manufacturerTradeName: "VzorCell", manufacturerTrademark: "VzorCell®" },
  manufacturerPostalAddress: "Průmyslová 1, 530 02 Pardubice, Česká republika",
  manufacturerContactDetails: { manufacturerWebsite: "https://www.example.com", manufacturerEmail: "mailto:pas@example.com" },
  batteryCategory: `${R}/product/batteries/vocabs/battery-category#electricVehicleBattery`,
  batteryIdentification: { modelIdentifier: "VB-60-LFP", batchNumber: "B-2027-02", serialNumber: "SN-2027-000123" },
  manufacturingPlace: { manufacturingCity: "Pardubice", manufacturingRegion: "Pardubický kraj", manufacturingCountry: "CZE" },
  manufacturingDate: "2027-02",
  batteryWeight: uv("kilogram", 412.5),
  batteryCapacity: uv("ampereHour", 180),
  batteryChemistry: [`${R}/product/batteries/vocabs/battery-chemistry#lithiumIonLFP`],
  hazardousSubstances: ["Hexafluorofosforečnan lithný (LiPF6)", "Ethylenkarbonát"],
  extinguishingAgent: {
    "cs-CZ": "Velké množství vody pro chlazení; malé požáry hasicí prášek třídy D.",
    "en-GB": "Large quantities of water for cooling; class D dry powder for small fires.",
  },
  criticalRawMaterials: [`${R}/core/vocabs/critical-raw-material#lithium`, `${R}/core/vocabs/critical-raw-material#graphite`, `${R}/core/vocabs/critical-raw-material#phosphorus`],
  renewableContentShare: uv("percent", 4.5),
  minimalVoltage: { ...uv("volt", 280), valueRange: temp(-20, 55) },
  nominalVoltage: { ...uv("volt", 332.8), valueRange: temp(-20, 55) },
  maximumVoltage: { ...uv("volt", 379.6), valueRange: temp(-20, 55) },
  originalPowerCapability: uv("watt", 150000),
  powerLimit: [{ ...uv("watt", 180000), valueRange: temp(10, 45) }],
  notInUseTemperatureRange: {
    notInUseTemperatureRangeTest: { "cs-CZ": "Skladování mimo provoz dle IEC 62660-1, -20 °C až 45 °C." },
    valueRange: temp(-20, 45),
  },
  commercialWarrantyPeriod: 96,
  internalCellResistance: uv("ohm", 0.00025),
  internalPackResistance: uv("ohm", 0.075),
  cycleLifeDischargeCRate: uv("reciprocalHour", 1),
  separateCollectionSymbol: true,
  chemicalSymbol: [`${R}/product/batteries/vocabs/battery-chemical-symbol#noneSymbol`],
  euDeclarationOfConformity: doc("EU prohlášení o shodě VB-60-LFP", "https://pas.example.com/docs/vb-60-lfp/eu-doc.pdf"),
  wasteBatteryPreventionManagementInfo: {
    endUserRoleInWastePrevention: { "cs-CZ": "Používejte baterii dle návodu a chraňte ji před mechanickým poškozením." },
    endUserRoleInSeparateCollection: { "cs-CZ": "Baterii neodkládejte do směsného komunálního odpadu." },
    separateCollectionPoints: { "cs-CZ": "Seznam sběrných míst: https://www.example.com/sber" },
    takeBackCollectionPoints: { "cs-CZ": "Baterii bezplatně odevzdejte autorizovanému servisu výrobce vozidla." },
    preparationForReuseFacilities: { "cs-CZ": "Autorizované zařízení pro opětovné použití: Vzorová Baterie s.r.o., Pardubice." },
    preparationForRepurposingFacilities: { "cs-CZ": "Autorizované zařízení pro změnu účelu: Vzorová Baterie s.r.o., Pardubice." },
    wasteBatteryTreatmentFacilities: { "cs-CZ": "Zpracování odpadních baterií: Vzorová recyklace a.s., Ostrava." },
    wasteBatterySafetyInstructions: { "cs-CZ": "Poškozenou baterii skladujte v suchém, větraném a nehořlavém prostoru." },
    batteryLabelSymbolMeaning: { "cs-CZ": "Přeškrtnutá popelnice znamená povinnost odděleného sběru." },
    batterySubstancesImpact: { "cs-CZ": "Nesprávná likvidace může uvolnit elektrolyt a kovy do půdy a vody." },
  },
  // EVB podskupina – pub
  expectedLifetimeCycles: 3000,
  cycleLifeReferenceTest: { "cs-CZ": "Zkouška životnosti dle IEC 62660-1, 25 °C, 1C/1C, DoD 100 %." },
  capacityExhaustionThreshold: uv("percent", 70),
  initialRoundTripEnergyEfficiency: uv("percent", 95),
  roundTripEfficiencyAtHalfCycleLife: uv("percent", 92),
  cycleLifeChargeCRate: uv("reciprocalHour", 1),
};

const res1 = {
  detailedComposition: { "cs-CZ": "Katoda: LiFePO4; anoda: grafit; elektrolyt: LiPF6 v organických karbonátech; obal: hliník." },
  sparePartReplacementDetails: doc("Náhradní díly a kontakty", "https://pas.example.com/docs/vb-60-lfp/nahradni-dily.pdf"),
  dismantlingInformation: doc("Informace o demontáži", "https://pas.example.com/docs/vb-60-lfp/demontaz.pdf"),
  safetyMeasures: doc("Bezpečnostní opatření", "https://pas.example.com/docs/vb-60-lfp/bezpecnost.pdf"),
};
const res2 = {
  complianceTestReportResults: doc("Výsledky zkušebních protokolů", "https://pas.example.com/docs/vb-60-lfp/zkusebni-protokoly.pdf"),
};
const res3 = {
  roundTripEnergyEfficiency: uv("percent", 94.6),
  roundTripEnergyEfficiencyFade: uv("percent", 0.4),
  batteryStatus: `${R}/product/batteries/vocabs/battery-status#original`,
  numberOfChargingCycles: [42],
  numberOfDischargingCycles: [41],
  negativeEvents: { "cs-CZ": "Žádná negativní událost nebyla zaznamenána." },
  environmentalConditionHistogramSet: {
    environmentalConditionHistogram: [{
      observedCharacteristic: `${R}/core/vocabs/observed-characteristic#temperature`,
      binRangeUnit: MU("degreeCelsius"), binValueUnit: MU("hour"),
      bin: bins([[-20, 0, 12], [0, 25, 310], [25, 45, 95]]),
    }],
  },
  stateOfChargeHistogram: [{
    binRangeUnit: MU("percent"), binValueUnit: MU("hour"),
    bin: bins([[0, 20, 8], [20, 80, 350], [80, 100, 59]]),
  }],
  ratedCapacity: uv("ampereHour", 180),
  capacityFade: uv("percent", 0.8),
  powerCapability: uv("watt", 149200),
  powerFade: uv("percent", 0.5),
  internalResistance: uv("ohm", 0.0756),
  internalResistanceIncrease: uv("percent", 0.8),
  expectedLifetimeCyclesRest: 2958,
  expectedLifetimeYears: 12,
  stateOfCertifiedEnergy: uv("percent", 99.2),
};

const views = {
  pub: { ...core, ...pub },
  res1: { contentSpecificationIds: core.contentSpecificationIds, ...res1 },
  res2: { contentSpecificationIds: core.contentSpecificationIds, ...res2 },
  res3: { contentSpecificationIds: core.contentSpecificationIds, ...res3 },
};
const full = { ...core, ...pub, ...res1, ...res2, ...res3 };

// --- validace ---
const ajv = new Ajv2020({ strict: false, allErrors: true });
addFormats(ajv);
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
walk(SEM).filter(f => f.endsWith(".schema.json")).forEach(f => ajv.addSchema(JSON.parse(fs.readFileSync(f, "utf8"))));
let ok = true;
for (const v of ["pub", "res1", "res2", "res3"]) {
  const id = `${R}/product/batteries/1.0.0/subgroup/evb/schemas/${v}-evb.schema.json`;
  const valid = ajv.validate(id, views[v]);
  console.log(v, valid ? "OK" : "CHYBA");
  if (!valid) { ok = false; console.log(JSON.stringify(ajv.errors, null, 1)); }
}
const coreOk = ajv.validate(`${R}/core/1.0.0/schemas/core.schema.json`, full);
console.log("core (úplný dokument)", coreOk ? "OK" : "CHYBA"); if (!coreOk) { ok = false; console.log(ajv.errors); }

fs.mkdirSync(OUT, { recursive: true });
const w = (n, o) => fs.writeFileSync(path.join(OUT, n), JSON.stringify(o, null, 2) + "\n", "utf8");
w("pas-SN-2027-000123-uplny.json", full);
for (const v in views) w(`pas-SN-2027-000123-${v}.json`, views[v]);
process.exit(ok ? 0 : 1);
