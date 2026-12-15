// Undo / redo for the editor. Every change to the invitation is recorded;
// quick bursts (typing a word, dragging a slider) count as one step.
// Ctrl/Cmd+Z undoes, Ctrl/Cmd+Shift+Z or Ctrl+Y redoes.
import { useCallback, useEffect, useRef, useState } from "react";

const BURST_MS = 800;
const LIMIT = 100;

export default function useUndo(data, setData, resetKey) {
  const h = useRef({ past: [], future: [], prev: null, last: 0, skip: false });
  const [, bump] = useState(0);

  // A different invitation starts a fresh history.
  useEffect(() => { h.current = { past: [], future: [], prev: null, last: 0, skip: false }; bump((n) => n + 1); }, [resetKey]);

  useEffect(() => {
    const s = h.current;
    if (!data) return;
    if (s.prev === null) { s.prev = data; return; }
    if (data === s.prev) return;
    if (s.skip) { s.skip = false; s.prev = data; bump((n) => n + 1); return; }
    const now = Date.now();
    if (now - s.last > BURST_MS) {
      s.past.push(s.prev);
      if (s.past.length > LIMIT) s.past.shift();
    }
    s.future = [];
    s.last = now;
    s.prev = data;
    bump((n) => n + 1);
  }, [data]);

  const undo = useCallback(() => {
    const s = h.current;
    if (!s.past.length) return;
    s.future.push(s.prev);
    s.skip = true;
    s.last = 0;
    setData(s.past.pop());
  }, [setData]);
  const redo = useCallback(() => {
    const s = h.current;
    if (!s.future.length) return;
    s.past.push(s.prev);
    s.skip = true;
    s.last = 0;
    setData(s.future.pop());
  }, [setData]);

  useEffect(() => {
    const onKey = (e) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === "z" && !e.shiftKey) { e.preventDefault(); undo(); }
      else if ((k === "z" && e.shiftKey) || k === "y") { e.preventDefault(); redo(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo]);

  return { undo, redo, canUndo: h.current.past.length > 0, canRedo: h.current.future.length > 0 };
}
