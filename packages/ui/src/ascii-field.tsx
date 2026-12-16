"use client";

import { useEffect, useRef } from "react";

/**
 * Campo ASCII do tema Cobalt, numa grade de 8×16.
 * Mostra o fluxo do próprio produto: à esquerda, anotações soltas (ruído que se mexe devagar);
 * à direita, a semana organizada (linhas de horário e blocos de atendimento parados).
 * 30 fps, pausa fora da tela, um quadro só com "reduzir movimento". Sem script, fica a grade de pontos do CSS.
 */
const CW = 8;
const CH = 16;
const RAMP = " .·:-=+*#";

function hash(x: number, y: number) {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function noise(x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const s = (t: number) => t * t * (3 - 2 * t);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * s(xf) + (c - a) * s(yf) + (a - b - c + d) * s(xf) * s(yf);
}

export function AsciiField({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const css = getComputedStyle(document.documentElement);
    const tint = [1, 2, 3, 4].map((i) => css.getPropertyValue(`--color-glyph-${i}`).trim());
    const deep = css.getPropertyValue("--color-accent-deep").trim();
    const paper = css.getPropertyValue("--color-paper").trim();
    const mono = css.getPropertyValue("--font-outlier").trim() || "monospace";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let cols = 0, rows = 0, raf = 0, last = 0, visible = true;
    // Células que ficam vazias: atrás de todo texto marcado com data-field-clear (o campo nunca passa por baixo de letra).
    let clear = new Uint8Array(0);
    const PAD = 14;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const { width, height } = canvas.getBoundingClientRect();
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(width / CW);
      rows = Math.ceil(height / CH);
      clear = new Uint8Array(cols * rows);
      const box = canvas.getBoundingClientRect();
      const host = canvas.parentElement;
      host?.querySelectorAll("[data-field-clear]").forEach((el) => {
        const r = el.getBoundingClientRect();
        const c0 = Math.max(0, Math.floor((r.left - box.left - PAD) / CW));
        const c1 = Math.min(cols - 1, Math.ceil((r.right - box.left + PAD) / CW));
        const r0 = Math.max(0, Math.floor((r.top - box.top - PAD) / CH));
        const r1 = Math.min(rows - 1, Math.ceil((r.bottom - box.top + PAD) / CH));
        for (let y = r0; y <= r1; y++) clear.fill(1, y * cols + c0, y * cols + c1 + 1);
      });
    };

    // Um "atendimento" na semana organizada: bloco fixo, sorteado pela posição.
    const isBooked = (c: number, r: number) => {
      const day = Math.floor(c / 9);
      const slot = Math.floor(r / 3);
      return hash(day + 11, slot + 7) > 0.62 && c % 9 !== 0 && r % 3 !== 0;
    };

    const draw = (t: number) => {
      ctx.fillStyle = paper;
      ctx.fillRect(0, 0, cols * CW, rows * CH);
      ctx.font = `12px ${mono}`;
      ctx.textBaseline = "top";
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (clear[r * cols + c]) continue;
          const u = c / Math.max(cols - 1, 1); // 0 = esquerda (bagunça), 1 = direita (organizado)
          const order = Math.min(Math.max((u - 0.35) / 0.35, 0), 1);
          // Ruído das anotações soltas
          const n = noise(c * 0.11 + t * 0.00012, r * 0.18 - t * 0.00008);
          let v = n > 0.6 ? (n - 0.6) / 0.4 : 0;
          // Semana: linhas de horário e blocos marcados
          let w = 0;
          if (r % 3 === 0) w = 0.18;
          if (c % 9 === 0) w = Math.max(w, 0.12);
          if (isBooked(c, r)) w = 0.55 + hash(c, r) * 0.25;
          const mix = hash(c * 3 + 1, r * 5 + 2) < order ? w : v;
          if (mix <= 0.04) continue;
          const i = Math.min(RAMP.length - 1, Math.max(1, Math.round(mix * (RAMP.length - 1))));
          ctx.fillStyle = mix > 0.78 ? deep : tint[Math.min(3, Math.floor(mix * 4))];
          ctx.fillText(RAMP[i], c * CW, r * CH + 2);
        }
      }
    };

    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible || t - last < 1000 / 30) return;
      last = t;
      draw(t);
    };

    resize();
    draw(0);
    canvas.dataset.ready = "1";

    const ro = new ResizeObserver(() => { resize(); draw(last); });
    // As fontes mudam a altura do texto quando carregam: mede de novo.
    document.fonts?.ready.then(() => { resize(); draw(last); });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(canvas);
    if (!reduce) raf = requestAnimationFrame(loop);

    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={`ascii-field ${className}`} />;
}
