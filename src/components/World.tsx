"use client";
import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF, useKTX2, useTexture } from "@react-three/drei";
import * as T from "three";
import gsap from "gsap";
import { objects, type Section } from "@/content";
export type WorldProps = {
  active: Section | null;
  day: boolean;
  compact: boolean;
  reduced: boolean;
  started: number;
  ready: () => void;
  failed: () => void;
};
const FOV = T.MathUtils.radToDeg(2 * Math.atan(1.36 / 3));
function projection() {
  const c = new T.PerspectiveCamera(FOV, 1.5, 0.012, 16);
  c.position.set(0, 0.64, 1.62);
  c.lookAt(0, 0.209, 0);
  c.updateMatrixWorld();
  return c;
}
const base = projection();
const projector = new T.Matrix4().multiplyMatrices(
  base.projectionMatrix,
  base.matrixWorldInverse,
);
const vertexShader = `
uniform mat4 projector;
varying vec4 vSource;
void main() {
 vec4 world = modelMatrix * vec4(position,1.);
 vSource = projector * world;
 gl_Position = projectionMatrix * viewMatrix * world;
}
`;
const fragmentShader = `
uniform sampler2D frameA,frameB,roomA,roomB;
uniform float daylight,focus,ambient,screen;
uniform bool room,glass;
varying vec4 vSource;
void main(){
 vec2 uv=vSource.xy/vSource.w*.5+.5;
 vec3 rgb=mix(texture2D(frameA,uv).rgb, texture2D(frameB,uv).rgb, daylight);
 if(room && focus>.001){
   vec2 flipped=vec2(uv.x,1.-uv.y);
   rgb=mix(rgb,mix(texture2D(roomA,flipped).rgb,texture2D(roomB,flipped).rgb, daylight),focus);
 }
 if(glass){
   rgb=mix(vec3(.003,.004,.006),rgb,screen);
 }
 gl_FragColor=vec4(rgb*ambient,1.);
 #include <colorspace_fragment>
}
`;
function Scene({
  active,
  compact,
  reduced,
  started,
  ready,
  failed,
  day,
}: WorldProps) {
  const { scene } = useGLTF(
    compact ? "/studio/compact.glb" : "/studio/studio.glb",
    false,
    true,
  );
  const [a, b] = useTexture(
    ["night", "day"].map(
      (s) => "/studio/" + s + (compact ? "-small" : "") + ".webp",
    ),
  );
  const [ra, rb] = useKTX2(
    ["/studio/night.ktx2", "/studio/day.ktx2"],
    "/basis/",
  );
  const { gl, camera, invalidate, setDpr } = useThree();
  const uniforms = useMemo(() => {
    for (const texture of [a, b, ra, rb]) texture.colorSpace = T.SRGBColorSpace;
    for (const texture of [a, b]) {
      texture.minFilter = T.LinearFilter;
      texture.generateMipmaps = false;
      texture.needsUpdate = true;
    }
    return {
      frameA: { value: a },
      frameB: { value: b },
      roomA: { value: ra },
      roomB: { value: rb },
      focus: { value: 0 },
      daylight: { value: 0 },
      projector: { value: projector },
      ambient: { value: 1 },
      screen: { value: 1 },
    };
  }, [a, b, ra, rb]);
  const model = useMemo(() => {
    const copy = scene.clone();
    copy.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.material = new T.ShaderMaterial({
          vertexShader,
          fragmentShader,
          uniforms: {
            ...uniforms,
            room: { value: o.name === "mesh_room" },
            glass: {
              value:
                o.name === "mesh_editor" ||
                o.name === "mesh_screen" ||
                o.name === "mesh_phone",
            },
          },
          side: T.DoubleSide,
        });
      }
    });
    return copy;
  }, [scene, uniforms]);
  const motion = useRef({
    x: 0,
    y: 0,
    z: 0,
    pan: 0,
    tilt: 0,
    zoom: 1,
    amount: 0,
  });
  const gaze = useRef({ x: 0, y: 0 });
  const hasFrame = useRef(false);
  const entry = useRef<T.Group>(null);
  const cam = camera as T.PerspectiveCamera;
  useEffect(() => {
    const canvas = gl.domElement;
    canvas.addEventListener("webglcontextlost", failed);
    const pointer = (e: PointerEvent) => {
      if (reduced || compact || active || e.pointerType !== "mouse") return;
      gsap.to(gaze.current, {
        x: (e.clientX / innerWidth - 0.5) * 0.046,
        y: (e.clientY / innerHeight - 0.5) * 0.027,
        overwrite: true,
        duration: 0.74,
        ease: "power2.out",
        onUpdate: invalidate,
      });
    };
    window.addEventListener("pointermove", pointer);
    const target = gaze.current;
    return () => {
      canvas.removeEventListener("webglcontextlost", failed);
      window.removeEventListener("pointermove", pointer);
      gsap.killTweensOf(target);
    };
  }, [gl, active, reduced, compact, failed, invalidate]);
  useEffect(() => {
    const light = gsap.to(uniforms.daylight, {
      value: day ? 1 : 0,
      duration: reduced ? 0 : 0.86,
      onUpdate: invalidate,
      ease: "sine.inOut",
    });
    return () => {
      light.kill();
    };
  }, [day, reduced, uniforms, invalidate]);
  useEffect(() => {
    const item = objects.find((o) => o.id === active);
    const px = item?.id === "projects" ? 750 : item?.x || 750,
      py = item?.id === "projects" ? 380 : item?.y || 500;
    const x = (px / 1500 - 0.5) * 1.36,
      y = ((0.5 - py / 1000) * 1.36) / 1.5;
    const side = px > 800 ? 1 : -1;
    const z = item ? (compact ? 0.12 : 0.238) : 0;
    const zoom = item ? (item.id === "projects" ? 1.19 : 1.56) : 1;
    const off = item && !compact ? side * 0.23 : 0;
    const anim = gsap.to(motion.current, {
      x: x * z * 0.4,
      y: y * z * 0.4,
      z,
      zoom,
      amount: item ? 1 : 0,
      pan: item ? x * (1 + z * 0.37) - off / zoom : 0,
      tilt: item ? y * (1 + z * 0.37) : 0,
      duration: reduced ? 0 : 0.96,
      ease: "power3.inOut",
      onUpdate: invalidate,
      onStart: () => setDpr(Math.min(devicePixelRatio, compact ? 0.78 : 1)),
      onComplete: () =>
        setDpr(Math.min(devicePixelRatio, compact ? 1.1 : 1.55)),
    });
    return () => {
      anim.kill();
    };
  }, [active, reduced, invalidate, compact, setDpr]);
  useFrame(() => {
    const m = motion.current;
    const age =
      reduced || active ? 3000 : started ? performance.now() - started : 0;
    const entrance = Math.pow(1 - T.MathUtils.clamp(age / 1950, 0, 1), 3);
    const px = gaze.current.x * (1 - m.amount),
      py = gaze.current.y * (1 - m.amount);
    cam.position.copy(base.position);
    cam.quaternion.copy(base.quaternion);
    cam.translateZ(entrance * 0.47 - m.z);
    cam.translateX(px + m.x);
    cam.translateY(m.y - py);
    cam.rotateY(-Math.atan(m.pan) + px / 1.77);
    cam.rotateX(Math.atan(m.tilt) + py / 1.77);
    cam.zoom = m.zoom;
    cam.updateProjectionMatrix();
    uniforms.focus.value = Math.max(
      entrance,
      T.MathUtils.smoothstep(m.amount, 0, 0.58),
    );
    uniforms.ambient.value =
      0.13 + 0.87 * T.MathUtils.smoothstep(age, 100, 805);
    uniforms.screen.value = T.MathUtils.smoothstep(age, 555, 1125);
    if (entry.current) entry.current.visible = entrance > 0.28;
    if (age < 2000) invalidate();
    if (!hasFrame.current) {
      hasFrame.current = true;
      requestAnimationFrame(ready);
    }
  });
  return (
    <>
      <primitive object={model} />
      <group ref={entry} position={[0, 0.735, 1.81]}>
        {[-1, 1].map((i) => (
          <mesh key={i} position={[i * 0.43, 0, 0]}>
            <boxGeometry args={[0.64, 2, 0.108]} />
            <meshBasicMaterial color="#100d0d" />
          </mesh>
        ))}
      </group>
    </>
  );
}
export default function World(props: WorldProps) {
  return (
    <Canvas
      dpr={[0.8, props.compact ? 1 : 1.55]}
      frameloop="demand"
      camera={{ fov: FOV, near: 0.012, far: 16 }}
      gl={{
        alpha: false,
        antialias: !props.compact,
        powerPreference: "low-power",
      }}
      fallback={null}
    >
      <Suspense fallback={null}>
        <Scene {...props} />
      </Suspense>
    </Canvas>
  );
}
