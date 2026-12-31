import { Nav } from "./Nav";
import "./style.css";
export const metadata = { title: "ReinforceX · Learning laboratory" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Nav />
        {children}
      </body>
    </html>
  );
}
