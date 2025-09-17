import { Canvas, useFrame } from '@react-three/fiber';
import { OrthographicCamera, Text } from '@react-three/drei';
import { useEffect, useRef, useState } from 'react';

function ManSprite({ position, prevPosition }) {
	const spriteRef = useRef();
	const accumulatorRef = useRef(0);
	const FIXED_DT = 1 / 24;

	useFrame((state, delta) => {
		accumulatorRef.current += delta;
		let alpha = accumulatorRef.current / FIXED_DT;
		if (alpha > 1) { alpha = 1; }
		const x = prevPosition + (position - prevPosition) * alpha;
		if (spriteRef.current) {
			spriteRef.current.position.x = x;
		}
	});

	return (
		<sprite ref={spriteRef} scale={[0.8, 1.2, 1]} position={[position, 0, 0]}>
			<spriteMaterial attach="material" color="orange" />
		</sprite>
	);
}

function Ground() {
	// Create ruler markings for meters
	const markers = [];
	const MARKER_RANGE = 20; // Show markers from -20 to +20 meters
	
	// Major markers (every 2 meters only)
	for (let i = -MARKER_RANGE; i <= MARKER_RANGE; i++) {
		// Only show markers every 2 meters (and 0)
		if (i % 2 === 0) {
			const markerHeight = 0.3;
			const markerWidth = 0.02;
			
			markers.push(
				<mesh key={`marker-${i}`} position={[i, -0.45 + markerHeight/2, 0]}>
					<boxGeometry args={[markerWidth, markerHeight, 0.02]} />
					<meshBasicMaterial color="#2d5016" />
				</mesh>
			);
			
			// Add text labels for markers (skip 0, it has red marker)
			if (i !== 0) {
				markers.push(
					<Text 
						key={`text-${i}`} 
						position={[i, -0.75, 0.01]} // Position below the ground
						fontSize={0.22} // 16px equivalent
						color="#2d5016"
						anchorX="center"
						anchorY="middle"
					>
						{i}
					</Text>
				);
			}
		}
	}
	
	return (
		<group>
			{/* Main ground - moved up */}
			<mesh position={[0, -0.6, 0]}>
				<planeGeometry args={[50, 0.1]} />
				<meshBasicMaterial color="#4a7a4a" />
			</mesh>
			
			{/* Ruler markings */}
			{markers}
			
			{/* Center line (0 meter marker) - adjusted position */}
			<mesh position={[0, -0.4, 0]}>
				<boxGeometry args={[0.03, 0.4, 0.02]} />
				<meshBasicMaterial color="#ff4444" />
			</mesh>
			
			{/* Zero label at red center line */}
			<Text 
				position={[0, -0.75, 0.01]}
				fontSize={0.22}
				color="#ff4444"
				anchorX="center"
				anchorY="middle"
			>
				0 meters
			</Text>
		</group>
	);
}

export function MovingManCanvas({ position, velocity, acceleration, time, playing, onStep }) {
	const [prevPosition, setPrevPosition] = useState(position);
	const last = useRef(performance.now());
	const accumulatorRef = useRef(0);
	const FIXED_DT = 1 / 24; // Match Java: MovingManModel.DT
	const MAX_STEPS_PER_FRAME = 5; // prevent spiral of death
	
	// Update prevPosition when position changes
	useEffect(() => {
		setPrevPosition(position);
	}, [position]);

	useEffect(() => {
		let raf;
		function loop(now) {
			const frameSeconds = Math.min(0.1, (now - last.current) / 1000);
			last.current = now;
			if (playing) {
				accumulatorRef.current += frameSeconds;
				let steps = 0;
				while (accumulatorRef.current >= FIXED_DT && steps < MAX_STEPS_PER_FRAME) {
					onStep(FIXED_DT);
					accumulatorRef.current -= FIXED_DT;
					steps += 1;
				}
			}
			raf = requestAnimationFrame(loop);
		}
		raf = requestAnimationFrame(loop);
		return () => cancelAnimationFrame(raf);
	}, [playing, onStep]);

	return (
		<Canvas orthographic flat style={{ width: '100%', height: 125, background: '#eef3ff', borderRadius: 8 }}>
			<OrthographicCamera makeDefault position={[0, 0, 10]} zoom={60} />
			<ambientLight intensity={1} />
			<Ground />
			<ManSprite position={position} prevPosition={prevPosition} />
		</Canvas>
	);
}

export default MovingManCanvas;

