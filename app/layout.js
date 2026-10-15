import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Fishermen's Membership Management System",
  description: "Fishermen's Membership Management System",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
      
          <div className="min-h-screen">
            
            {/* Sidebar */}
            <Navbar />

            {/* Page Content */}
            <div className="ml-0 min-h-screen md:ml-[245px]">
              {children}
            </div>

          </div>
      </body>
    </html>
  );
}