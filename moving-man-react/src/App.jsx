import './App.css'
import { MovingManCanvas } from './scene/MovingManScene'
import { PositionVelocityAccelerationGraphs } from './components/Graphs'
import useSimStore from './store/useSimStore'

function App() {
  const playing = useSimStore((s) => s.playing)
  const play = useSimStore((s) => s.play)
  const pause = useSimStore((s) => s.pause)
  const reset = useSimStore((s) => s.reset)
  const setAcceleration = useSimStore((s) => s.setAcceleration)
  const acceleration = useSimStore((s) => s.acceleration)
  const setVelocity = useSimStore((s) => s.setVelocity)
  const velocity = useSimStore((s) => s.velocity)
  const setPosition = useSimStore((s) => s.setPosition)
  const position = useSimStore((s) => s.position)
  const time = useSimStore((s) => s.time)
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
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <button onClick={playing ? pause : play}>{playing ? 'Pause' : 'Play'}</button>
        <button onClick={reset}>Reset</button>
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
