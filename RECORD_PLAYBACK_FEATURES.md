# Record and Playback Features

The React version of Moving Man now includes record and playback functionality that matches the Java version exactly.

## Features

### Record and Playback Options (Matches Java Version)

#### Mode Selection
- **Record Radio Button**: Select to enable recording mode
- **Playback Radio Button**: Select to enable playback mode (disabled if no recorded data)
- **Radio Button Style**: Traditional radio button interface for mode selection
- **Mutual Exclusion**: Only one mode can be selected at a time

#### Main Play/Pause Button
- **Play Button**: Starts the selected mode (record or playback)
- **Pause Button**: Stops current recording or playback
- **Smart Behavior**: 
  - In Record mode: Starts recording the simulation
  - In Playback mode: Starts playback from the beginning (like a movie player)
- **Auto-Stop**: Playback automatically stops when reaching the end of recorded data
- **Restart**: Clicking Play again restarts playback from the beginning
- **Visual Indicator**: Shows "● RECORDING" or "▶ PLAYBACK" when active

### Timeline Scrubbing
- **Timeline Bar**: A visual timeline appears below the graphs when data is recorded
- **Scrub Through Time**: Click and drag on the timeline to scrub through recorded time
- **Live Preview**: The simulation state updates in real-time as you scrub
- **Time Display**: Shows current time and total recorded time
- **Frame Count**: Displays the number of recorded frames

### Data Management
- **Clear Button**: Orange "Clear" button removes all recorded data
- **Reset Integration**: The Reset button also clears recorded data
- **Persistent During Session**: Recorded data persists until manually cleared or reset

## How to Use

1. **Set up a simulation**: Adjust position, velocity, and acceleration values
2. **Select Record mode**: Click the "Record" radio button to select recording mode
3. **Start recording**: Click "Play" to begin recording the simulation
4. **Let it run**: The simulation will record all state changes over time
5. **Stop recording**: Click "Pause" to stop recording
6. **Select Playback mode**: Click the "Playback" radio button to select playback mode
7. **Start playback**: Click "Play" to replay the recorded motion from the beginning
8. **Auto-stop**: Playback automatically stops when it reaches the end (like a movie)
9. **Replay**: Click "Play" again to restart playback from the beginning
10. **Scrub timeline**: Use the timeline bar to jump to any point in the recording
11. **Clear data**: Use "Clear" to remove recorded data and start fresh

## Key Features

- **Radio Button Selection**: Choose between Record and Playback modes using radio buttons
- **Single Play Button**: One button that works with the selected mode
- **Movie-like Playback**: Playback automatically stops at the end and can be restarted
- **Smart Disabling**: Playback radio button is disabled until data is recorded
- **Visual Feedback**: Clear indication of selected mode and current state
- **Timeline Navigation**: Scrub through recorded time like a video player
- **Matches Java Version**: This behavior exactly matches the original Java implementation

## Technical Details

- **Recording Rate**: States are recorded at the simulation's fixed timestep (1/24 second)
- **Memory Management**: Maximum of 1000 recorded states (automatically pruned)
- **State Capture**: Records position, velocity, acceleration, and time for each frame
- **Playback Accuracy**: Exact reproduction of recorded motion with no interpolation
- **Timeline Precision**: Timeline scrubbing finds the closest recorded state to the requested time

## Comparison with Java Version

This implementation provides the same core functionality as the Java version:
- ✅ Record simulation states during playback
- ✅ Playback recorded states with exact timing
- ✅ Timeline scrubbing for navigation
- ✅ Visual indicators for recording/playback status
- ✅ Data management (clear/reset)
- ✅ Integration with existing simulation controls

The React version adds some modern UI improvements while maintaining the same underlying behavior and functionality.
