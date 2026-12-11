import type { EChartsCoreOption } from 'echarts/core';
import type { BarisRingkas } from '../analytics/agregasi';
import { KATEGORI, TEKS, TEMA, WARNA, fmtAngka } from './warna';

type Fmt = (n: number) => string;

const tooltipDasar = { backgroundColor: '#fff', borderColor: TEKS.grid, textStyle: { color: TEKS.utama, fontSize: 12 }, extraCssText: 'box-shadow:0 6px 18px rgba(31,52,96,.12);border-radius:8px;' };
const legenda = { top: 0, left: 0, icon: 'roundRect', itemWidth: 12, itemHeight: 12, textStyle: { color: TEKS.utama } };
const sumbuKat = (data: string[]) => ({ type: 'category', data, axisTick: { show: false }, axisLine: { lineStyle: { color: TEKS.grid } }, axisLabel: { color: TEKS.kedua, fontSize: 11 } });
const sumbuNilai = (fmt?: Fmt, ekstra: object = {}) => ({ type: 'value', splitLine: { lineStyle: { color: TEKS.grid, type: 'dashed' } }, axisLabel: { color: TEKS.kedua, fontSize: 11, formatter: fmt }, ...ekstra });
const titik = (w: string) => `<span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${w};margin-right:6px"></span>`;
const baris = (w: string, nama: string, nilai: string) => `<div style="display:flex;justify-content:space-between;gap:16px"><span>${titik(w)}${nama}</span><b>${nilai}</b></div>`;

/** Donut dengan total di tengah. */
export function opsiDonut(item: { nama: string; nilai: number; warna?: string }[], { format = fmtAngka, judulTengah = 'Total' }: { format?: Fmt; judulTengah?: string } = {}): EChartsCoreOption {
  const total = item.reduce((s, x) => s + x.nilai, 0);
  return {
    tooltip: { ...tooltipDasar, trigger: 'item', formatter: (p: { name: string; value: number; percent: number; color: string }) => `<b>${p.name}</b>${baris(p.color, 'Nilai', format(p.value))}${baris(p.color, 'Porsi', `${p.percent.toLocaleString('id-ID', { maximumFractionDigits: 1 })}%`)}` },
    legend: { ...legenda, top: 'middle', left: 'right', orient: 'vertical', type: 'scroll', textStyle: { color: TEKS.utama, fontSize: 12, width: 150, overflow: 'truncate' } },
    title: {
      text: format(total),
      subtext: judulTengah,
      left: '32%',
      top: 'center',
      textAlign: 'center',
      textStyle: { fontSize: 20, fontWeight: 700, color: TEKS.utama },
      subtextStyle: { fontSize: 12, color: TEKS.kedua },
      itemGap: 2,
    },
    series: [
      {
        type: 'pie',
        radius: ['52%', '78%'],
        center: ['33%', '50%'],
        avoidLabelOverlap: true,
        itemStyle: { borderColor: '#fff', borderWidth: 2, borderRadius: 4 },
        label: { show: false },
        data: item.map((x, i) => ({ name: x.nama, value: x.nilai, itemStyle: { color: x.warna ?? KATEGORI[i % KATEGORI.length] } })),
      },
    ],
  };
}

/** Treemap: satu kotak per kelompok, luas & warna = besar nilai; tooltip memisah MCS/PJR. */
export function opsiTreemap(rows: BarisRingkas[], format: Fmt = fmtAngka): EChartsCoreOption {
  return {
    tooltip: {
      ...tooltipDasar,
      formatter: (p: { dataIndex: number; data: { r?: BarisRingkas } }) => {
        const r = p.data.r;
        if (!r) return '';
        return `<div style="font-weight:600;margin-bottom:4px">${r.kunci}</div>${baris(WARNA.MCS, 'MCS', format(r.MCS))}${baris(WARNA.PJR, 'PJR', format(r.PJR))}<div style="border-top:1px solid #eee;margin-top:4px;padding-top:4px">${baris('transparent', 'Total', format(r.total))}</div>`;
      },
    },
    series: [
      {
        type: 'treemap',
        roam: false,
        nodeClick: false,
        breadcrumb: { show: false },
        width: '100%',
        height: '100%',
        top: 0,
        left: 0,
        itemStyle: { borderColor: '#fff', borderWidth: 2, gapWidth: 2, borderRadius: 4 },
        label: {
          show: true,
          formatter: (p: { name: string; value: number }) => `{n|${p.name}}\n{v|${format(p.value)}}`,
          rich: { n: { fontSize: 11, color: '#fff', lineHeight: 14 }, v: { fontSize: 13, fontWeight: 700, color: '#fff', lineHeight: 18 } },
          overflow: 'truncate',
        },
        upperLabel: { show: false },
        data: (() => {
          // Warna menurut besar nilai: terbesar navy → plum → pink → oranye terkecil.
          const isi = rows.filter((r) => r.total > 0);
          const maks = Math.max(1, ...isi.map((r) => r.total));
          const min = Math.min(...isi.map((r) => r.total));
          const skala = [TEMA.oranye, TEMA.pink, TEMA.plum, TEMA.navy];
          return isi.map((r) => {
            const t = maks === min ? 1 : (r.total - min) / (maks - min);
            return { name: r.kunci, value: r.total, r, itemStyle: { color: skala[Math.min(3, Math.floor(t * 4))] } };
          });
        })(),
      },
    ],
  };
}

/** Kombinasi: batang (seri 1) + garis (seri 2) per kategori. */
export function opsiCombo(kategori: string[], batang: { nama: string; nilai: number[]; warna: string }, garis: { nama: string; nilai: (number | null)[]; warna: string }, format: Fmt, formatSumbu?: Fmt): EChartsCoreOption {
  return {
    grid: { left: 8, right: 16, top: 36, bottom: 8, containLabel: true },
    legend: { ...legenda, data: [batang.nama, garis.nama] },
    tooltip: {
      ...tooltipDasar,
      trigger: 'axis',
      axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(31,52,96,0.05)' } },
      formatter: (ps: { dataIndex: number }[]) => {
        const i = ps[0].dataIndex;
        const g = garis.nilai[i];
        return `<div style="font-weight:600;margin-bottom:4px">${kategori[i]}</div>${baris(batang.warna, batang.nama, format(batang.nilai[i]))}${baris(garis.warna, garis.nama, g === null ? '–' : format(g))}`;
      },
    },
    xAxis: sumbuKat(kategori),
    yAxis: sumbuNilai(formatSumbu),
    series: [
      { name: batang.nama, type: 'bar', data: batang.nilai, barMaxWidth: 30, itemStyle: { color: batang.warna, borderRadius: [4, 4, 0, 0] } },
      { name: garis.nama, type: 'line', data: garis.nilai, smooth: 0.3, symbol: 'circle', symbolSize: 7, lineStyle: { width: 3, color: garis.warna }, itemStyle: { color: garis.warna, borderColor: '#fff', borderWidth: 2 } },
    ],
  };
}

/** Garis/area beberapa seri. `bertumpuk` = area bertumpuk; `persen` = sumbu 0–100%. */
export function opsiArea(
  kategori: string[],
  seri: { nama: string; nilai: (number | null)[]; warna: string }[],
  { format = fmtAngka, formatSumbu, bertumpuk = false, persen = false, penanda, areaTerisi = true }: { format?: Fmt; formatSumbu?: Fmt; bertumpuk?: boolean; persen?: boolean; penanda?: { kategori: string; label: string }; areaTerisi?: boolean } = {},
): EChartsCoreOption {
  return {
    grid: { left: 8, right: 16, top: 36, bottom: 8, containLabel: true },
    legend: { ...legenda, data: seri.map((s) => s.nama) },
    tooltip: {
      ...tooltipDasar,
      trigger: 'axis',
      formatter: (ps: { dataIndex: number }[]) => {
        const i = ps[0].dataIndex;
        const isi = [...seri].reverse().map((s) => baris(s.warna, s.nama, s.nilai[i] === null ? '–' : persen ? `${Math.round(s.nilai[i]!)}%` : format(s.nilai[i]!)));
        return `<div style="font-weight:600;margin-bottom:4px">${kategori[i]}</div>${isi.join('')}`;
      },
    },
    xAxis: { ...sumbuKat(kategori), boundaryGap: false },
    yAxis: sumbuNilai(persen ? (n: number) => `${n}%` : formatSumbu, persen ? { max: 100, min: 0 } : { minInterval: 1 }),
    series: seri.map((s, i) => ({
      name: s.nama,
      type: 'line',
      stack: bertumpuk ? 'total' : undefined,
      data: s.nilai,
      smooth: bertumpuk ? false : 0.3,
      symbol: 'circle',
      symbolSize: 6,
      showSymbol: kategori.length <= 24,
      lineStyle: { width: 2.5, color: s.warna },
      itemStyle: { color: s.warna, borderColor: '#fff', borderWidth: 1.5 },
      areaStyle: areaTerisi ? { color: s.warna, opacity: bertumpuk ? 0.85 : 0.18 } : undefined,
      markLine:
        penanda && i === 0
          ? { symbol: 'none', silent: true, label: { formatter: penanda.label, color: TEMA.pink, fontWeight: 600, position: 'insideEndTop' }, lineStyle: { color: TEMA.pink, type: 'dashed', width: 2 }, data: [{ xAxis: penanda.kategori }] }
          : undefined,
    })),
  };
}

/** Heatmap baris × kolom. nilai[i] = [indeksKolom, indeksBaris, nilai]. */
export function opsiHeatmap(
  kolom: string[],
  barisLabel: string[],
  nilai: [number, number, number][],
  { maks, format = fmtAngka, warna = ['#FDF1EA', TEMA.peach, TEMA.oranye, TEMA.pink, TEMA.plum, TEMA.navy], judulNilai = 'Unit' }: { maks?: number; format?: Fmt; warna?: string[]; judulNilai?: string } = {},
): EChartsCoreOption {
  const max = maks ?? Math.max(1, ...nilai.map((n) => n[2]));
  return {
    grid: { left: 230, right: 16, top: 24, bottom: 52 },
    tooltip: {
      ...tooltipDasar,
      formatter: (p: { data: { value: [number, number, number] } }) => `<div style="font-weight:600">${barisLabel[p.data.value[1]]}</div>${kolom[p.data.value[0]]}: <b>${format(p.data.value[2])}</b> ${judulNilai === 'Unit' ? 'unit' : ''}`,
    },
    xAxis: { type: 'category', data: kolom, splitArea: { show: false }, axisTick: { show: false }, axisLine: { show: false }, axisLabel: { color: TEKS.kedua, fontSize: 11 }, position: 'top' },
    yAxis: { type: 'category', data: barisLabel, inverse: true, axisTick: { show: false }, axisLine: { show: false }, axisLabel: { color: TEKS.kedua, fontSize: 11, width: 215, overflow: 'truncate' }, triggerEvent: true },
    visualMap: { min: 0, max, calculable: false, orient: 'horizontal', left: 'center', bottom: 4, itemWidth: 12, itemHeight: 160, inRange: { color: warna }, textStyle: { color: TEKS.kedua, fontSize: 11 }, formatter: (v: number) => format(Math.round(v)), text: [format(max), '0'] },
    series: [
      {
        type: 'heatmap',
        // Sel terang memakai teks navy, sel gelap teks putih, agar angka selalu terbaca.
        data: nilai.filter((n) => n[2] > 0).map((n) => ({ value: n, label: { color: n[2] / max < 0.45 ? TEMA.navy : '#fff' } })),
        label: { show: true, fontSize: 10, fontWeight: 600, formatter: (p: { data: { value: [number, number, number] } }) => format(p.data.value[2]) },
        itemStyle: { borderColor: '#fff', borderWidth: 2, borderRadius: 3 },
        emphasis: { itemStyle: { borderColor: TEKS.utama, borderWidth: 1 } },
      },
    ],
  };
}

/** Funnel tahap berurutan. */
export function opsiFunnel(item: { nama: string; nilai: number; warna: string }[], dari: number): EChartsCoreOption {
  const pct = (n: number) => `${dari ? Math.round((n / dari) * 100) : 0}%`;
  return {
    tooltip: { ...tooltipDasar, trigger: 'item', formatter: (p: { name: string; value: number; color: string }) => baris(p.color, p.name, `${fmtAngka(p.value)} unit (${pct(p.value)})`) },
    series: [
      {
        type: 'funnel',
        sort: 'none',
        left: '2%',
        right: '38%',
        top: 8,
        bottom: 8,
        min: 0,
        max: Math.max(dari, 1),
        minSize: '18%',
        gap: 4,
        label: { show: true, position: 'right', color: TEKS.utama, fontSize: 12, formatter: (p: { name: string; value: number }) => `{n|${p.name}}\n{v|${fmtAngka(p.value)} unit · ${pct(p.value)}}`, rich: { n: { color: TEKS.kedua, fontSize: 11, lineHeight: 15 }, v: { color: TEKS.utama, fontSize: 13, fontWeight: 700, lineHeight: 17 } } },
        labelLine: { show: true, length: 12, lineStyle: { color: TEKS.grid } },
        itemStyle: { borderColor: '#fff', borderWidth: 1 },
        data: item.map((x) => ({ name: x.nama, value: x.nilai, itemStyle: { color: x.warna } })),
      },
    ],
  };
}

/** Scatter harga kontrak (Y) vs HPS (X), dengan garis 100% HPS. */
export function opsiScatterHps(titikData: { x: number; y: number; jenis: 'MCS' | 'PJR'; label: string }[], format: Fmt, formatSumbu: Fmt): EChartsCoreOption {
  // Batas sumbu dibulatkan ke Rp 1 jt agar label sumbu rapi.
  const JT = 1_000_000;
  const maks = Math.ceil((Math.max(1, ...titikData.flatMap((t) => [t.x, t.y])) * 1.04) / JT) * JT;
  const min = Math.floor((Math.min(...titikData.flatMap((t) => [t.x, t.y])) * 0.96) / JT) * JT;
  const seri = (['MCS', 'PJR'] as const).map((j) => ({
    name: j,
    type: 'scatter',
    symbolSize: 12,
    itemStyle: { color: WARNA[j], borderColor: '#fff', borderWidth: 1.5, opacity: 0.9 },
    data: titikData.filter((t) => t.jenis === j).map((t) => ({ value: [t.x, t.y], label: t.label })),
  }));
  return {
    grid: { left: 8, right: 72, top: 40, bottom: 28, containLabel: true },
    legend: { ...legenda, left: 'right', data: ['MCS', 'PJR'] },
    tooltip: {
      ...tooltipDasar,
      trigger: 'item',
      formatter: (p: { data: { value: [number, number]; label: string }; color: string }) =>
        `<div style="font-weight:600;margin-bottom:4px">${p.data.label}</div>${baris(p.color, 'Harga', format(p.data.value[1]))}${baris(p.color, 'HPS', format(p.data.value[0]))}${baris(p.color, '% thd HPS', `${((p.data.value[1] / p.data.value[0]) * 100).toLocaleString('id-ID', { maximumFractionDigits: 1 })}%`)}`,
    },
    xAxis: sumbuNilai(formatSumbu, { name: 'HPS', nameLocation: 'middle', nameGap: 26, nameTextStyle: { color: TEKS.kedua }, min, max: maks, scale: true }),
    yAxis: sumbuNilai(formatSumbu, { name: 'Harga kontrak', nameTextStyle: { color: TEKS.kedua }, min, max: maks, scale: true }),
    series: [
      ...seri,
      {
        name: '100% HPS',
        type: 'line',
        silent: true,
        symbol: 'none',
        lineStyle: { color: TEMA.pink, type: 'dashed', width: 1.5 },
        data: [[min, min], [maks, maks]],
        tooltip: { show: false },
        endLabel: { show: true, formatter: '100% HPS', color: TEMA.pink, fontSize: 11 },
      },
    ],
  };
}

/** Gauge sisa bulan kontrak (0–24, lewat batas dipotong). */
export function opsiGaugeSisa(sisa: number): EChartsCoreOption {
  const MAKS = 24;
  const warna = sisa < 0 || sisa <= 3 ? '#dc3c3d' : sisa <= 6 ? '#fbb315' : TEMA.navy;
  return {
    series: [
      {
        type: 'gauge',
        min: 0,
        max: MAKS,
        startAngle: 200,
        endAngle: -20,
        radius: '95%',
        center: ['50%', '62%'],
        progress: { show: true, width: 14, roundCap: true, itemStyle: { color: warna } },
        axisLine: { roundCap: true, lineStyle: { width: 14, color: [[1, '#EEF0F5']] } },
        axisTick: { show: false },
        splitLine: { show: false },
        axisLabel: { distance: -32, color: TEKS.kedua, fontSize: 10, formatter: (v: number) => (v === 0 || v === MAKS ? `${v}${v === MAKS ? '+' : ''}` : '') },
        pointer: { show: false },
        anchor: { show: false },
        title: { offsetCenter: [0, '30%'], color: TEKS.kedua, fontSize: 12 },
        detail: { offsetCenter: [0, '-5%'], fontSize: 26, fontWeight: 700, color: warna, formatter: () => String(sisa) },
        data: [{ value: Math.max(0, Math.min(MAKS, sisa)), name: 'sisa bulan' }],
      },
    ],
  };
}

/** Garis tangga status pengadaan 12 bulan (0 = Belum PR … 4 = Tertagih, null = tidak aktif). */
export function opsiTanggaStatus(bulan: string[], level: (number | null)[], namaLevel: string[]): EChartsCoreOption {
  return {
    grid: { left: 8, right: 12, top: 10, bottom: 4, containLabel: true },
    tooltip: { ...tooltipDasar, trigger: 'axis', formatter: (ps: { dataIndex: number }[]) => `${bulan[ps[0].dataIndex]}: <b>${level[ps[0].dataIndex] === null ? 'Tidak aktif' : namaLevel[level[ps[0].dataIndex]!]}</b>` },
    xAxis: { ...sumbuKat(bulan), boundaryGap: false },
    yAxis: { type: 'value', min: 0, max: namaLevel.length - 1, interval: 1, splitLine: { lineStyle: { color: TEKS.grid, type: 'dashed' } }, axisLabel: { color: TEKS.kedua, fontSize: 10, formatter: (v: number) => namaLevel[v] ?? '' } },
    series: [
      {
        type: 'line',
        step: 'middle',
        data: level,
        connectNulls: false,
        symbol: 'circle',
        symbolSize: 7,
        lineStyle: { color: TEMA.oranye, width: 2.5 },
        itemStyle: { color: TEMA.oranye, borderColor: '#fff', borderWidth: 1.5 },
        areaStyle: { color: TEMA.oranye, opacity: 0.12 },
      },
    ],
  };
}
