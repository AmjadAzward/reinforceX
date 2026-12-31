import { useEffect, useState } from "react";
import { api, Config, browserMode } from "./lab";

const key = browserMode ? "rx.browser.setups" : "rx.local.setups";
type Entry = { name: string; config: Config };
function read(): Entry[] {
  return JSON.parse(localStorage.getItem(key) ?? "[]");
}

export function SavedSetups({
  config,
  apply,
}: {
  config: Config;
  apply: (c: Config) => void;
}) {
  const [entries, set] = useState<Entry[]>([]),
    [name, rename] = useState(""),
    [message, notify] = useState("");
  useEffect(() => {
    function refresh() {
      try {
        set(read());
      } catch {
        notify("Saved setups are unavailable in this browser.");
      }
    }
    refresh();
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);
  function update(label: string, settings?: Config) {
    try {
      const list = read();
      if (settings && list.some((e) => e.name === label))
        throw Error("Choose a new name. This setup already exists.");
      const next = settings
        ? [{ name: label, config: settings }, ...list]
        : list.filter((e) => e.name !== label);
      localStorage.setItem(key, JSON.stringify(next));
      set(next);
      if (settings) rename("");
      notify(settings ? "Saved on this device." : "Setup removed.");
    } catch (e) {
      notify(String(e));
    }
  }
  return (
    <details>
      <summary>Saved setups ({entries.length})</summary>
      <p>
        Reuse settings in this browser, including maps, seeds and
        demonstrations.
      </p>
      <input
        placeholder="Setup name"
        aria-label="Setup name"
        maxLength={50}
        value={name}
        onChange={(e) => rename(e.target.value)}
      />
      <button
        disabled={!name.trim()}
        onClick={() => update(name.trim(), config)}
      >
        Save setup
      </button>
      <p role="status">{message}</p>
      {entries.map((e) => (
        <div key={e.name}>
          <strong>{e.name}</strong>
          <p>
            {e.config.env} · {e.config.algo} · Seed {e.config.seed}
          </p>
          <footer>
            <button
              onClick={async () => {
                try {
                  apply(await api("validate", e.config));
                  notify("Loaded " + e.name);
                } catch (err) {
                  notify(String(err));
                }
              }}
            >
              Load setup
            </button>
            <button
              onClick={() => {
                if (confirm("Remove saved setup “" + e.name + "”?"))
                  update(e.name);
              }}
            >
              Remove
            </button>
          </footer>
        </div>
      ))}
    </details>
  );
}
