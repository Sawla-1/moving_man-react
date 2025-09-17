import './App-new-layout.css'
import Simulation from './scene/MovingManScene'
import Graphs from './components/Graphs'
import { useState, useRef } from 'react'

function App() {
  // Basic simulation state
  const [position, setPosition] = useState(0)
  const [velocity, setVelocity] = useState(0)
  const [acceleration, setAcceleration] = useState(0)
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [selectedMode, setSelectedMode] = useState('record')
  
  // Simple data arrays
  const [liveHistory, setLiveHistory] = useState([{ t: 0, x: 0, v: 0, a: 0 }])
  const [playbackHistory, setPlaybackHistory] = useState([])
  const [recordedStates, setRecordedStates] = useState([])
  
  // Simple flags
  const [isRecording, setIsRecording] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [playbackTime, setPlaybackTime] = useState(0)
  
  // Refs for tracking
  const currentPlaybackIndex = useRef(0)
  // Simple functions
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

  const togglePlayPause = () => {
    if (playing) {
      setPlaying(false)
      setIsRecording(false)
      setIsPlaying(false)
    } else {
      setPlaying(true)
      if (selectedMode === 'record') {
        setIsRecording(true)
      } else if (selectedMode === 'playback' && recordedStates.length > 0) {
        setIsPlaying(true)
      }
    }
  }

  const setMode = (mode) => {
    setSelectedMode(mode)
    if (mode === 'playback' && recordedStates.length > 0) {
      setPlaybackHistory(recordedStates.map(state => ({
        t: state.time,
        x: state.position,
        v: state.velocity,
        a: state.acceleration
      })))
      currentPlaybackIndex.current = 0
      setPlaybackTime(0)
    } else if (mode === 'record') {
      // Continue from latest recorded data when switching to record mode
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
        // If no recorded data, start from beginning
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

  // Simple object for compatibility
  const recordAndPlaybackModel = {
    hasRecordedData: recordedStates.length > 0,
    isRecording,
    isPlaying,
    clearHistory: clearRecordedData
  }
  
  const fmt = (n) => Number(n).toPrecision(2)
  const fmtFixedNoSci = (n) => {
    const s = Number(n).toFixed(2)
    // Simple way to remove trailing zeros
    if (s.endsWith('.00')) {
      return s.slice(0, -3)  // Remove '.00'
    } else if (s.endsWith('0')) {
      return s.slice(0, -1)  // Remove last '0'
    }
    return s
  }

  return (
    <div className="app-container-new">
      {/* Simulation Display - Full Width */}
      <div className="simulation-full-width">
        <Simulation 
          position={position}
          velocity={velocity}
          acceleration={acceleration}
          time={time}
          playing={playing}
          onStep={(dt) => {
            if (isPlaying && selectedMode === 'playback') {
              // Simple playback - just advance time and find closest state
              const newTime = playbackTime + dt
              const maxTime = recordedStates.length > 0 ? recordedStates[recordedStates.length - 1].time : 0
              
              if (newTime >= maxTime) {
                // End of playback
                const lastState = recordedStates[recordedStates.length - 1]
                setPosition(lastState.position)
                setVelocity(lastState.velocity)
                setAcceleration(lastState.acceleration)
                setTime(lastState.time)
                setPlaying(false)
                setIsPlaying(false)
              } else {
                // Find closest state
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
              // Simple recording - basic physics
              const newVelocity = velocity + acceleration * dt
              const avgVelocity = (velocity + newVelocity) / 2
              const newPosition = position + avgVelocity * dt
              const newTime = time + dt
              
              setPosition(newPosition)
              setVelocity(newVelocity)
              setTime(newTime)
              
              if (isRecording) {
                setRecordedStates(prev => [...prev, { time: newTime, position: newPosition, velocity: newVelocity, acceleration }])
              }
              
              setLiveHistory(prev => [...prev, { t: newTime, x: newPosition, v: newVelocity, a: acceleration }])
            }
          }}
        />
        {/* Position, Velocity, Acceleration - Horizontal at top-left */}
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
        {/* Time - Separate at top-right */}
        <div className="time-overlay-right">
          {fmtFixedNoSci(time)} s
        </div>
      </div>
      
      <div className="main-content">
        {/* Left Side - Controls */}
        <div className="controls-left">
          {/* Input Fields - Moved to Top */}
          <div className="inputs-left">
            <h4>Parameters</h4>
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
          
          {/* Mode Selection */}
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
          
          {/* Action Buttons */}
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
          
          {/* Status Indicators - Moved below Controls */}
          {recordAndPlaybackModel.isRecording && (
            <div className="status-recording-left">● RECORDING</div>
          )}
          {recordAndPlaybackModel.isPlaying && (
            <div className="status-playback-left">▶ PLAYBACK</div>
          )}
        </div>
        
        {/* Right Side - Graphs Only */}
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
              setPlaybackTime(newTime)
              // Find closest recorded state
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
