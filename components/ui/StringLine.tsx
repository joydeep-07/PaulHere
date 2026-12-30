import React, { useRef, useEffect } from "react";

interface StringLineProps {
  width?: string;
  color?: string;
  strokeWidth?: number;
  className?: string;
}

const REST_Y = 50;
const REST_X = 500;
const VIEWBOX_WIDTH = 1000;
const VIEWBOX_HEIGHT = 100;

const StringLine: React.FC<StringLineProps> = ({
  width = "100%",
  color = "currentColor",
  strokeWidth = 1,
  className = "",
}) => {
  const pathRef = useRef<SVGPathElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  // Physics state stored in refs for 60fps+ updates without re-renders
  const isPulling = useRef(false);
  const current = useRef({ x: REST_X, y: REST_Y });
  const target = useRef({ x: REST_X, y: REST_Y });
  const velocityY = useRef(0);

  const updatePath = (x: number, y: number) => {
    if (pathRef.current) {
      pathRef.current.setAttribute(
        "d",
        `M 0 ${REST_Y} Q ${x} ${y} ${VIEWBOX_WIDTH} ${REST_Y}`,
      );
    }
  };

  const startLoop = () => {
    if (rafRef.current !== null) return;
    lastTimeRef.current = performance.now();

    const tick = (now: number) => {
      // Normalize delta time (capped to prevent huge jumps if tab is inactive)
      const dt = Math.min((now - lastTimeRef.current) / 16.67, 2);
      lastTimeRef.current = now;

      if (isPulling.current) {
        // Smoothly glide toward the cursor instead of snapping instantly
        const followEase = 1 - Math.pow(1 - 0.35, dt);
        current.current.x +=
          (target.current.x - current.current.x) * followEase;
        current.current.y +=
          (target.current.y - current.current.y) * followEase;
        velocityY.current = 0;

        updatePath(current.current.x, current.current.y);
        rafRef.current = requestAnimationFrame(tick);
      } else {
        // Tight elastic spring physics for the snap-back vibration
        const stiffness = 0.28; // Higher = tighter string / faster twang
        const damping = 0.86; // Higher = longer vibration

        const force = (REST_Y - current.current.y) * stiffness;
        velocityY.current += force * dt;
        velocityY.current *= Math.pow(damping, dt);
        current.current.y += velocityY.current * dt;

        // Gently relax the horizontal bend back toward the center
        current.current.x += (REST_X - current.current.x) * (0.12 * dt);

        updatePath(current.current.x, current.current.y);

        const isMoving =
          Math.abs(velocityY.current) > 0.02 ||
          Math.abs(REST_Y - current.current.y) > 0.02 ||
          Math.abs(REST_X - current.current.x) > 0.2;

        if (isMoving) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          current.current = { x: REST_X, y: REST_Y };
          velocityY.current = 0;
          updatePath(REST_X, REST_Y);
          rafRef.current = null;
        }
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * VIEWBOX_WIDTH;
    const relY = ((e.clientY - rect.top) / rect.height) * VIEWBOX_HEIGHT;

    isPulling.current = true;
    target.current.x = Math.max(40, Math.min(VIEWBOX_WIDTH - 40, relX));
    target.current.y = Math.max(-35, Math.min(VIEWBOX_HEIGHT + 35, relY));

    startLoop();
  };

  const handlePointerLeave = () => {
    if (isPulling.current) {
      isPulling.current = false;
      startLoop();
    }
  };

  return (
    <div
      className={`relative flex items-center select-none touch-none ${className}`}
      style={{ width, height: "100px", margin: "-50px 0" }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
    >
      <svg
        viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
        preserveAspectRatio="none"
        className="w-full h-full overflow-visible pointer-events-none"
      >
        <path
          ref={pathRef}
          d={`M 0 ${REST_Y} Q ${REST_X} ${REST_Y} ${VIEWBOX_WIDTH} ${REST_Y}`}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          fill="transparent"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
};

export default StringLine;
