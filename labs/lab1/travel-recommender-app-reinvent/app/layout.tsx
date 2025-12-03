import { AppShell, createTheme, MantineProvider } from '@mantine/core';
import '@mantine/core/styles.css';
import { Notifications } from '@mantine/notifications';
import '@mantine/notifications/styles.css';
import { NavigationMenu } from '@/components/NavigationMenu';
import { AmplifyProvider } from './providers';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { Inter } from 'next/font/google';

export const metadata = {
  title: 'Travel Planner',
  description: 'Plan your next adventure with our travel planner app',
};

const inter = Inter({ subsets: ['latin'] });

// Create a custom theme
const theme = createTheme({
  primaryColor: 'blue',
  // You can customize your theme further here
  colors: {
    // Add custom colors if needed
  },
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
      </head>
      <body className={inter.className}>
        <AmplifyProvider>
          <LanguageProvider>
            <MantineProvider defaultColorScheme="light" theme={theme}>
              <Notifications position="top-right" />
              <AppShell
                padding="md"
                style={{ paddingBottom: '80px' }} // Add padding for the navigation menu
              >
                {children}
                <NavigationMenu />
              </AppShell>
            </MantineProvider>
          </LanguageProvider>
        </AmplifyProvider>
      </body>
    </html>
  );
}
