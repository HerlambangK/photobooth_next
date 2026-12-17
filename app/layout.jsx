export const metadata = { title: "Indonesia Heart Center — Photobooth" };
export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body data-screen="home">{children}</body>
    </html>
  );
}
