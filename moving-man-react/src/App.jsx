import './App.css'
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
    <div style={{ padding: 16, maxWidth: 1000, margin: '0 auto', display: 'grid', gap: 16 }}>
      <h1 style={{ margin: 0 }}>Moving Man (React)</h1>
      <div style={{ color: '#fff', fontSize: 14 }}>time: {fmtFixedNoSci(time)} s</div>
      <div style={{ color: '#fff', fontSize: 14 }}>x: {fmt(position)} m · v: {fmt(velocity)} m/s · a: {fmt(acceleration)} m/s²</div>
      {recordAndPlaybackModel.isRecording && (
        <div style={{ color: '#ff4444', fontSize: 14, fontWeight: 'bold' }}>● RECORDING</div>
      )}
      {recordAndPlaybackModel.isPlaying && (
        <div style={{ color: '#4444ff', fontSize: 14, fontWeight: 'bold' }}>▶ PLAYBACK</div>
      )}
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        {/* Mode Selection - Radio Button Style */}
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', border: '1px solid #ccc', borderRadius: 4, padding: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 'bold' }}>Mode:</span>
          
          {/* Record Radio Button */}
          <label style={{ display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
            <input
              type="radio"
              name="mode"
              value="record"
              checked={selectedMode === 'record'}
              onChange={() => setMode('record')}
              style={{ margin: 0 }}
            />
            <span style={{ fontSize: 12 }}>Record</span>
          </label>
          
          {/* Playback Radio Button */}
          <label style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 4, 
            cursor: recordAndPlaybackModel.hasRecordedData ? 'pointer' : 'not-allowed',
            opacity: recordAndPlaybackModel.hasRecordedData ? 1 : 0.5
          }}>
            <input
              type="radio"
              name="mode"
              value="playback"
              checked={selectedMode === 'playback'}
              onChange={() => setMode('playback')}
              disabled={!recordAndPlaybackModel.hasRecordedData}
              style={{ margin: 0 }}
            />
            <span style={{ fontSize: 12 }}>Playback</span>
          </label>
        </div>
        
        {/* Main Play/Pause button */}
        <button 
          onClick={togglePlayPause}
          disabled={selectedMode === 'playback' && !recordAndPlaybackModel.hasRecordedData}
          style={{
            backgroundColor: playing ? '#ff4444' : '#008080',
            color: 'white',
            border: 'none',
            borderRadius: 4,
            padding: '8px 16px',
            fontSize: 14,
            fontWeight: 'bold',
            opacity: (selectedMode === 'playback' && !recordAndPlaybackModel.hasRecordedData) ? 0.5 : 1
          }}
        >
          {playing ? 'Pause' : 'Play'}
        </button>
        <button onClick={reset}>Reset</button>
        
        {/* Clear recorded data button */}
        <button 
          onClick={clearRecordedData}
          disabled={!recordAndPlaybackModel.hasRecordedData}
          style={{ 
            backgroundColor: '#ff8800',
            color: 'white',
            border: 'none',
            borderRadius: 4,
            padding: '8px 16px',
            fontSize: 14,
            opacity: recordAndPlaybackModel.hasRecordedData ? 1 : 0.5
          }}
        >
          Clear
        </button>
        
        <label> a (m/s^2)
          <input type="number" value={acceleration} step={0.5} onChange={(e) => setAcceleration(parseFloat(e.target.value) || 0)} style={{ marginLeft: 8, width: 100 }} />
        </label>
        <label> v (m/s)
          <input type="number" value={velocity} step={0.5} onChange={(e) => setVelocity(parseFloat(e.target.value) || 0)} style={{ marginLeft: 8, width: 100 }} />
        </label>
        <label> x (m)
          <input type="number" value={position} step={0.5} onChange={(e) => setPosition(parseFloat(e.target.value) || 0)} style={{ marginLeft: 8, width: 100 }} />
        </label>
      </div>
      <MovingManCanvas />
      <PositionVelocityAccelerationGraphs />
    </div>
  )
}

export default App
