// Aplicación Interactiva: Analítica Visual de las VFT en Málaga
// Autor: Francisco Javier Luque Borrego (UOC - Visualización de Datos)

(function () {
  const DATA = window.MALAGA_DATA;
  if (!DATA) {
    console.error("No se pudo cargar MALAGA_DATA.");
    return;
  }

  // Paleta accesible Okabe-Ito
  const COLORS = {
    mega: "#D55E00",   // Megatenedor (20+)
    gestor: "#E69F00", // Gestor Profesional (5-19)
    peq: "#0072B2",    // Pequeño Inversor (2-4)
    part: "#94A3B8"    // Particular (1)
  };

  const fmtInt = (n) => Number(n).toLocaleString("es-ES");
  const fmtDec = (n, d = 1) =>
    Number(n).toLocaleString("es-ES", {
      minimumFractionDigits: d,
      maximumFractionDigits: d
    });

  let selectedDistrict = "ALL";
  let selectedTier = "all";
  let selectedMetric = "ivt";

  // Poblar selector de distritos
  const distSelect = document.getElementById("selectDistrictFilter");
  const sortedDistricts = [...DATA.districts].sort((a, b) =>
    a.distrito.localeCompare(b.distrito, "es")
  );
  sortedDistricts.forEach((d) => {
    const opt = document.createElement("option");
    opt.value = d.distrito;
    opt.textContent = `${d.distrito} (${fmtInt(d.vft)} VFT · IVT ${fmtDec(d.ivt)})`;
    distSelect.appendChild(opt);
  });

  // Botón de Alto Contraste (Accesibilidad)
  const btnContrast = document.getElementById("btnContrast");
  btnContrast.addEventListener("click", () => {
    const active = document.body.classList.toggle("high-contrast");
    btnContrast.setAttribute("aria-pressed", String(active));
  });

  // =========================================================================
  // ACTO 1: ECharts Slow Reveal (3 pasos narrativos)
  // =========================================================================
  const chartAct1 = echarts.init(document.getElementById("chartAct1"));
  const act1Title = document.getElementById("act1ChartTitle");
  const act1Sub = document.getElementById("act1ChartSub");
  const act1Ann = document.getElementById("act1Annotation");

  function renderAct1Step(step) {
    if (step === 1) {
      act1Title.textContent =
        "El 11,3% de los propietarios (Grandes Tenedores, 5+ pisos) controla el 53,5% de las viviendas";
      act1Sub.textContent =
        "Comparativa al 100% entre propietarios únicos (n = 2.540) y viviendas completas operadas (n = 6.086).";
      act1Ann.innerHTML =
        "<strong>Lectura clave:</strong> Mientras 1.714 particulares representan el <strong>67,5%</strong> de los anfitriones pero apenas el <strong>28,2%</strong> de las viviendas, solo <strong>56 megatenedores (20+ pisos, el 2,2% de propietarios)</strong> acaparan <strong>2.003 viviendas (32,9%)</strong>.";

      const cats = [
        "% de Viviendas VFT\n(6.086 pisos)",
        "% de Propietarios\n(2.540 anfitriones)"
      ];

      chartAct1.setOption(
        {
          tooltip: {
            trigger: "axis",
            axisPointer: { type: "shadow" },
            formatter: (params) => {
              let html = `<strong>${params[0].name.replace("\n", " ")}</strong><br/>`;
              params.forEach((p) => {
                html += `${p.marker} ${p.seriesName}: <strong>${fmtDec(p.value)}%</strong><br/>`;
              });
              return html;
            }
          },
          legend: { top: 0 },
          grid: { left: 155, right: 35, top: 50, bottom: 35 },
          xAxis: {
            type: "value",
            max: 100,
            axisLabel: { formatter: "{value}%" }
          },
          yAxis: {
            type: "category",
            data: cats,
            axisLabel: { fontWeight: "600", fontSize: 12 }
          },
          series: [
            {
              name: "Megatenedor / Fondo (20+ viv.)",
              type: "bar",
              stack: "total",
              barWidth: 54,
              itemStyle: { color: COLORS.mega },
              label: { show: true, formatter: (p) => (p.value > 5 ? `${fmtDec(p.value)}%` : ""), color: "#FFF", fontWeight: "bold" },
              data: [32.9, 2.2]
            },
            {
              name: "Gestor Profesional (5-19 viv.)",
              type: "bar",
              stack: "total",
              itemStyle: { color: COLORS.gestor },
              label: { show: true, formatter: (p) => (p.value > 5 ? `${fmtDec(p.value)}%` : ""), color: "#0F172A", fontWeight: "bold" },
              data: [20.6, 9.1]
            },
            {
              name: "Pequeño Inversor (2-4 viv.)",
              type: "bar",
              stack: "total",
              itemStyle: { color: COLORS.peq },
              label: { show: true, formatter: "{c}%", color: "#FFF", fontWeight: "bold" },
              data: [18.4, 21.2]
            },
            {
              name: "Particular (1 viv.)",
              type: "bar",
              stack: "total",
              itemStyle: { color: COLORS.part },
              label: { show: true, formatter: "{c}%", color: "#0F172A", fontWeight: "bold" },
              data: [28.2, 67.5]
            }
          ]
        },
        true
      );
    } else if (step === 2) {
      act1Title.textContent =
        "El salto pospandemia: los Grandes Tenedores pasan del 25% de las entradas en 2016 a más del 62% en 2026";
      act1Sub.textContent =
        "Volumen anual de viviendas incorporadas según año de primera reseña (barras apiladas) y cuota de Grandes Tenedores 5+ (línea).";
      act1Ann.innerHTML =
        "<strong>Evolución temporal:</strong> Hasta 2016 predominaban particulares y pequeños propietarios. A partir de 2020-2021 se dispara la entrada de carteras profesionales, consolidando en 2024-2026 un mercado dominado por operadores de gran escala.";

      const years = DATA.temporal.map((d) => String(d.year));
      chartAct1.setOption(
        {
          tooltip: { trigger: "axis" },
          legend: { top: 0 },
          grid: { left: 55, right: 60, top: 52, bottom: 35 },
          xAxis: { type: "category", data: years },
          yAxis: [
            { type: "value", name: "Nuevas VFT" },
            {
              type: "value",
              name: "% Gran Tenedor",
              max: 100,
              axisLabel: { formatter: "{value}%" }
            }
          ],
          series: [
            {
              name: "Megatenedor (20+)",
              type: "bar",
              stack: "yr",
              itemStyle: { color: COLORS.mega },
              data: DATA.temporal.map((d) => d.mega)
            },
            {
              name: "Gestor Prof. (5-19)",
              type: "bar",
              stack: "yr",
              itemStyle: { color: COLORS.gestor },
              data: DATA.temporal.map((d) => d.gestor)
            },
            {
              name: "Pequeño Inv. (2-4)",
              type: "bar",
              stack: "yr",
              itemStyle: { color: COLORS.peq },
              data: DATA.temporal.map((d) => d.pequeno)
            },
            {
              name: "Particular (1)",
              type: "bar",
              stack: "yr",
              itemStyle: { color: COLORS.part },
              data: DATA.temporal.map((d) => d.particular)
            },
            {
              name: "% Cuota Gran Tenedor (5+)",
              type: "line",
              yAxisIndex: 1,
              smooth: true,
              symbolSize: 8,
              lineStyle: { width: 3, color: "#0F172A" },
              itemStyle: { color: "#0F172A" },
              data: DATA.temporal.map((d) => d.pct_gt)
            }
          ]
        },
        true
      );
    } else {
      act1Title.textContent =
        "La profesionalización encarece la oferta: los megatenedores fijan un precio mediano un 20,4% superior al particular";
      act1Sub.textContent =
        "Precio mediano por noche (€) según el tramo de cartera del propietario en Málaga.";
      act1Ann.innerHTML =
        "<strong>Tensión inflacionaria:</strong> Los fondos y gestoras con 20 o más viviendas operan con sistemas dinámicos de precios (<em>Revenue Management</em>), situando la mediana en <strong>183,0 €/noche</strong> frente a los 148–152 €/noche de pequeños propietarios y particulares.";

      const tiers = DATA.meta.tiers;
      chartAct1.setOption(
        {
          tooltip: {
            trigger: "axis",
            axisPointer: { type: "shadow" },
            formatter: (p) => {
              const item = tiers[p[0].dataIndex];
              return `<strong>${item.label}</strong><br/>Precio mediano: <strong>${fmtDec(item.precio_med)} €/noche</strong><br/>Viviendas: ${fmtInt(item.vft)} (${fmtInt(item.plazas)} plazas)`;
            }
          },
          grid: { left: 230, right: 50, top: 30, bottom: 35 },
          xAxis: {
            type: "value",
            name: "€ / noche (Mediana)",
            max: 210
          },
          yAxis: {
            type: "category",
            inverse: true,
            data: tiers.map((t) => t.label),
            axisLabel: { fontWeight: "600" }
          },
          series: [
            {
              type: "bar",
              barWidth: 38,
              data: [
                { value: 183.0, itemStyle: { color: COLORS.mega } },
                { value: 156.3, itemStyle: { color: COLORS.gestor } },
                { value: 148.4, itemStyle: { color: COLORS.peq } },
                { value: 152.0, itemStyle: { color: COLORS.part } }
              ],
              label: {
                show: true,
                position: "right",
                formatter: (p) => `${fmtDec(p.value)} €`,
                fontWeight: "bold"
              }
            }
          ]
        },
        true
      );
    }
  }

  document.querySelectorAll(".step-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".step-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderAct1Step(Number(btn.dataset.step));
    });
  });
  renderAct1Step(1);

  // =========================================================================
  // ACTO 2: Mapa de Doble Capa en Leaflet (Polígonos INE + 6.086 Puntos Canvas)
  // =========================================================================
  const map = L.map("malagaMap", {
    preferCanvas: true,
    scrollWheelZoom: false
  }).setView([36.722, -4.425], 12);

  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> | Datos: Inside Airbnb &amp; INE',
    maxZoom: 19
  }).addTo(map);

  const canvasRenderer = L.canvas({ padding: 0.4 });
  let geojsonLayer = null;
  let pointsLayerGroup = L.layerGroup().addTo(map);
  const miniDonut = echarts.init(document.getElementById("miniDonutDistrict"));

  // Escala cromática secuencial accesible (Azul claro -> Púrpura oscuro) para el fondo INE
  function getChoroplethColor(metric, val) {
    let t = 0;
    if (metric === "ivt") {
      t = (val - 12) / (95 - 12);
    } else if (metric === "pobreza") {
      t = (val - 6.8) / (16.4 - 6.8);
    } else if (metric === "renta") {
      // Invertido: menor renta = tono más intenso de vulnerabilidad
      t = 1 - (val - 12290) / (22048 - 12290);
    } else if (metric === "dias_renta") {
      t = (val - 2.1) / (6.8 - 2.1);
    }
    t = Math.max(0, Math.min(1, t));
    // Interpolación suave entre #EFF6FF (baja tensión) y #312E81 (máxima vulnerabilidad)
    const r = Math.round(235 - t * 186);
    const g = Math.round(242 - t * 196);
    const b = Math.round(255 - t * 126);
    return `rgb(${r}, ${g}, ${b})`;
  }

  function renderLegend() {
    const labels = {
      ivt: ["Índice Vulnerabilidad Turística", "12,5 (Bajo)", "94,1 (Crítico)"],
      pobreza: ["Población con ingresos muy bajos", "6,8%", "16,4%"],
      renta: ["Vulnerabilidad por Renta Media", "22.048 € (Alta)", "12.290 € (Baja)"],
      dias_renta: ["Esfuerzo local por 1 noche VFT", "2,1 días", "6,8 días"]
    };
    const [title, minL, maxL] = labels[selectedMetric];
    document.getElementById("mapLegend").innerHTML = `
      <div class="legend-title">Puntos: Cartera del propietario</div>
      <div class="legend-row"><span class="dot-swatch" style="background:${COLORS.mega}"></span> Megatenedor (20+ pisos)</div>
      <div class="legend-row"><span class="dot-swatch" style="background:${COLORS.gestor}"></span> Gestor Prof. (5–19 pisos)</div>
      <div class="legend-row"><span class="dot-swatch" style="background:${COLORS.peq}"></span> Pequeño Inv. (2–4 pisos)</div>
      <div class="legend-row"><span class="dot-swatch" style="background:${COLORS.part}"></span> Particular (1 piso)</div>
      <hr style="margin:7px 0;border:none;border-top:1px solid #E2E8F0"/>
      <div class="legend-title">Fondo INE: ${title}</div>
      <div class="grad-bar" style="background:linear-gradient(90deg, rgb(235,242,255), rgb(49,46,129))"></div>
      <div class="grad-labels"><span>${minL}</span><span>${maxL}</span></div>
    `;
  }

  function drawChoropleth() {
    if (geojsonLayer) {
      map.removeLayer(geojsonLayer);
    }
    geojsonLayer = L.geoJSON(DATA.geojson, {
      style: (feature) => {
        const d = feature.properties;
        const isSel = selectedDistrict === d.distrito;
        return {
          fillColor: getChoroplethColor(selectedMetric, d[selectedMetric]),
          weight: isSel ? 3 : 1.5,
          opacity: 1,
          color: isSel ? "#D55E00" : "#334155",
          fillOpacity: selectedDistrict === "ALL" || isSel ? 0.34 : 0.12
        };
      },
      onEachFeature: (feature, layer) => {
        const d = feature.properties;
        layer.bindTooltip(
          `<strong>Distrito: ${d.distrito}</strong><br/>` +
            `VFT activas: <strong>${fmtInt(d.vft)}</strong> (${fmtDec(d.pct_gt)}% Gran Tenedor)<br/>` +
            `Renta media: <strong>${fmtInt(d.renta)} €</strong> | Ingresos muy bajos (&lt;40% mediana): <strong>${fmtDec(d.pobreza)}%</strong><br/>` +
            `Índice Vulnerabilidad: <strong>${fmtDec(d.ivt)} / 100</strong>`,
          { sticky: true }
        );
        layer.on("click", () => {
          selectDistrict(d.distrito, true);
        });
      }
    }).addTo(map);
    geojsonLayer.bringToBack();
    renderLegend();
  }

  function tierColor(code) {
    if (code === 4) return COLORS.mega;
    if (code === 3) return COLORS.gestor;
    if (code === 2) return COLORS.peq;
    return COLORS.part;
  }

  function tierName(code) {
    if (code === 4) return "Megatenedor (20+ viv.)";
    if (code === 3) return "Gestor Profesional (5-19 viv.)";
    if (code === 2) return "Pequeño Inversor (2-4 viv.)";
    return "Particular (1 viv.)";
  }

  function drawPoints() {
    pointsLayerGroup.clearLayers();
    const filtered = DATA.listings.filter((item) => {
      if (selectedDistrict !== "ALL" && item.d !== selectedDistrict) return false;
      if (selectedTier === "4") return item.t === 4;
      if (selectedTier === "gt") return item.t === 4 || item.t === 3;
      if (selectedTier === "2") return item.t === 2;
      if (selectedTier === "1") return item.t === 1;
      return true;
    });

    filtered.forEach((pt) => {
      const marker = L.circleMarker([pt.lat, pt.lon], {
        renderer: canvasRenderer,
        radius: selectedDistrict === "ALL" ? (pt.t === 4 ? 3.3 : 2.5) : 4.5,
        fillColor: tierColor(pt.t),
        color: "#FFFFFF",
        weight: 0.4,
        fillOpacity: pt.t >= 3 ? 0.85 : 0.65
      });

      marker.bindPopup(
        `<strong>${pt.d}</strong> · ID #${pt.id}<br/>` +
          `Perfil: <strong style="color:${tierColor(pt.t)}">${tierName(pt.t)}</strong> (${pt.hc} anuncios)<br/>` +
          `Precio: <strong>${fmtDec(pt.p)} €/noche</strong> · Plazas: <strong>${pt.a}</strong><br/>` +
          `Esfuerzo local: <strong>${fmtDec(pt.dr, 1)} días</strong> de renta vecinal por 1 noche`
      );
      pointsLayerGroup.addLayer(marker);
    });
  }

  function updateSidePanel() {
    if (selectedDistrict === "ALL") {
      document.getElementById("panelScopeTag").textContent = "VISIÓN GLOBAL · 11 DISTRITOS";
      document.getElementById("panelTitle").textContent = "Málaga (Ciudad completa)";
      document.getElementById("panelNarrative").textContent =
        "El 71,8% de las viviendas turísticas de Málaga pertenece a multipropietarios. Haz clic en un distrito (ej. Palma-Palmilla o Carretera de Cádiz) para explorar su tensión residencial.";
      document.getElementById("pVft").textContent = "6.086";
      document.getElementById("pPlazas").textContent = "25.837";
      document.getElementById("pPctGt").textContent = "53,5%";
      document.getElementById("pPctMega").textContent = "32,9%";
      document.getElementById("pRenta").textContent = "16.128 €*";
      document.getElementById("pPobreza").textContent = "11,7%*";
      document.getElementById("pPrecio").textContent = "160,7 €";
      document.getElementById("pDiasRenta").textContent = "2,9 días";
      document.getElementById("panelFootnote").textContent =
        "*Promedio simple de los 11 distritos oficiales del INE.";

      miniDonut.setOption({
        tooltip: { trigger: "item", formatter: "{b}: <strong>{c}</strong> ({d}%)" },
        series: [
          {
            type: "pie",
            radius: ["45%", "72%"],
            label: { fontSize: 11 },
            data: [
              { value: 2003, name: "Megatenedor (20+)", itemStyle: { color: COLORS.mega } },
              { value: 1251, name: "Gestor (5-19)", itemStyle: { color: COLORS.gestor } },
              { value: 1118, name: "Peq. Inv. (2-4)", itemStyle: { color: COLORS.peq } },
              { value: 1714, name: "Particular (1)", itemStyle: { color: COLORS.part } }
            ]
          }
        ]
      });
    } else {
      const d = DATA.districts.find((x) => x.distrito === selectedDistrict);
      if (!d) return;
      document.getElementById("panelScopeTag").textContent = `DISTRITO SELECCIONADO · IVT ${fmtDec(d.ivt)}/100`;
      document.getElementById("panelTitle").textContent = d.distrito;
      document.getElementById("panelNarrative").textContent =
        `En ${d.distrito}, el ${fmtDec(d.pct_prof)}% de la oferta está profesionalizada. Pagar 1 noche mediana (${fmtDec(d.precio_med)} €) exige ${fmtDec(d.dias_renta, 1)} días de renta neta de un vecino del barrio.`;
      document.getElementById("pVft").textContent = fmtInt(d.vft);
      document.getElementById("pPlazas").textContent = fmtInt(d.plazas);
      document.getElementById("pPctGt").textContent = `${fmtDec(d.pct_gt)}%`;
      document.getElementById("pPctMega").textContent = `${fmtDec(d.pct_mega)}%`;
      document.getElementById("pRenta").textContent = `${fmtInt(d.renta)} €`;
      document.getElementById("pPobreza").textContent = `${fmtDec(d.pobreza)}%`;
      document.getElementById("pPrecio").textContent = `${fmtDec(d.precio_med)} €`;
      document.getElementById("pDiasRenta").textContent = `${fmtDec(d.dias_renta, 1)} días`;
      document.getElementById("panelFootnote").textContent =
        `Origen ingresos INE en ${d.distrito}: ${fmtDec(d.salarios)}% salarios, ${fmtDec(d.pensiones)}% pensiones y ${fmtDec(d.otros_cap)}% capital/otros.`;

      const gestor5_19 = Math.max(0, d.vft_gt - d.vft_mega);
      miniDonut.setOption({
        tooltip: { trigger: "item", formatter: "{b}: <strong>{c}</strong> ({d}%)" },
        series: [
          {
            type: "pie",
            radius: ["45%", "72%"],
            label: { fontSize: 11 },
            data: [
              { value: d.vft_mega, name: "Megatenedor (20+)", itemStyle: { color: COLORS.mega } },
              { value: gestor5_19, name: "Gestor (5-19)", itemStyle: { color: COLORS.gestor } },
              { value: d.vft_peq, name: "Peq. Inv. (2-4)", itemStyle: { color: COLORS.peq } },
              { value: d.vft_part, name: "Particular (1)", itemStyle: { color: COLORS.part } }
            ]
          }
        ]
      });
    }
  }

  function selectDistrict(distName, zoomTo = true) {
    selectedDistrict = distName;
    distSelect.value = distName;
    drawChoropleth();
    drawPoints();
    updateSidePanel();
    highlightDistrictInCharts();

    if (zoomTo) {
      if (distName === "ALL") {
        map.setView([36.722, -4.425], 12);
      } else {
        const d = DATA.districts.find((x) => x.distrito === distName);
        if (d) map.setView([d.lat, d.lon], 14);
      }
    }
  }

  document.getElementById("selectChoropleth").addEventListener("change", (e) => {
    selectedMetric = e.target.value;
    drawChoropleth();
  });

  document.getElementById("selectTierFilter").addEventListener("change", (e) => {
    selectedTier = e.target.value;
    drawPoints();
  });

  distSelect.addEventListener("change", (e) => {
    selectDistrict(e.target.value, true);
  });

  document.getElementById("btnResetMap").addEventListener("click", () => {
    selectedTier = "all";
    document.getElementById("selectTierFilter").value = "all";
    selectDistrict("ALL", true);
  });

  // =========================================================================
  // ACTO 3: Scatter Plot Cuadrantes + Ranking Índice Vulnerabilidad Turística
  // =========================================================================
  const chartScatter = echarts.init(document.getElementById("chartScatter"));
  const chartVuln = echarts.init(document.getElementById("chartVulnerability"));

  function renderAct3Charts() {
    const scatterData = DATA.districts.map((d) => {
      const isAlert = d.pobreza >= 11.8 && d.pct_gt >= 35.1;
      const isSelected = selectedDistrict === d.distrito;
      return {
        name: d.distrito,
        value: [d.pobreza, d.pct_gt, d.plazas, d.renta, d.ivt],
        symbolSize: Math.max(14, Math.min(54, Math.sqrt(d.plazas) * 0.42)),
        itemStyle: {
          color: isAlert ? COLORS.mega : COLORS.peq,
          opacity: selectedDistrict === "ALL" || isSelected ? 0.88 : 0.3,
          borderColor: isSelected ? "#000000" : "#FFFFFF",
          borderWidth: isSelected ? 3 : 1.5
        }
      };
    });

    chartScatter.setOption({
      tooltip: {
        formatter: (p) => {
          const [pob, gt, plz, rnt, ivt] = p.value;
          return `<strong>${p.name}</strong><br/>` +
            `Riesgo de pobreza: <strong>${fmtDec(pob)}%</strong><br/>` +
            `Cuota Gran Tenedor: <strong>${fmtDec(gt)}%</strong><br/>` +
            `Plazas extraídas: <strong>${fmtInt(plz)}</strong><br/>` +
            `Renta media: <strong>${fmtInt(rnt)} €</strong> · IVT: <strong>${fmtDec(ivt)}</strong>`;
        }
      },
      grid: { left: 58, right: 32, top: 30, bottom: 48 },
      xAxis: {
        type: "value",
        name: "% Población con ingresos muy bajos (riesgo de pobreza)",
        nameLocation: "middle",
        nameGap: 30,
        min: 5,
        max: 18
      },
      yAxis: {
        type: "value",
        name: "% Cuota Gran Tenedor (5+)",
        min: 10,
        max: 68
      },
      series: [
        {
          type: "scatter",
          data: scatterData,
          label: {
            show: true,
            position: "top",
            formatter: "{b}",
            fontSize: 11,
            fontWeight: "600",
            color: "#1E293B"
          },
          markLine: {
            silent: true,
            symbol: "none",
            lineStyle: { type: "dashed", color: "#64748B" },
            data: [
              { xAxis: 11.8, name: "Mediana Pobreza" },
              { yAxis: 35.1, name: "Mediana Gran Tenedor" }
            ]
          },
          markArea: {
            silent: true,
            itemStyle: { color: "rgba(213, 94, 0, 0.07)" },
            data: [
              [
                { name: "CUADRANTE DE ALERTA SOCIAL", xAxis: 11.8, yAxis: 35.1 },
                { xAxis: 18, yAxis: 68 }
              ]
            ]
          }
        }
      ]
    });

    const ranked = [...DATA.districts].sort((a, b) => a.ivt - b.ivt);
    chartVuln.setOption({
      tooltip: {
        trigger: "axis",
        axisPointer: { type: "shadow" },
        formatter: (params) => {
          const d = ranked[params[0].dataIndex];
          return `<strong>${d.distrito}</strong><br/>` +
            `Índice Vulnerabilidad Turística: <strong>${fmtDec(d.ivt)} / 100</strong><br/>` +
            `Esfuerzo local por 1 noche VFT: <strong>${fmtDec(d.dias_renta, 1)} días de renta</strong><br/>` +
            `Gran Tenedor: ${fmtDec(d.pct_gt)}% | Pobreza: ${fmtDec(d.pobreza)}%`;
        }
      },
      grid: { left: 145, right: 45, top: 20, bottom: 35 },
      xAxis: { type: "value", max: 105, name: "Puntos (0-100)" },
      yAxis: {
        type: "category",
        data: ranked.map((d) => d.distrito),
        axisLabel: { fontWeight: "600", fontSize: 11 }
      },
      series: [
        {
          type: "bar",
          barWidth: 20,
          data: ranked.map((d) => ({
            value: d.ivt,
            itemStyle: {
              color: d.ivt >= 70 ? COLORS.mega : d.ivt >= 48 ? COLORS.gestor : COLORS.peq,
              opacity: selectedDistrict === "ALL" || selectedDistrict === d.distrito ? 1 : 0.35
            }
          })),
          label: {
            show: true,
            position: "right",
            formatter: (p) => fmtDec(p.value),
            fontWeight: "bold"
          }
        }
      ]
    });
  }

  chartScatter.on("click", (params) => {
    if (params.name) {
      selectDistrict(params.name, true);
      document.getElementById("acto2").scrollIntoView({ behavior: "smooth" });
    }
  });

  chartVuln.on("click", (params) => {
    if (params.name) {
      selectDistrict(params.name, true);
    }
  });

  // =========================================================================
  // ACTO 4: Estructura Social e Ingresos (Salarios vs. Pensiones vs. Capital)
  // =========================================================================
  const chartIncome = echarts.init(document.getElementById("chartIncome"));

  function renderAct4Chart() {
    const byVft = [...DATA.districts].sort((a, b) => a.vft - b.vft);
    chartIncome.setOption({
      tooltip: {
        trigger: "axis",
        axisPointer: { type: "shadow" },
        formatter: (params) => {
          const d = byVft[params[0].dataIndex];
          return `<strong>${d.distrito}</strong> (${fmtInt(d.vft)} VFT activas)<br/>` +
            `Salarios: <strong>${fmtDec(d.salarios)}%</strong><br/>` +
            `Pensiones: <strong>${fmtDec(d.pensiones)}%</strong><br/>` +
            `Rentas capital / empresariales / otros: <strong>${fmtDec(d.otros_cap)}%</strong>`;
        }
      },
      legend: { top: 0 },
      grid: { left: 175, right: 40, top: 45, bottom: 35 },
      xAxis: {
        type: "value",
        max: 100,
        axisLabel: { formatter: "{value}%" }
      },
      yAxis: {
        type: "category",
        data: byVft.map((d) => `${d.distrito} (${fmtInt(d.vft)} VFT)`),
        axisLabel: { fontWeight: "600", fontSize: 11 }
      },
      series: [
        {
          name: "Salarios (Población asalariada)",
          type: "bar",
          stack: "inc",
          itemStyle: { color: COLORS.peq },
          label: { show: true, formatter: "{c}%", color: "#FFF", fontSize: 10 },
          data: byVft.map((d) => d.salarios)
        },
        {
          name: "Pensiones",
          type: "bar",
          stack: "inc",
          itemStyle: { color: COLORS.part },
          label: { show: true, formatter: "{c}%", color: "#0F172A", fontSize: 10 },
          data: byVft.map((d) => d.pensiones)
        },
        {
          name: "Rentas de capital, alquileres, empresariales y otros",
          type: "bar",
          stack: "inc",
          itemStyle: { color: COLORS.mega },
          label: { show: true, formatter: "{c}%", color: "#FFF", fontWeight: "bold", fontSize: 10 },
          data: byVft.map((d) => d.otros_cap)
        }
      ]
    });
  }

  function highlightDistrictInCharts() {
    renderAct3Charts();
  }

  // Inicialización completa
  drawChoropleth();
  drawPoints();
  updateSidePanel();
  renderAct3Charts();
  renderAct4Chart();

  window.addEventListener("resize", () => {
    chartAct1.resize();
    miniDonut.resize();
    chartScatter.resize();
    chartVuln.resize();
    chartIncome.resize();
  });
})();
