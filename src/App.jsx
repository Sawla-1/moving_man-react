import './App-new-layout.css'
import { useState, useRef, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrthographicCamera } from '@react-three/drei'
import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
} from 'chart.js'
import annotationPlugin from 'chartjs-plugin-annotation'
import zoomPlugin from 'chartjs-plugin-zoom'

// Register Chart.js plugins
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  annotationPlugin,
  zoomPlugin
)

/**
 * MOVING MAN REACT SIMULATION
 * 
 * A physics simulation that demonstrates 1D kinematics with constant acceleration.
 * Features record/playback functionality with real-time graphing.
 * 
 * Main Components:
 * - 3D Simulation: Orange box moving on a ruler
 * - Parameter Controls: Position, Velocity, Acceleration inputs
 * - Mode Selection: Record or Playback mode
 * - Real-time Graphs: Position, Velocity, Acceleration over time
 * - Timeline Scrubbing: Drag to control playback position
 */

// ============================================================================
// COMPONENT DEFINITIONS
// ============================================================================

/**
 * 3D Sprite Component - The orange moving man
 * Uses smooth interpolation between frames for fluid animation
 */
function Sprite({ position, prevPosition }) {
  const spriteRef = useRef()
  const accumulatorRef = useRef(0)
  const FIXED_DT = 1 / 24

  useFrame((state, delta) => {
    accumulatorRef.current += delta
    let alpha = accumulatorRef.current / FIXED_DT
    if (alpha > 1) { alpha = 1 }
    const x = prevPosition + (position - prevPosition) * alpha
    if (spriteRef.current) {
      spriteRef.current.position.x = x
    }
  })

  return (
    <sprite ref={spriteRef} scale={[0.8, 1.2, 1]} position={[position, 0, 0]}>
      <spriteMaterial attach="material" color="orange" />
    </sprite>
  )
}

/**
 * Ground Component - Creates the ruler and ground plane
 * Shows meter markers and labels for position reference
 */
function Ground() {
  // Create ruler markings for meters
  const markers = []
  const MARKER_RANGE = 20 // Show markers from -20 to +20 meters
  
  // Major markers (every 2 meters only)
  for (let i = -MARKER_RANGE; i <= MARKER_RANGE; i++) {
    // Only show markers every 2 meters (and 0)
    if (i % 2 === 0) {
      const markerHeight = 0.3
      const markerWidth = 0.02
      
      markers.push(
        <mesh key={`marker-${i}`} position={[i, -0.45 + markerHeight/2, 0]}>
          <boxGeometry args={[markerWidth, markerHeight, 0.02]} />
          <meshBasicMaterial color="#2d5016" />
        </mesh>
      )
      
      // Add text labels for markers (skip 0, it has red marker)
      // Note: Text labels removed to keep it basic - markers are still visible
    }
  }
  
  return (
    <group>
      {/* Main ground - moved up */}
      <mesh position={[0, -0.6, 0]}>
        <planeGeometry args={[50, 0.1]} />
        <meshBasicMaterial color="skyblue" />
      </mesh>
      
      {/* Ruler markings */}
      {markers}
      
      {/* Center line (0 meter marker) - adjusted position */}
      <mesh position={[0, -0.4, 0]}>
        <boxGeometry args={[0.03, 0.4, 0.02]} />
        <meshBasicMaterial color="#ff4444" />
      </mesh>
      
      {/* Zero label at red center line - removed to keep it basic */}
    </group>
  )
}

/**
 * 3D Simulation Component - The main 3D scene
 * Handles the physics loop and renders the 3D environment
 */
function Simulation({ position, velocity, acceleration, time, playing, onStep }) {
  const [prevPosition, setPrevPosition] = useState(position)
  const last = useRef(performance.now())
  const accumulatorRef = useRef(0)
  const FIXED_DT = 1 / 24 // Match Java: MovingManModel.DT
  const MAX_STEPS_PER_FRAME = 5 // prevent spiral of death
  
  // Update prevPosition when position changes
  useEffect(() => {
    setPrevPosition(position)
  }, [position])

  useEffect(() => {
    let raf
    function loop(now) {
      const frameSeconds = Math.min(0.1, (now - last.current) / 1000)
      last.current = now
      if (playing) {
        accumulatorRef.current += frameSeconds
        let steps = 0
        while (accumulatorRef.current >= FIXED_DT && steps < MAX_STEPS_PER_FRAME) {
          onStep(FIXED_DT)
          accumulatorRef.current -= FIXED_DT
          steps += 1
        }
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [playing, onStep])

  return (
    <div style={{ position: 'relative' }}>
      <Canvas orthographic flat style={{ width: '100%', height: 125, background: '#eef3ff', borderRadius: 8 }}>
        <OrthographicCamera makeDefault position={[0, 0, 10]} zoom={60} />
        <ambientLight intensity={1} />
        <Ground />
        <Sprite position={position} prevPosition={prevPosition} />
      </Canvas>
      
      {/* Simple HTML text overlays for ruler labels */}
      <div style={{
        position: 'absolute',
        bottom: '10px',
        left: '50%',
        transform: 'translateX(-50%)',
        color: '#ff4444',
        fontSize: '12px',
        fontWeight: 'bold',
        pointerEvents: 'none'
      }}>
        0 meters
      </div>
      
      {/* Additional ruler labels */}
      <div style={{
        position: 'absolute',
        bottom: '10px',
        left: '25%',
        color: '#2d5016',
        fontSize: '10px',
        pointerEvents: 'none'
      }}>
        -10
      </div>
      <div style={{
        position: 'absolute',
        bottom: '10px',
        left: '75%',
        color: '#2d5016',
        fontSize: '10px',
        pointerEvents: 'none'
      }}>
        10
      </div>
    </div>
  )
}

/**
 * Graphs Component - Displays position, velocity, and acceleration charts
 * Features zoom, pan, and timeline scrubbing functionality
 */
function Graphs({ history, selectedMode, recordAndPlaybackModel, currentTime, onSetPlaybackTime }) {
  // Simple state
  const [isDragging, setIsDragging] = useState(false)
  const chartRefs = useRef([])
  
  // Simple function to format numbers
  const formatNumber = (n) => {
    const num = Number(n)
    return Number.isFinite(num) ? num.toFixed(2) : n
  }

  // Simple function to build chart data
  const buildChartData = (valueKey, color, backgroundColor) => {
    const data = history.map(item => ({
      x: item.t,
      y: item[valueKey]
    }))
    
    return {
      datasets: [{
        label: valueKey,
        data: data,
        borderColor: color,
        backgroundColor: backgroundColor,
        fill: false,
        pointRadius: 0,
        pointHoverRadius: 6, // Larger hover radius
        pointHoverBackgroundColor: color,
        pointHoverBorderColor: '#fff',
        pointHoverBorderWidth: 3, // Thicker border
        pointHitRadius: 15, // Larger hit area for easier hovering
        tension: 0 // Straight lines
      }]
    }
  }

  // Get the maximum time from recorded data
  const getMaxTime = () => {
    if (recordAndPlaybackModel.recordedStates && recordAndPlaybackModel.recordedStates.length > 0) {
      return recordAndPlaybackModel.recordedStates[recordAndPlaybackModel.recordedStates.length - 1].time
    }
    return history.length > 0 ? history[history.length - 1].t : 0
  }

  // Simple chart options with zoom and vertical line
  const getChartOptions = (yLabel) => {
    const maxTime = getMaxTime()
    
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
          intersect: false, // Show tooltip when hovering anywhere on the line
          mode: 'index', // Show tooltip for the nearest point
          position: 'nearest',
          backgroundColor: 'transparent',
          titleColor: '#fff',
          bodyColor: '#000',
          borderWidth: 2,
          cornerRadius: 6,
          displayColors: false,
          padding: 12,
          callbacks: {
            title: () => '', // No title
            label: (ctx) => `(${formatNumber(ctx.parsed.x)}, ${formatNumber(ctx.parsed.y)})`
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
    }
  }

  // Simple mouse click handler for timeline
  const handleChartClick = (event, chartInstance) => {
    if (selectedMode === 'playback' && recordAndPlaybackModel.hasRecordedData) {
      const rect = chartInstance.canvas.getBoundingClientRect()
      const x = event.clientX - rect.left
      const timeValue = chartInstance.scales.x.getValueForPixel(x)
      
      // Simple time clamping
      const maxTime = recordAndPlaybackModel.recordedStates?.length > 0 
        ? recordAndPlaybackModel.recordedStates[recordAndPlaybackModel.recordedStates.length - 1].time 
        : 0
      const clampedTime = Math.max(0, Math.min(maxTime, timeValue))
      
      onSetPlaybackTime(clampedTime)
    }
  }

  // Simple drag handler for vertical line
  const handleMouseDown = (event, chartInstance) => {
    if (selectedMode === 'playback' && recordAndPlaybackModel.hasRecordedData) {
      setIsDragging(true)
      event.preventDefault()
    }
  }

  const handleMouseMove = (event, chartInstance) => {
    // Only move the line if we're actually dragging
    if (isDragging && selectedMode === 'playback' && recordAndPlaybackModel.hasRecordedData) {
      const rect = chartInstance.canvas.getBoundingClientRect()
      const x = event.clientX - rect.left
      const timeValue = chartInstance.scales.x.getValueForPixel(x)
      
      const maxTime = recordAndPlaybackModel.recordedStates?.length > 0 
        ? recordAndPlaybackModel.recordedStates[recordAndPlaybackModel.recordedStates.length - 1].time 
        : 0
      const clampedTime = Math.max(0, Math.min(maxTime, timeValue))
      
      onSetPlaybackTime(clampedTime)
    }
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  // Add event listeners for dragging
  useEffect(() => {
    const addEventListeners = () => {
      chartRefs.current.forEach((chartRef) => {
        if (chartRef && chartRef.canvas) {
          // Remove any existing listeners first
          if (chartRef._mouseDownHandler) {
            chartRef.canvas.removeEventListener('mousedown', chartRef._mouseDownHandler)
          }
          if (chartRef._mouseMoveHandler) {
            chartRef.canvas.removeEventListener('mousemove', chartRef._mouseMoveHandler)
          }
          if (chartRef._mouseUpHandler) {
            chartRef.canvas.removeEventListener('mouseup', chartRef._mouseUpHandler)
          }
          if (chartRef._mouseLeaveHandler) {
            chartRef.canvas.removeEventListener('mouseleave', chartRef._mouseLeaveHandler)
          }
          
          // Create new handlers
          chartRef._mouseDownHandler = (e) => handleMouseDown(e, chartRef)
          chartRef._mouseMoveHandler = (e) => handleMouseMove(e, chartRef)
          chartRef._mouseUpHandler = handleMouseUp
          chartRef._mouseLeaveHandler = handleMouseUp
          
          // Add new listeners
          chartRef.canvas.addEventListener('mousedown', chartRef._mouseDownHandler)
          chartRef.canvas.addEventListener('mousemove', chartRef._mouseMoveHandler)
          chartRef.canvas.addEventListener('mouseup', chartRef._mouseUpHandler)
          chartRef.canvas.addEventListener('mouseleave', chartRef._mouseLeaveHandler)
        }
      })
    }

    // Add listeners after a short delay to ensure charts are ready
    const timeoutId = setTimeout(addEventListeners, 100)

    // Cleanup
    return () => {
      clearTimeout(timeoutId)
      chartRefs.current.forEach((chartRef) => {
        if (chartRef && chartRef.canvas) {
          if (chartRef._mouseDownHandler) {
            chartRef.canvas.removeEventListener('mousedown', chartRef._mouseDownHandler)
          }
          if (chartRef._mouseMoveHandler) {
            chartRef.canvas.removeEventListener('mousemove', chartRef._mouseMoveHandler)
          }
          if (chartRef._mouseUpHandler) {
            chartRef.canvas.removeEventListener('mouseup', chartRef._mouseUpHandler)
          }
          if (chartRef._mouseLeaveHandler) {
            chartRef.canvas.removeEventListener('mouseleave', chartRef._mouseLeaveHandler)
          }
        }
      })
    }
  }, [isDragging, selectedMode, recordAndPlaybackModel.hasRecordedData])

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
  )
}

// ============================================================================
// MAIN APP COMPONENT
// ============================================================================

function App() {
  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================
  
  // Core simulation physics state
  const [position, setPosition] = useState(0)        // Current position (meters)
  const [velocity, setVelocity] = useState(0)        // Current velocity (m/s)
  const [acceleration, setAcceleration] = useState(0) // Current acceleration (m/s²)
  const [time, setTime] = useState(0)                // Current simulation time (seconds)
  const [playing, setPlaying] = useState(false)      // Is simulation running?
  const [selectedMode, setSelectedMode] = useState('record') // 'record' or 'playback'
  
  // Data storage for graphs and playback
  const [liveHistory, setLiveHistory] = useState([{ t: 0, x: 0, v: 0, a: 0 }]) // Real-time data during recording
  const [playbackHistory, setPlaybackHistory] = useState([])                   // Data for playback mode
  const [recordedStates, setRecordedStates] = useState([])                     // Stored simulation states
  
  // Recording and playback control flags
  const [isRecording, setIsRecording] = useState(false)  // Currently recording data?
  const [isPlaying, setIsPlaying] = useState(false)      // Currently playing back?
  const [playbackTime, setPlaybackTime] = useState(0)    // Current playback time
  
  // Refs for tracking (don't trigger re-renders)
  const currentPlaybackIndex = useRef(0)  // Index in recorded states for playback

  // ============================================================================
  // UTILITY FUNCTIONS
  // ============================================================================
  
  /**
   * Format number to 2 significant digits
   * @param {number} n - Number to format
   * @returns {string} Formatted number
   */
  const fmt = (n) => Number(n).toPrecision(2)
  
  /**
   * Format number to fixed decimal places, remove trailing zeros
   * @param {number} n - Number to format
   * @returns {string} Formatted number without trailing zeros
   */
  const fmtFixedNoSci = (n) => {
    const s = Number(n).toFixed(2)
    if (s.endsWith('.00')) {
      return s.slice(0, -3)  // Remove '.00'
    } else if (s.endsWith('0')) {
      return s.slice(0, -1)  // Remove last '0'
    }
    return s
  }

  // ============================================================================
  // CONTROL FUNCTIONS
  // ============================================================================
  
  /**
   * Reset all simulation state to initial values
   * Called when user clicks "Reset" button
   */
  const reset = () => {
    setPosition(0)
    setVelocity(0)
    setAcceleration(0)
    setTime(0)
    setPlaying(false)
    setLiveHistory([{ t: 0, x: 0, v: 0, a: 0 }])
    setPlaybackHistory([])
    setRecordedStates([])
    setIsRecording(false)
    setIsPlaying(false)
    setPlaybackTime(0)
    setSelectedMode('record')
    currentPlaybackIndex.current = 0
  }

  /**
   * Toggle play/pause for current mode
   * - Record mode: Start/stop recording simulation data
   * - Playback mode: Start/stop playing back recorded data
   */
  const togglePlayPause = () => {
    if (playing) {
      // Stop current operation
      setPlaying(false)
      setIsRecording(false)
      setIsPlaying(false)
    } else {
      // Start based on selected mode
      setPlaying(true)
      if (selectedMode === 'record') {
        setIsRecording(true)
      } else if (selectedMode === 'playback' && recordedStates.length > 0) {
        setIsPlaying(true)
      }
    }
  }

  /**
   * Switch between Record and Playback modes
   * @param {string} mode - 'record' or 'playback'
   */
  const setMode = (mode) => {
    setSelectedMode(mode)
    
    if (mode === 'playback' && recordedStates.length > 0) {
      // Switch to playback: prepare data for graphs
      setPlaybackHistory(recordedStates.map(state => ({
        t: state.time,
        x: state.position,
        v: state.velocity,
        a: state.acceleration
      })))
      currentPlaybackIndex.current = 0
      setPlaybackTime(0)
    } else if (mode === 'record') {
      // Switch to record: continue from latest recorded data
      if (recordedStates.length > 0) {
        const latestState = recordedStates[recordedStates.length - 1]
        setTime(latestState.time)
        setPosition(latestState.position)
        setVelocity(latestState.velocity)
        setAcceleration(latestState.acceleration)
        setLiveHistory(recordedStates.map(state => ({
          t: state.time,
          x: state.position,
          v: state.velocity,
          a: state.acceleration
        })))
      } else {
        // No recorded data: start from beginning
        setTime(0)
        setPosition(0)
        setVelocity(0)
        setAcceleration(0)
        setLiveHistory([{ t: 0, x: 0, v: 0, a: 0 }])
      }
      setIsRecording(false)
      setIsPlaying(false)
      setPlaying(false)
    }
  }

  /**
   * Clear all recorded data and reset to current state
   * Called when user clicks "Clear" button
   */
  const clearRecordedData = () => {
    setRecordedStates([])
    setPlaybackHistory([])
    setPlaybackTime(0)
    setTime(0)
    setLiveHistory([{ 
      t: 0, 
      x: position,
      v: velocity,
      a: acceleration
    }])
    setSelectedMode('record')
    currentPlaybackIndex.current = 0
  }

  // ============================================================================
  // SIMULATION STEP FUNCTION
  // ============================================================================
  
  /**
   * Main simulation step function called every frame
   * Handles both recording and playback modes
   * @param {number} dt - Time step in seconds (usually 1/24)
   */
  const handleSimulationStep = (dt) => {
    if (isPlaying && selectedMode === 'playback') {
      // ========================================================================
      // PLAYBACK MODE: Use recorded data
      // ========================================================================
      const newTime = playbackTime + dt
      const maxTime = recordedStates.length > 0 ? recordedStates[recordedStates.length - 1].time : 0
      
      if (newTime >= maxTime) {
        // End of playback: stop at last recorded state
        const lastState = recordedStates[recordedStates.length - 1]
        setPosition(lastState.position)
        setVelocity(lastState.velocity)
        setAcceleration(lastState.acceleration)
        setTime(lastState.time)
        setPlaying(false)
        setIsPlaying(false)
      } else {
        // Find closest recorded state to current time
        let closest = recordedStates[0]
        for (let state of recordedStates) {
          if (Math.abs(state.time - newTime) < Math.abs(closest.time - newTime)) {
            closest = state
          }
        }
        setPosition(closest.position)
        setVelocity(closest.velocity)
        setAcceleration(closest.acceleration)
        setTime(newTime)
        setPlaybackTime(newTime)
      }
    } else {
      // ========================================================================
      // RECORDING MODE: Calculate physics and record data
      // ========================================================================
      // Basic 1D kinematics with constant acceleration
      const newVelocity = velocity + acceleration * dt
      const avgVelocity = (velocity + newVelocity) / 2
      const newPosition = position + avgVelocity * dt
      const newTime = time + dt
      
      // Update simulation state
      setPosition(newPosition)
      setVelocity(newVelocity)
      setTime(newTime)
      
      // Record state if recording is enabled
      if (isRecording) {
        setRecordedStates(prev => [...prev, { 
          time: newTime, 
          position: newPosition, 
          velocity: newVelocity, 
          acceleration 
        }])
      }
      
      // Update live history for graphs
      setLiveHistory(prev => [...prev, { 
        t: newTime, 
        x: newPosition, 
        v: newVelocity, 
        a: acceleration 
      }])
    }
  }

  // ============================================================================
  // DATA OBJECTS FOR COMPONENTS
  // ============================================================================
  
  // Object passed to Graphs component for compatibility
  const recordAndPlaybackModel = {
    hasRecordedData: recordedStates.length > 0,
    isRecording,
    isPlaying,
    clearHistory: clearRecordedData
  }

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <div className="app-container-new">
      {/* ========================================================================
          SIMULATION DISPLAY AREA
          ======================================================================== */}
      <div className="simulation-full-width">
        {/* 3D Simulation Component */}
        <Simulation 
          position={position}
          velocity={velocity}
          acceleration={acceleration}
          time={time}
          playing={playing}
          onStep={handleSimulationStep}
        />
        
        {/* Real-time Values Display - Top Left */}
        <div className="values-overlay-left">
          <div className="value-item x-value">
            x: {fmt(position)} m
          </div>
          <div className="value-item v-value">
            v: {fmt(velocity)} m/s
          </div>
          <div className="value-item a-value">
            a: {fmt(acceleration)} m/s²
          </div>
        </div>
        
        {/* Time Display - Top Right */}
        <div className="time-overlay-right">
          {fmtFixedNoSci(time)} s
        </div>
      </div>
      
      {/* ========================================================================
          MAIN CONTENT AREA
          ======================================================================== */}
      <div className="main-content">
        {/* ========================================================================
            LEFT PANEL: CONTROLS
            ======================================================================== */}
        <div className="controls-left">
          
          {/* Parameter Input Section */}
          <div className="inputs-left">
            <h4>Parameters</h4>
            
            {/* Position Input */}
            <label className="input-label-left">
              <span className="position-label">Position (m)</span>
              <input 
                type="number" 
                defaultValue={position}
                key={`position-${position}`} 
                step={0.5} 
                onChange={(e) => {
                  const numValue = parseFloat(e.target.value);
                  if (!isNaN(numValue)) {
                    setPosition(numValue);
                  } else if (e.target.value === '') {
                    setPosition(0);
                  }
                }}
                className="input-field-left"
              />
            </label>
            
            {/* Velocity Input */}
            <label className="input-label-left">
              <span className="velocity-label">Velocity (m/s)</span>
              <input 
                type="number" 
                defaultValue={velocity}
                key={`velocity-${velocity}`} 
                step={0.5} 
                onChange={(e) => {
                  const numValue = parseFloat(e.target.value);
                  if (!isNaN(numValue)) {
                    setVelocity(numValue);
                  } else if (e.target.value === '') {
                    setVelocity(0);
                  }
                }}
                className="input-field-left"
              />
            </label>
            
            {/* Acceleration Input */}
            <label className="input-label-left">
              <span className="acceleration-label">Acceleration (m/s²)</span>
              <input 
                type="number" 
                defaultValue={acceleration}
                key={`acceleration-${acceleration}`} 
                step={0.5} 
                onChange={(e) => {
                  const numValue = parseFloat(e.target.value);
                  if (!isNaN(numValue)) {
                    setAcceleration(numValue);
                  } else if (e.target.value === '') {
                    setAcceleration(0);
                  }
                }}
                className="input-field-left"
              />
            </label>
          </div>
          
          {/* Mode Selection Section */}
          <div className="mode-selection-left">
            <h4>Mode</h4>
            <div className="mode-options">
              <label className="radio-label-left">
                <input
                  type="radio"
                  name="mode"
                  value="record"
                  checked={selectedMode === 'record'}
                  onChange={() => setMode('record')}
                />
                <span>Record</span>
              </label>
              <label className={`radio-label-left ${!recordAndPlaybackModel.hasRecordedData ? 'disabled' : ''}`}>
                <input
                  type="radio"
                  name="mode"
                  value="playback"
                  checked={selectedMode === 'playback'}
                  onChange={() => setMode('playback')}
                  disabled={!recordAndPlaybackModel.hasRecordedData}
                />
                <span>Playback</span>
              </label>
            </div>
          </div>
          
          {/* Control Buttons Section */}
          <div className="buttons-left">
            <h4>Controls</h4>
            <div className="button-group">
              <button 
                onClick={togglePlayPause}
                disabled={selectedMode === 'playback' && !recordAndPlaybackModel.hasRecordedData}
                className={`btn-left btn-play-pause ${playing ? 'playing' : ''}`}
              >
                 {playing ? '❚❚' : '▶'}
              </button>
              <button onClick={reset} className="btn-left btn-reset">Reset</button>
              <button 
                onClick={clearRecordedData}
                disabled={!recordAndPlaybackModel.hasRecordedData}
                className="btn-left btn-clear"
              >
                Clear
              </button>
            </div>
          </div>
          
          {/* Status Indicators */}
          {recordAndPlaybackModel.isRecording && (
            <div className="status-recording-left">● RECORDING</div>
          )}
          {recordAndPlaybackModel.isPlaying && (
            <div className="status-playback-left">▶ PLAYBACK</div>
          )}
        </div>
        
        {/* ========================================================================
            RIGHT PANEL: GRAPHS
            ======================================================================== */}
        <div className="right-content">
          <Graphs 
            history={selectedMode === 'playback' ? playbackHistory : liveHistory}
            selectedMode={selectedMode}
            recordAndPlaybackModel={{
              ...recordAndPlaybackModel,
              recordedStates: recordedStates
            }}
            currentTime={time}
            onSetPlaybackTime={(newTime) => {
              // Handle timeline scrubbing in graphs
              setPlaybackTime(newTime)
              const closestState = recordedStates.find(s => Math.abs(s.time - newTime) < 0.1)
              if (closestState) {
                setPosition(closestState.position)
                setVelocity(closestState.velocity)
                setAcceleration(closestState.acceleration)
                setTime(closestState.time)
              }
            }}
          />
        </div>
      </div>
    </div>
  )
}

export default App