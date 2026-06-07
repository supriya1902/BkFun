import "./globals.css";

export const metadata = {
  title: "BKFUN",
  description: "Do real things. Upload proof. Build your story.",
  manifest: "/manifest.json"
};

export const viewport = {
  themeColor: "#0f172a"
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
