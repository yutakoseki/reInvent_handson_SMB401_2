'use client';

import { Group, ActionIcon, Tooltip, Box, Container } from '@mantine/core';
import { IconHome, IconUser, IconPlane } from '@tabler/icons-react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useLanguage } from '@/contexts/LanguageContext';

export function NavigationMenu() {
  const pathname = usePathname();
  const { t } = useLanguage();
  
  // Define navigation items with icons, tooltips, and paths
  const navItems = [
    { icon: IconHome, label: t('nav.home'), path: '/home' },
    { icon: IconPlane, label: t('nav.travel'), path: '/travel' },
    { icon: IconUser, label: t('nav.profile'), path: '/profile' }
  ];

  return (
    <Box 
      py="md" 
      style={{ 
        position: 'fixed', 
        bottom: 0, 
        left: 0, 
        right: 0, 
        borderTop: '1px solid #e9ecef',
        backgroundColor: 'var(--mantine-color-body)',
        zIndex: 100
      }}
    >
      <Container>
        <Group justify="space-around">
          {navItems.map((item) => {
            const isActive = pathname === item.path;
            return (
              <Tooltip key={item.path} label={item.label} position="top">
                <Link href={item.path} passHref>
                  <ActionIcon 
                    size="lg" 
                    variant={isActive ? "filled" : "subtle"}
                    color={isActive ? "blue" : "gray"}
                    aria-label={item.label}
                  >
                    <item.icon size="1.5rem" />
                  </ActionIcon>
                </Link>
              </Tooltip>
            );
          })}
        </Group>
      </Container>
    </Box>
  );
}
