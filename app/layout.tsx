import type { Metadata } from 'next';
import { Roboto } from "next/font/google";
import './globals.css';
import TanstackProvider from "@/components/TanStackProvider/TanStackProvider";
import AuthProvider from '@/components/AuthProvider/AuthProvider';


import Header from '@/components/Header/Header';
import Footer from '@/components/Footer/Footer';

const roboto = Roboto({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-roboto",
});

export const metadata: Metadata = {
  title: "NoteHub",
  description: "Manage your notes quickly and efficiently with NoteHub.",
  openGraph: {
    title: "NoteHub",
    description: "Manage your notes quickly and efficiently with NoteHub.",
    url: "https://notehub.com/",
    images: [
      {
        url: "https://ac.goit.global/fullstack/react/notehub-og-meta.jpg",
        width: 1200,
        height: 630,
        alt: "NoteHub",
      },
    ],
  },
};

interface RootLayoutProps {
  children: React.ReactNode;
  modal: React.ReactNode;
}

export default function RootLayout({ children, modal }: RootLayoutProps) {
  return (
    <html lang="en">
      <body className={`${roboto.variable} ${roboto.className}`}>
        <TanstackProvider>
          <AuthProvider>
            <Header />
            {children}
            {modal}
            <Footer />
          </AuthProvider>
        </TanstackProvider>
      </body>
    </html>
  );
}