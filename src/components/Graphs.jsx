import { Line } from 'react-chartjs-2';
import { useRef, useState } from 'react';
import {
	Chart as ChartJS,
	CategoryScale,
	LinearScale,
	PointElement,
	LineElement,
	Title,
	Tooltip,
	Legend,
	Filler,
} from 'chart.js';
import zoomPlugin from 'chartjs-plugin-zoom';

ChartJS.register(
	CategoryScale,
	LinearScale,
	PointElement,
	LineElement,
	Title,
	Tooltip,
	Legend,
	Filler,
	zoomPlugin
);

function Graphs({ history, selectedMode, recordAndPlaybackModel, currentTime, onSetPlaybackTime }) {
	// Simple state
	const [isDragging, setIsDragging] = useState(false);
	const chartRefs = useRef([]);
	
	// Simple function to format numbers
	const formatNumber = (n) => {
		const num = Number(n);
		return Number.isFinite(num) ? num.toFixed(2) : n;
	};

	// Simple function to build chart data
	const buildChartData = (valueKey, color, backgroundColor) => {
		const data = history.map(item => ({
			x: item.t,
			y: item[valueKey]
		}));
		
		return {
			datasets: [{
				label: valueKey,
				data: data,
				borderColor: color,
				backgroundColor: backgroundColor,
				fill: true,
				pointRadius: 0
			}]
		};
	};

	// Simple chart options
	const getChartOptions = (yLabel) => {
		return {
			responsive: true,
			maintainAspectRatio: false,
			scales: {
				x: {
					type: 'linear',
					title: { display: true, text: 'Time (s)' },
					grid: { color: '#e0e0e0' }
				},
				y: {
					type: 'linear',
					title: { display: true, text: yLabel },
					grid: { color: '#e0e0e0' }
				}
			},
			plugins: {
				legend: { display: false },
				tooltip: {
					callbacks: {
						label: (ctx) => `${yLabel}: ${formatNumber(ctx.parsed.y)}`,
						afterLabel: (ctx) => `Time: ${formatNumber(ctx.parsed.x)} s`
					}
				}
			}
		};
	};

	// Simple mouse click handler for timeline
	const handleChartClick = (event, chartInstance) => {
		if (selectedMode === 'playback' && recordAndPlaybackModel.hasRecordedData) {
			const rect = chartInstance.canvas.getBoundingClientRect();
			const x = event.clientX - rect.left;
			const timeValue = chartInstance.scales.x.getValueForPixel(x);
			
			// Simple time clamping
			const maxTime = recordAndPlaybackModel.recordedStates?.length > 0 
				? recordAndPlaybackModel.recordedStates[recordAndPlaybackModel.recordedStates.length - 1].time 
				: 0;
			const clampedTime = Math.max(0, Math.min(maxTime, timeValue));
			
			onSetPlaybackTime(clampedTime);
		}
	};

	return (
		<div style={{ backgroundColor: '#f5f5f5', padding: '20px', borderRadius: '8px' }}>
			{/* Position Graph */}
			<div style={{ 
				height: '200px', 
				marginBottom: '20px', 
				backgroundColor: 'white', 
				padding: '10px', 
				borderRadius: '6px',
				boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
			}}>
				<Line 
					data={buildChartData('x', '#1976d2', 'rgba(25, 118, 210, 0.1)')} 
					options={getChartOptions('Position (m)')}
					onClick={handleChartClick}
					ref={(ref) => { if (ref) chartRefs.current[0] = ref; }}
				/>
			</div>
			
			{/* Velocity Graph */}
			<div style={{ 
				height: '200px', 
				marginBottom: '20px', 
				backgroundColor: 'white', 
				padding: '10px', 
				borderRadius: '6px',
				boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
			}}>
				<Line 
					data={buildChartData('v', '#d32f2f', 'rgba(211, 47, 47, 0.1)')} 
					options={getChartOptions('Velocity (m/s)')}
					onClick={handleChartClick}
					ref={(ref) => { if (ref) chartRefs.current[1] = ref; }}
				/>
			</div>
			
			{/* Acceleration Graph */}
			<div style={{ 
				height: '200px', 
				backgroundColor: 'white', 
				padding: '10px', 
				borderRadius: '6px',
				boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
			}}>
				<Line 
					data={buildChartData('a', '#2e7d32', 'rgba(46, 125, 50, 0.1)')} 
					options={getChartOptions('Acceleration (m/s²)')}
					onClick={handleChartClick}
					ref={(ref) => { if (ref) chartRefs.current[2] = ref; }}
				/>
			</div>
		</div>
	);
}

export default Graphs;