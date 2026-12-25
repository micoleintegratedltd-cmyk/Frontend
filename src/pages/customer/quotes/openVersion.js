import { isOpenQuote } from '@/constants/quoteStatus';

/** The revised quote while it’s open after the visit, else the initial quote. */
export function openVersion(quote) {
  const { revision } = quote;
  if (revision && ['pending', 'changes-requested'].includes(revision.status)) {
    return {
      work: revision.work,
      total: revision.total,
      open: true,
      changesRequested: revision.status === 'changes-requested',
      changesSentAt: revision.changesSentAt,
      answered: revision.status === 'pending' && Boolean(revision.changesSentAt),
    };
  }
  return {
    work: quote.work,
    total: quote.total,
    open: isOpenQuote(quote),
    changesRequested: quote.status === 'changes-requested',
    changesSentAt: quote.changesSentAt,
    answered: quote.status === 'revised' && Boolean(quote.changesSentAt),
  };
}
