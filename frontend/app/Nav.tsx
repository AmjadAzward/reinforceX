"use client";
import { Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { api, Registry } from "./lab";
export function Nav() {
  const path = usePathname(),
    ref = useRef<HTMLDialogElement>(null);
  const [text, find] = useState(""),
    [names, set] = useState<string[]>([]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        ref.current?.showModal();
      }
    }
    window.addEventListener("keydown", key);
    api("worlds")
      .then((r: Registry) => set(Object.keys(r.options)))
      .catch(() => set([]));
    return () => window.removeEventListener("keydown", key);
  }, []);
  return (
    <header>
      <a className="brand" href="/">
        <img alt="" src="/icon.svg" width="36" height="36" />
        <strong>
          Reinforce<span>X</span>
        </strong>
      </a>
      <nav>
        {["Studio", "Dashboard", "Benchmarks", "Learn"].map((x) => (
          <a
            key={x}
            aria-current={path === "/" + x.toLowerCase() ? "page" : undefined}
            href={"/" + x.toLowerCase()}
          >
            {x}
          </a>
        ))}
      </nav>
      <button
        title="Search environments · Ctrl/⌘ K"
        onClick={() => ref.current?.showModal()}
      >
        <Search size={16} /> <small>⌘ K</small>
      </button>
      <dialog ref={ref}>
        <button onClick={() => ref.current?.close()}>Close</button>{" "}
        <input
          autoFocus
          placeholder="Find an environment"
          value={text}
          onChange={(e) => find(e.target.value)}
        />
        {names
          .filter((x) => x.toLowerCase().includes(text.toLowerCase()))
          .map((x) => (
            <a
              className="row"
              key={x}
              href={"/studio?env=" + encodeURIComponent(x)}
            >
              {x}
            </a>
          ))}
      </dialog>
    </header>
  );
}
