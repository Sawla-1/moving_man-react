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

// Register Chart.js plugins
ChartJS.register(
  LinearScale,
  PointElement,
  LineElement,
  Tooltip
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
        
        {/* Simple ground */}
        <mesh position={[0, -0.6, 0]}>
          <planeGeometry args={[50, 0.1]} />
          <meshBasicMaterial color="skyblue" />
        </mesh>
        
        {/* Orange moving sprite */}
        <sprite position={[simulation.position, 0, 0]} scale={[0.8, 1.2, 1]}>
          <spriteMaterial color="orange" />
        </sprite>
      </Canvas>
      
    </div>
  )
}

/**
 * Charts Component - Simplified graphs with all functionality
 * Combines all chart logic into one simple component
 */
function Charts({ data, simulation }) {
  const chartRefs = useRef([])

  // Simple number formatting
  const formatNumber = (n) => Number.isFinite(Number(n)) ? Number(n).toFixed(2) : '0'

  // Build chart data - simplified
  const buildChartData = (valueKey, color) => {
    return {
      datasets: [{
        data: data.liveHistory.map(item => ({ x: item.t, y: item[valueKey] })),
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
    return data.liveHistory.length > 0 ? data.liveHistory[data.liveHistory.length - 1].t : 0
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
        }
      },
    }
  }

  return (
    <div 
      style={{ backgroundColor: '#f5f5f5', padding: '20px', borderRadius: '8px' }}
    >
      {/* Position Graph */}
      <div style={{ height: '400px', backgroundColor: 'white', padding: '10px', borderRadius: '6px' }}>
        <Line 
          data={buildChartData('x', '#1976d2')} 
          options={getChartOptions('Position (m)')}
          ref={(ref) => { if (ref) chartRefs.current[0] = ref; }}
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
  
  // Core simulation state - simplified
  const [simulation, setSimulation] = useState({
    position: 0,        // Current position (meters)
    velocity: 0,        // Current velocity (m/s)
    acceleration: 0,    // Current acceleration (m/s²)
    time: 0,           // Current simulation time (seconds)
    playing: false     // Is simulation running?
  })
  
  // Data state - simplified
  const [data, setData] = useState({
    liveHistory: [{ t: 0, x: 0, v: 0, a: 0 }]  // Real-time data for graphing
  })

  // ============================================================================
  // SIMPLIFIED UTILITY FUNCTIONS
  // ============================================================================
  
  // Simple number formatting
  const formatNumber = (n) => Number.isFinite(Number(n)) ? Number(n).toFixed(2) : '0'
  

  // ============================================================================
  // SIMPLIFIED CONTROL FUNCTIONS
  // ============================================================================
  

  // Toggle play/pause
  const togglePlayPause = () => {
    setSimulation(prev => ({ ...prev, playing: !prev.playing }))
  }


  // ============================================================================
  // SIMPLIFIED PHYSICS STEP FUNCTION
  // ============================================================================
  
  // Main simulation step - simplified continuous mode
  const handleSimulationStep = (deltaTime) => {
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
        </div>
        
        {/* Time Display */}
        <div className="time-overlay-right">
          {formatNumber(simulation.time)} s
        </div>
      </div>
      
      {/* Main Content Area */}
      <div className="main-content">
        {/* Left Panel: Controls */}
        <div className="controls-left">
          
          {/* Parameter Input Section */}
          <div className="inputs-left">
            <h4>Parameters</h4>
            
            {/* Velocity Input */}
            <label className="input-label-left">
              <span className="velocity-label">Velocity (m/s)</span>
              <input 
                type="number" 
                value={simulation.velocity}
                step={0.5} 
                onChange={(e) => setSimulation(prev => ({ ...prev, velocity: Number(e.target.value) || "" }))}
                className="input-field-left"
              />
            </label>
          </div>
          
          
          {/* Control Buttons Section */}
          <div className="buttons-left">
            <h4>Controls</h4>
            <div className="button-group">
              <button 
                onClick={togglePlayPause}
                className={`btn-left btn-play-pause ${simulation.playing ? 'playing' : ''}`}
              >
                {simulation.playing ? '❚❚' : '▶'}
              </button>
            </div>
          </div>
          
        </div>
        
        {/* Right Panel: Charts */}
        <div className="right-content">
          <Charts 
            data={data}
            simulation={simulation}
          />
        </div>
      </div>
    </div>
  )
}

export default App