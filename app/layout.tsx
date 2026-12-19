import "@fontsource-variable/nunito-sans";
import "./style.css";
export const metadata = {
  title: "HabitBloom • Grow your routines",
  description: "Build small daily habits and watch your garden grow.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
