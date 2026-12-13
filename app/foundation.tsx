"use client";
import { useEffect, useRef, useState } from "react";
import type { Viewer } from "./viewer";

type Props = {
  dims: number[];
  strip: boolean;
  reset: number;
  valid: boolean;
  cm: string;
  m: string;
};
export default function Foundation(props: Props) {
  const host = useRef<HTMLDivElement>(null);
  const viewer = useRef<Viewer | null>(null);
  const latest = useRef<Props>(props);
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    latest.current = props;
    viewer.current?.update(props);
  }, [props]);
  useEffect(() => {
    let active = true;
    const el = host.current!;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          observer.disconnect();
          import("./viewer")
            .then(({ createViewer }) => {
              if (active) viewer.current = createViewer(el, latest.current);
            })
            .catch(() => {
              if (active) setOffline(true);
            });
        }
      },
      { rootMargin: "600px" },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      active = false;
      viewer.current?.destroy();
      viewer.current = null;
    };
  }, []);
  const [l, w, d, b] = props.dims;
  return (
    <div
      className="plot"
      ref={host}
      role="img"
      tabIndex={0}
      aria-label={
        props.m === "m"
          ? "Poydevorning 3D modeli. Aylantirish uchun strelkalarni bosing."
          : "3D-модель основания. Поворот клавишами со стрелками."
      }
    >
      {offline && props.valid && (
        <div
          className="fallback"
          style={{
            aspectRatio: String(l / w),
            borderWidth: props.strip
              ? Math.max(3, (250 * b) / 100 / Math.max(w, l))
              : 0,
            background: props.strip ? "transparent" : "#bababa",
          }}
        >
          {l} × {w} {props.m} · {d} {props.cm}
        </div>
      )}
    </div>
  );
}
