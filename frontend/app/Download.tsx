import { api } from "./lab";
export function Download({
  path,
  model = false,
}: {
  path: string;
  model?: boolean;
}) {
  return (
    <button
      onClick={async () => {
        const value = await api(path + (model ? "/model" : ""));
        const url = URL.createObjectURL(
          new Blob([JSON.stringify(value)], { type: "application/json" }),
        );
        const link = document.createElement("a");
        link.href = url;
        link.download = (model ? "model" : "report") + ".json";
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }}
    >
      ↓ {model ? "Model" : "JSON"}
    </button>
  );
}
