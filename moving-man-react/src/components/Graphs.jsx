import { Line } from 'react-chartjs-2';
import {
	Chart as ChartJS,
	CategoryScale,
	LinearScale,
	PointElement,
	LineElement,
	Tooltip as ChartTooltip,
	Legend as ChartLegend,
} from 'chart.js';
import annotationPlugin from 'chartjs-plugin-annotation';
import zoomPlugin from 'chartjs-plugin-zoom';
import useSimStore from '../store/useSimStore';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ChartTooltip, ChartLegend, annotationPlugin, zoomPlugin);

export function PositionVelocityAccelerationGraphs() {
	// Use the appropriate history based on current mode (record vs playback)
	const getCurrentHistory = useSimStore((s) => s.getCurrentHistory);
	const history = getCurrentHistory();
	const fmt = (n) => {
		const num = Number(n);
		return Number.isFinite(num) ? num.toFixed(2) : n;
	};

	const buildOptions = (yLabel, stepped = false) => ({
		responsive: true,
		maintainAspectRatio: false,
		interaction: { mode: 'nearest', intersect: false },
		scales: {
			x: {
				type: 'linear',
				ticks: { callback: (value) => fmt(value) },
				min: 0,
				beginAtZero: true,
				bounds: 'ticks',
				grid: { color: '#eee' },
				title: { display: false }
			},
			y: {
				type: 'linear',
				ticks: { callback: (val) => fmt(val) },
				grid: { color: '#eee' },
				title: { display: true, text: yLabel }
			}
		},
		plugins: {
			legend: { display: false },
			tooltip: {
				enabled: true,
				backgroundColor: '#fff',
				borderColor: '#ddd',
				borderWidth: 1,
				callbacks: {
					label: (ctx) => `${yLabel.split(' ')[0]}: ${fmt(ctx.parsed.y)}`,
					title: () => '',
					footer: (items) => `time: ${fmt(items[0].parsed.x)}`,
					labelTextColor: (ctx) => ctx.dataset.borderColor,
					labelColor: (ctx) => ({ borderColor: ctx.dataset.borderColor, backgroundColor: ctx.dataset.borderColor })
				},
				footerFont: { weight: 'normal' },
				footerColor: '#000'
			},
			annotation: {
				annotations: {
					zeroLine: {
						type: 'line',
						yMin: 0,
						yMax: 0,
						borderColor: '#000',
						borderWidth: 1.5
					}
					,
					xZero: {
						type: 'line',
						xMin: 0,
						xMax: 0,
						borderColor: '#000',
						borderWidth: 1.5
					}
				}
			},
			zoom: {
				zoom: {
					wheel: { enabled: true },
					pinch: { enabled: true },
					mode: 'xy'
				},
				pan: {
					enabled: true,
					mode: 'xy'
				},
				limits: {
					x: { min: 0, max: 'original' },
					y: { min: 'original', max: 'original' }
				}
			}
		},
		elements: {
			line: { tension: stepped ? 0 : 0.25 },
			point: { radius: 0, hitRadius: 8, hoverRadius: 5 }
		}
	});

	const dataX = {
		datasets: [
			{ label: 'position', data: [{ x: 0, y: history.length ? history[0].x : 0 }, ...history.map((d) => ({ x: d.t, y: d.x }))], borderColor: '#1976d2', pointRadius: 0 }
		]
	};
	const dataV = {
		datasets: [
			{ label: 'velocity', data: [{ x: 0, y: history.length ? history[0].v : 0 }, ...history.map((d) => ({ x: d.t, y: d.v }))], borderColor: '#d32f2f', pointRadius: 0 }
		]
	};
	const dataA = {
		datasets: [
			{ label: 'acceleration', data: [{ x: 0, y: history.length ? history[0].a : 0 }, ...history.map((d) => ({ x: d.t, y: d.a }))], borderColor: '#2e7d32', pointRadius: 0, stepped: true }
		]
	};

	return (
		<div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 12 }}>
			<div style={{ height: 180, background: '#fff', borderRadius: 8, padding: 8 }}>
				<Line data={dataX} options={buildOptions('x (m)')} />
			</div>
			<div style={{ height: 180, background: '#fff', borderRadius: 8, padding: 8 }}>
				<Line data={dataV} options={buildOptions('v (m/s)')} />
			</div>
			<div style={{ height: 180, background: '#fff', borderRadius: 8, padding: 8 }}>
				<Line data={dataA} options={buildOptions('a (m/s^2)', true)} />
			</div>
		</div>
	);
}

export default PositionVelocityAccelerationGraphs;

