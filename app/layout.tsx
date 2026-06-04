import "./globals.css";

export const metadata = {
  title: "BKFUN",
  description: "Do real things. Upload proof. Build your story.",
  manifest: "/manifest.json",
  themeColor: "#09090b"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="app-shell">{children}</div>
      </body>
    </html>
  );
}
