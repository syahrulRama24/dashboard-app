import { useEffect, useRef } from 'react';
import * as echarts from 'echarts/core';
import { BarChart, FunnelChart, GaugeChart, HeatmapChart, LineChart, PieChart, ScatterChart, TreemapChart } from 'echarts/charts';
import { GridComponent, LegendComponent, MarkLineComponent, TitleComponent, TooltipComponent, VisualMapComponent } from 'echarts/components';
import { SVGRenderer } from 'echarts/renderers';
import type { EChartsCoreOption } from 'echarts/core';

echarts.use([
  BarChart, LineChart, PieChart, TreemapChart, HeatmapChart, FunnelChart, ScatterChart, GaugeChart,
  GridComponent, LegendComponent, TooltipComponent, VisualMapComponent, MarkLineComponent, TitleComponent, SVGRenderer,
]);

/** Sama dengan font di styles.css; harus nama font nyata agar lebar label diukur benar. */
export const FONT = "'Segoe UI', system-ui, Roboto, sans-serif";

export interface KlikGrafik {
  name: string;
  dataIndex: number;
  seriesName?: string;
  data?: unknown;
}

interface Props {
  opsi: EChartsCoreOption;
  tinggi?: number;
  label: string;
  onKlik?: (p: KlikGrafik) => void;
}

/** Pembungkus ECharts umum: opsi dibuat oleh pemanggil (lihat opsiGrafik.ts). */
export default function Grafik({ opsi, tinggi = 300, label, onKlik }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const chartRef = useRef<echarts.ECharts | null>(null);
  const klikRef = useRef(onKlik);
  klikRef.current = onKlik;

  useEffect(() => {
    const chart = echarts.init(ref.current!, undefined, { renderer: 'svg' });
    chartRef.current = chart;
    chart.on('click', (p) => klikRef.current?.({ name: String(p.name), dataIndex: p.dataIndex, seriesName: p.seriesName, data: p.data }));
    const ro = new ResizeObserver(() => chart.resize());
    ro.observe(ref.current!);
    return () => {
      ro.disconnect();
      chart.dispose();
    };
  }, []);

  useEffect(() => {
    chartRef.current?.setOption({ animationDuration: 300, textStyle: { fontFamily: FONT }, ...opsi }, { notMerge: true });
  }, [opsi]);

  return <div ref={ref} style={{ width: '100%', height: tinggi, cursor: onKlik ? 'pointer' : undefined }} role="img" aria-label={label} />;
}
