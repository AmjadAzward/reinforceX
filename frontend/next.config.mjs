const browser =
  process.env.NEXT_PUBLIC_RX_BROWSER === "1" ||
  (process.env.VERCEL === "1" && !process.env.API_URL);
export default {
  env: { NEXT_PUBLIC_RX_BROWSER: browser ? "1" : "0" },
  async rewrites() {
    if (browser) return [];
    return [
      {
        source: "/api/:path*",
        destination:
          (process.env.API_URL || "http://127.0.0.1:8000") + "/api/:path*",
      },
    ];
  },
};
