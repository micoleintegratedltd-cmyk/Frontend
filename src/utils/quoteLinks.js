import { generatePath } from 'react-router';
import { ROUTES } from '@/routes/paths';

/** "Quotes" in the breadcrumbs: the Quotes tab of the quote's project. */
export const quotesUrl = (quote) =>
  `${generatePath(ROUTES.project, { id: quote.project.id })}?tab=quotes`;

export const quoteUrl = (quote) => generatePath(ROUTES.quote, { id: quote.id });
