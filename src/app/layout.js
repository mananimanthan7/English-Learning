import { Inter, Outfit } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: '--font-inter' });
const outfit = Outfit({ subsets: ["latin"], variable: '--font-outfit' });

export const metadata = {
  title: "AI English | Master Conversational English",
  description: "Learn real-life English sentences with AI-generated Gujarati translations. Progressive learning for all levels.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full">
      <body className={`${inter.variable} ${outfit.variable} font-sans min-h-full flex flex-col antialiased bg-background text-foreground`}>
        {children}
      </body>
    </html>
  );
}

