import { useRef } from "react";
import type { Design } from "./bouquet-design-types";
import { sizedPapers, paperImage, img, sample } from "./flower-shop-materials";

export function Bouquet({
  design,
  small = false,
  onSelect,
  selected,
  onMove,
  angle = 0,
}: {
  design: Design;
  small?: boolean;
  onSelect?: (id: string) => void;
  selected?: string;
  onMove?: (id: string, x: number, y: number) => void;
  angle?: number;
}) {
  const drag = useRef<{
    id: string;
    cx: number;
    cy: number;
    x: number;
    y: number;
  } | null>(null);
  return (
    <div
      className={"bouquet " + (small ? "mini" : "")}
      style={{ transform: `rotateY(${angle}deg)` }}
    >
      {sizedPapers.has(design.wrapping) && (
        <img className={`wrapping paper-back size-${design.size}`} src={paperImage(design)} alt="" />
      )}
      {design.elements.map((f) => (
        <img
          key={f.id}
          className={"stem " + (f.id === selected ? "selected" : "")}
          src={img(f.catalogId)}
          alt={sample.find((i) => i.id === f.catalogId)?.name}
          draggable={false}
          style={{
            left: `calc(50% + ${f.x}px)`,
            bottom: `${70 - f.y}px`,
            height: 300 * f.length,
            zIndex: 20 + f.layer,
            transform: `translateX(-50%) translateZ(${f.layer * 3}px) rotate(${f.rotation}deg)`,
          }}
          onPointerDown={(e) => {
            if (!onMove) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = {
              id: f.id,
              cx: e.clientX,
              cy: e.clientY,
              x: f.x,
              y: f.y,
            };
            onSelect?.(f.id);
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (d?.id === f.id)
              onMove?.(
                f.id,
                Math.max(-200, Math.min(200, d.x + e.clientX - d.cx)),
                Math.max(-150, Math.min(150, d.y + e.clientY - d.cy)),
              );
          }}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
        />
      ))}
      <img
        key={design.wrapping + design.size}
        className={`wrapping size-${design.size} ${sizedPapers.has(design.wrapping) ? "paper-front " + design.wrapping : ""}`}
        src={paperImage(design)}
        alt="선택한 포장지"
      />
      {design.ribbon && img(design.ribbon) && (
        <img key={design.ribbon} className={`bouquet-ribbon size-${design.size}`}
          src={img(design.ribbon)} alt={sample.find(i => i.id === design.ribbon)?.name || "선택한 리본"}
          draggable={false} />
      )}
    </div>
  );
}
