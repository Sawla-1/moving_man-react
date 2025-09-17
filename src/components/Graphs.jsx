import { Line } from 'react-chartjs-2';
import { useRef, useState, useEffect } from 'react';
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
import annotationPlugin from 'chartjs-plugin-annotation';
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
	annotationPlugin,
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
				pointRadius: 0,
				pointHoverRadius: 6,
				pointHoverBackgroundColor: color,
				pointHoverBorderColor: '#fff',
				pointHoverBorderWidth: 2
			}]
		};
	};

	// Get the maximum time from recorded data
	const getMaxTime = () => {
		if (recordAndPlaybackModel.recordedStates && recordAndPlaybackModel.recordedStates.length > 0) {
			return recordAndPlaybackModel.recordedStates[recordAndPlaybackModel.recordedStates.length - 1].time;
		}
		return history.length > 0 ? history[history.length - 1].t : 0;
	};

	// Simple chart options with zoom and vertical line
	const getChartOptions = (yLabel) => {
		const maxTime = getMaxTime();
		
		return {
			responsive: true,
			maintainAspectRatio: false,
			scales: {
				x: {
					type: 'linear',
					title: { display: true, text: 'Time (s)' },
					grid: { color: '#e0e0e0' },
					min: 0,
					max: maxTime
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
					enabled: true,
					intersect: false,
					mode: 'index',
					position: 'nearest',
					callbacks: {
						label: (ctx) => `${yLabel}: ${formatNumber(ctx.parsed.y)}`,
						afterLabel: (ctx) => `Time: ${formatNumber(ctx.parsed.x)} s`
					}
				},
				// Add zoom and pan functionality with limits
				zoom: {
					limits: {
						x: {
							min: 0,
							max: maxTime
						}
					},
					zoom: {
						wheel: { enabled: true },
						pinch: { enabled: true },
						mode: 'x'
					},
					pan: {
						enabled: true,
						mode: 'x',
						limits: {
							x: {
								min: 0,
								max: maxTime
							}
						}
					}
				},
				// Add vertical line for timeline scrubbing
				annotation: {
					annotations: {
						verticalLine: {
							type: 'line',
							xMin: currentTime,
							xMax: currentTime,
							borderColor: 'red',
							borderWidth: 2,
							label: {
								content: `Time: ${formatNumber(currentTime)}s`,
								enabled: true,
								position: 'top'
							}
						}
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

	// Simple drag handler for vertical line
	const handleMouseDown = (event, chartInstance) => {
		if (selectedMode === 'playback' && recordAndPlaybackModel.hasRecordedData) {
			setIsDragging(true);
			event.preventDefault();
		}
	};

	const handleMouseMove = (event, chartInstance) => {
		// Only move the line if we're actually dragging
		if (isDragging && selectedMode === 'playback' && recordAndPlaybackModel.hasRecordedData) {
			const rect = chartInstance.canvas.getBoundingClientRect();
			const x = event.clientX - rect.left;
			const timeValue = chartInstance.scales.x.getValueForPixel(x);
			
			const maxTime = recordAndPlaybackModel.recordedStates?.length > 0 
				? recordAndPlaybackModel.recordedStates[recordAndPlaybackModel.recordedStates.length - 1].time 
				: 0;
			const clampedTime = Math.max(0, Math.min(maxTime, timeValue));
			
			onSetPlaybackTime(clampedTime);
		}
	};

	const handleMouseUp = () => {
		setIsDragging(false);
	};

	// Add event listeners for dragging
	useEffect(() => {
		const addEventListeners = () => {
			chartRefs.current.forEach((chartRef) => {
				if (chartRef && chartRef.canvas) {
					// Remove any existing listeners first
					if (chartRef._mouseDownHandler) {
						chartRef.canvas.removeEventListener('mousedown', chartRef._mouseDownHandler);
					}
					if (chartRef._mouseMoveHandler) {
						chartRef.canvas.removeEventListener('mousemove', chartRef._mouseMoveHandler);
					}
					if (chartRef._mouseUpHandler) {
						chartRef.canvas.removeEventListener('mouseup', chartRef._mouseUpHandler);
					}
					if (chartRef._mouseLeaveHandler) {
						chartRef.canvas.removeEventListener('mouseleave', chartRef._mouseLeaveHandler);
					}
					
					// Create new handlers
					chartRef._mouseDownHandler = (e) => handleMouseDown(e, chartRef);
					chartRef._mouseMoveHandler = (e) => handleMouseMove(e, chartRef);
					chartRef._mouseUpHandler = handleMouseUp;
					chartRef._mouseLeaveHandler = handleMouseUp;
					
					// Add new listeners
					chartRef.canvas.addEventListener('mousedown', chartRef._mouseDownHandler);
					chartRef.canvas.addEventListener('mousemove', chartRef._mouseMoveHandler);
					chartRef.canvas.addEventListener('mouseup', chartRef._mouseUpHandler);
					chartRef.canvas.addEventListener('mouseleave', chartRef._mouseLeaveHandler);
				}
			});
		};

		// Add listeners after a short delay to ensure charts are ready
		const timeoutId = setTimeout(addEventListeners, 100);

		// Cleanup
		return () => {
			clearTimeout(timeoutId);
			chartRefs.current.forEach((chartRef) => {
				if (chartRef && chartRef.canvas) {
					if (chartRef._mouseDownHandler) {
						chartRef.canvas.removeEventListener('mousedown', chartRef._mouseDownHandler);
					}
					if (chartRef._mouseMoveHandler) {
						chartRef.canvas.removeEventListener('mousemove', chartRef._mouseMoveHandler);
					}
					if (chartRef._mouseUpHandler) {
						chartRef.canvas.removeEventListener('mouseup', chartRef._mouseUpHandler);
					}
					if (chartRef._mouseLeaveHandler) {
						chartRef.canvas.removeEventListener('mouseleave', chartRef._mouseLeaveHandler);
					}
				}
			});
		};
	}, [isDragging, selectedMode, recordAndPlaybackModel.hasRecordedData]);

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