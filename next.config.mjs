export default {
  devIndicators: false,
  serverExternalPackages: ["@libsql/client"],
  outputFileTracingIncludes: { "/*": ["./lib/frames.js"] },
  async redirects() {
    return [
      {
        source: "/dashboard.html",
        destination: "/dashboard",
        permanent: false,
      },
    ];
  },
};
