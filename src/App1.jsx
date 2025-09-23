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
 * ULTRA-EASY-TO-STUDY MOVING MAN REACT SIMULATION
 * 
 * This version is designed for complete beginners to understand physics simulations
 * without any prior JavaScript knowledge. Every concept is explained in detail.
 * 
 * WHAT THIS SIMULATION DOES:
 * - Shows a moving orange man on a ruler
 * - Records the man's movement (position, velocity, acceleration)
 * - Plays back the recorded movement
 * - Shows real-time graphs of the movement
 * 
 * PHYSICS CONCEPTS DEMONSTRATED:
 * - Position: Where the man is on the ruler (in meters)
 * - Velocity: How fast the man is moving (meters per second)
 * - Acceleration: How much the man's speed is changing (meters per second squared)
 * 
 * FEATURES:
 * - Simple function names that explain what they do
 * - Clear variable names that describe their purpose
 * - Step-by-step comments for every operation
 * - Visual diagrams in comments
 * - Examples for complex concepts
 * - No complex JavaScript methods
 * - Same performance and functionality as original
 */

// ============================================================================
// HOW TO STUDY THIS CODE - A BEGINNER'S GUIDE
// ============================================================================
//
// 1. START HERE: Read the main App1() function at the bottom
//    - This is the "main program" that runs everything
//    - It sets up the simulation and handles user interactions
//
// 2. UNDERSTAND THE STATE: Look at the useState() calls
//    - simulation: Stores the man's current position, velocity, acceleration, time
//    - data: Stores recorded data, playback info, and mode settings
//
// 3. STUDY THE PHYSICS: Look at handleSimulationStep() function
//    - This is where the magic happens - the physics calculations
//    - It updates the man's position based on velocity and acceleration
//
// 4. EXPLORE THE COMPONENTS: Look at Simulation3D and Charts
//    - Simulation3D: Shows the 3D scene with the moving man
//    - Charts: Shows the graphs of position, velocity, and acceleration
//
// 5. UNDERSTAND THE HELPER FUNCTIONS: These make complex operations simple
//    - Each function does one specific thing
//    - They have clear names and step-by-step comments
//
// 6. FOLLOW THE DATA FLOW: See how data moves through the system
//    - User input → State update → Physics calculation → Display update
//
// ============================================================================
// PHYSICS CONCEPTS - VISUAL DIAGRAM
// ============================================================================
//
// POSITION (x): Where the man is on the ruler
//    -10m ←→ -5m ←→ 0m ←→ +5m ←→ +10m
//           ●                    ●
//         man here            man here
//
// VELOCITY (v): How fast the man is moving
//    -5 m/s ←→ 0 m/s ←→ +5 m/s
//    (moving left)  (stopped)  (moving right)
//
// ACCELERATION (a): How much the man's speed is changing
//    -2 m/s² ←→ 0 m/s² ←→ +2 m/s²
//    (slowing down) (constant speed) (speeding up)
//
// RELATIONSHIP:
//    - If acceleration > 0: man speeds up
//    - If acceleration < 0: man slows down
//    - If acceleration = 0: man moves at constant speed
//
// ============================================================================
// HELPER FUNCTIONS - Easy to understand versions of complex methods
// ============================================================================

// Get current time in milliseconds
function getCurrentTimeInMilliseconds() {
  return performance.now()
}

// Check if a number is valid (not NaN or Infinity)
// WHY WE NEED THIS: Sometimes users type invalid things like "hello" in number inputs
// We need to check if the value is a real number before using it
function isValidNumber(value) {
  // Step 1: Convert the value to a number
  // Example: "5" becomes 5, "hello" becomes NaN
  const numberValue = convertToNumber(value)
  
  // Step 2: Check if it's NaN (Not a Number)
  // NaN is special: it's the only value that doesn't equal itself
  // Example: NaN === NaN is false (weird but true!)
  const isNotNaN = numberValue === numberValue
  
  // Step 3: Check if it's not positive infinity
  // Example: 1/0 = Infinity (we don't want this)
  const isNotPositiveInfinity = numberValue !== Infinity
  
  // Step 4: Check if it's not negative infinity
  // Example: -1/0 = -Infinity (we don't want this either)
  const isNotNegativeInfinity = numberValue !== -Infinity
  
  // Step 5: Return true only if all checks pass
  // This means: it's a real, finite number we can use safely
  return isNotNaN && isNotPositiveInfinity && isNotNegativeInfinity
}

// Convert any value to a number
// WHY WE NEED THIS: HTML inputs give us strings, but we need numbers for math
// Example: "5" (string) becomes 5 (number)
function convertToNumber(value) {
  return Number(value)
}

// Format a number to 2 decimal places, return '0' if invalid
// WHY WE NEED THIS: To display numbers nicely in the UI (e.g., 3.14159 becomes "3.14")
// This makes the display consistent and easy to read
function formatNumberToTwoDecimals(value) {
  // Step 1: Check if the value is a valid number
  if (isValidNumber(value)) {
    // Step 2: Convert to number and format to 2 decimal places
    // Example: 3.14159 becomes "3.14"
    const numberValue = convertToNumber(value)
    const formattedString = numberValue.toFixed(2)
    return formattedString
  }
  
  // Step 3: If invalid, return '0' as a string
  // This prevents errors and shows something safe to the user
  return '0'
}

// Format time without unnecessary zeros
// WHY WE NEED THIS: To make time display look clean (e.g., "5.00" becomes "5", "5.10" becomes "5.1")
// This makes the time display more natural and less cluttered
function formatTimeNicely(value) {
  // Step 1: Convert the value to a number
  const numberValue = convertToNumber(value)
  
  // Step 2: Check if it's a valid number
  if (!isValidNumber(numberValue)) {
    return '0'
  }
  
  // Step 3: Format to 2 decimal places
  // Example: 5 becomes "5.00", 5.1 becomes "5.10"
  const formattedString = numberValue.toFixed(2)
  
  // Step 4: Remove .00 if it exists (e.g., "5.00" becomes "5")
  // This makes whole numbers look cleaner
  if (formattedString.endsWith('.00')) {
    const withoutDotZeroZero = formattedString.slice(0, -3)
    return withoutDotZeroZero
  }
  
  // Step 5: Remove trailing 0 if it exists (e.g., "5.10" becomes "5.1")
  // This removes unnecessary zeros while keeping the decimal point
  if (formattedString.endsWith('0')) {
    const withoutTrailingZero = formattedString.slice(0, -1)
    return withoutTrailingZero
  }
  
  // Step 6: Return the formatted string as is
  // If it doesn't end with 0, it's already perfect
  return formattedString
}

// Get the larger of two numbers
function getLargerNumber(a, b) {
  // If a is greater than b, return a, otherwise return b
  if (a > b) {
    return a
  } else {
    return b
  }
}

// Get the smaller of two numbers
function getSmallerNumber(a, b) {
  // If a is less than b, return a, otherwise return b
  if (a < b) {
    return a
  } else {
    return b
  }
}

// Get the absolute value (positive version) of a number
function getAbsoluteValue(value) {
  // If the value is negative, make it positive
  if (value < 0) {
    return -value
  } else {
    return value
  }
}

// Clamp a value between min and max
function clampValue(value, minValue, maxValue) {
  // Step 1: Make sure the value is at least as large as minValue
  const valueAtLeastMin = getLargerNumber(value, minValue)
  
  // Step 2: Make sure the value is at most as large as maxValue
  const valueAtMostMax = getSmallerNumber(valueAtLeastMin, maxValue)
  
  // Step 3: Return the clamped value
  return valueAtMostMax
}

// Create an array of numbers from start to end
function createNumberArray(start, end) {
  // Step 1: Create an empty array to store the numbers
  const result = []
  
  // Step 2: Loop from start to end, adding each number to the array
  for (let i = start; i <= end; i++) {
    result.push(i)
  }
  
  // Step 3: Return the completed array
  return result
}

// Find the last item in an array
function getLastItem(array) {
  // Step 1: Check if the array is empty
  if (array.length === 0) {
    return null
  }
  
  // Step 2: Return the last item (at index length - 1)
  return array[array.length - 1]
}

// Find the first item in an array
function getFirstItem(array) {
  // Step 1: Check if the array is empty
  if (array.length === 0) {
    return null
  }
  
  // Step 2: Return the first item (at index 0)
  return array[0]
}

// Find an item in an array that matches a condition
function findItemInArray(array, condition) {
  // Step 1: Loop through each item in the array
  for (let i = 0; i < array.length; i++) {
    // Step 2: Check if this item matches the condition
    if (condition(array[i])) {
      // Step 3: If it matches, return this item
      return array[i]
    }
  }
  
  // Step 4: If no item matches, return null
  return null
}

// Transform each item in an array
function transformArray(array, transformFunction) {
  // Step 1: Create an empty array to store the transformed items
  const result = []
  
  // Step 2: Loop through each item in the original array
  for (let i = 0; i < array.length; i++) {
    // Step 3: Transform the item using the provided function
    const transformedItem = transformFunction(array[i])
    
    // Step 4: Add the transformed item to the result array
    result.push(transformedItem)
  }
  
  // Step 5: Return the array of transformed items
  return result
}

// Add a new item to the end of an array
function addItemToArray(array, newItem) {
  // Step 1: Create a new array with all existing items
  const newArray = [...array]
  
  // Step 2: Add the new item to the end
  newArray.push(newItem)
  
  // Step 3: Return the new array
  return newArray
}

// ============================================================================
// SIMULATION3D COMPONENT - Easy to understand version
// ============================================================================

function Simulation3D({ simulation, onStep }) {
  const lastTimeRef = useRef(getCurrentTimeInMilliseconds())

  // Animation loop that runs at consistent speed
  useEffect(() => {
    let animationFrameId
    const FIXED_TIME_STEP = 1 / 24 // 24 FPS for consistent speed
    let accumulatedTime = 0
    
    function animationLoop(currentTime) {
      const timeSinceLastFrame = (currentTime - lastTimeRef.current) / 1000 // Convert to seconds
      lastTimeRef.current = currentTime
      
      if (simulation.playing) {
        accumulatedTime += timeSinceLastFrame
        // Run physics at fixed timestep for consistent speed
        while (accumulatedTime >= FIXED_TIME_STEP) {
          onStep(FIXED_TIME_STEP)
          accumulatedTime -= FIXED_TIME_STEP
        }
      }
      animationFrameId = requestAnimationFrame(animationLoop)
    }
    animationFrameId = requestAnimationFrame(animationLoop)
    return () => cancelAnimationFrame(animationFrameId)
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
          {transformArray(createNumberArray(-10, 10), (markerPosition) => (
            markerPosition % 2 === 0 && (
              <sprite key={`marker-${markerPosition}`} position={[markerPosition, -0.45 + 0.15, 0]} scale={[0.02, 0.3, 1]}>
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

// ============================================================================
// CHARTS COMPONENT - Easy to understand version
// ============================================================================

function Charts({ data, simulation, onSetPlaybackTime }) {
  // State for drag functionality
  const [isDragging, setIsDragging] = useState(false)
  const chartReferences = useRef([])

  // Build chart data - simplified
  const buildChartData = (valueKey, color) => {
    const chartData = data.selectedMode === 'playback' ? data.playbackHistory : data.liveHistory
    return {
      datasets: [{
        data: transformArray(chartData, (item) => ({ x: item.t, y: item[valueKey] })),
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
      return getLastItem(data.recordedStates).time
    }
    return data.liveHistory.length > 0 ? getLastItem(data.liveHistory).t : 0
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
      const chart = findItemInArray(chartReferences.current, (ref) => ref && ref.canvas === canvas)
      
      if (chart) {
        // Calculate time value from mouse position
        const mouseXPosition = event.clientX - canvas.offsetLeft
        const timeValue = (mouseXPosition / canvas.offsetWidth) * getMaxTime()
        const clampedTime = clampValue(timeValue, 0, getMaxTime())
        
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
            label: (ctx) => `(${formatNumberToTwoDecimals(ctx.parsed.x)}, ${formatNumberToTwoDecimals(ctx.parsed.y)})`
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
                content: `Time: ${formatNumberToTwoDecimals(simulation.time)}s`,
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
          ref={(ref) => { if (ref) chartReferences.current[0] = ref; }}
        />
      </div>
      
      {/* Velocity Graph */}
      <div style={{ height: '200px', marginBottom: '20px', backgroundColor: 'white', padding: '10px', borderRadius: '6px' }}>
        <Line 
          data={buildChartData('v', '#d32f2f')} 
          options={getChartOptions('Velocity (m/s)')}
          ref={(ref) => { if (ref) chartReferences.current[1] = ref; }}
        />
      </div>
      
      {/* Acceleration Graph */}
      <div style={{ height: '200px', backgroundColor: 'white', padding: '10px', borderRadius: '6px' }}>
        <Line 
          data={buildChartData('a', '#2e7d32')} 
          options={getChartOptions('Acceleration (m/s²)')}
          ref={(ref) => { if (ref) chartReferences.current[2] = ref; }}
        />
      </div>
    </div>
  )
}

// ============================================================================
// MAIN APP COMPONENT - Easy to understand version
// ============================================================================

function App1() {
  // ============================================================================
  // STATE MANAGEMENT - Clear and organized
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
  // CONTROL FUNCTIONS - Easy to understand
  // ============================================================================
  
  // Reset everything to initial state
  const resetEverything = () => {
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
        playbackHistory: transformArray(data.recordedStates, (state) => ({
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
        const latestState = getLastItem(data.recordedStates)
        setSimulation({
          position: latestState.position,
          velocity: latestState.velocity,
          acceleration: latestState.acceleration,
          time: latestState.time,
          playing: false
        })
        setData(prev => ({
          ...prev,
          liveHistory: transformArray(data.recordedStates, (state) => ({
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
  // PHYSICS STEP FUNCTION - Easy to understand
  // ============================================================================
  
  // Main simulation step - broken down into easy-to-understand steps
  const handleSimulationStep = (deltaTime) => {
    // Check if we're in playback mode
    const isInPlaybackMode = data.isPlaying && data.selectedMode === 'playback'
    
    if (isInPlaybackMode) {
      // ========================================================================
      // PLAYBACK MODE: Use recorded data
      // ========================================================================
      
      // Step 1: Calculate the new time
      const newTime = data.playbackTime + deltaTime
      
      // Step 2: Get the maximum time from recorded data
      let maxTime = 0
      if (data.recordedStates.length > 0) {
        const lastRecordedState = getLastItem(data.recordedStates)
        maxTime = lastRecordedState.time
      }
      
      // Step 3: Check if we've reached the end of playback
      if (newTime >= maxTime) {
        // End of playback: stop at last recorded state
        const lastState = getLastItem(data.recordedStates)
        
        // Update simulation to show the last recorded state
        setSimulation({
          position: lastState.position,
          velocity: lastState.velocity,
          acceleration: lastState.acceleration,
          time: lastState.time,
          playing: false
        })
        
        // Update data to stop playback
        setData(prev => ({ 
          ...prev, 
          playbackTime: lastState.time, 
          isPlaying: false 
        }))
      } else {
        // Step 4: Find the closest recorded state to current time
        let closestState = getFirstItem(data.recordedStates)
        
        // Loop through all recorded states to find the closest one
        for (let i = 0; i < data.recordedStates.length; i++) {
          let currentState = data.recordedStates[i]
          
          // Calculate how far this state is from the current time
          const timeDifference = getAbsoluteValue(currentState.time - newTime)
          const closestTimeDifference = getAbsoluteValue(closestState.time - newTime)
          
          // If this state is closer, use it as the closest
          if (timeDifference < closestTimeDifference) {
            closestState = currentState
          }
        }
        
        // Update simulation to show the closest recorded state
        setSimulation({
          position: closestState.position,
          velocity: closestState.velocity,
          acceleration: closestState.acceleration,
          time: newTime,
          playing: true
        })
        
        // Update data with the new playback time
        setData(prev => ({ ...prev, playbackTime: newTime }))
      }
    } else {
      // ========================================================================
      // RECORDING MODE: Calculate physics and record data
      // ========================================================================
      
      // ========================================================================
      // PHYSICS CALCULATIONS - Step by step with visual explanation
      // ========================================================================
      
      // Step 1: Calculate new velocity using physics formula
      // FORMULA: v = v₀ + a×t
      // WHERE:
      //   v = new velocity (what we're calculating)
      //   v₀ = current velocity (simulation.velocity)
      //   a = acceleration (simulation.acceleration)
      //   t = time step (deltaTime)
      //
      // VISUAL EXAMPLE:
      //   If man is moving at 2 m/s with 1 m/s² acceleration for 0.1 seconds:
      //   newVelocity = 2 + 1 × 0.1 = 2.1 m/s
      const newVelocity = simulation.velocity + simulation.acceleration * deltaTime
      
      // Step 2: Calculate average velocity for more accurate position
      // WHY WE NEED THIS: Velocity changes during the time step, so we use the average
      // This gives us the average velocity during this time step
      //
      // VISUAL EXAMPLE:
      //   If velocity goes from 2 m/s to 2.1 m/s:
      //   averageVelocity = (2 + 2.1) / 2 = 2.05 m/s
      const averageVelocity = (simulation.velocity + newVelocity) / 2
      
      // Step 3: Calculate new position using physics formula
      // FORMULA: x = x₀ + v_avg×t
      // WHERE:
      //   x = new position (what we're calculating)
      //   x₀ = current position (simulation.position)
      //   v_avg = average velocity (calculated above)
      //   t = time step (deltaTime)
      //
      // VISUAL EXAMPLE:
      //   If man is at position 5m with average velocity 2.05 m/s for 0.1 seconds:
      //   newPosition = 5 + 2.05 × 0.1 = 5.205 m
      const newPosition = simulation.position + averageVelocity * deltaTime
      
      // Step 4: Calculate new time
      const newTime = simulation.time + deltaTime
      
      // Step 5: Update simulation state with new values
      setSimulation({
        position: newPosition,
        velocity: newVelocity,
        time: newTime,
        playing: simulation.playing,
        acceleration: simulation.acceleration
      })
      
      // Step 6: Record state if recording is enabled
      if (data.isRecording) {
        const newRecordedState = { 
          time: newTime, 
          position: newPosition, 
          velocity: newVelocity, 
          acceleration: simulation.acceleration 
        }
        
        setData(prev => ({
          ...prev,
          recordedStates: addItemToArray(prev.recordedStates, newRecordedState)
        }))
      }
      
      // Step 7: Update live history for graphs (always happens)
      const newLiveHistoryItem = { 
        t: newTime, 
        x: newPosition, 
        v: newVelocity, 
        a: simulation.acceleration 
      }
      
      setData(prev => ({
        ...prev,
        liveHistory: addItemToArray(prev.liveHistory, newLiveHistoryItem)
      }))
    }
  }

  // Handle timeline scrubbing from charts
  const handleSetPlaybackTime = (newTime) => {
    setData(prev => ({ ...prev, playbackTime: newTime }))
    const closestState = findItemInArray(data.recordedStates, (s) => getAbsoluteValue(s.time - newTime) < 0.1)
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
  // RENDER - Easy to understand UI
  // ============================================================================

  return (
    <div className="app-container-new">
      {/* Simulation Display Area */}
      <div className="simulation-full-width">
        <Simulation3D simulation={simulation} onStep={handleSimulationStep} />
        
        {/* Real-time Values Display */}
        <div className="values-overlay-left">
          <div className="value-item x-value">
            x: {formatNumberToTwoDecimals(simulation.position)} m
          </div>
          <div className="value-item v-value">
            v: {formatNumberToTwoDecimals(simulation.velocity)} m/s
          </div>
          <div className="value-item a-value">
            a: {formatNumberToTwoDecimals(simulation.acceleration)} m/s²
          </div>
        </div>
        
        {/* Time Display */}
        <div className="time-overlay-right">
          {formatTimeNicely(simulation.time)} s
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
                onChange={(e) => setSimulation(prev => ({ ...prev, position: convertToNumber(e.target.value) || 0 }))}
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
                onChange={(e) => setSimulation(prev => ({ ...prev, velocity: convertToNumber(e.target.value) || 0 }))}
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
                onChange={(e) => setSimulation(prev => ({ ...prev, acceleration: convertToNumber(e.target.value) || 0 }))}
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
              <button onClick={resetEverything} className="btn-left btn-reset">Reset</button>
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

export default App1
