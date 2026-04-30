"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Mesh, Group } from "three";
import { Vector3 } from "three";
import { getMotionSeed, getShape, type ShapeName } from "../lib/shapes";
import { getProject, projects, type Lang, type Project } from "../lib/projects";
import styles from "./PortfolioExperience.module.css";

type Pointer = {
  x: number;
  y: number;
  active: boolean;
};

type NodePlacement = {
  project: Project;
  x: number;
  y: number;
};

const frameLines = [
  "┌────────────────────────────────────────────────────────────┐",
  "│                                                            │",
  "├────────────────────────────────────────────────────────────┤",
  "│                                                            │",
  "│                                                            │",
  "│                                                            │",
  "└──────────────────────────────────────────────────────[x]───┘"
];

export function PortfolioExperience({ lang }: { lang: Lang }) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pointer, setPointer] = useState<Pointer>({ x: 0, y: 0, active: false });
  const expandedProject = expandedId ? getProject(expandedId) : undefined;

  const openProject = useCallback((id: string) => {
    setExpandedId(id);
    window.history.pushState(null, "", `${window.location.pathname}#${id}`);
  }, []);

  const closeProject = useCallback(() => {
    setExpandedId(null);
    window.history.pushState(null, "", window.location.pathname);
  }, []);

  useEffect(() => {
    const syncHash = () => {
      const id = window.location.hash.replace("#", "");
      setExpandedId(getProject(id) ? id : null);
    };

    syncHash();
    window.addEventListener("hashchange", syncHash);
    window.addEventListener("popstate", syncHash);

    return () => {
      window.removeEventListener("hashchange", syncHash);
      window.removeEventListener("popstate", syncHash);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeProject();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeProject]);

  const hash = expandedId ? `#${expandedId}` : "";

  return (
    <main
      className={styles.shell}
      onMouseMove={(event) => setPointer({ x: event.clientX, y: event.clientY, active: true })}
      onMouseLeave={() => setPointer((current) => ({ ...current, active: false }))}
    >
      <header className={styles.header} aria-label="site header">
        <a className={styles.brand} href="/">
          giwan / portfolio
        </a>
        <nav className={styles.langToggle} aria-label="language">
          <a className={lang === "ko" ? styles.activeLang : undefined} href={`/${hash}`}>
            {lang === "ko" ? "[ko]" : "ko"}
          </a>
          <span>/</span>
          <a className={lang === "en" ? styles.activeLang : undefined} href={`/en${hash}`}>
            {lang === "en" ? "[en]" : "en"}
          </a>
        </nav>
      </header>

      <div className={styles.canvasWrap} aria-hidden={expandedId ? "true" : "false"}>
        <Canvas camera={{ position: [0, 0, 9], fov: 46 }} dpr={[1, 1.6]}>
          <color attach="background" args={["#0a0a0a"]} />
          <ambientLight intensity={1.6} />
          <NodeField
            lang={lang}
            pointer={pointer}
            expandedId={expandedId}
            hoveredId={hoveredId}
            setHoveredId={setHoveredId}
            openProject={openProject}
          />
        </Canvas>
      </div>

      <div
        className={styles.cursor}
        style={{
          opacity: pointer.active ? 0.72 : 0,
          transform: `translate3d(${pointer.x}px, ${pointer.y}px, 0)`
        }}
      >
        +
      </div>

      <AnimatePresence>
        {expandedProject ? (
          <ProjectPanel
            key={expandedProject.id}
            project={expandedProject}
            lang={lang}
            onClose={closeProject}
          />
        ) : null}
      </AnimatePresence>

      <p className={styles.meta}>2026 spring · computer graphics</p>
    </main>
  );
}

function NodeField({
  lang,
  pointer,
  expandedId,
  hoveredId,
  setHoveredId,
  openProject
}: {
  lang: Lang;
  pointer: Pointer;
  expandedId: string | null;
  hoveredId: string | null;
  setHoveredId: (id: string | null) => void;
  openProject: (id: string) => void;
}) {
  const placements = useMemo<NodePlacement[]>(() => {
    const coordinates = [
      [0.02, -0.76],
      [0.34, -0.44],
      [0.72, -0.34],
      [0.6, 0.1],
      [0.72, 0.48],
      [0.18, 0.44],
      [-0.22, 0.7],
      [-0.5, 0.28],
      [-0.8, 0.04],
      [-0.48, -0.38],
      [-0.18, -0.68]
    ];

    return projects.map((project, index) => {
      const [x, y] = coordinates[index] ?? [0, 0];

      return {
        project,
        x,
        y
      };
    });
  }, []);

  return (
    <>
      {placements.map((placement) => (
        <ProjectNode
          key={placement.project.id}
          placement={placement}
          lang={lang}
          pointer={pointer}
          isExpanded={expandedId === placement.project.id}
          hasExpanded={Boolean(expandedId)}
          isHovered={hoveredId === placement.project.id}
          setHoveredId={setHoveredId}
          openProject={openProject}
        />
      ))}
    </>
  );
}

function ProjectNode({
  placement,
  lang,
  pointer,
  isExpanded,
  hasExpanded,
  isHovered,
  setHoveredId,
  openProject
}: {
  placement: NodePlacement;
  lang: Lang;
  pointer: Pointer;
  isExpanded: boolean;
  hasExpanded: boolean;
  isHovered: boolean;
  setHoveredId: (id: string | null) => void;
  openProject: (id: string) => void;
}) {
  const groupRef = useRef<Group>(null);
  const meshRef = useRef<Mesh>(null);
  const lastFrame = useRef(0);
  const position = useRef(new Vector3());
  const seed = useMemo(() => getMotionSeed(placement.project.id), [placement.project.id]);
  const shape = useMemo(() => getShape(placement.project.id), [placement.project.id]);
  const { viewport, size } = useThree();

  useFrame(({ clock }) => {
    const elapsed = clock.elapsedTime;
    if (elapsed - lastFrame.current < 1 / 30) return;
    lastFrame.current = elapsed;

    const group = groupRef.current;
    const mesh = meshRef.current;
    if (!group || !mesh) return;

    const baseX = placement.x * viewport.width * 0.45;
    const baseY = placement.y * viewport.height * 0.38;
    const floatX = Math.sin(elapsed * 0.52 + seed.phase) * seed.floatX;
    const floatY = Math.cos(elapsed * 0.43 + seed.phase * 1.3) * seed.floatY;
    const target = new Vector3(baseX + floatX, baseY + floatY, isExpanded ? 0.4 : 0);

    if (pointer.active && !isExpanded) {
      const mouseX = (pointer.x / size.width - 0.5) * viewport.width;
      const mouseY = -(pointer.y / size.height - 0.5) * viewport.height;
      const dx = mouseX - target.x;
      const dy = mouseY - target.y;
      const distance = Math.max(Math.sqrt(dx * dx + dy * dy), 0.001);
      const radius = Math.min(viewport.width, viewport.height) * (isHovered ? 0.34 : 0.24);

      if (distance < radius) {
        const force = ((radius - distance) / radius) ** 2;
        const pull = isHovered ? 1.05 : 0.68;
        target.x += (dx / distance) * force * pull;
        target.y += (dy / distance) * force * pull;
      }
    }

    if (isExpanded) {
      target.set(0, viewport.height * 0.22, 1.2);
    }

    position.current.lerp(target, 0.09);
    group.position.copy(position.current);
    group.scale.lerp(new Vector3(isExpanded ? 1.15 : isHovered ? 1.08 : 1, isExpanded ? 1.15 : isHovered ? 1.08 : 1, 1), 0.12);

    mesh.rotation.x += seed.axis[0] * seed.speed;
    mesh.rotation.y += seed.axis[1] * seed.speed;
    mesh.rotation.z += seed.axis[2] * seed.speed;
  });

  const active = isExpanded || isHovered;
  const nodeColor = active ? "#ffb000" : placement.project.completed ? "#36d9a0" : "#e8e8e8";
  const opacity = hasExpanded && !isExpanded ? 0.12 : 1;

  return (
    <group ref={groupRef}>
      <mesh
        ref={meshRef}
        onClick={(event) => {
          event.stopPropagation();
          openProject(placement.project.id);
        }}
        onPointerOver={(event) => {
          event.stopPropagation();
          setHoveredId(placement.project.id);
        }}
        onPointerOut={() => setHoveredId(null)}
      >
        <Geometry shape={shape} />
        <meshBasicMaterial
          color={nodeColor}
          wireframe
          transparent
          opacity={opacity}
        />
      </mesh>
      <Html
        position={[0.68, -0.08, 0]}
        className={styles.nodeHtml}
        style={{ opacity }}
      >
        <button
          className={`${styles.nodeLabel} ${placement.project.completed ? styles.nodeLabelComplete : ""} ${active ? styles.nodeLabelActive : ""}`}
          onClick={() => openProject(placement.project.id)}
          onPointerEnter={() => setHoveredId(placement.project.id)}
          onPointerLeave={() => setHoveredId(null)}
        >
          <span>
            {placement.project.completed ? "● " : ""}
            {placement.project.id} / {placement.project.slug}
          </span>
          <span className={styles.nodeHint}>
            {isHovered
              ? lang === "ko"
                ? "→ 펼치기"
                : "→ click to expand"
              : placement.project.completed
                ? `${placement.project.createdAt} · done`
                : placement.project.createdAt}
          </span>
        </button>
      </Html>
    </group>
  );
}

function Geometry({ shape }: { shape: ShapeName }) {
  switch (shape) {
    case "cube":
      return <boxGeometry args={[0.72, 0.72, 0.72, 3, 3, 3]} />;
    case "tetrahedron":
      return <tetrahedronGeometry args={[0.56, 1]} />;
    case "octahedron":
      return <octahedronGeometry args={[0.6, 1]} />;
    case "icosahedron":
      return <icosahedronGeometry args={[0.62, 1]} />;
    case "dodecahedron":
      return <dodecahedronGeometry args={[0.58, 0]} />;
    case "torus":
      return <torusGeometry args={[0.42, 0.16, 8, 20]} />;
    case "torusKnot":
      return <torusKnotGeometry args={[0.34, 0.12, 52, 8]} />;
    case "sphere":
      return <sphereGeometry args={[0.55, 8, 6]} />;
    case "cone":
      return <coneGeometry args={[0.48, 0.78, 7, 2]} />;
    case "cylinder":
      return <cylinderGeometry args={[0.42, 0.42, 0.72, 8, 2]} />;
  }
}

function ProjectPanel({
  project,
  lang,
  onClose
}: {
  project: Project;
  lang: Lang;
  onClose: () => void;
}) {
  return (
    <motion.section
      className={styles.panel}
      initial={{ opacity: 0, scale: 0.96, y: 18 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97, y: 12 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      aria-label={`${project.id} ${project.title[lang]}`}
    >
      <pre className={styles.asciiFrame} aria-hidden="true">
        {frameLines.map((line, index) => (
          <motion.span
            key={`${index}-${line}`}
            initial={{ clipPath: "inset(0 100% 0 0)" }}
            animate={{ clipPath: "inset(0 0% 0 0)" }}
            transition={{ delay: index * 0.045, duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {line}
          </motion.span>
        ))}
      </pre>

      <div className={styles.panelContent}>
        <div className={styles.panelHeader}>
          <div>
            <motion.p
              className={styles.panelTitle}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              {project.id} / {project.title[lang]}
            </motion.p>
            <motion.p
              className={styles.panelCopy}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.28 }}
            >
              {project.oneLiner[lang]}
            </motion.p>
          </div>
          <button className={styles.closeButton} onClick={onClose} aria-label="close project">
            <X size={16} strokeWidth={1.7} />
          </button>
        </div>

        <motion.iframe
          className={styles.sketch}
          title={`${project.id} ${project.title[lang]}`}
          src={project.sketchPath}
          sandbox="allow-scripts allow-same-origin"
          allow="camera; microphone; autoplay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.34, duration: 0.35 }}
        />

        <p className={styles.escapeHint}>{lang === "ko" ? "ESC 또는 [x]로 닫기" : "ESC or [x] to close"}</p>
      </div>
    </motion.section>
  );
}
