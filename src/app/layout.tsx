import "./globals.css";
export const metadata = {
  title: "SlotCheck · Campus planner",
  description: "Plan classes and walking time between campus buildings.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
