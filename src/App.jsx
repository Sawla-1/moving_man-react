import './App-new-layout.css'
import { MovingManCanvas } from './scene/MovingManScene'
import { PositionVelocityAccelerationGraphs } from './components/Graphs'
import useSimStore from './store/useSimStore'

function App() {
  const playing = useSimStore((s) => s.playing)
  const reset = useSimStore((s) => s.reset)
  const setAcceleration = useSimStore((s) => s.setAcceleration)
  const acceleration = useSimStore((s) => s.acceleration)
  const setVelocity = useSimStore((s) => s.setVelocity)
  const velocity = useSimStore((s) => s.velocity)
  const setPosition = useSimStore((s) => s.setPosition)
  const position = useSimStore((s) => s.position)
  const time = useSimStore((s) => s.time)
  
  // Record and playback controls
  const recordAndPlaybackModel = useSimStore((s) => s.recordAndPlaybackModel)
  const selectedMode = useSimStore((s) => s.selectedMode)
  const setMode = useSimStore((s) => s.setMode)
  const togglePlayPause = useSimStore((s) => s.togglePlayPause)
  const setPlaybackTime = useSimStore((s) => s.setPlaybackTime)
  const clearRecordedData = () => {
    // Clear recorded data like Java version:
    // - Reset time to 0
    // - Clear recorded data and graphs
    // - Keep current position, velocity, acceleration values
    recordAndPlaybackModel.clearHistory()
    
    // Reset time to 0 but keep current p/v/a values
    const currentState = useSimStore.getState()
    useSimStore.setState({
      time: 0,
      prevPosition: currentState.position, // Keep current position
      liveHistory: [{ 
        t: 0, 
        x: currentState.position,    // Start graph from current position
        v: currentState.velocity,    // Start graph from current velocity  
        a: currentState.acceleration // Start graph from current acceleration
      }],
      playbackHistory: [], // Clear playback history
      selectedMode: 'record' // Switch back to record mode
    })
  }
  
  const fmt = (n) => Number(n).toPrecision(2)
  const fmtFixedNoSci = (n) => {
    const s = Number(n).toFixed(2)
    return s.replace(/\.?0+$/, '')
  }

  return (
    <div className="app-container-new">
      {/* Simulation Display - Full Width */}
      <div className="simulation-full-width">
        <MovingManCanvas />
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
          <PositionVelocityAccelerationGraphs />
        </div>
      </div>
    </div>
  )
}

export default App
