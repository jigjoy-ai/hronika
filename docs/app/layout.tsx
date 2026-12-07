import { RootProvider } from 'fumadocs-ui/provider/next';
import './global.css';
import { Inter } from 'next/font/google';

const inter = Inter({
  subsets: ['latin'],
});

export const metadata = {
  metadataBase: new URL('https://docs.hronika.io'),
  title: { template: '%s · hronika docs', default: 'hronika docs' },
  description:
    "Hronika saves every inference and tool call as a checkpoint. If your agent's context gets messy or too long, you can step back to an earlier checkpoint.",
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={inter.className} suppressHydrationWarning>
      <body className="flex flex-col min-h-screen">
        <RootProvider>{children}</RootProvider>
      </body>
    </html>
  );
}
