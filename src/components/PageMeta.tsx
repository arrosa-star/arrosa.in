import { useEffect } from 'react';

interface PageMetaProps {
  title: string;
  description: string;
}

const DEFAULT_TITLE = 'ARROSA — Run Your Business. Not Your Paperwork.';
const DEFAULT_DESCRIPTION =
  'ARROSA is a business management platform for Indian small businesses, shop owners, freelancers, wholesalers, agencies, and service providers—covering GST invoicing, customer records, payment tracking, expenses, and analytics.';

/**
 * Updates the document title and meta description for the active route,
 * and restores the default ARROSA metadata when navigating away.
 */
export function usePageMeta({ title, description }: PageMetaProps): void {
  useEffect(() => {
    document.title = title;

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', description);

    return () => {
      document.title = DEFAULT_TITLE;
      const currentDesc = document.querySelector('meta[name="description"]');
      if (currentDesc) {
        currentDesc.setAttribute('content', DEFAULT_DESCRIPTION);
      }
    };
  }, [title, description]);
}
