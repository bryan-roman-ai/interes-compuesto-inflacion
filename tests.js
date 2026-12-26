"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const sim = require("./app.js");

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed++;
    console.log("  [OK] " + name);
  } catch (err) {
    failed++;
    console.error("  [FAIL] " + name);
    console.error("         " + (err && err.message ? err.message : err));
  }
}

function assertClose(actual, expected, tolerance, label) {
  const diff = Math.abs(actual - expected);
  assert.ok(
    Number.isFinite(actual) && diff <= tolerance,
    (label || "Valor") +
      ": esperado " +
      expected +
      ", obtenido " +
      actual +
      " (dif=" +
      diff +
      ", tol=" +
      tolerance +
      ")"
  );
}

console.log("Ejecutando pruebas de interes-compuesto-inflacion...\n");

// ---------------------------------------------------------------------------
// 1. Ecuación de Fisher (valores esperados calculados independientemente con Python Decimal)
// ---------------------------------------------------------------------------
test("Fisher exacta y aproximada: caso Ecuador 2025 (r=6%, pi=0.71%)", function () {
  const f = sim.fisherRealRate(6.0, 0.71);
  assertClose(f.exactPct, 5.252705788898818, 1e-9, "Fisher exacta");
  assertClose(f.approxPct, 5.29, 1e-12, "Fisher aprox");
  assertClose(f.differencePp, 0.03729421110118161, 1e-9, "Diferencia pp");
});

test("Fisher exacta y aproximada: inflación superior al rendimiento (r=5%, pi=12%)", function () {
  const f = sim.fisherRealRate(5.0, 12.0);
  assertClose(f.exactPct, -6.25, 1e-12, "Fisher exacta negativa");
  assertClose(f.approxPct, -7.0, 1e-12, "Fisher aprox negativa");
  assertClose(f.differencePp, -0.75, 1e-12, "Sesgo de aproximación");
});

test("Fisher exacta: caso deflación (r=4%, pi=-0.34%)", function () {
  const f = sim.fisherRealRate(4.0, -0.34);
  assertClose(f.exactPct, 4.354806341561308, 1e-9, "Fisher deflación");
  assert.ok(f.exactPct > 4.0, "Con deflación, la tasa real debe superar la nominal");
});

test("Fisher valida inflación imposible (<= -100%)", function () {
  assert.throws(function () {
    sim.fisherRealRate(5, -100);
  }, RangeError);
});

// ---------------------------------------------------------------------------
// 2. Regla del 72 (comparada con cálculo logarítmico independiente de Python)
// ---------------------------------------------------------------------------
test("Regla del 72 positiva (r=6%): aproximación y logaritmo exacto", function () {
  const r = sim.ruleOf72(6.0);
  assert.strictEqual(r.mode, "double");
  assertClose(r.approxYears, 12.0, 1e-12, "72/6");
  assertClose(r.exactYears, 11.895661045941875, 1e-9, "ln(2)/ln(1.06)");
});

test("Regla del 72 negativa (r=-6.25%): años para perder la mitad", function () {
  const r = sim.ruleOf72(-6.25);
  assert.strictEqual(r.mode, "halve");
  assertClose(r.approxYears, 11.52, 1e-12, "72/6.25");
  assertClose(r.exactYears, 10.740053666281312, 1e-9, "ln(0.5)/ln(0.9375)");
});

test("Regla del 72 en cero: modo plano e infinito", function () {
  const r = sim.ruleOf72(0);
  assert.strictEqual(r.mode, "flat");
  assert.strictEqual(r.approxYears, Infinity);
  assert.strictEqual(r.exactYears, Infinity);
});

// ---------------------------------------------------------------------------
// 3. Simulación de ahorro nominal vs. real (expectativas Python Decimal)
// ---------------------------------------------------------------------------
test("Simulación Ecuador 2025: p0=1000, c=200/mes, TEA=6%, pi=0.71%, 15 años", function () {
  const res = sim.simulateSavings({
    initial: 1000,
    monthly: 200,
    nominalPct: 6.0,
    inflationPct: 0.71,
    years: 15
  });
  assert.strictEqual(res.timeline.length, 16, "Debe incluir años 0..15");
  assertClose(res.summary.totalContributed, 37000.0, 1e-9, "Total aportado");
  assertClose(res.summary.finalNominal, 59778.938688258175, 1e-6, "Saldo nominal");
  assertClose(res.summary.priceIndexFinal, 1.1119594230275003, 1e-9, "Índice precios");
  assertClose(res.summary.finalReal, 53760.00009559679, 1e-6, "Valor real");
  assertClose(res.summary.inflationGap, 6018.9385926613795, 1e-6, "Brecha inflación");
  assertClose(res.summary.purchasingPower100, 89.9313391560034, 1e-9, "Poder real de 100");
});

test("Simulación Colombia 2025: p0=1000, c=200/mes, TEA=6%, pi=5.14%, 15 años", function () {
  const res = sim.simulateSavings({
    initial: 1000,
    monthly: 200,
    nominalPct: 6.0,
    inflationPct: 5.14,
    years: 15
  });
  assertClose(res.summary.finalNominal, 59778.938688258175, 1e-6, "Saldo nominal idéntico");
  assertClose(res.summary.priceIndexFinal, 2.1208970607506417, 1e-9, "Índice precios COL");
  assertClose(res.summary.finalReal, 28185.686045083596, 1e-6, "Valor real COL");
  assertClose(res.summary.inflationGap, 31593.25264317458, 1e-6, "Brecha inflación COL");
  assertClose(res.summary.purchasingPower100, 47.14986024102808, 1e-9, "Poder real de 100 COL");
  assertClose(res.rule72CashHalf.approxYears, 14.007782101167317, 1e-9, "Regla 72 efectivo COL");
  assertClose(res.rule72CashHalf.exactYears, 13.829032223441002, 1e-9, "Exacto efectivo COL");
});

test("Consistencia exacta Fisher en capital único sin aportes (p0=5000, r=5%, pi=12%, 10 años)", function () {
  const res = sim.simulateSavings({
    initial: 5000,
    monthly: 0,
    nominalPct: 5.0,
    inflationPct: 12.0,
    years: 10
  });
  assertClose(res.summary.finalNominal, 8144.473133887207, 1e-6, "Nominal capital único");
  assertClose(res.summary.finalReal, 2622.3023752436347, 1e-6, "Real = P0*(1+r_real)^10");
  assert.strictEqual(res.rule72Real.mode, "halve");
});

test("Simulación con rendimiento nominal 0% y aportes mensuales", function () {
  const res = sim.simulateSavings({
    initial: 1200,
    monthly: 100,
    nominalPct: 0.0,
    inflationPct: 3.0,
    years: 5
  });
  assertClose(res.summary.finalNominal, 7200.0, 1e-9, "Nominal sin interés");
  assertClose(res.summary.finalReal, 6210.783247565981, 1e-6, "Real erosionado");
  assertClose(res.summary.purchasingPower100, 86.2608784384164, 1e-9, "Poder real de 100");
});

test("Simulación con deflación (Ecuador 2020: -0.34%): valor real supera nominal", function () {
  const res = sim.simulateSavings({
    initial: 2000,
    monthly: 150,
    nominalPct: 4.0,
    inflationPct: -0.34,
    years: 8
  });
  assertClose(res.summary.finalNominal, 19624.661617923346, 1e-6, "Nominal deflación");
  assertClose(res.summary.finalReal, 20166.712844977767, 1e-6, "Real > Nominal");
  assert.ok(res.summary.inflationGap < 0, "Brecha debe ser negativa en deflación");
});

test("Validación de entradas inválidas en simulateSavings", function () {
  assert.throws(function () {
    sim.simulateSavings({ initial: -10, monthly: 100, nominalPct: 5, inflationPct: 2, years: 10 });
  }, RangeError);
  assert.throws(function () {
    sim.simulateSavings({ initial: 100, monthly: 100, nominalPct: 5, inflationPct: 2, years: 0 });
  }, RangeError);
  assert.throws(function () {
    sim.simulateSavings({ initial: 100, monthly: 100, nominalPct: 5, inflationPct: -100, years: 5 });
  }, RangeError);
});

// ---------------------------------------------------------------------------
// 4. Parser de la API del Banco Mundial y respaldo verificado
// ---------------------------------------------------------------------------
test("parseWorldBankResponse filtra nulls (ej. USA 2025=null) y calcula promedio 5 años", function () {
  const mockPayload = [
    { page: 1, lastupdated: "2026-12-16" },
    [
      { date: "2025", value: null },
      { date: "2024", value: 2.94952520485207 },
      { date: "2023", value: 4.11633838374487 },
      { date: "2022", value: 8.00279982052121 },
      { date: "2021", value: 4.69785886363742 },
      { date: "2020", value: 1.23358439630629 },
      { date: "2019", value: 1.8122100752602 }
    ]
  ];
  const parsed = sim.parseWorldBankResponse(mockPayload);
  assert.strictEqual(parsed.latest.year, 2024);
  assertClose(parsed.latest.value, 2.94952520485207, 1e-12, "USA 2024");
  assertClose(parsed.avg5, 4.200021333812372, 1e-9, "Promedio 5 años USA 2020-2024");
  assert.strictEqual(parsed.avg5Range, "2020–2024");
  assert.strictEqual(parsed.sourceMode, "api");
});

test("parseWorldBankResponse rechaza payloads inválidos", function () {
  assert.throws(function () {
    sim.parseWorldBankResponse({ error: true });
  });
  assert.throws(function () {
    sim.parseWorldBankResponse([{ lastupdated: "2026-12-16" }, [{ date: "2025", value: null }]]);
  });
});

test("Catálogo completo de los 7 países y respaldo oficial Banco Mundial FP.CPI.TOTL.ZG", function () {
  assert.deepStrictEqual(sim.COUNTRY_ORDER, ["ECU", "COL", "PER", "MEX", "CHL", "USA", "ESP"]);
  assert.strictEqual(sim.WORLD_BANK_INDICATOR, "FP.CPI.TOTL.ZG");
  assert.strictEqual(sim.COUNTRIES.ECU.dollarized, true);
  assert.strictEqual(sim.COUNTRIES.COL.dollarized, false);

  sim.COUNTRY_ORDER.forEach(function (iso) {
    const rec = sim.getFallbackCountryRecord(iso);
    assert.strictEqual(rec.lastUpdated, "2026-12-16", iso + " lastUpdated");
    assert.ok(rec.series.length >= 5, iso + " debe tener al menos 5 años");
    assert.ok(Number.isFinite(rec.latest.value), iso + " latest finito");
    assert.ok(Number.isFinite(rec.avg5), iso + " avg5 finito");
    assert.ok(
      sim.buildWorldBankApiUrl(iso).includes("/country/" + iso + "/indicator/FP.CPI.TOTL.ZG"),
      iso + " URL oficial"
    );
  });
});

// ---------------------------------------------------------------------------
// 5. Gráfico SVG hecho a mano
// ---------------------------------------------------------------------------
test("buildSvgChartMarkup genera curvas, área de erosión y hit-targets accesibles sin NaN", function () {
  const res = sim.simulateSavings({
    initial: 1000,
    monthly: 200,
    nominalPct: 6,
    inflationPct: 2.5,
    years: 10
  });
  const svg = sim.buildSvgChartMarkup(res.timeline, { currencySymbol: "$", activeYear: 5 });
  assert.ok(svg.includes("chart-line--nominal"), "Falta línea nominal");
  assert.ok(svg.includes("chart-line--real"), "Falta línea real");
  assert.ok(svg.includes("chart-line--contrib"), "Falta línea aportado");
  assert.ok(svg.includes("chart-area--erosion"), "Falta área de erosión");
  assert.ok(svg.includes('data-year="0"') && svg.includes('data-year="10"'), "Faltan hit targets");
  assert.ok(!svg.includes("NaN") && !svg.includes("Infinity"), "SVG contiene valores no finitos");
});

// ---------------------------------------------------------------------------
// 6. Reglas comunes del sitio estático (HTML / CSS / cero CDN)
// ---------------------------------------------------------------------------
test("index.html cumple reglas obligatorias (español, aviso, pie, cero CDN, separación oficial/usuario)", function () {
  const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
  assert.ok(html.includes('lang="es"'), "Falta lang=es");
  assert.ok(
    html.includes("Herramienta educativa. No es asesoría financiera."),
    "Falta aviso educativo obligatorio"
  );
  assert.ok(html.includes("Hecho por Bryan Román"), "Falta firma de Bryan Román");
  assert.ok(html.includes("linkedin.com/in/bryan-roman-ai"), "Falta enlace a LinkedIn");
  assert.ok(html.includes("FP.CPI.TOTL.ZG"), "Falta mención al indicador oficial FP.CPI.TOTL.ZG");
  assert.ok(html.includes("Ejemplo editable"), "Falta etiqueta explícita de ejemplo editable");
  assert.ok(
    !/(https?:\/\/)?(cdn\.|unpkg\.com|jsdelivr\.net|fonts\.googleapis\.com|cdnjs\.cloudflare\.com)/i.test(html),
    "No se permiten CDNs ni frameworks externos"
  );
});

console.log("\nResumen: " + passed + " pasadas, " + failed + " fallidas.");
if (failed > 0) {
  process.exit(1);
}
