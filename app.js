(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.SavingsInflationSim = api;
  }
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => api.initApp());
    } else {
      api.initApp();
    }
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const WORLD_BANK_INDICATOR = "FP.CPI.TOTL.ZG";
  const WORLD_BANK_PORTAL_URL =
    "https://data.worldbank.org/indicator/FP.CPI.TOTL.ZG?locations=EC-CO-PE-MX-CL-US-ES";

  function buildWorldBankApiUrl(iso3) {
    return (
      "https://api.worldbank.org/v2/country/" +
      encodeURIComponent(iso3) +
      "/indicator/" +
      WORLD_BANK_INDICATOR +
      "?format=json&per_page=20"
    );
  }

  /**
   * Respaldo oficial verificado descargado directamente desde la API del Banco Mundial
   * (indicador FP.CPI.TOTL.ZG: "Inflation, consumer prices (annual %)").
   * Fecha de corte oficial reportada por la API (campo lastupdated): 2026-12-16.
   * Descarga verificada el 2026-12-26.
   */
  const COUNTRIES = {
    ECU: {
      iso3: "ECU",
      name: "Ecuador",
      currencyCode: "USD",
      currencySymbol: "$",
      dollarized: true,
      regime: "Economía dolarizada (USD)",
      nationalNote: "IPC nacional publicado por el INEC y compilado por FMI/Banco Mundial.",
      lastUpdated: "2026-12-16",
      series: [
        { year: 2025, value: 0.710469324989001 },
        { year: 2024, value: 1.54732515615369 },
        { year: 2023, value: 2.21568764237058 },
        { year: 2022, value: 3.46616972213076 },
        { year: 2021, value: 0.13325138609647 },
        { year: 2020, value: -0.3388723925623 }
      ]
    },
    COL: {
      iso3: "COL",
      name: "Colombia",
      currencyCode: "COP",
      currencySymbol: "COP ",
      dollarized: false,
      regime: "Moneda local (COP)",
      nationalNote: "IPC nacional compilado por FMI/Banco Mundial.",
      lastUpdated: "2026-12-16",
      series: [
        { year: 2025, value: 5.14222911946201 },
        { year: 2024, value: 6.60908593728228 },
        { year: 2023, value: 11.7359044948689 },
        { year: 2022, value: 10.1772313546166 },
        { year: 2021, value: 3.49505757399448 },
        { year: 2020, value: 2.52663500084706 }
      ]
    },
    PER: {
      iso3: "PER",
      name: "Perú",
      currencyCode: "PEN",
      currencySymbol: "S/",
      dollarized: false,
      regime: "Moneda local (PEN)",
      nationalNote: "IPC nacional compilado por FMI/Banco Mundial.",
      lastUpdated: "2026-12-16",
      series: [
        { year: 2025, value: 1.53125450314272 },
        { year: 2024, value: 2.00770739412712 },
        { year: 2023, value: 6.45561348369586 },
        { year: 2022, value: 8.3337063009623 },
        { year: 2021, value: 4.27166381536797 },
        { year: 2020, value: 2.00241205759291 }
      ]
    },
    MEX: {
      iso3: "MEX",
      name: "México",
      currencyCode: "MXN",
      currencySymbol: "MX$",
      dollarized: false,
      regime: "Moneda local (MXN)",
      nationalNote: "IPC nacional compilado por FMI/Banco Mundial.",
      lastUpdated: "2026-12-16",
      series: [
        { year: 2025, value: 3.80957950037393 },
        { year: 2024, value: 4.72225588452931 },
        { year: 2023, value: 5.52796087314388 },
        { year: 2022, value: 7.89627619168549 },
        { year: 2021, value: 5.68920847683753 },
        { year: 2020, value: 3.39683415570006 }
      ]
    },
    CHL: {
      iso3: "CHL",
      name: "Chile",
      currencyCode: "CLP",
      currencySymbol: "CLP ",
      dollarized: false,
      regime: "Moneda local (CLP)",
      nationalNote: "IPC nacional compilado por FMI/Banco Mundial.",
      lastUpdated: "2026-12-16",
      series: [
        { year: 2025, value: 4.21294031801535 },
        { year: 2024, value: 4.29764313218819 },
        { year: 2023, value: 7.58167483870087 },
        { year: 2022, value: 11.6438668448741 },
        { year: 2021, value: 4.52456762240498 },
        { year: 2020, value: 3.04548944288392 }
      ]
    },
    USA: {
      iso3: "USA",
      name: "EE. UU.",
      currencyCode: "USD",
      currencySymbol: "US$",
      dollarized: true,
      regime: "Economía emisora (USD)",
      nationalNote: "IPC nacional (BLS) compilado por FMI/Banco Mundial. Último año publicado en WDI: 2024.",
      lastUpdated: "2026-12-16",
      series: [
        { year: 2024, value: 2.94952520485207 },
        { year: 2023, value: 4.11633838374487 },
        { year: 2022, value: 8.00279982052121 },
        { year: 2021, value: 4.69785886363742 },
        { year: 2020, value: 1.23358439630629 },
        { year: 2019, value: 1.8122100752602 }
      ]
    },
    ESP: {
      iso3: "ESP",
      name: "España",
      currencyCode: "EUR",
      currencySymbol: "€",
      dollarized: false,
      regime: "Zona Euro (EUR)",
      nationalNote: "IPC nacional compilado por FMI/Banco Mundial.",
      lastUpdated: "2026-12-16",
      series: [
        { year: 2025, value: 2.67326741144651 },
        { year: 2024, value: 2.77406987275873 },
        { year: 2023, value: 3.53247287667898 },
        { year: 2022, value: 8.39041940748896 },
        { year: 2021, value: 3.09304989531805 },
        { year: 2020, value: -0.322564616861942 }
      ]
    }
  };

  const COUNTRY_ORDER = ["ECU", "COL", "PER", "MEX", "CHL", "USA", "ESP"];

  const DEFAULT_EXAMPLE_INPUTS = {
    initial: 1000,
    monthly: 200,
    nominalPct: 6.0,
    years: 15
  };

  // =========================================================================
  // MOTOR FINANCIERO DETERMINISTA (SIN DEPENDENCIAS)
  // =========================================================================

  /**
   * Ecuación de Fisher:
   *   1 + r_real = (1 + r_nom) / (1 + pi)
   * Recibe porcentajes (ej. 6 para 6%).
   */
  function fisherRealRate(nominalPct, inflationPct) {
    if (!Number.isFinite(nominalPct) || !Number.isFinite(inflationPct)) {
      throw new RangeError("Las tasas deben ser números finitos.");
    }
    const rNom = nominalPct / 100;
    const pi = inflationPct / 100;
    if (pi <= -1) {
      throw new RangeError("La tasa de inflación debe ser mayor que -100%.");
    }
    const exactDecimal = (1 + rNom) / (1 + pi) - 1;
    const exactPct = exactDecimal * 100;
    const approxPct = nominalPct - inflationPct;
    return {
      exactPct: exactPct,
      approxPct: approxPct,
      differencePp: approxPct - exactPct
    };
  }

  /**
   * Regla del 72 y tiempo exacto logarítmico.
   * - Si ratePct > 0: años para duplicar (2x).
   * - Si ratePct < 0 (y > -100): años para perder la mitad (0.5x).
   * - Si ratePct === 0: plano (infinito).
   */
  function ruleOf72(ratePct) {
    if (!Number.isFinite(ratePct)) {
      throw new RangeError("La tasa debe ser un número finito.");
    }
    if (ratePct <= -100) {
      throw new RangeError("La tasa debe ser mayor que -100%.");
    }
    if (Math.abs(ratePct) < 1e-12) {
      return {
        mode: "flat",
        approxYears: Infinity,
        exactYears: Infinity
      };
    }
    const r = ratePct / 100;
    if (ratePct > 0) {
      return {
        mode: "double",
        approxYears: 72 / ratePct,
        exactYears: Math.log(2) / Math.log(1 + r)
      };
    }
    return {
      mode: "halve",
      approxYears: 72 / Math.abs(ratePct),
      exactYears: Math.log(0.5) / Math.log(1 + r)
    };
  }

  /**
   * Poder adquisitivo restante de 100 unidades monetarias sin invertir
   * tras `years` años de inflación constante `inflationPct`.
   */
  function purchasingPowerOf100(inflationPct, years) {
    if (!Number.isFinite(inflationPct) || !Number.isFinite(years) || years < 0) {
      throw new RangeError("Parámetros inválidos para poder adquisitivo.");
    }
    const pi = inflationPct / 100;
    if (pi <= -1) {
      throw new RangeError("La inflación debe ser mayor que -100%.");
    }
    return 100 / Math.pow(1 + pi, years);
  }

  /**
   * Simulación mensual exacta de ahorro compuesto nominal y real.
   * Convierte la TEA nominal a tasa mensual equivalente: i_m = (1 + r_nom)^(1/12) - 1.
   * Deflacta con índice de precios acumulado: (1 + pi)^(m/12).
   */
  function simulateSavings(params) {
    const initial = Number(params.initial);
    const monthly = Number(params.monthly);
    const nominalPct = Number(params.nominalPct);
    const inflationPct = Number(params.inflationPct);
    const years = Math.round(Number(params.years));

    if (!Number.isFinite(initial) || initial < 0) {
      throw new RangeError("El ahorro inicial debe ser un número mayor o igual a 0.");
    }
    if (!Number.isFinite(monthly) || monthly < 0) {
      throw new RangeError("El aporte mensual debe ser un número mayor o igual a 0.");
    }
    if (!Number.isFinite(nominalPct) || nominalPct <= -100 || nominalPct > 500) {
      throw new RangeError("El rendimiento nominal debe estar entre -99.9% y 500%.");
    }
    if (!Number.isFinite(inflationPct) || inflationPct <= -100 || inflationPct > 500) {
      throw new RangeError("La tasa de inflación debe estar entre -99.9% y 500%.");
    }
    if (!Number.isFinite(years) || years < 1 || years > 100) {
      throw new RangeError("El plazo debe estar entre 1 y 100 años.");
    }

    const rNom = nominalPct / 100;
    const pi = inflationPct / 100;
    const monthlyRate = Math.pow(1 + rNom, 1 / 12) - 1;
    const totalMonths = years * 12;

    let nominal = initial;
    let contributed = initial;

    const timeline = [
      {
        year: 0,
        contributed: contributed,
        nominal: nominal,
        priceIndex: 1,
        real: nominal,
        inflationGap: 0
      }
    ];

    for (let m = 1; m <= totalMonths; m++) {
      nominal = nominal * (1 + monthlyRate) + monthly;
      contributed += monthly;
      if (m % 12 === 0) {
        const year = m / 12;
        const priceIndex = Math.pow(1 + pi, year);
        const real = nominal / priceIndex;
        timeline.push({
          year: year,
          contributed: contributed,
          nominal: nominal,
          priceIndex: priceIndex,
          real: real,
          inflationGap: nominal - real
        });
      }
    }

    const finalPoint = timeline[timeline.length - 1];
    const fisher = fisherRealRate(nominalPct, inflationPct);
    const rule72Nominal = ruleOf72(nominalPct);
    const rule72Real = ruleOf72(fisher.exactPct);
    const rule72CashHalf =
      inflationPct > 0
        ? {
            mode: "halve",
            approxYears: 72 / inflationPct,
            exactYears: Math.log(2) / Math.log(1 + pi)
          }
        : {
            mode: "none",
            approxYears: Infinity,
            exactYears: Infinity
          };

    const erosionPctOfNominal =
      finalPoint.nominal > 0
        ? ((finalPoint.nominal - finalPoint.real) / finalPoint.nominal) * 100
        : 0;

    return {
      inputs: {
        initial: initial,
        monthly: monthly,
        nominalPct: nominalPct,
        inflationPct: inflationPct,
        years: years
      },
      timeline: timeline,
      summary: {
        totalContributed: finalPoint.contributed,
        finalNominal: finalPoint.nominal,
        finalReal: finalPoint.real,
        nominalGain: finalPoint.nominal - finalPoint.contributed,
        inflationGap: finalPoint.inflationGap,
        erosionPctOfNominal: erosionPctOfNominal,
        priceIndexFinal: finalPoint.priceIndex,
        purchasingPower100: purchasingPowerOf100(inflationPct, years)
      },
      fisher: fisher,
      rule72Nominal: rule72Nominal,
      rule72Real: rule72Real,
      rule72CashHalf: rule72CashHalf
    };
  }

  // =========================================================================
  // PROCESAMIENTO DE DATOS DEL BANCO MUNDIAL (FP.CPI.TOTL.ZG)
  // =========================================================================

  function summarizeSeries(series, lastUpdated, sourceMode) {
    const clean = (series || [])
      .filter(function (row) {
        return (
          row &&
          Number.isFinite(Number(row.year)) &&
          row.value !== null &&
          row.value !== undefined &&
          Number.isFinite(Number(row.value))
        );
      })
      .map(function (row) {
        return { year: Number(row.year), value: Number(row.value) };
      })
      .sort(function (a, b) {
        return b.year - a.year;
      });

    if (clean.length === 0) {
      throw new Error("Serie histórica de inflación vacía.");
    }

    const latest = clean[0];
    const recent5 = clean.slice(0, Math.min(5, clean.length));
    const avg5 =
      recent5.reduce(function (acc, item) {
        return acc + item.value;
      }, 0) / recent5.length;

    const avg5Range =
      recent5[recent5.length - 1].year + "–" + recent5[0].year;

    return {
      latest: latest,
      avg5: avg5,
      avg5Range: avg5Range,
      series: clean.slice(0, 6),
      lastUpdated: lastUpdated || "N/D",
      sourceMode: sourceMode || "fallback"
    };
  }

  function parseWorldBankResponse(payload) {
    if (!Array.isArray(payload) || payload.length < 2 || !Array.isArray(payload[1])) {
      throw new Error("Respuesta inesperada de la API del Banco Mundial.");
    }
    const meta = payload[0] || {};
    const rows = payload[1];
    const series = [];
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      if (!r || r.value === null || r.value === undefined) continue;
      const val = Number(r.value);
      const yr = Number(r.date);
      if (Number.isFinite(val) && Number.isFinite(yr)) {
        series.push({ year: yr, value: val });
      }
    }
    return summarizeSeries(series, meta.lastupdated || "N/D", "api");
  }

  function getFallbackCountryRecord(iso3) {
    const base = COUNTRIES[iso3];
    if (!base) {
      throw new Error("País no soportado: " + iso3);
    }
    return summarizeSeries(base.series, base.lastUpdated, "fallback");
  }

  // =========================================================================
  // GENERACIÓN DE GRÁFICO SVG HECHO A MANO
  // =========================================================================

  function computeNiceMax(maxVal) {
    if (!Number.isFinite(maxVal) || maxVal <= 0) return 100;
    const rawStep = maxVal / 4;
    const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
    const normalized = rawStep / magnitude;
    let niceNormalized;
    if (normalized <= 1) niceNormalized = 1;
    else if (normalized <= 2) niceNormalized = 2;
    else if (normalized <= 2.5) niceNormalized = 2.5;
    else if (normalized <= 5) niceNormalized = 5;
    else niceNormalized = 10;
    const step = niceNormalized * magnitude;
    return Math.ceil(maxVal / step) * step;
  }

  function formatCompactAmount(value, symbol) {
    const abs = Math.abs(value);
    const sign = value < 0 ? "-" : "";
    if (abs >= 1e6) {
      return sign + symbol + (abs / 1e6).toFixed(1).replace(".", ",") + "M";
    }
    if (abs >= 1e3) {
      return sign + symbol + (abs / 1e3).toFixed(abs >= 1e4 ? 0 : 1).replace(".", ",") + "k";
    }
    return sign + symbol + Math.round(abs).toString();
  }

  function buildSvgChartMarkup(timeline, options) {
    const opts = options || {};
    const width = opts.width || 740;
    const height = opts.height || 340;
    const pad = { top: 20, right: 24, bottom: 42, left: 74 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;
    const symbol = opts.currencySymbol || "$";
    const activeYear =
      typeof opts.activeYear === "number"
        ? opts.activeYear
        : timeline[timeline.length - 1].year;

    const maxYear = Math.max(1, timeline[timeline.length - 1].year);
    let rawMax = 0;
    for (let i = 0; i < timeline.length; i++) {
      rawMax = Math.max(rawMax, timeline[i].nominal, timeline[i].real, timeline[i].contributed);
    }
    const yMax = computeNiceMax(rawMax * 1.04);

    function xPos(year) {
      return pad.left + (year / maxYear) * plotW;
    }
    function yPos(val) {
      return pad.top + plotH - (Math.max(0, val) / yMax) * plotH;
    }

    const parts = [];
    parts.push(
      '<title id="chart-svg-title">Evolución del ahorro nominal y real</title>',
      '<desc id="chart-svg-desc">Curvas de capital aportado, valor nominal y poder adquisitivo real desde el año 0 hasta el año ' +
        maxYear +
        ".</desc>"
    );

    // Cuadrícula horizontal y etiquetas Y
    const yTicks = 4;
    for (let t = 0; t <= yTicks; t++) {
      const val = (yMax / yTicks) * t;
      const y = yPos(val).toFixed(2);
      parts.push(
        '<line class="chart-grid-line" x1="' +
          pad.left +
          '" y1="' +
          y +
          '" x2="' +
          (width - pad.right) +
          '" y2="' +
          y +
          '"></line>',
        '<text class="chart-axis-text" x="' +
          (pad.left - 10) +
          '" y="' +
          (Number(y) + 4).toFixed(2) +
          '" text-anchor="end">' +
          escapeXml(formatCompactAmount(val, symbol)) +
          "</text>"
      );
    }

    // Etiquetas X
    const xTickStep = maxYear <= 10 ? 1 : maxYear <= 20 ? 2 : maxYear <= 35 ? 5 : 10;
    for (let yr = 0; yr <= maxYear; yr += xTickStep) {
      const x = xPos(yr).toFixed(2);
      parts.push(
        '<text class="chart-axis-text" x="' +
          x +
          '" y="' +
          (height - 14) +
          '" text-anchor="middle">Año ' +
          yr +
          "</text>"
      );
    }
    if (maxYear % xTickStep !== 0) {
      parts.push(
        '<text class="chart-axis-text" x="' +
          xPos(maxYear).toFixed(2) +
          '" y="' +
          (height - 14) +
          '" text-anchor="middle">Año ' +
          maxYear +
          "</text>"
      );
    }

    // Área sombreada de erosión inflacionaria entre nominal y real
    const areaForward = timeline
      .map(function (pt, idx) {
        return (idx === 0 ? "M" : "L") + xPos(pt.year).toFixed(2) + "," + yPos(pt.nominal).toFixed(2);
      })
      .join(" ");
    const areaBackward = timeline
      .slice()
      .reverse()
      .map(function (pt) {
        return "L" + xPos(pt.year).toFixed(2) + "," + yPos(pt.real).toFixed(2);
      })
      .join(" ");
    parts.push('<path class="chart-area--erosion" d="' + areaForward + " " + areaBackward + ' Z"></path>');

    // Curvas
    const contribPath = timeline
      .map(function (pt, idx) {
        return (idx === 0 ? "M" : "L") + xPos(pt.year).toFixed(2) + "," + yPos(pt.contributed).toFixed(2);
      })
      .join(" ");
    const nominalPath = timeline
      .map(function (pt, idx) {
        return (idx === 0 ? "M" : "L") + xPos(pt.year).toFixed(2) + "," + yPos(pt.nominal).toFixed(2);
      })
      .join(" ");
    const realPath = timeline
      .map(function (pt, idx) {
        return (idx === 0 ? "M" : "L") + xPos(pt.year).toFixed(2) + "," + yPos(pt.real).toFixed(2);
      })
      .join(" ");

    parts.push(
      '<path class="chart-line--contrib" d="' + contribPath + '"></path>',
      '<path class="chart-line--nominal" d="' + nominalPath + '"></path>',
      '<path class="chart-line--real" d="' + realPath + '"></path>'
    );

    // Guía del año inspeccionado
    const inspected =
      timeline.find(function (pt) {
        return pt.year === activeYear;
      }) || timeline[timeline.length - 1];
    const ax = xPos(inspected.year).toFixed(2);
    parts.push(
      '<line class="chart-hover-guide" x1="' +
        ax +
        '" y1="' +
        pad.top +
        '" x2="' +
        ax +
        '" y2="' +
        (pad.top + plotH) +
        '"></line>',
      '<circle cx="' + ax + '" cy="' + yPos(inspected.nominal).toFixed(2) + '" r="5" fill="var(--primary)" stroke="var(--surface)" stroke-width="2"></circle>',
      '<circle cx="' + ax + '" cy="' + yPos(inspected.real).toFixed(2) + '" r="5" fill="var(--real)" stroke="var(--surface)" stroke-width="2"></circle>',
      '<circle cx="' + ax + '" cy="' + yPos(inspected.contributed).toFixed(2) + '" r="4" fill="var(--contrib)" stroke="var(--surface)" stroke-width="1.5"></circle>'
    );

    // Zonas interactivas accesibles por año
    const colWidth = Math.max(8, plotW / timeline.length);
    for (let i = 0; i < timeline.length; i++) {
      const pt = timeline[i];
      const cx = xPos(pt.year);
      const rx = Math.max(pad.left, cx - colWidth / 2);
      parts.push(
        '<rect class="chart-hit" data-year="' +
          pt.year +
          '" x="' +
          rx.toFixed(2) +
          '" y="' +
          pad.top +
          '" width="' +
          colWidth.toFixed(2) +
          '" height="' +
          plotH +
          '" fill="transparent" tabindex="0" role="button" aria-label="Inspeccionar año ' +
          pt.year +
          '"></rect>'
      );
    }

    return parts.join("");
  }

  function escapeXml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // =========================================================================
  // FORMATO EN ESPAÑOL
  // =========================================================================

  function formatNumber(val, decimals) {
    const d = typeof decimals === "number" ? decimals : 2;
    return new Intl.NumberFormat("es-EC", {
      minimumFractionDigits: d,
      maximumFractionDigits: d
    }).format(val);
  }

  function formatMoney(val, symbol) {
    const sign = val < 0 ? "-" : "";
    return sign + symbol + formatNumber(Math.abs(val), 2);
  }

  function formatPct(val, decimals) {
    return formatNumber(val, typeof decimals === "number" ? decimals : 2) + " %";
  }

  // =========================================================================
  // APLICACIÓN INTERACTIVA EN NAVEGADOR
  // =========================================================================

  function initApp() {
    const els = {
      themeToggle: document.getElementById("theme-toggle"),
      themeIcon: document.getElementById("theme-icon"),
      themeLabel: document.getElementById("theme-label"),
      countrySelect: document.getElementById("country-select"),
      refreshApiBtn: document.getElementById("refresh-api-btn"),
      apiStatusBadge: document.getElementById("api-status-badge"),
      officialYear: document.getElementById("official-year"),
      officialLatestRate: document.getElementById("official-latest-rate"),
      officialAvgRange: document.getElementById("official-avg-range"),
      officialAvgRate: document.getElementById("official-avg-rate"),
      officialHistory: document.getElementById("official-history"),
      officialRegime: document.getElementById("official-regime"),
      officialCutoff: document.getElementById("official-cutoff"),
      officialApiLink: document.getElementById("official-api-link"),
      applyLatestBtn: document.getElementById("apply-latest-btn"),
      applyAvgBtn: document.getElementById("apply-avg-btn"),
      currencyPrefixInitial: document.getElementById("currency-prefix-initial"),
      currencyPrefixMonthly: document.getElementById("currency-prefix-monthly"),
      initialAmount: document.getElementById("initial-amount"),
      monthlyContribution: document.getElementById("monthly-contribution"),
      nominalRate: document.getElementById("nominal-rate"),
      inflationRate: document.getElementById("inflation-rate"),
      inflationOriginLabel: document.getElementById("inflation-origin-label"),
      yearsRange: document.getElementById("years-range"),
      yearsInput: document.getElementById("years-input"),
      yearsDisplay: document.getElementById("years-display"),
      resetExampleBtn: document.getElementById("reset-example-btn"),
      validationError: document.getElementById("validation-error"),
      kpiNominal: document.getElementById("kpi-nominal"),
      kpiNominalSub: document.getElementById("kpi-nominal-sub"),
      kpiReal: document.getElementById("kpi-real"),
      kpiRealSub: document.getElementById("kpi-real-sub"),
      kpiErosion: document.getElementById("kpi-erosion"),
      kpiErosionSub: document.getElementById("kpi-erosion-sub"),
      kpiFisher: document.getElementById("kpi-fisher"),
      kpiFisherSub: document.getElementById("kpi-fisher-sub"),
      growthChart: document.getElementById("growth-chart"),
      chartInspector: document.getElementById("chart-inspector"),
      fisherExactVal: document.getElementById("fisher-exact-val"),
      fisherApproxVal: document.getElementById("fisher-approx-val"),
      fisherNote: document.getElementById("fisher-note"),
      rule72NominalVal: document.getElementById("rule72-nominal-val"),
      rule72RealLabel: document.getElementById("rule72-real-label"),
      rule72RealVal: document.getElementById("rule72-real-val"),
      rule72CashNote: document.getElementById("rule72-cash-note"),
      compareModeLatest: document.getElementById("compare-mode-latest"),
      compareModeAvg5: document.getElementById("compare-mode-avg5"),
      comparisonTbody: document.getElementById("comparison-tbody"),
      compareNominalEcho: document.getElementById("compare-nominal-echo"),
      compareYearsEcho: document.getElementById("compare-years-echo"),
      yearlyTbody: document.getElementById("yearly-tbody")
    };

    if (!els.countrySelect || !els.growthChart) return;

    const state = {
      countryIso: "ECU",
      inflationMode: "latest", // "latest" | "avg5" | "custom"
      compareMode: "latest", // "latest" | "avg5"
      inspectedYear: null,
      records: {}
    };

    // Inicializar con respaldo verificado inmediato (cero retraso visual)
    COUNTRY_ORDER.forEach(function (iso) {
      state.records[iso] = getFallbackCountryRecord(iso);
    });

    // Tema claro/oscuro
    function applyTheme(theme) {
      document.documentElement.setAttribute("data-theme", theme);
      const isDark = theme === "dark";
      els.themeToggle.setAttribute("aria-pressed", String(isDark));
      els.themeIcon.textContent = isDark ? "☀️" : "🌙";
      els.themeLabel.textContent = isDark ? "Modo claro" : "Modo oscuro";
      try {
        localStorage.setItem("sim-ahorro-theme", theme);
      } catch (_err) {
        // Ignorar si almacenamiento local está bloqueado
      }
    }

    let initialTheme = "light";
    try {
      const saved = localStorage.getItem("sim-ahorro-theme");
      if (saved === "dark" || saved === "light") {
        initialTheme = saved;
      } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
        initialTheme = "dark";
      }
    } catch (_err) {
      // Usar modo claro por defecto
    }
    applyTheme(initialTheme);

    els.themeToggle.addEventListener("click", function () {
      const current = document.documentElement.getAttribute("data-theme");
      applyTheme(current === "dark" ? "light" : "dark");
    });

    // Consulta en vivo a la API del Banco Mundial con respaldo documentado
    async function fetchWorldBankCountry(iso3, forceRefresh) {
      const existing = state.records[iso3];
      if (!forceRefresh && existing && existing.sourceMode === "api") {
        return existing;
      }
      if (iso3 === state.countryIso) {
        els.apiStatusBadge.className = "badge badge--official";
        els.apiStatusBadge.textContent = "Consultando API Banco Mundial…";
      }

      const url = buildWorldBankApiUrl(iso3);
      const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = controller
        ? setTimeout(function () {
            controller.abort();
          }, 8000)
        : null;

      try {
        const res = await fetch(url, {
          signal: controller ? controller.signal : undefined,
          headers: { Accept: "application/json" }
        });
        if (!res.ok) {
          throw new Error("HTTP " + res.status);
        }
        const text = await res.text();
        const cleaned = text.replace(/^\uFEFF/, "");
        const payload = JSON.parse(cleaned);
        const parsed = parseWorldBankResponse(payload);
        state.records[iso3] = parsed;
        return parsed;
      } catch (_err) {
        const fallback = getFallbackCountryRecord(iso3);
        fallback.fallbackReason = "API sin respuesta o bloqueada; usando respaldo verificado";
        state.records[iso3] = fallback;
        return fallback;
      } finally {
        if (timer) clearTimeout(timer);
      }
    }

    function syncInflationInputFromCountry() {
      const country = COUNTRIES[state.countryIso];
      const rec = state.records[state.countryIso];
      if (state.inflationMode === "latest") {
        els.inflationRate.value = rec.latest.value.toFixed(2);
        els.inflationOriginLabel.textContent =
          "Referencia oficial (" + country.name + " " + rec.latest.year + " · Banco Mundial)";
      } else if (state.inflationMode === "avg5") {
        els.inflationRate.value = rec.avg5.toFixed(2);
        els.inflationOriginLabel.textContent =
          "Promedio oficial 5 años (" + country.name + " " + rec.avg5Range + " · Banco Mundial)";
      } else {
        els.inflationOriginLabel.textContent =
          "Valor personalizado por el usuario (no es dato oficial)";
      }
    }

    function renderOfficialPanel() {
      const country = COUNTRIES[state.countryIso];
      const rec = state.records[state.countryIso];

      els.currencyPrefixInitial.textContent = country.currencySymbol;
      els.currencyPrefixMonthly.textContent = country.currencySymbol;

      els.officialYear.textContent = String(rec.latest.year);
      els.officialLatestRate.textContent = formatPct(rec.latest.value, 2);
      els.officialAvgRange.textContent = rec.avg5Range;
      els.officialAvgRate.textContent = formatPct(rec.avg5, 2);
      els.officialRegime.textContent = country.regime + " — " + country.nationalNote;
      els.officialApiLink.href = buildWorldBankApiUrl(country.iso3);

      if (rec.sourceMode === "api") {
        els.apiStatusBadge.className = "badge badge--official";
        els.apiStatusBadge.textContent = "API en vivo · Banco Mundial";
        els.officialCutoff.textContent =
          "Dato descargado en vivo desde la API del Banco Mundial (corte WDI: " +
          rec.lastUpdated +
          ").";
      } else {
        els.apiStatusBadge.className = "badge badge--fallback";
        els.apiStatusBadge.textContent = "Respaldo local verificado";
        els.officialCutoff.textContent =
          "Respaldo local verificado descargado de la API del Banco Mundial (corte WDI: " +
          rec.lastUpdated +
          "). " +
          (rec.fallbackReason ? rec.fallbackReason + "." : "Pulsa «Consultar API» para actualizar en vivo.");
      }

      els.officialHistory.innerHTML = rec.series
        .map(function (pt) {
          return (
            '<div class="history-item">' +
            '<span class="history-item__year">' +
            pt.year +
            "</span>" +
            '<span class="history-item__val">' +
            formatPct(pt.value, 2) +
            "</span>" +
            "</div>"
          );
        })
        .join("");
    }

    function readInputs() {
      return {
        initial: Number(els.initialAmount.value),
        monthly: Number(els.monthlyContribution.value),
        nominalPct: Number(els.nominalRate.value),
        inflationPct: Number(els.inflationRate.value),
        years: Number(els.yearsInput.value)
      };
    }

    function renderInspector(result, year) {
      const country = COUNTRIES[state.countryIso];
      const sym = country.currencySymbol;
      const point =
        result.timeline.find(function (p) {
          return p.year === year;
        }) || result.timeline[result.timeline.length - 1];

      els.chartInspector.innerHTML =
        "<span><strong>Año " +
        point.year +
        "</strong></span>" +
        "<span>Aportado: <strong>" +
        formatMoney(point.contributed, sym) +
        "</strong></span>" +
        "<span>Nominal: <strong>" +
        formatMoney(point.nominal, sym) +
        "</strong></span>" +
        "<span>Real (hoy): <strong>" +
        formatMoney(point.real, sym) +
        "</strong></span>" +
        "<span>Brecha inflación: <strong>" +
        formatMoney(point.inflationGap, sym) +
        "</strong></span>";
    }

    function renderAll() {
      renderOfficialPanel();
      const params = readInputs();
      let result;
      try {
        result = simulateSavings(params);
        els.validationError.hidden = true;
        els.validationError.textContent = "";
      } catch (err) {
        els.validationError.hidden = false;
        els.validationError.textContent = err.message;
        return;
      }

      const country = COUNTRIES[state.countryIso];
      const sym = country.currencySymbol;
      const s = result.summary;

      els.yearsDisplay.textContent =
        params.years + (params.years === 1 ? " año" : " años");

      // KPIs
      els.kpiNominal.textContent = formatMoney(s.finalNominal, sym);
      els.kpiNominalSub.textContent =
        "Aportado: " +
        formatMoney(s.totalContributed, sym) +
        " · Ganancia nominal: " +
        formatMoney(s.nominalGain, sym);

      els.kpiReal.textContent = formatMoney(s.finalReal, sym);
      els.kpiRealSub.textContent =
        "Equivalente en moneda de hoy (índice precios: " +
        formatNumber(s.priceIndexFinal, 2) +
        "x)";

      els.kpiErosion.textContent = formatMoney(s.inflationGap, sym);
      els.kpiErosionSub.textContent =
        s.inflationGap >= 0
          ? formatPct(s.erosionPctOfNominal, 1) + " del saldo nominal es inflación acumulada"
          : "Con deflación, el poder adquisitivo supera al saldo nominal";

      els.kpiFisher.textContent = formatPct(result.fisher.exactPct, 2);
      els.kpiFisher.className =
        "kpi__value " + (result.fisher.exactPct >= 0 ? "is-positive" : "is-negative");
      els.kpiFisherSub.textContent =
        result.fisher.exactPct >= 0
          ? "Tu ahorro gana poder adquisitivo cada año"
          : "Tu ahorro pierde poder adquisitivo real cada año";

      // Fisher card
      els.fisherExactVal.textContent = formatPct(result.fisher.exactPct, 2);
      els.fisherApproxVal.textContent = formatPct(result.fisher.approxPct, 2);
      const diffPp = Math.abs(result.fisher.differencePp);
      els.fisherNote.textContent =
        "Diferencia entre aproximación simple y Fisher exacta: " +
        formatNumber(diffPp, 2) +
        " puntos porcentuales (crece cuando la inflación o el rendimiento son altos).";

      // Regla del 72
      if (result.rule72Nominal.mode === "double") {
        els.rule72NominalVal.textContent =
          formatNumber(result.rule72Nominal.approxYears, 1) +
          " años (exacto: " +
          formatNumber(result.rule72Nominal.exactYears, 1) +
          ")";
      } else if (result.rule72Nominal.mode === "halve") {
        els.rule72NominalVal.textContent =
          "Se reduce a la mitad en " +
          formatNumber(result.rule72Nominal.approxYears, 1) +
          " años";
      } else {
        els.rule72NominalVal.textContent = "No se duplica (tasa 0 %)";
      }

      if (result.rule72Real.mode === "double") {
        els.rule72RealLabel.textContent = "Duplicar poder adquisitivo real";
        els.rule72RealVal.textContent =
          formatNumber(result.rule72Real.approxYears, 1) +
          " años (exacto: " +
          formatNumber(result.rule72Real.exactYears, 1) +
          ")";
      } else if (result.rule72Real.mode === "halve") {
        els.rule72RealLabel.textContent = "Perder la mitad del poder real";
        els.rule72RealVal.textContent =
          formatNumber(result.rule72Real.approxYears, 1) +
          " años (exacto: " +
          formatNumber(result.rule72Real.exactYears, 1) +
          ")";
      } else {
        els.rule72RealLabel.textContent = "Poder adquisitivo real";
        els.rule72RealVal.textContent = "Sin crecimiento real (0 %)";
      }

      if (result.rule72CashHalf.mode === "halve") {
        els.rule72CashNote.textContent =
          "Efectivo sin invertir al " +
          formatPct(params.inflationPct, 2) +
          " de inflación: pierde la mitad de su poder de compra en ~" +
          formatNumber(result.rule72CashHalf.approxYears, 1) +
          " años (exacto: " +
          formatNumber(result.rule72CashHalf.exactYears, 1) +
          " años). En " +
          params.years +
          " años, 100 unidades pasan a valer " +
          formatNumber(s.purchasingPower100, 1) +
          " de hoy.";
      } else {
        els.rule72CashNote.textContent =
          "Con inflación menor o igual a 0 %, el efectivo sin invertir no pierde poder adquisitivo nominal.";
      }

      // Gráfico SVG
      const targetYear =
        state.inspectedYear !== null && state.inspectedYear <= params.years
          ? state.inspectedYear
          : params.years;

      els.growthChart.innerHTML = buildSvgChartMarkup(result.timeline, {
        currencySymbol: sym,
        activeYear: targetYear
      });
      renderInspector(result, targetYear);
      bindChartHits(result, sym);

      // Tabla comparativa (economía dolarizada vs monedas locales)
      renderComparisonTable(params);

      // Tabla anual
      els.yearlyTbody.innerHTML = result.timeline
        .map(function (pt) {
          return (
            "<tr>" +
            "<td>Año " + pt.year + "</td>" +
            '<td class="num">' + formatMoney(pt.contributed, sym) + "</td>" +
            '<td class="num">' + formatMoney(pt.nominal, sym) + "</td>" +
            '<td class="num">' + formatNumber(pt.priceIndex, 3) + "x</td>" +
            '<td class="num">' + formatMoney(pt.real, sym) + "</td>" +
            '<td class="num">' + formatMoney(pt.inflationGap, sym) + "</td>" +
            "</tr>"
          );
        })
        .join("");
    }

    function bindChartHits(result, sym) {
      const hitNodes = els.growthChart.querySelectorAll(".chart-hit");
      hitNodes.forEach(function (node) {
        const yr = Number(node.getAttribute("data-year"));
        function selectYear(restoreFocus) {
          if (state.inspectedYear !== yr) {
            state.inspectedYear = yr;
            els.growthChart.innerHTML = buildSvgChartMarkup(result.timeline, {
              currencySymbol: sym,
              activeYear: yr
            });
            renderInspector(result, yr);
            bindChartHits(result, sym);
            if (restoreFocus) {
              const target = els.growthChart.querySelector('.chart-hit[data-year="' + yr + '"]');
              if (target) target.focus();
            }
          }
        }
        node.addEventListener("mouseenter", function () {
          selectYear(false);
        });
        node.addEventListener("click", function () {
          selectYear(false);
        });
        node.addEventListener("focus", function () {
          selectYear(true);
        });
      });
    }

    function renderComparisonTable(params) {
      els.compareNominalEcho.textContent = formatPct(params.nominalPct, 2);
      els.compareYearsEcho.textContent = String(params.years);

      els.comparisonTbody.innerHTML = COUNTRY_ORDER.map(function (iso) {
        const c = COUNTRIES[iso];
        const rec = state.records[iso];
        const inf = state.compareMode === "avg5" ? rec.avg5 : rec.latest.value;
        const periodLabel =
          state.compareMode === "avg5" ? "Prom. " + rec.avg5Range : String(rec.latest.year);
        const sim = simulateSavings({
          initial: params.initial,
          monthly: params.monthly,
          nominalPct: params.nominalPct,
          inflationPct: inf,
          years: params.years
        });
        const isSelected = iso === state.countryIso;
        const pillClass = c.dollarized ? "regime-pill--usd" : "regime-pill--local";
        const sourceTag = rec.sourceMode === "api" ? "API BM" : "Respaldo BM";

        return (
          '<tr class="' +
          (isSelected ? "is-selected" : "") +
          '" data-country="' +
          iso +
          '" tabindex="0" role="button" aria-label="Seleccionar ' +
          c.name +
          '" style="cursor:pointer;">' +
          "<td>" + c.name + "</td>" +
          '<td><span class="regime-pill ' + pillClass + '">' + c.regime + "</span></td>" +
          '<td class="num">' + formatPct(inf, 2) + "</td>" +
          '<td class="num">' + formatPct(sim.fisher.exactPct, 2) + "</td>" +
          '<td class="num">' + formatMoney(sim.summary.finalReal, c.currencySymbol) + "</td>" +
          '<td class="num">' + formatNumber(sim.summary.purchasingPower100, 1) + " / 100</td>" +
          "<td>" + periodLabel + " · " + sourceTag + "</td>" +
          "</tr>"
        );
      }).join("");

      els.comparisonTbody.querySelectorAll("tr[data-country]").forEach(function (row) {
        function pickCountry() {
          const iso = row.getAttribute("data-country");
          if (iso && COUNTRIES[iso]) {
            els.countrySelect.value = iso;
            handleCountryChange(iso);
          }
        }
        row.addEventListener("click", pickCountry);
        row.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            pickCountry();
          }
        });
      });
    }

    async function handleCountryChange(iso3) {
      state.countryIso = iso3;
      if (state.inflationMode === "custom") {
        state.inflationMode = "latest";
      }
      syncInflationInputFromCountry();
      renderAll();

      await fetchWorldBankCountry(iso3, false);
      if (state.countryIso === iso3) {
        syncInflationInputFromCountry();
        renderAll();
      }
    }

    // Eventos UI
    els.countrySelect.addEventListener("change", function () {
      handleCountryChange(els.countrySelect.value);
    });

    els.refreshApiBtn.addEventListener("click", async function () {
      await fetchWorldBankCountry(state.countryIso, true);
      if (state.inflationMode !== "custom") {
        syncInflationInputFromCountry();
      }
      renderAll();
    });

    els.applyLatestBtn.addEventListener("click", function () {
      state.inflationMode = "latest";
      syncInflationInputFromCountry();
      renderAll();
    });

    els.applyAvgBtn.addEventListener("click", function () {
      state.inflationMode = "avg5";
      syncInflationInputFromCountry();
      renderAll();
    });

    els.inflationRate.addEventListener("input", function () {
      state.inflationMode = "custom";
      syncInflationInputFromCountry();
      renderAll();
    });

    [els.initialAmount, els.monthlyContribution, els.nominalRate].forEach(function (input) {
      input.addEventListener("input", renderAll);
    });

    els.yearsRange.addEventListener("input", function () {
      els.yearsInput.value = els.yearsRange.value;
      state.inspectedYear = null;
      renderAll();
    });

    els.yearsInput.addEventListener("input", function () {
      const val = Number(els.yearsInput.value);
      if (Number.isFinite(val) && val >= 1 && val <= 50) {
        els.yearsRange.value = String(Math.round(val));
      }
      state.inspectedYear = null;
      renderAll();
    });

    els.resetExampleBtn.addEventListener("click", function () {
      els.initialAmount.value = String(DEFAULT_EXAMPLE_INPUTS.initial);
      els.monthlyContribution.value = String(DEFAULT_EXAMPLE_INPUTS.monthly);
      els.nominalRate.value = String(DEFAULT_EXAMPLE_INPUTS.nominalPct);
      els.yearsInput.value = String(DEFAULT_EXAMPLE_INPUTS.years);
      els.yearsRange.value = String(DEFAULT_EXAMPLE_INPUTS.years);
      state.inflationMode = "latest";
      state.inspectedYear = null;
      syncInflationInputFromCountry();
      renderAll();
    });

    els.compareModeLatest.addEventListener("click", function () {
      state.compareMode = "latest";
      els.compareModeLatest.className = "btn btn--primary btn--sm";
      els.compareModeLatest.setAttribute("aria-pressed", "true");
      els.compareModeAvg5.className = "btn btn--secondary btn--sm";
      els.compareModeAvg5.setAttribute("aria-pressed", "false");
      renderAll();
    });

    els.compareModeAvg5.addEventListener("click", function () {
      state.compareMode = "avg5";
      els.compareModeAvg5.className = "btn btn--primary btn--sm";
      els.compareModeAvg5.setAttribute("aria-pressed", "true");
      els.compareModeLatest.className = "btn btn--secondary btn--sm";
      els.compareModeLatest.setAttribute("aria-pressed", "false");
      renderAll();
    });

    // Arranque inicial: render inmediato con respaldo verificado + consulta en vivo para Ecuador
    syncInflationInputFromCountry();
    renderAll();
    fetchWorldBankCountry(state.countryIso, false).then(function () {
      syncInflationInputFromCountry();
      renderAll();
    });
  }

  return {
    WORLD_BANK_INDICATOR: WORLD_BANK_INDICATOR,
    WORLD_BANK_PORTAL_URL: WORLD_BANK_PORTAL_URL,
    COUNTRIES: COUNTRIES,
    COUNTRY_ORDER: COUNTRY_ORDER,
    DEFAULT_EXAMPLE_INPUTS: DEFAULT_EXAMPLE_INPUTS,
    buildWorldBankApiUrl: buildWorldBankApiUrl,
    fisherRealRate: fisherRealRate,
    ruleOf72: ruleOf72,
    purchasingPowerOf100: purchasingPowerOf100,
    simulateSavings: simulateSavings,
    summarizeSeries: summarizeSeries,
    parseWorldBankResponse: parseWorldBankResponse,
    getFallbackCountryRecord: getFallbackCountryRecord,
    computeNiceMax: computeNiceMax,
    buildSvgChartMarkup: buildSvgChartMarkup,
    initApp: initApp
  };
});
