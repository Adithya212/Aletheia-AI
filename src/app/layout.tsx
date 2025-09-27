
import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { cn } from '@/lib/utils';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AuthProvider } from '@/context/auth-context';
import { IncidentsProvider } from '@/context/incidents-context';

export const metadata: Metadata = {
  title: 'Aletheia AI',
  description: 'AI-Powered Incident Management',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className={cn('font-body antialiased', 'min-h-screen bg-background')}>
        <AuthProvider>
          <IncidentsProvider>
            <SidebarProvider>
              {children}
            </SidebarProvider>
          </IncidentsProvider>
        </AuthProvider>
        <Toaster />
      </body>
    </html>
  );
}
