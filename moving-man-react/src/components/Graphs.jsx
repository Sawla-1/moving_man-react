import { Line } from 'react-chartjs-2';
import { useRef, useCallback, useEffect, useState } from 'react';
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
	
	// Get current playback state for timeline indicator
	const selectedMode = useSimStore((s) => s.selectedMode);
	const recordAndPlaybackModel = useSimStore((s) => s.recordAndPlaybackModel);
	const currentTime = useSimStore((s) => s.time);
	const setPlaybackTime = useSimStore((s) => s.setPlaybackTime);
	
	// Chart references for mouse event handling
	const chartRefs = useRef([]);
	const [isDragging, setIsDragging] = useState(false);
	const currentTimeRef = useRef(currentTime);
	// Store zoom states to preserve them during timeline scrubbing
	const zoomStatesRef = useRef({});
	
	// Update the ref whenever currentTime changes
	useEffect(() => {
		currentTimeRef.current = currentTime;
	}, [currentTime]);
	
	// Enhanced event listener management with useEffect
	useEffect(() => {
		const attachEventListeners = () => {
			chartRefs.current.forEach((chartRef, index) => {
				if (chartRef && chartRef.canvas) {
					// Remove existing listeners first
					const canvas = chartRef.canvas;
					canvas.removeEventListener('mousedown', canvas._timelineMouseDown);
					canvas.removeEventListener('mousemove', canvas._timelineMouseMove);
					canvas.removeEventListener('mouseleave', canvas._timelineMouseLeave);
					
					if (selectedMode === 'playback' && recordAndPlaybackModel.hasRecordedData) {
						// Create bound event handlers
						canvas._timelineMouseDown = (e) => handleMouseDown(e, chartRef);
						canvas._timelineMouseMove = (e) => handleChartMouseMove(e, chartRef);
						canvas._timelineMouseLeave = () => {
							canvas.style.cursor = 'default';
						};
						
						// Add new listeners
						canvas.addEventListener('mousedown', canvas._timelineMouseDown);
						canvas.addEventListener('mousemove', canvas._timelineMouseMove);
						canvas.addEventListener('mouseleave', canvas._timelineMouseLeave);
					}
				}
			});
		};
		
		// Attach listeners whenever mode or data changes
		attachEventListeners();
		
		// Cleanup on unmount or dependency change
		return () => {
			chartRefs.current.forEach(chartRef => {
				if (chartRef && chartRef.canvas) {
					const canvas = chartRef.canvas;
					canvas.removeEventListener('mousedown', canvas._timelineMouseDown);
					canvas.removeEventListener('mousemove', canvas._timelineMouseMove);
					canvas.removeEventListener('mouseleave', canvas._timelineMouseLeave);
				}
			});
		};
	}, [selectedMode, recordAndPlaybackModel.hasRecordedData]); // Removed currentTime from dependencies
	
	// Handle timeline scrubbing when dragging vertical line
	const handleTimelineScrub = (newTime) => {
		if (selectedMode === 'playback' && recordAndPlaybackModel.hasRecordedData) {
			// Store current zoom states before timeline scrubbing
			chartRefs.current.forEach((chartRef, index) => {
				if (chartRef && chartRef.scales) {
					zoomStatesRef.current[index] = {
						x: {
							min: chartRef.scales.x.min,
							max: chartRef.scales.x.max
						},
						y: {
							min: chartRef.scales.y.min,
							max: chartRef.scales.y.max
						}
					};
				}
			});
			
			// Clamp time to valid range
			const maxTime = recordAndPlaybackModel.recordedStates.length > 0 
				? recordAndPlaybackModel.recordedStates[recordAndPlaybackModel.recordedStates.length - 1].time 
				: 0;
			const clampedTime = Math.max(0, Math.min(maxTime, newTime));
			
			// Update playback time
			setPlaybackTime(clampedTime);
			
			// Update simulation state to show the recorded state at that time
			const state = recordAndPlaybackModel.recordedStates.find(s => Math.abs(s.time - clampedTime) < 0.1);
			if (state) {
				useSimStore.setState({ 
					position: state.position,
					velocity: state.velocity,
					acceleration: state.acceleration,
					time: state.time,
					prevPosition: state.position
				});
			}
			
			// Restore zoom states after a short delay to let Chart.js update
			setTimeout(() => {
				chartRefs.current.forEach((chartRef, index) => {
					const savedZoom = zoomStatesRef.current[index];
					if (chartRef && savedZoom) {
						// Restore the zoom state
						chartRef.zoomScale('x', {
							min: savedZoom.x.min,
							max: savedZoom.x.max
						}, 'none');
						chartRef.zoomScale('y', {
							min: savedZoom.y.min,
							max: savedZoom.y.max
						}, 'none');
					}
				});
			}, 10); // Small delay to ensure Chart.js has updated
		}
	};
	
	const fmt = (n) => {
		const num = Number(n);
		return Number.isFinite(num) ? num.toFixed(2) : n;
	};

	// Build annotations object - include timeline indicator only during playback mode
	// Use useCallback to make this function stable and access currentTime properly
	const buildAnnotations = useCallback(() => {
		const annotations = {
			zeroLine: {
				type: 'line',
				yMin: 0,
				yMax: 0,
				borderColor: '#000',
				borderWidth: 1.5
			},
			xZero: {
				type: 'line',
				xMin: 0,
				xMax: 0,
				borderColor: '#000',
				borderWidth: 1.5
			}
		};
		
		// Add timeline indicator only when in playback mode - make it more prominent and draggable
		if (selectedMode === 'playback' && recordAndPlaybackModel.hasRecordedData) {
			annotations.timelineIndicator = {
				type: 'line',
				xMin: currentTime,
				xMax: currentTime,
				borderColor: '#FF6B00', // More prominent orange color
				borderWidth: 4, // Thicker line
				borderDash: [], // Solid line for better visibility
				label: {
					content: `t=${currentTime.toFixed(1)}s`,
					enabled: true,
					position: 'end',
					backgroundColor: '#FF6B00',
					color: 'white',
					font: {
						size: 12,
						weight: 'bold'
					},
					padding: 4,
					borderRadius: 4
				}
			};
		}
		
		return annotations;
	}, [selectedMode, recordAndPlaybackModel.hasRecordedData, currentTime]);

	const buildOptions = (yLabel, stepped = false) => {
		return {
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
					// Show the value line with proper units (e.g., "position: 1.23 m")
					label: (ctx) => {
						const valueType = yLabel.split(' ')[0]; // "x", "v", or "a"
						const value = fmt(ctx.parsed.y);
						
						// Extract unit from yLabel (e.g., "x (m)" -> "m")
						const unitMatch = yLabel.match(/\(([^)]+)\)/);
						const unit = unitMatch ? unitMatch[1] : '';
						
						return `${valueType}: ${value} ${unit}`;
					},
					// Remove the title completely
					title: () => [],
					// Show time as separate line with unit
					afterLabel: (ctx) => `time: ${fmt(ctx.parsed.x)} s`,
					// Remove footer to avoid duplication
					footer: () => [],
					labelTextColor: (ctx) => ctx.dataset.borderColor,
					labelColor: (ctx) => ({ borderColor: ctx.dataset.borderColor, backgroundColor: ctx.dataset.borderColor }),
					afterLabelTextColor: () => '#666666'
				},
				footerFont: { weight: 'normal' },
				footerColor: '#666666'
			},
				annotation: {
					annotations: buildAnnotations()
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
		};
	};

	// Helper function to build data arrays without duplication at t=0
	const buildDataArray = (valueKey, defaultValue = 0) => {
		if (history.length === 0) {
			// No history data, just show initial point at t=0
			return [{ x: 0, y: defaultValue }];
		}
		
		// Map history data
		const historyData = history.map((d) => ({ x: d.t, y: d[valueKey] }));
		
		// Check if history already starts at t=0
		if (history[0].t === 0) {
			// History already includes t=0, no need to add initial point
			return historyData;
		} else {
			// History doesn't start at t=0, add initial point
			return [{ x: 0, y: history[0][valueKey] }, ...historyData];
		}
	};
	
	const dataX = {
		datasets: [
			{ label: 'position', data: buildDataArray('x', 0), borderColor: '#1976d2', pointRadius: 0 }
		]
	};
	const dataV = {
		datasets: [
			{ label: 'velocity', data: buildDataArray('v', 0), borderColor: '#d32f2f', pointRadius: 0 }
		]
	};
	const dataA = {
		datasets: [
			{ label: 'acceleration', data: buildDataArray('a', 0), borderColor: '#2e7d32', pointRadius: 0, stepped: true }
		]
	};

	// Enhanced mouse event handlers for timeline dragging with improved UX
	const handleMouseDown = useCallback((event, chartInstance) => {
		if (selectedMode === 'playback' && recordAndPlaybackModel.hasRecordedData && !isDragging) {
			const rect = chartInstance.canvas.getBoundingClientRect();
			const x = event.clientX - rect.left;
			const timeValue = chartInstance.scales.x.getValueForPixel(x);
			
			// Use a much tighter tolerance - only the exact pixel area of the timeline
			// This prevents any interference with zoom/pan operations
			const currentTimeValue = currentTimeRef.current;
			
			// Get the pixel position of the timeline on the canvas
			const timelinePixelX = chartInstance.scales.x.getPixelForValue(currentTimeValue);
			const mousePixelX = x;
			
			// Only activate if mouse is within 8 pixels of the actual timeline position
			const isNearTimeline = Math.abs(mousePixelX - timelinePixelX) < 8;
			
			// Additional check: only handle if we're very close to the timeline AND
			// the click is not part of a pan gesture (no significant mouse movement)
			if (isNearTimeline) {
				// Don't immediately prevent default - let Chart.js handle it first
				// Only prevent if we confirm this is a timeline drag
				
				// Track initial mouse position to detect intentional dragging vs accidental clicks
				const startX = event.clientX;
				const startY = event.clientY;
				let hasMoved = false;
				
				const checkForDrag = (moveEvent) => {
					const deltaX = Math.abs(moveEvent.clientX - startX);
					const deltaY = Math.abs(moveEvent.clientY - startY);
					
					// If user moves more than 5px, start timeline dragging
					if (deltaX > 5 || deltaY > 5) {
						hasMoved = true;
						
						// Now prevent Chart.js from handling further events
						moveEvent.preventDefault();
						moveEvent.stopPropagation();
						
						setIsDragging(true);
						
						// Remove the check listener and start proper dragging
						document.removeEventListener('mousemove', checkForDrag);
						
						// Start actual timeline dragging
						const handleTimelineDrag = (dragEvent) => {
							const moveRect = chartInstance.canvas.getBoundingClientRect();
							const moveX = dragEvent.clientX - moveRect.left;
							const newTimeValue = chartInstance.scales.x.getValueForPixel(moveX);
							const maxTime = recordAndPlaybackModel.recordedStates.length > 0 
								? recordAndPlaybackModel.recordedStates[recordAndPlaybackModel.recordedStates.length - 1].time 
								: 0;
							const clampedTime = Math.max(0, Math.min(maxTime, newTimeValue));
							handleTimelineScrub(clampedTime);
						};
						
						const handleDragEnd = () => {
							document.removeEventListener('mousemove', handleTimelineDrag);
							document.removeEventListener('mouseup', handleDragEnd);
							setIsDragging(false);
							chartInstance.canvas.style.cursor = 'grab';
						};
						
						document.addEventListener('mousemove', handleTimelineDrag);
						document.addEventListener('mouseup', handleDragEnd);
						chartInstance.canvas.style.cursor = 'grabbing';
						
						// Start dragging immediately with current position
						handleTimelineDrag(moveEvent);
					}
				};
				
				const handleInitialUp = () => {
					document.removeEventListener('mousemove', checkForDrag);
					document.removeEventListener('mouseup', handleInitialUp);
					
					// If no movement detected, treat as a click-to-jump
					if (!hasMoved) {
						const maxTime = recordAndPlaybackModel.recordedStates.length > 0 
							? recordAndPlaybackModel.recordedStates[recordAndPlaybackModel.recordedStates.length - 1].time 
							: 0;
						const clampedTime = Math.max(0, Math.min(maxTime, timeValue));
						handleTimelineScrub(clampedTime);
					}
				};
				
				// Listen for movement to detect drag intent
				document.addEventListener('mousemove', checkForDrag);
				document.addEventListener('mouseup', handleInitialUp);
			}
			// If not near timeline, let Chart.js handle the event normally (pan, zoom, etc.)
		}
	}, [selectedMode, recordAndPlaybackModel.hasRecordedData, handleTimelineScrub, isDragging]);
	
	// Mouse hover handler to show grab cursor when hovering over timeline
	const handleChartMouseMove = useCallback((event, chartInstance) => {
		if (selectedMode === 'playback' && recordAndPlaybackModel.hasRecordedData && !isDragging) {
			const rect = chartInstance.canvas.getBoundingClientRect();
			const x = event.clientX - rect.left;
			const timeValue = chartInstance.scales.x.getValueForPixel(x);
			// Use ref to get current time and much tighter pixel-based tolerance
			const currentTimeValue = currentTimeRef.current;
			
			// Get the pixel position of the timeline on the canvas
			const timelinePixelX = chartInstance.scales.x.getPixelForValue(currentTimeValue);
			const mousePixelX = x;
			
			// Only show grab cursor if mouse is within 8 pixels of the actual timeline
			const isNearTimeline = Math.abs(mousePixelX - timelinePixelX) < 8;
			
			if (isNearTimeline) {
				chartInstance.canvas.style.cursor = 'grab';
			} else {
				// Don't override cursor - let Chart.js handle it for pan/zoom
				// chartInstance.canvas.style.cursor = 'crosshair';
			}
		}
		// Don't set default cursor - let Chart.js manage it
	}, [selectedMode, recordAndPlaybackModel.hasRecordedData, isDragging]);

	return (
		<div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 12 }}>
			<div style={{ height: 180, background: '#fff', borderRadius: 8, padding: 8 }}>
				<Line 
					data={dataX} 
					options={buildOptions('x (m)')} 
					ref={(ref) => {
						if (ref) {
							chartRefs.current[0] = ref;
						}
					}}
				/>
			</div>
			<div style={{ height: 180, background: '#fff', borderRadius: 8, padding: 8 }}>
				<Line 
					data={dataV} 
					options={buildOptions('v (m/s)')} 
					ref={(ref) => {
						if (ref) {
							chartRefs.current[1] = ref;
						}
					}}
				/>
			</div>
			<div style={{ height: 180, background: '#fff', borderRadius: 8, padding: 8 }}>
				<Line 
					data={dataA} 
					options={buildOptions('a (m/s^2)', true)} 
					ref={(ref) => {
						if (ref) {
							chartRefs.current[2] = ref;
						}
					}}
				/>
			</div>
		</div>
	);
}

export default PositionVelocityAccelerationGraphs;

