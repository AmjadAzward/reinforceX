import { browserMode } from "./lab";
import { Nav } from "./Nav";
import "./style.css";
export const metadata = {
  metadataBase: new URL(
    process.env.SITE_ORIGIN ||
      (process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL
        : "http://127.0.0.1:3000"),
  ),
  title: "ReinforceX · Learning laboratory",
  description: "Train and inspect reinforcement learning policies on your CPU.",
  openGraph: {
    title: "ReinforceX · Learn. Adapt. Evolve.",
    description: "An interactive reinforcement learning laboratory.",
    type: "website",
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Nav />
        {browserMode && (
          <div style={{ textAlign: "center", padding: 10, fontSize: 13 }}>
            Browser edition · Runs stay in this browser. Keep this page open
            during training.
          </div>
        )}
        {children}
      </body>
    </html>
  );
}
