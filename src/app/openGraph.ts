import { APP_DESCRIPTION, APP_NAME } from '../lib/constants';

export const siteOpenGraph = {
  title: APP_NAME,
  description: APP_DESCRIPTION,
  siteName: APP_NAME,
  images: [
    {
      url: '/og/portfolio.png',
      width: 1200,
      height: 630,
      alt: `${APP_NAME} cover image`,
    },
  ],
};
