import "./globals.css";
import Navbar from "../components/Navbar";
import BottomNav from "../components/BottomNav";
import { APP_NAME } from "../config";

export const metadata = {
  title: `${APP_NAME} — Play, Win, Withdraw`,
  description:
    "Game Wallet demo: sign up, add money via bKash/Nagad/Rocket, play games with your balance, withdraw (min 250).",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <main className="container">{children}</main>
        <footer className="container muted site-footer">
          {APP_NAME} — demo prototype. Payment numbers shown are DEMO numbers
          until changed in src/config.js.
        </footer>
        <BottomNav />
      </body>
    </html>
  );
}
