import { useEffect, useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';

export default function Teardown3D({
  frames = [],
  axis = 'z',
  spacing = 2.8,
  autoRotate = true,
  className = '',
  caption = '',
}) {
  const [index, setIndex] = useState(0);
  const safe = frames.filter(Boolean);
  const count = safe.length;

  useEffect(() => {
    if (count <= 1) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % count), 1600);
    return () => clearInterval(id);
  }, [count]);

  if (count === 0) {
    // Fallback wireframe geometric layers if no external image frames are globbed
    const fallbackLayers = [
      { title: 'BASE CHASSIS & PCB', color: '#1BBBC5', desc: 'Mainboard substrate & power planes' },
      { title: 'CPU & ACCELERATOR', color: '#8B5CF6', desc: '24-core compute cluster & thermal interface' },
      { title: 'MEMORY ARRAY (DDR5)', color: '#3B82F6', desc: 'High-bandwidth multi-channel RAM modules' },
      { title: 'THERMAL HEATSINK', color: '#10B981', desc: 'Copper vapor chamber & fin stack' },
      { title: 'ENCLOSURE SHIELD', color: '#64748B', desc: 'Anodized aluminum outer armor shell' }
    ];

    return (
      <div className={`teardown3d ${className}`} aria-label="Exploded component assembly animation">
        <Canvas
          camera={{ position: [0, 1.8, 8], fov: 42 }}
          gl={{ alpha: true, antialias: true }}
          dpr={[1, 2]}
          style={{ background: 'transparent', width: '100%', height: '460px', minHeight: '400px' }}
        >
          <FallbackScene layers={fallbackLayers} axis={axis} spacing={spacing} />
          <OrbitControls
            enableZoom={true}
            enablePan={false}
            autoRotate={autoRotate}
            autoRotateSpeed={0.8}
            minPolarAngle={Math.PI / 4}
            maxPolarAngle={(Math.PI * 3) / 4}
          />
        </Canvas>
        {caption ? <p className="teardown3d__caption">{caption}</p> : null}
      </div>
    );
  }

  return (
    <div className={`teardown3d ${className}`} aria-label="Exploded component assembly animation">
      <Canvas
        camera={{ position: [0, 1.5, 7], fov: 45 }}
        gl={{ alpha: true, antialias: true }}
        dpr={[1, 2]}
        style={{ background: 'transparent', width: '100%', height: '460px', minHeight: '400px' }}
      >
        <Scene frames={safe} axis={axis} spacing={spacing} index={index} />
        <OrbitControls
          enableZoom={true}
          enablePan={false}
          autoRotate={autoRotate}
          autoRotateSpeed={0.8}
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={(Math.PI * 3) / 4}
        />
      </Canvas>
      {caption ? <p className="teardown3d__caption">{caption}</p> : null}
      <div className="teardown3d__scrub" role="slider" aria-label="Scrub teardown frames" aria-valuenow={index} aria-valuemin={0} aria-valuemax={count - 1}>
        {safe.map((_, i) => (
          <button
            key={i}
            type="button"
            className={`teardown3d__dot ${i === index ? 'teardown3d__dot--active' : ''}`}
            aria-label={`Frame ${i + 1} of ${count}`}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </div>
  );
}

function FallbackScene({ layers, axis, spacing }) {
  const total = layers.length;
  const cx = (total - 1) / 2;
  return (
    <>
      <ambientLight intensity={0.9} />
      <directionalLight position={[6, 8, 6]} intensity={2.0} color="#1bbbc5" />
      <directionalLight position={[-6, -4, -6]} intensity={0.8} color="#8b5cf6" />
      {layers.map((layer, i) => {
        const t = (i - cx) * spacing;
        const pos = axis === 'x' ? [t, 0, 0] : axis === 'y' ? [0, t, 0] : [0, 0, t];
        return <FallbackPlate key={i} layer={layer} position={pos} index={i} total={total} />;
      })}
    </>
  );
}

function FallbackPlate({ layer, position, index, total }) {
  return (
    <group position={position}>
      <mesh rotation={[0, Math.PI / 4, 0]}>
        <boxGeometry args={[2.8, 0.15, 2.0]} />
        <meshStandardMaterial
          color={layer.color}
          roughness={0.3}
          metalness={0.8}
          emissive={layer.color}
          emissiveIntensity={0.2}
        />
      </mesh>
      <Html position={[0, -0.9, 0]} center distanceFactor={7}>
        <div style={{
          background: 'rgba(36, 31, 43, 0.92)',
          color: '#F5F2F7',
          padding: '6px 12px',
          borderRadius: '6px',
          fontSize: '11px',
          fontFamily: 'sans-serif',
          boxShadow: '0 8px 24px rgba(0,0,0,0.6)',
          whiteSpace: 'nowrap',
          border: '1px solid #1BBBC5',
          textAlign: 'center'
        }}>
          <div style={{ fontWeight: 700, color: '#1BBBC5', marginBottom: '2px' }}>LAYER 0{index + 1} : {layer.title}</div>
          <div style={{ fontSize: '9px', color: '#B9B0C0' }}>{layer.desc}</div>
        </div>
      </Html>
    </group>
  );
}

function Scene({ frames, axis, spacing, index }) {
  const total = frames.length;
  const cx = (total - 1) / 2;
  return (
    <>
      <ambientLight intensity={0.8} />
      <directionalLight position={[5, 8, 5]} intensity={1.8} color="#1bbbc5" />
      <directionalLight position={[-5, -4, -5]} intensity={0.6} color="#8b5cf6" />
      {frames.map((src, i) => {
        const t = (i - cx) * spacing;
        const pos = axis === 'x' ? [t, 0, 0] : axis === 'y' ? [0, t, 0] : [0, 0, t];
        return <Plane key={src + i} src={src} position={pos} active={i === index} index={i} total={total} />;
      })}
    </>
  );
}

function Plane({ src, position, active, index, total }) {
  const [texture, setTexture] = useState(null);

  useEffect(() => {
    const loader = new THREE.TextureLoader();
    loader.load(
      src,
      (tex) => setTexture(tex),
      undefined,
      (err) => {
        console.warn('Failed to load texture:', src, err);
      }
    );
  }, [src]);

  const opacity = active ? 1 : 0.4;
  const scale = active ? 1.04 : 0.96;

  return (
    <group position={position}>
      <mesh scale={[scale, scale, scale]}>
        <planeGeometry args={[3.4, 2.5]} />
        {texture ? (
          <meshStandardMaterial
            map={texture}
            transparent={true}
            opacity={opacity}
            side={THREE.DoubleSide}
            roughness={0.2}
            metalness={0.7}
          />
        ) : (
          <meshStandardMaterial
            color="#241F2B"
            transparent={true}
            opacity={0.85}
            side={THREE.DoubleSide}
          />
        )}
      </mesh>
      <Html position={[0, -1.5, 0]} center distanceFactor={8}>
        <div style={{
          background: active ? '#1BBBC5' : '#241F2B',
          color: active ? '#120F17' : '#F5F2F7',
          padding: '4px 10px',
          borderRadius: '4px',
          fontSize: '11px',
          fontWeight: 700,
          fontFamily: 'monospace',
          letterSpacing: '0.05em',
          boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
          whiteSpace: 'nowrap',
          border: '1px solid #342D3B',
          transition: 'all 0.3s ease'
        }}>
          LAYER {index + 1} / {total}
        </div>
      </Html>
    </group>
  );
}
