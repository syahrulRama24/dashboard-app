import { useEffect, useRef } from 'react';
import * as echarts from 'echarts/core';
import { BarChart } from 'echarts/charts';
import { GridComponent, LegendComponent, TooltipComponent } from 'echarts/components';
import { SVGRenderer } from 'echarts/renderers';
import type { BarisRingkas } from '../analytics/agregasi';
import { TEKS, WARNA, fmtAngka } from './warna';
import { FONT } from './Grafik';

echarts.use([BarChart, GridComponent, LegendComponent, TooltipComponent, SVGRenderer]);

interface Props {
  rows: BarisRingkas[];
  /** horizontal: kategori di sumbu Y (bar mendatar). */
  horizontal?: boolean;
  tinggi?: number;
  onKlik?: (kunci: string) => void;
  labelSumbu?: string;
  /** Format angka di tooltip & label total (default: jumlah unit). */
  format?: (n: number) => string;
  /** Format ringkas untuk label sumbu nilai. */
  formatSumbu?: (n: number) => string;
  /** Batas atas sumbu nilai, untuk menyamakan skala beberapa grafik. */
  maxNilai?: number;
  /** Sembunyikan label total di ujung bar (mis. untuk 12 bulan yang rapat). */
  tanpaLabelTotal?: boolean;
  /** Kolom berdampingan (MCS & PJR bersebelahan), bukan bertumpuk. */
  berkelompok?: boolean;
}

const R = 4;

export default function StackedBar({ rows, horizontal = false, tinggi = 320, onKlik, labelSumbu, format = fmtAngka, formatSumbu, maxNilai, tanpaLabelTotal, berkelompok = false }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const chartRef = useRef<echarts.ECharts | null>(null);
  const klikRef = useRef(onKlik);
  klikRef.current = onKlik;

  useEffect(() => {
    const chart = echarts.init(ref.current!, undefined, { renderer: 'svg' });
    chartRef.current = chart;
    chart.on('click', (p) => klikRef.current?.(String(p.name)));
    const ro = new ResizeObserver(() => chart.resize());
    ro.observe(ref.current!);
    return () => {
      ro.disconnect();
      chart.dispose();
    };
  }, []);

  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;
    // Horizontal: urutan teratas = terbanyak, jadi dibalik karena sumbu Y ECharts dari bawah.
    const data = horizontal ? [...rows].reverse() : rows;
    const kategori = data.map((r) => r.kunci);
    // Ujung luar bar membulat 4px, pangkal di garis dasar tetap persegi.
    const ujung: [number, number, number, number] = horizontal ? [0, R, R, 0] : [R, R, 0, 0];
    const seri = (['MCS', 'PJR'] as const).map((j) => ({
      name: j,
      type: 'bar' as const,
      stack: berkelompok ? undefined : 'unit',
      itemStyle: { color: WARNA[j] },
      barMaxWidth: horizontal ? 18 : berkelompok ? 22 : 36,
      barGap: '15%',
      cursor: onKlik ? 'pointer' : 'default',
      emphasis: { focus: 'none' as const },
      data: data.map((r) => ({
        value: r[j],
        itemStyle: {
          color: WARNA[j],
          borderColor: '#fff',
          borderWidth: 1,
          borderRadius: berkelompok || j === 'PJR' || r.PJR === 0 ? ujung : 0,
        },
      })),
    }));
    // Seri bayangan bernilai 0 hanya untuk menampilkan label total di ujung bar.
    const total = {
      name: 'Total',
      type: 'bar' as const,
      stack: 'unit',
      silent: true,
      data: data.map(() => 0),
      label: {
        show: !tanpaLabelTotal,
        position: horizontal ? ('right' as const) : ('top' as const),
        color: TEKS.utama,
        fontSize: 12,
        formatter: (p: { dataIndex: number }) => (data[p.dataIndex].total ? format(data[p.dataIndex].total) : ''),
      },
      tooltip: { show: false },
    };
    const sumbuKategori = {
      type: 'category' as const,
      data: kategori,
      axisTick: { show: false },
      axisLine: { lineStyle: { color: TEKS.grid } },
      axisLabel: { color: TEKS.kedua, fontSize: 12, width: horizontal ? 215 : undefined, overflow: 'truncate' as const },
      triggerEvent: !!onKlik,
    };
    const sumbuNilai = {
      type: 'value' as const,
      minInterval: 1,
      splitLine: { lineStyle: { color: TEKS.grid, type: 'dashed' as const } },
      axisLabel: { color: TEKS.kedua, fontSize: 11, formatter: formatSumbu },
      max: maxNilai,
      name: labelSumbu,
      nameTextStyle: { color: TEKS.kedua },
    };
    chart.setOption(
      {
        animationDuration: 300,
        // Horizontal: ruang label kategori ditetapkan agar nama panjang terpotong rapi, bukan terpotong di tepi kiri.
        grid: horizontal ? { left: 230, right: 40, top: 36, bottom: 24 } : { left: 8, right: 16, top: 36, bottom: 8, containLabel: true },
        legend: { top: 0, left: 0, icon: 'roundRect', itemWidth: 12, itemHeight: 12, textStyle: { color: TEKS.utama }, data: ['MCS', 'PJR'] },
        textStyle: { fontFamily: FONT },
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(0,0,0,0.04)' } },
          formatter: (ps: { dataIndex: number }[]) => {
            const r = data[ps[0].dataIndex];
            const baris = (j: 'MCS' | 'PJR') =>
              `<div style="display:flex;justify-content:space-between;gap:16px"><span><span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${WARNA[j]};margin-right:6px"></span>${j}</span><b>${format(r[j])}</b></div>`;
            return `<div style="font-weight:600;margin-bottom:4px">${r.kunci}</div>${baris('MCS')}${baris('PJR')}<div style="display:flex;justify-content:space-between;gap:16px;border-top:1px solid #eee;margin-top:4px;padding-top:4px"><span>Total</span><b>${format(r.total)}</b></div>`;
          },
        },
        xAxis: horizontal ? sumbuNilai : sumbuKategori,
        yAxis: horizontal ? sumbuKategori : sumbuNilai,
        series: berkelompok ? seri : [...seri, total],
      },
      { notMerge: true },
    );
  }, [rows, horizontal, onKlik, labelSumbu, format, formatSumbu, maxNilai, tanpaLabelTotal, berkelompok]);

  return <div ref={ref} style={{ width: '100%', height: tinggi }} role="img" aria-label="Grafik batang bertumpuk MCS dan PJR" />;
}
