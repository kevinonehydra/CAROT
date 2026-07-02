import { useEffect, useRef } from 'react';
import { driver } from 'driver.js';
import 'driver.js/dist/driver.css';

const TOUR_STORAGE_KEY = 'carrott-onboarding-complete';

export function useOnboardingTour() {
  const tourStarted = useRef(false);

  useEffect(() => {
    if (tourStarted.current) return;
    if (localStorage.getItem(TOUR_STORAGE_KEY)) return;

    // Wait for DOM elements to render
    const timeout = setTimeout(() => {
      tourStarted.current = true;

      const driverObj = driver({
        showProgress: true,
        animate: true,
        overlayColor: 'hsl(var(--background) / 0.85)',
        popoverClass: 'carrott-tour-popover',
        stagePadding: 8,
        stageRadius: 12,
        steps: [
          {
            popover: {
              title: '👋 Welcome to CARROTT',
              description: 'Let\'s take a quick tour of the platform so you can start auditing right away.',
              side: 'bottom' as const,
              align: 'center' as const,
            },
          },
          {
            element: '#tour-new-audit',
            popover: {
              title: '➕ Create an Audit',
              description: 'Start a new data center audit here. You\'ll fill in project details, select standards, and begin your assessment.',
              side: 'bottom' as const,
              align: 'end' as const,
            },
          },
          {
            element: '#tour-stats',
            popover: {
              title: '📊 Dashboard Stats',
              description: 'Track your audit activity at a glance — total audits, in-progress work, completed assessments, and uploaded evidence.',
              side: 'bottom' as const,
              align: 'center' as const,
            },
          },
          {
            element: '#tour-audits-list',
            popover: {
              title: '📋 Your Audits',
              description: 'All your audits appear here. Click any audit to open it, edit sections, attach evidence, and generate reports.',
              side: 'top' as const,
              align: 'center' as const,
            },
          },
          {
            element: '#tour-user-menu',
            popover: {
              title: '⚙️ Settings & Team',
              description: 'Access organization settings, invite team members, and manage your account from this menu.',
              side: 'bottom' as const,
              align: 'end' as const,
            },
          },
        ],
        onDestroyStarted: () => {
          localStorage.setItem(TOUR_STORAGE_KEY, 'true');
          driverObj.destroy();
        },
      });

      driverObj.drive();
    }, 800);

    return () => clearTimeout(timeout);
  }, []);
}
