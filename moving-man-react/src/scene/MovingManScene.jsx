import { Canvas } from '@react-three/fiber';
import { OrthographicCamera } from '@react-three/drei';
import { useEffect, useRef } from 'react';
import useSimStore from '../store/useSimStore';

function ManSprite() {
	const position = useSimStore((s) => s.position);
	// Map 1D position to 2D x coordinate; scale scene units to pixels-ish
	const x = position;
	return (
		<sprite scale={[0.8, 1.2, 1]} position={[x, 0, 0]}>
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

	useEffect(() => {
		let raf;
		function loop(now) {
			const dt = Math.min(0.05, (now - last.current) / 1000);
			last.current = now;
			if (playing) {
				step(dt);
			}
			raf = requestAnimationFrame(loop);
		}
		raf = requestAnimationFrame(loop);
		return () => cancelAnimationFrame(raf);
	}, [playing, step]);

	return (
		<Canvas orthographic flat style={{ width: '100%', height: 300, background: '#eef3ff', borderRadius: 8 }}>
			<OrthographicCamera makeDefault position={[0, 0, 10]} zoom={60} />
			<ambientLight intensity={1} />
			<Ground />
			<ManSprite />
		</Canvas>
	);
}

export default MovingManCanvas;

