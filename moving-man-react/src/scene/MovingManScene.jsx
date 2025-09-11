import { Canvas, useFrame } from '@react-three/fiber';
import { OrthographicCamera } from '@react-three/drei';
import { useEffect, useRef } from 'react';
import useSimStore from '../store/useSimStore';

function ManSprite() {
	const position = useSimStore((s) => s.position);
	const prevPosition = useSimStore((s) => s.prevPosition);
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
	return (
		<mesh position={[0, -0.8, 0]}>
			<planeGeometry args={[100, 0.2]} />
			<meshBasicMaterial color="#4a7a4a" />
		</mesh>
	);
}

export function MovingManCanvas() {
	const playing = useSimStore((s) => s.playing);
	const step = useSimStore((s) => s.step);
	const last = useRef(performance.now());
	const accumulatorRef = useRef(0);
	const FIXED_DT = 1 / 24; // Match Java: MovingManModel.DT
	const MAX_STEPS_PER_FRAME = 5; // prevent spiral of death

	useEffect(() => {
		let raf;
		function loop(now) {
			const frameSeconds = Math.min(0.1, (now - last.current) / 1000);
			last.current = now;
			if (playing) {
				accumulatorRef.current += frameSeconds;
				let steps = 0;
				while (accumulatorRef.current >= FIXED_DT && steps < MAX_STEPS_PER_FRAME) {
					step(FIXED_DT);
					accumulatorRef.current -= FIXED_DT;
					steps += 1;
				}
			}
			raf = requestAnimationFrame(loop);
		}
		raf = requestAnimationFrame(loop);
		return () => cancelAnimationFrame(raf);
	}, [playing, step]);

	return (
		<Canvas orthographic flat style={{ width: '100%', height: 125, background: '#eef3ff', borderRadius: 8 }}>
			<OrthographicCamera makeDefault position={[0, 0, 10]} zoom={60} />
			<ambientLight intensity={1} />
			<Ground />
			<ManSprite />
		</Canvas>
	);
}

export default MovingManCanvas;

