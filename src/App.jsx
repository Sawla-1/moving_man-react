import './App-new-layout.css'
import { useState, useRef, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
} from 'chart.js'
import annotationPlugin from 'chartjs-plugin-annotation'
import zoomPlugin from 'chartjs-plugin-zoom'

// Register Chart.js plugins
ChartJS.register(
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  annotationPlugin,
  zoomPlugin
)

/**
 * SIMPLIFIED MOVING MAN REACT SIMULATION
 * 
 * A physics simulation that demonstrates 1D kinematics with constant acceleration.
 * Features record/playback functionality with real-time graphing.
 * 
 * SIMPLIFIED VERSION:
 * - Grouped state management
 * - Simplified physics logic
 * - Combined components
 * - Basic chart configuration
 * - All functionality preserved
 */

// ============================================================================
// SIMPLIFIED COMPONENTS
// ============================================================================

/**
 * 3D Simulation Component - Combines Sprite, Ground, and Simulation logic
 * Much simpler than the original separate components
 */
function Simulation3D({ simulation, onStep }) {
  const last = useRef(performance.now())

  // Simple animation loop with fixed timestep for consistent speed
  useEffect(() => {
    let raf
    const FIXED_DT = 1 / 24 // Same as original: 24 FPS fixed timestep
    let accumulator = 0
    
    function loop(now) {
      const frameTime = (now - last.current) / 1000 // Convert to seconds
      last.current = now
      
      if (simulation.playing) {
        accumulator += frameTime
        // Run physics at fixed timestep for consistent speed
        while (accumulator >= FIXED_DT) {
          onStep(FIXED_DT)
          accumulator -= FIXED_DT
        }
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [simulation.playing, onStep])

  return (
    <div style={{ position: 'relative' }}>
      <Canvas 
        orthographic
        camera={{ position: [0, 0, 10], zoom: 60 }}
        style={{ width: '100%', height: 125, background: '#eef3ff', borderRadius: 8 }}
      >
        <ambientLight intensity={1} />
        
        {/* Ground with ruler markings */}
        <group>
          {/* Main ground */}
          <mesh position={[0, -0.6, 0]}>
            <planeGeometry args={[50, 0.1]} />
            <meshBasicMaterial color="skyblue" />
          </mesh>
          
          {/* Ruler markings - simplified */}
          {Array.from({ length: 21 }, (_, i) => i - 10).map(i => (
            i % 2 === 0 && (
              <sprite key={`marker-${i}`} position={[i, -0.45 + 0.15, 0]} scale={[0.02, 0.3, 1]}>
                <spriteMaterial color="#2d5016" />
              </sprite>
            )
          ))}
          
          {/* Center line (0 meter marker) */}
          <sprite position={[0, -0.4, 0]} scale={[0.03, 0.4, 1]}>
            <spriteMaterial color="#ff4444" />
          </sprite>
        </group>
        
        {/* Orange moving sprite */}
        <sprite position={[simulation.position, 0, 0]} scale={[0.8, 1.2, 1]}>
          <spriteMaterial color="orange" />
        </sprite>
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
 * Charts Component - Simplified graphs with all functionality
 * Combines all chart logic into one simple component
 */
function Charts({ data, simulation, onSetPlaybackTime }) {
  // State for drag functionality
  const [isDragging, setIsDragging] = useState(false)
  const chartRefs = useRef([])

  // Simple number formatting
  const formatNumber = (n) => Number.isFinite(Number(n)) ? Number(n).toFixed(2) : '0'

  // Build chart data - simplified
  const buildChartData = (valueKey, color) => {
    const chartData = data.selectedMode === 'playback' ? data.playbackHistory : data.liveHistory
    return {
      datasets: [{
        data: chartData.map(item => ({ x: item.t, y: item[valueKey] })),
        borderColor: color,
        backgroundColor: color + '20', // Add transparency
        fill: false,
        pointRadius: 0,
        pointHoverRadius: 6,
        pointHoverBackgroundColor: color,
        pointHoverBorderColor: '#fff',
        pointHoverBorderWidth: 3,
        tension: 0
      }]
    }
  }

  // Get max time for charts
  const getMaxTime = () => {
    if (data.selectedMode === 'playback' && data.recordedStates.length > 0) {
      return data.recordedStates[data.recordedStates.length - 1].time
    }
    return data.liveHistory.length > 0 ? data.liveHistory[data.liveHistory.length - 1].t : 0
  }

  // Drag handlers for timeline scrubbing
  const handleMouseDown = (event) => {
    // Only start dragging if clicking on a canvas and in playback mode
    if (event.target.tagName === 'CANVAS' && data.selectedMode === 'playback' && data.recordedStates.length > 0) {
      setIsDragging(true)
      event.preventDefault()
    }
  }

  const handleMouseMove = (event) => {
    if (isDragging && data.selectedMode === 'playback' && data.recordedStates.length > 0) {
      // Find the chart that was clicked
      const canvas = event.target
      const chart = chartRefs.current.find(ref => ref && ref.canvas === canvas)
      
      if (chart) {
        //>>> complex version
        // const rect = canvas.getBoundingClientRect()
        // const x = event.clientX - rect.left
        // const timeValue = chart.scales.x.getValueForPixel(x)
        // const maxTime = getMaxTime()
        // const clampedTime = Math.max(0, Math.min(maxTime, timeValue))
        
        //>>> simplified version
        const x = event.clientX - canvas.offsetLeft
        const timeValue = (x / canvas.offsetWidth) * getMaxTime()
        const clampedTime = Math.max(0, Math.min(getMaxTime(), timeValue))
        
        onSetPlaybackTime(clampedTime)
      }
    }
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  // Simplified chart options
  const getChartOptions = (yLabel) => {
    const maxTime = getMaxTime()
    
    return {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          type: 'linear',
          title: { display: true, text: 'Time (s)' },
          min: 0,
          max: maxTime
        },
        y: {
          type: 'linear',
          title: { display: true, text: yLabel }
        }
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          enabled: true,
          intersect: false,
          mode: 'index',
          callbacks: {
            title: () => '',
            label: (ctx) => `(${formatNumber(ctx.parsed.x)}, ${formatNumber(ctx.parsed.y)})`
          }
        },
        zoom: {
          limits: { x: { min: 0, max: maxTime } },
          zoom: { wheel: { enabled: true }, mode: 'x' },
          pan: { enabled: true, mode: 'x', limits: { x: { min: 0, max: maxTime } } }
        },
        annotation: {
          annotations: {
            verticalLine: {
              type: 'line',
              xMin: simulation.time,
              xMax: simulation.time,
              borderColor: 'rgba(124, 124, 124, 0.6)',
              borderWidth: 6,
              borderDash: [8, 2],
              label: {
                content: `Time: ${formatNumber(simulation.time)}s`,
                enabled: true,
                position: 'top'
              }
            }
          }
        }
      },
    }
  }

  return (
    <div 
      style={{ backgroundColor: '#f5f5f5', padding: '20px', borderRadius: '8px' }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* Position Graph */}
      <div style={{ height: '200px', marginBottom: '20px', backgroundColor: 'white', padding: '10px', borderRadius: '6px' }}>
        <Line 
          data={buildChartData('x', '#1976d2')} 
          options={getChartOptions('Position (m)')}
          ref={(ref) => { if (ref) chartRefs.current[0] = ref; }}
        />
      </div>
      
      {/* Velocity Graph */}
      <div style={{ height: '200px', marginBottom: '20px', backgroundColor: 'white', padding: '10px', borderRadius: '6px' }}>
        <Line 
          data={buildChartData('v', '#d32f2f')} 
          options={getChartOptions('Velocity (m/s)')}
          ref={(ref) => { if (ref) chartRefs.current[1] = ref; }}
        />
      </div>
      
      {/* Acceleration Graph */}
      <div style={{ height: '200px', backgroundColor: 'white', padding: '10px', borderRadius: '6px' }}>
        <Line 
          data={buildChartData('a', '#2e7d32')} 
          options={getChartOptions('Acceleration (m/s²)')}
          ref={(ref) => { if (ref) chartRefs.current[2] = ref; }}
        />
      </div>
    </div>
  )
}

// ============================================================================
// MAIN APP COMPONENT - SIMPLIFIED
// ============================================================================

function App() {
  // ============================================================================
  // SIMPLIFIED STATE MANAGEMENT - Grouped related states
  // ============================================================================
  
  // Core simulation state - grouped together
  const [simulation, setSimulation] = useState({
    position: 0,        // Current position (meters)
    velocity: 0,        // Current velocity (m/s)
    acceleration: 0,    // Current acceleration (m/s²)
    time: 0,           // Current simulation time (seconds)
    playing: false     // Is simulation running?
  })
  
  // Data and mode state - grouped together
  const [data, setData] = useState({
    liveHistory: [{ t: 0, x: 0, v: 0, a: 0 }],  // Real-time data during recording
    recordedStates: [],                          // Stored simulation states
    playbackHistory: [],                         // Data for playback mode
    selectedMode: 'record',                      // 'record' or 'playback'
    playbackTime: 0,                            // Current playback time
    isRecording: false,                         // Currently recording?
    isPlaying: false                            // Currently playing back?
  })

  // ============================================================================
  // SIMPLIFIED UTILITY FUNCTIONS
  // ============================================================================
  
  // Simple number formatting
  const formatNumber = (n) => Number.isFinite(Number(n)) ? Number(n).toFixed(2) : '0'
  
  // Format number without trailing zeros
  const formatTime = (n) => {
    const num = Number(n)
    if (!Number.isFinite(num) || isNaN(num)) return '0'
    const s = num.toFixed(2)
    if (s.endsWith('.00')) return s.slice(0, -3)
    if (s.endsWith('0')) return s.slice(0, -1)
    return s
  }

  // ============================================================================
  // SIMPLIFIED CONTROL FUNCTIONS
  // ============================================================================
  
  // Reset everything to initial state
  const reset = () => {
    setSimulation({ position: 0, velocity: 0, acceleration: 0, time: 0, playing: false })
    setData(prev => ({
      ...prev,
      liveHistory: [{ t: 0, x: 0, v: 0, a: 0 }],
      recordedStates: [],
      playbackHistory: [],
      playbackTime: 0,
      isRecording: false,
      isPlaying: false,
      selectedMode: 'record'
    }))
  }

  // Toggle play/pause
  const togglePlayPause = () => {
    if (simulation.playing) {
      // Stop current operation
      setSimulation(prev => ({ ...prev, playing: false }))
      setData(prev => ({ ...prev, isRecording: false, isPlaying: false }))
    } else {
      // Start based on selected mode
      setSimulation(prev => ({ ...prev, playing: true }))
      if (data.selectedMode === 'record') {
        setData(prev => ({ ...prev, isRecording: true }))
      } else if (data.selectedMode === 'playback' && data.recordedStates.length > 0) {
        setData(prev => ({ ...prev, isPlaying: true }))
      }
    }
  }

  // Switch between Record and Playback modes
  const setMode = (mode) => {
    setData(prev => ({ ...prev, selectedMode: mode }))
    
    if (mode === 'playback' && data.recordedStates.length > 0) {
      // Switch to playback: prepare data for graphs
      setData(prev => ({
        ...prev,
        playbackHistory: data.recordedStates.map(state => ({
          t: state.time,
          x: state.position,
          v: state.velocity,
          a: state.acceleration
        })),
        playbackTime: 0,
        isRecording: false,
        isPlaying: false
      }))
    } else if (mode === 'record') {
      // Switch to record: continue from latest recorded data
      if (data.recordedStates.length > 0) {
        const latestState = data.recordedStates[data.recordedStates.length - 1]
        setSimulation({
          position: latestState.position,
          velocity: latestState.velocity,
          acceleration: latestState.acceleration,
          time: latestState.time,
          playing: false
        })
        setData(prev => ({
          ...prev,
          liveHistory: data.recordedStates.map(state => ({
            t: state.time,
            x: state.position,
            v: state.velocity,
            a: state.acceleration
          })),
          isRecording: false,
          isPlaying: false
        }))
      } else {
        // No recorded data: start from beginning
        setSimulation({ position: 0, velocity: 0, acceleration: 0, time: 0, playing: false })
        setData(prev => ({
          ...prev,
          liveHistory: [{ t: 0, x: 0, v: 0, a: 0 }],
          isRecording: false,
          isPlaying: false
        }))
      }
    }
  }

  // Clear all recorded data
  const clearRecordedData = () => {
    setData(prev => ({
      ...prev,
      recordedStates: [],
      playbackHistory: [],
      playbackTime: 0,
      selectedMode: 'record'
    }))
    setSimulation(prev => ({ ...prev, time: 0 }))
    setData(prev => ({
      ...prev,
      liveHistory: [{ t: 0, x: 0, v: 0, a: 0 }]
    }))
  }

  // ============================================================================
  // SIMPLIFIED PHYSICS STEP FUNCTION
  // ============================================================================
  
  // Main simulation step - much simpler than original
  const handleSimulationStep = (deltaTime) => {
    if (data.isPlaying && data.selectedMode === 'playback') {
      // ========================================================================
      // PLAYBACK MODE: Use recorded data
      // ========================================================================
      const newTime = data.playbackTime + deltaTime
      const maxTime = data.recordedStates.length > 0 ? data.recordedStates[data.recordedStates.length - 1].time : 0
      
      if (newTime >= maxTime) {
        // End of playback: stop at last recorded state
        const lastState = data.recordedStates[data.recordedStates.length - 1]
        setSimulation({
          position: lastState.position,
          velocity: lastState.velocity,
          acceleration: lastState.acceleration,
          time: lastState.time,
          playing: false
        })
        setData(prev => ({ ...prev, playbackTime: lastState.time, isPlaying: false }))
      } else {
        // Find closest recorded state to current time
        let closest = data.recordedStates[0]
        for (let i = 0; i < data.recordedStates.length; i++) {
          let state = data.recordedStates[i]
          if (Math.abs(state.time - newTime) < Math.abs(closest.time - newTime)) {
            closest = state
          }
        }
        setSimulation({
          position: closest.position,
          velocity: closest.velocity,
          acceleration: closest.acceleration,
          time: newTime,
          playing: true
        })
        setData(prev => ({ ...prev, playbackTime: newTime }))
      }
    } else {
      // ========================================================================
      // RECORDING MODE: Calculate physics and record data
      // ========================================================================
      // Simple 1D kinematics with constant acceleration
      const newVelocity = simulation.velocity + simulation.acceleration * deltaTime
      const avgVelocity = (simulation.velocity + newVelocity) / 2
      const newPosition = simulation.position + avgVelocity * deltaTime
      const newTime = simulation.time + deltaTime
      
      // Update simulation state
      setSimulation({
        position: newPosition,
        velocity: newVelocity,
        time: newTime,
        playing: simulation.playing,
        acceleration: simulation.acceleration
      })
      
      // Record state if recording is enabled
      if (data.isRecording) {
        setData(prev => ({
          ...prev,
          recordedStates: [...prev.recordedStates, { 
            time: newTime, 
            position: newPosition, 
            velocity: newVelocity, 
            acceleration: simulation.acceleration 
          }]
        }))
      }
      
      // Update live history for graphs
      setData(prev => ({
        ...prev,
        liveHistory: [...prev.liveHistory, { 
          t: newTime, 
          x: newPosition, 
          v: newVelocity, 
          a: simulation.acceleration 
        }]
      }))
    }
  }

  // Handle timeline scrubbing from charts
  const handleSetPlaybackTime = (newTime) => {
    setData(prev => ({ ...prev, playbackTime: newTime }))
    const closestState = data.recordedStates.find(s => Math.abs(s.time - newTime) < 0.1)
    if (closestState) {
      setSimulation({
        position: closestState.position,
        velocity: closestState.velocity,
        acceleration: closestState.acceleration,
        time: closestState.time,
        playing: simulation.playing
      })
    }
  }

  // ============================================================================
  // RENDER - SIMPLIFIED UI
  // ============================================================================

  return (
    <div className="app-container-new">
      {/* Simulation Display Area */}
      <div className="simulation-full-width">
        <Simulation3D simulation={simulation} onStep={handleSimulationStep} />
        
        {/* Real-time Values Display */}
        <div className="values-overlay-left">
          <div className="value-item x-value">
            x: {formatNumber(simulation.position)} m
          </div>
          <div className="value-item v-value">
            v: {formatNumber(simulation.velocity)} m/s
          </div>
          <div className="value-item a-value">
            a: {formatNumber(simulation.acceleration)} m/s²
          </div>
        </div>
        
        {/* Time Display */}
        <div className="time-overlay-right">
          {formatTime(simulation.time)} s
        </div>
      </div>
      
      {/* Main Content Area */}
      <div className="main-content">
        {/* Left Panel: Controls */}
        <div className="controls-left">
          
          {/* Parameter Input Section */}
          <div className="inputs-left">
            <h4>Parameters</h4>
            
            {/* Position Input */}
            <label className="input-label-left">
              <span className="position-label">Position (m)</span>
              <input 
                type="number" 
                value={simulation.position}
                step={0.5} 
                onChange={(e) => setSimulation(prev => ({ ...prev, position: Number(e.target.value) || 0 }))}
                className="input-field-left"
              />
            </label>
            
            {/* Velocity Input */}
            <label className="input-label-left">
              <span className="velocity-label">Velocity (m/s)</span>
              <input 
                type="number" 
                value={simulation.velocity}
                step={0.5} 
                onChange={(e) => setSimulation(prev => ({ ...prev, velocity: Number(e.target.value) || 0 }))}
                className="input-field-left"
              />
            </label>
            
            {/* Acceleration Input */}
            <label className="input-label-left">
              <span className="acceleration-label">Acceleration (m/s²)</span>
              <input 
                type="number" 
                value={simulation.acceleration}
                step={0.5} 
                onChange={(e) => setSimulation(prev => ({ ...prev, acceleration: Number(e.target.value) || 0 }))}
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
                  checked={data.selectedMode === 'record'}
                  onChange={() => setMode('record')}
                />
                <span>Record</span>
              </label>
              <label className={`radio-label-left ${data.recordedStates.length === 0 ? 'disabled' : ''}`}>
                <input
                  type="radio"
                  name="mode"
                  value="playback"
                  checked={data.selectedMode === 'playback'}
                  onChange={() => setMode('playback')}
                  disabled={data.recordedStates.length === 0}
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
                disabled={data.selectedMode === 'playback' && data.recordedStates.length === 0}
                className={`btn-left btn-play-pause ${simulation.playing ? 'playing' : ''}`}
              >
                {simulation.playing ? '❚❚' : '▶'}
              </button>
              <button onClick={reset} className="btn-left btn-reset">Reset</button>
              <button 
                onClick={clearRecordedData}
                disabled={data.recordedStates.length === 0}
                className="btn-left btn-clear"
              >
                Clear
              </button>
            </div>
          </div>
          
          {/* Status Indicators */}
          {data.isRecording && (
            <div className="status-recording-left">● RECORDING</div>
          )}
          {data.isPlaying && (
            <div className="status-playback-left">▶ PLAYBACK</div>
          )}
        </div>
        
        {/* Right Panel: Charts */}
        <div className="right-content">
          <Charts 
            data={data}
            simulation={simulation}
            onSetPlaybackTime={handleSetPlaybackTime}
          />
        </div>
      </div>
    </div>
  )
}

export default App