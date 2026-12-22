import type { Metadata } from "next";
import { SiteNav } from "@/components/site-nav";
import "./globals.css";

export const metadata: Metadata = {
  title: "Local Government Performance Index · 2020–2024",
  description: "A source-cited reconstruction of Canada's Local Government Performance Index with financial data from 2020 through 2024.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <SiteNav />
        {children}
        <footer className="site-footer">
          <div className="shell footer-grid">
            <div>
              <strong>Local Government Performance Index · 2020–2024</strong>
              <p>An independent reconstruction using Frontier Centre reports and official municipal records.</p>
            </div>
            <div className="footer-note">
              Financial amounts are in Canadian dollars. Household and provincial comparisons await verification of the original calculation rules.
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
