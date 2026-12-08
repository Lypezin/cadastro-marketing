import type { Metadata } from 'next';
import { Bricolage_Grotesque, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-display',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'Controle de Liberação · GO Itaim Marketing',
  description:
    'Painel em tempo real de acompanhamento de cadastros, liberações, metas e integração DataCrazy / Google Sheets.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${bricolage.variable} ${jakarta.variable} ${mono.variable} dark`}
    >
      <body className="min-h-screen bg-[#060B1A] text-[#EAF0FF] font-sans antialiased selection:bg-[#2B68E8]/40 selection:text-white">
        {children}
      </body>
    </html>
  );
}
