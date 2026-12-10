import { useEffect, useRef } from 'react';
import * as echarts from 'echarts/core';
import { BarChart } from 'echarts/charts';
import { GridComponent, LegendComponent, TooltipComponent } from 'echarts/components';
import { SVGRenderer } from 'echarts/renderers';
import { TEKS, fmtAngka } from './warna';

echarts.use([BarChart, GridComponent, LegendComponent, TooltipComponent, SVGRenderer]);

export interface Seri {
  nama: string;
  warna: string;
}

interface Props {
  kategori: string[];
  seri: Seri[];
  /** nilai[seri][kategori] */
  nilai: number[][];
  horizontal?: boolean;
  /** Tampilkan sebagai persen dari total kategori (bar 100%). */
  persen?: boolean;
  tinggi?: number;
  onKlik?: (indeksKategori: number) => void;
}

/** Bar bertumpuk untuk status berurutan (mis. tahap pengadaan). */
export default function StatusBar({ kategori, seri, nilai, horizontal, persen, tinggi = 300, onKlik }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const chartRef = useRef<echarts.ECharts | null>(null);
  const klikRef = useRef(onKlik);
  klikRef.current = onKlik;

  useEffect(() => {
    const chart = echarts.init(ref.current!, undefined, { renderer: 'svg' });
    chartRef.current = chart;
    chart.on('click', (p) => klikRef.current?.(p.dataIndex));
    const ro = new ResizeObserver(() => chart.resize());
    ro.observe(ref.current!);
    return () => {
      ro.disconnect();
      chart.dispose();
    };
  }, []);

  useEffect(() => {
    const total = kategori.map((_, k) => seri.reduce((s, __, i) => s + (nilai[i][k] ?? 0), 0));
    const val = (i: number, k: number) => (persen ? (total[k] ? (nilai[i][k] / total[k]) * 100 : 0) : nilai[i][k]);
    const kat = horizontal ? [...kategori].reverse() : kategori;
    const idx = (j: number) => (horizontal ? kategori.length - 1 - j : j);
    const sumbuKat = { type: 'category' as const, data: kat, axisTick: { show: false }, axisLine: { lineStyle: { color: TEKS.grid } }, axisLabel: { color: TEKS.kedua, fontSize: 12 } };
    const sumbuNilai = {
      type: 'value' as const,
      max: persen ? 100 : undefined,
      minInterval: 1,
      splitLine: { lineStyle: { color: TEKS.grid } },
      axisLabel: { color: TEKS.kedua, fontSize: 11, formatter: persen ? '{value}%' : undefined },
    };
    chartRef.current?.setOption(
      {
        animationDuration: 300,
        grid: { left: 8, right: 16, top: 36, bottom: 8, containLabel: true },
        legend: { top: 0, left: 0, icon: 'roundRect', itemWidth: 12, itemHeight: 12, textStyle: { color: TEKS.utama } },
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(0,0,0,0.04)' } },
          formatter: (ps: { dataIndex: number }[]) => {
            const k = idx(ps[0].dataIndex);
            const baris = seri
              .map((s, i) => `<div style="display:flex;justify-content:space-between;gap:16px"><span><span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${s.warna};margin-right:6px"></span>${s.nama}</span><b>${fmtAngka(nilai[i][k])}${total[k] ? ` <span style="color:#6b7280;font-weight:400">(${Math.round((nilai[i][k] / total[k]) * 100)}%)</span>` : ''}</b></div>`)
              .reverse()
              .join('');
            return `<div style="font-weight:600;margin-bottom:4px">${kategori[k]}</div>${baris}<div style="border-top:1px solid #eee;margin-top:4px;padding-top:4px;display:flex;justify-content:space-between"><span>Unit aktif</span><b>${fmtAngka(total[k])}</b></div>`;
          },
        },
        xAxis: horizontal ? sumbuNilai : sumbuKat,
        yAxis: horizontal ? sumbuKat : sumbuNilai,
        series: seri.map((s, i) => ({
          name: s.nama,
          type: 'bar',
          stack: 's',
          barMaxWidth: horizontal ? 18 : 36,
          cursor: onKlik ? 'pointer' : 'default',
          itemStyle: { color: s.warna, borderColor: '#fff', borderWidth: 1 },
          data: kat.map((_, j) => val(i, idx(j))),
        })),
      },
      { notMerge: true },
    );
  }, [kategori, seri, nilai, horizontal, persen, onKlik]);

  return <div ref={ref} style={{ width: '100%', height: tinggi }} role="img" aria-label="Grafik status bertumpuk" />;
}
