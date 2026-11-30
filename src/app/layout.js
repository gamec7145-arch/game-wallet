import "./globals.css";
import "./fonts.css";
import Navbar from "../components/Navbar";
import BottomNav from "../components/BottomNav";
import RegisterSW from "../components/RegisterSW";
import { APP_NAME } from "../config";

export const metadata = {
  title: `${APP_NAME} — Play, Win, Withdraw`,
  description:
    "RN777: sign up, add money via bKash/Nagad/Rocket, play games with your balance, withdraw (min 250).",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "RN777", statusBarStyle: "black-translucent" },
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
};

export const viewport = { themeColor: "#07080f" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <RegisterSW />
        <Navbar />
        <main className="container">{children}</main>
        <footer className="container muted site-footer">
          {APP_NAME} — demo prototype. bKash number is the official number; Nagad / Rocket numbers are still DEMO until changed in src/config.js.
        </footer>
        <BottomNav />
      </body>
    </html>
  );
}
