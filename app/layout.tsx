import "@fontsource-variable/manrope";
import "@fontsource-variable/space-grotesk";
import "./_styles/globals.css";
import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import SiteHeader from "./_components/SiteHeader";
import Footer from "./_components/Footer";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.gaganpkumar.me"),
  title: {
    template: "%s | Gagan Prasanna",
    default: "Gagan Prasanna | Backend & Cloud Software Engineer",
  },
  description: "Gagan Prasanna builds backend systems and cloud infrastructure. Explore case studies in payment reconciliation, AI infrastructure, and Kubernetes progressive delivery.",
  icons: {
    icon: [
      { url: "/imgs/logos/Favicon-G.svg", media: "(prefers-color-scheme: light)" },
      { url: "/imgs/logos/Favicon-G-white.svg", media: "(prefers-color-scheme: dark)" },
    ],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
          <a className="skip-link" href="#main-content">Skip to content</a>
          <SiteHeader />
          {children}
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
