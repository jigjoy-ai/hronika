import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { appName, gitConfig } from './shared';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/hronika-horizontal-color.svg" alt={appName} width={96} height={20} className="dark:hidden" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/hronika-horizontal-color-dark.svg"
            alt={appName}
            width={96}
            height={20}
            className="hidden dark:block"
          />
        </>
      ),
      url: '/docs',
    },
    githubUrl: `https://github.com/${gitConfig.user}/${gitConfig.repo}`,
  };
}
