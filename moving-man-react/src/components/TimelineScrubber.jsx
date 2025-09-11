import { useState, useEffect } from 'react';
import useSimStore from '../store/useSimStore';

export function TimelineScrubber() {
  const recordAndPlaybackModel = useSimStore((s) => s.recordAndPlaybackModel);
  const selectedMode = useSimStore((s) => s.selectedMode);
  const setPlaybackTime = useSimStore((s) => s.setPlaybackTime);
  const currentSimulationTime = useSimStore((s) => s.time); // Current simulation time
  const [isDragging, setIsDragging] = useState(false);
  const [localTime, setLocalTime] = useState(0);

  // Update local time during playback - sync with current simulation time when playing
  useEffect(() => {
    if (!isDragging) {
      if (recordAndPlaybackModel.isPlaying) {
        // During playback, sync with current simulation time
        setLocalTime(currentSimulationTime);
      } else {
        // When not playing, use the stored playback time (for scrubbing)
        setLocalTime(recordAndPlaybackModel.playbackTime);
      }
    }
  }, [recordAndPlaybackModel.playbackTime, recordAndPlaybackModel.isPlaying, currentSimulationTime, isDragging]);

  const maxTime = recordAndPlaybackModel.recordedStates.length > 0 
    ? recordAndPlaybackModel.recordedStates[recordAndPlaybackModel.recordedStates.length - 1].time 
    : 0;

  const handleMouseDown = (e) => {
    if (!recordAndPlaybackModel.hasRecordedData) return;
    setIsDragging(true);
    handleTimeChange(e);
  };

  const handleMouseMove = (e) => {
    if (!isDragging || !recordAndPlaybackModel.hasRecordedData) return;
    handleTimeChange(e);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTimeChange = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, x / rect.width));
    const newTime = percentage * maxTime;
    setLocalTime(newTime);
    setPlaybackTime(newTime);
    
    // When scrubbing, update the simulation state to show the recorded state at that time
    const state = recordAndPlaybackModel.recordedStates.find(s => Math.abs(s.time - newTime) < 0.1);
    if (state) {
      // Update only the main simulation state - don't modify histories directly
      // The histories are managed separately in the store based on mode
      useSimStore.setState({ 
        position: state.position,
        velocity: state.velocity,
        acceleration: state.acceleration,
        time: state.time,
        prevPosition: state.position // Prevent interpolation jumps
      });
    }
  };

  const handleClick = (e) => {
    if (!recordAndPlaybackModel.hasRecordedData) return;
    handleTimeChange(e);
  };

  if (!recordAndPlaybackModel.hasRecordedData || selectedMode !== 'playback') {
    return null;
  }

  const progress = maxTime > 0 ? (localTime / maxTime) * 100 : 0;

  return (
    <div style={{ 
      display: 'flex', 
      alignItems: 'center', 
      gap: 8, 
      padding: '8px 0',
      borderTop: '1px solid #ccc',
      marginTop: 8
    }}>
      <span style={{ fontSize: 12, minWidth: 40 }}>Timeline:</span>
      <div 
        style={{
          flex: 1,
          height: 20,
          backgroundColor: '#f0f0f0',
          borderRadius: 10,
          position: 'relative',
          cursor: 'pointer',
          border: '1px solid #ccc'
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onClick={handleClick}
      >
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            height: '100%',
            width: `${progress}%`,
            backgroundColor: '#4CAF50',
            borderRadius: 10,
            transition: isDragging ? 'none' : 'width 0.1s ease'
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: `${progress}%`,
            top: '50%',
            transform: 'translate(-50%, -50%)',
            width: 12,
            height: 12,
            backgroundColor: '#2196F3',
            borderRadius: '50%',
            border: '2px solid white',
            cursor: 'grab'
          }}
        />
      </div>
      <span style={{ fontSize: 12, minWidth: 60 }}>
        {localTime.toFixed(1)}s / {maxTime.toFixed(1)}s
      </span>
    </div>
  );
}

export default TimelineScrubber;
