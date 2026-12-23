import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "HireFlow — Make room for great people",
  description:
    "A thoughtful recruitment workspace. Manage jobs, discover talent, and build your next great team with HireFlow.",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
