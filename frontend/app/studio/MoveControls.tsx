import { useEffect } from "react";

export function MoveControls({
  env,
  wait,
  moves,
  done,
  sending,
  move,
}: {
  env: string;
  wait: boolean;
  moves: number[];
  done: boolean;
  sending: boolean;
  move: (actions: number[]) => void;
}) {
  const lake = env === "FrozenLake-v1";
  function step(direction: number) {
    if (!sending && !done) move([...moves, lake ? 3 - direction : direction]);
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        e.defaultPrevented ||
        document.querySelector("dialog[open]")
      )
        return;
      if (
        e.target instanceof HTMLElement &&
        (e.target.isContentEditable ||
          e.target.closest("input,select,textarea"))
      )
        return;
      const k = e.key.toLowerCase();
      const direction = [
        "arrowup",
        "arrowright",
        "arrowdown",
        "arrowleft",
        "w",
        "d",
        "s",
        "a",
      ].indexOf(k);
      if (direction < 0) return;
      e.preventDefault();
      if (!e.repeat) step(direction % 4);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  return (
    <>
      {["↑", "→", "↓", "←", "Wait"].slice(0, wait ? 5 : 4).map((x, i) => (
        <button key={i} disabled={sending || done} onClick={() => step(i)}>
          {x}
        </button>
      ))}
      <button
        disabled={sending || !moves.length}
        onClick={() => move(moves.slice(0, -1))}
      >
        Undo move
      </button>
      <button disabled={sending || !moves.length} onClick={() => move([])}>
        Restart
      </button>
      <small>
        Arrow keys or WASD · {moves.length} moves
        {done ? " · Episode finished" : ""}
        {lake ? " · Slippery ice can change direction" : ""}
      </small>
    </>
  );
}
