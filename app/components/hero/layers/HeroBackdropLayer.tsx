"use client";

import { Suspense, useEffect, useMemo, useRef, forwardRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";

type HeroBackdropLayerProps = {
  videoSrc?: string;
  posterSrc?: string;
  scrollProgressRef: React.MutableRefObject<number>;
};

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uPoster;
  uniform sampler2D uVideo;
  uniform vec2 uPlaneSize;
  uniform vec2 uMediaSize;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uScroll;
  uniform float uVideoMix;

  varying vec2 vUv;

  vec2 getCoverUv(vec2 uv, vec2 planeSize, vec2 mediaSize) {
    float planeRatio = planeSize.x / max(planeSize.y, 0.0001);
    float mediaRatio = mediaSize.x / max(mediaSize.y, 0.0001);
    vec2 ratio = vec2(
      min(planeRatio / mediaRatio, 1.0),
      min(mediaRatio / planeRatio, 1.0)
    );
    return uv * ratio + (1.0 - ratio) * 0.5;
  }

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  // Real-time Dubai Quiet-Luxury Color Grade (applied identically to both Poster & Live Video!)
  vec3 gradeLuxuryDubai(vec3 col) {
    // 1. Suppress harsh electric-blue LED strip
    float blueExcess = clamp(col.b - max(col.r, col.g), 0.0, 1.0);
    col.b -= blueExcess * 0.86;
    col.g -= blueExcess * 0.36;
    col.r += blueExcess * 0.06;

    // 2. Pull cold twilight blues into deep architectural Espresso shadow
    float coolMask = smoothstep(0.03, 0.30, col.b - col.r);
    float luma = dot(col, vec3(0.299, 0.587, 0.114));
    vec3 espressoSky = vec3(0.086, 0.078, 0.072);
    col = mix(col, mix(vec3(luma * 0.72), espressoSky, 0.52), coolMask * 0.82);

    // 3. Harmonize warm highlights to Burnished Bronze & Travertine
    vec3 desaturated = mix(vec3(dot(col, vec3(0.299, 0.587, 0.114))), col, 0.86);
    vec3 bronzeWarmth = vec3(1.06, 0.99, 0.90);
    col = mix(espressoSky, desaturated * bronzeWarmth, 0.94);

    col = smoothstep(0.02, 0.97, col);
    return col;
  }

  void main() {
    // Subtle 1.14 crop removes Veo watermark cleanly across every aspect ratio
    float zoom = 1.14 + uScroll * 0.08;
    vec2 centered = (vUv - vec2(0.5, 0.47)) / zoom + vec2(0.5, 0.51);

    // Slowest depth layer (0.2x)
    vec2 parallax = (uMouse - 0.5) * 0.018;
    vec2 uv = getCoverUv(centered + parallax, uPlaneSize, uMediaSize);

    // Seamless Poster (Frame 0) -> Live Boomerang Video handoff with zero color shift
    vec3 posterCol = texture2D(uPoster, uv).rgb;
    vec3 videoCol = uVideoMix > 0.001 ? texture2D(uVideo, uv).rgb : posterCol;
    vec3 color = mix(posterCol, videoCol, uVideoMix);

    color = gradeLuxuryDubai(color);

    // Warm bronze light bloom subtly tracking pointer
    float dist = distance(vUv, uMouse);
    color += vec3(0.788, 0.651, 0.494) * exp(-dist * 3.5) * 0.05;

    // Sculpted Espresso atmospheric scrims for Navbar & Center Headline clarity
    vec3 espresso = vec3(0.086, 0.078, 0.071);
    float topScrim = smoothstep(0.68, 1.0, vUv.y) * 0.62;
    float bottomScrim = smoothstep(0.26, 0.0, vUv.y) * 0.48;
    float centerSoftHalo = exp(-pow(distance(vUv, vec2(0.5, 0.5)) * 2.1, 2.0)) * 0.34;
    float edgeVig = smoothstep(0.42, 1.06, distance(vUv, vec2(0.5, 0.5))) * 0.36;

    float totalScrim = clamp(topScrim + bottomScrim + centerSoftHalo + edgeVig, 0.0, 0.80);
    color = mix(color, espresso, totalScrim);

    // Ultra-fine editorial cinema grain
    float grain = (hash(vUv * 860.0 + fract(uTime)) - 0.5) * 0.018;
    color += grain;

    gl_FragColor = vec4(color, 1.0);
  }
`;

function VideoShaderPlane({
  videoRef,
  posterSrc,
  scrollProgressRef,
}: {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  posterSrc: string;
  scrollProgressRef: React.MutableRefObject<number>;
}) {
  const { viewport, size } = useThree();
  const posterTexture = useTexture(posterSrc);
  const mouseTarget = useRef(new THREE.Vector2(0.5, 0.5));
  const mouseCurrent = useRef(new THREE.Vector2(0.5, 0.5));
  const textureRef = useRef<THREE.VideoTexture | null>(null);

  useEffect(() => {
    posterTexture.colorSpace = THREE.SRGBColorSpace;
    posterTexture.minFilter = THREE.LinearFilter;
    posterTexture.magFilter = THREE.LinearFilter;
  }, [posterTexture]);

  const uniforms = useMemo(
    () => ({
      uPoster: { value: posterTexture },
      uVideo: { value: posterTexture as THREE.Texture },
      uPlaneSize: { value: new THREE.Vector2(size.width || 1280, size.height || 720) },
      uMediaSize: { value: new THREE.Vector2(1280, 720) },
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uScroll: { value: 0 },
      uVideoMix: { value: 0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [posterTexture],
  );

  // React 19 Strict-Mode safe VideoTexture binding
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const tex = new THREE.VideoTexture(video);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;

    textureRef.current = tex;
    uniforms.uVideo.value = tex;

    const syncDimensions = () => {
      if (video.videoWidth > 0 && video.videoHeight > 0) {
        uniforms.uMediaSize.value.set(video.videoWidth, video.videoHeight);
      }
    };

    syncDimensions();
    video.addEventListener("loadedmetadata", syncDimensions);
    video.addEventListener("loadeddata", syncDimensions);

    const playPromise = video.play();
    if (playPromise) {
      playPromise.catch(() => {});
    }

    return () => {
      video.removeEventListener("loadedmetadata", syncDimensions);
      video.removeEventListener("loadeddata", syncDimensions);
      tex.dispose();
      textureRef.current = null;
      uniforms.uVideo.value = posterTexture;
      uniforms.uVideoMix.value = 0;
    };
  }, [videoRef, uniforms, posterTexture]);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouseTarget.current.set(
        e.clientX / Math.max(window.innerWidth, 1),
        1 - e.clientY / Math.max(window.innerHeight, 1),
      );
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  useFrame((state, delta) => {
    uniforms.uPlaneSize.value.set(state.size.width, state.size.height);
    uniforms.uTime.value += delta;
    mouseCurrent.current.lerp(mouseTarget.current, 0.045);
    uniforms.uMouse.value.copy(mouseCurrent.current);
    uniforms.uScroll.value = THREE.MathUtils.lerp(
      uniforms.uScroll.value,
      scrollProgressRef.current,
      0.08,
    );

    const video = videoRef.current;
    const tex = textureRef.current;

    // Crossfade smoothly from Frame-0 Poster -> Live Seamless Boomerang Video once playing
    if (
      video &&
      tex &&
      video.readyState >= video.HAVE_CURRENT_DATA &&
      !video.paused &&
      video.currentTime > 0
    ) {
      if (video.videoWidth > 0 && video.videoHeight > 0) {
        uniforms.uMediaSize.value.set(video.videoWidth, video.videoHeight);
      }
      tex.needsUpdate = true;
      uniforms.uVideoMix.value = THREE.MathUtils.lerp(
        uniforms.uVideoMix.value,
        1,
        0.12,
      );
    }
  });

  return (
    <mesh>
      <planeGeometry args={[viewport.width, viewport.height]} />
      <shaderMaterial
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        uniforms={uniforms}
        depthWrite={false}
      />
    </mesh>
  );
}

/**
 * LAYER 1 — INSTANT FRAME-0 POSTER + SEAMLESS PING-PONG BOOMERANG WEBGL VIDEO
 * - Slow internet: Displays lightweight Frame-0 hero-poster.jpg immediately inside the exact same GLSL color grade
 * - Once buffered: Crossfades invisibly into the forward->reverse->forward boomerang MP4 (zero jump cut!)
 */
const HeroBackdropLayer = forwardRef<HTMLDivElement, HeroBackdropLayerProps>(
  function HeroBackdropLayer(
    {
      videoSrc = "/hero-penthouse-boomerang.mp4",
      posterSrc = "/hero-poster.jpg",
      scrollProgressRef,
    },
    ref,
  ) {
    const videoRef = useRef<HTMLVideoElement>(null);

    return (
      <div
        ref={ref}
        data-hero-layer="backdrop"
        className="absolute inset-0 z-0 h-full w-full overflow-hidden bg-espresso origin-center will-change-transform"
      >
        {/* Instant zero-latency Frame-0 fallback behind Canvas (also hosts persistent DOM <video>) */}
        <video
          ref={videoRef}
          src={videoSrc}
          poster={posterSrc}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          className="absolute inset-0 h-full w-full scale-[1.14] object-cover object-center brightness-[0.72] sepia-[0.22] saturate-[0.75]"
        />

        {/* Real-time GLSL Color-Graded WebGL Stage (Poster -> Boomerang Video) */}
        <Canvas
          className="relative z-10 block h-full w-full"
          camera={{ position: [0, 0, 5], fov: 45 }}
          dpr={[1, 1.75]}
          gl={{ antialias: true, powerPreference: "high-performance" }}
        >
          <Suspense fallback={null}>
            <VideoShaderPlane
              videoRef={videoRef}
              posterSrc={posterSrc}
              scrollProgressRef={scrollProgressRef}
            />
          </Suspense>
        </Canvas>
      </div>
    );
  },
);

export default HeroBackdropLayer;
