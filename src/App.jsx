import './App-new-layout.css'
import Simulation from './scene/MovingManScene'
import Graphs from './components/Graphs'
import { useState, useRef } from 'react'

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
                {playing ? 'Pause' : 'Play'}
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