import "./globals.css";

export const metadata = {
  title: "Snippet Library",
  description: "Save tagged code snippets and search them by language.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
