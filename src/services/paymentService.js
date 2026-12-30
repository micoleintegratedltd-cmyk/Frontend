import { api, isMocked, mockResponse, mockError } from './api';
import { getJob, getJobsOf, quoteFromJob } from './adapters/jobs';
import paymentsMock from '@/mocks/payments.json';
import { findMockJobForQuote } from '@/mocks/jobStore';
import { findMockPayment, mockPaymentList, saveMockPayment } from '@/mocks/paymentStore';
import { setMockProjectStatus } from '@/mocks/projectStore';
import { answerMockChanges, findMockQuote, mockQuotes, toQuote } from '@/mocks/quoteStore';
import { generatePath } from 'react-router';
import { ROUTES } from '@/routes/paths';
import { formatCurrency } from '@/utils/format';

/** Amounts are kobo. The API has no bank transfer (mock only) and no wallet. */

const USE_MOCKS = isMocked('payment');

// API payment status → the app's (pending, failed and cancelled payments haven't paid anything).
const PAYMENT_STATUS = { succeeded: 'held', underpaid: 'underpaid' };

/** API payment → the app's payment (null while nothing has been paid). */
function paymentFromApi(payment, job) {
  const status = PAYMENT_STATUS[payment.status];
  if (!status) return null;
  return {
    id: payment.id,
    quoteId: payment.jobId,
    kind: 'escrow',
    status: status === 'held' && job?.status === 'completed' ? 'paid' : status,
    amount: payment.amountKobo,
    received: payment.receivedKobo ?? null,
    paidWith: payment.channel ?? null,
    paidAt: payment.settledAt,
    files: 0,
    reference: payment.reference,
    jobId: status === 'held' ? payment.jobId : null,
  };
}

const jobPayments = (jobId, purpose = 'deposit') =>
  api
    .get('/payments')
    .then(({ data }) =>
      data.filter((payment) => payment.jobId === jobId && payment.purpose === purpose),
    );

const MOCK_PAID_WITH = {
  card: paymentsMock.savedCard,
  transfer: 'Bank transfer',
  wallet: 'AskMico wallet',
};

/** Mock only: why this quote can't be paid now (or null). */
function mockPayError(quoteId) {
  if (findMockQuote(quoteId).status !== 'accepted') {
    return mockError('Accept the quote before you pay.', { status: 409 });
  }
  if (findMockPayment(quoteId)) {
    return mockError('You’ve already paid for this quote.', {
      status: 409,
      data: { code: 'ALREADY_PAID' },
    });
  }
  return null;
}

const newMockPayment = (quoteId, details) =>
  saveMockPayment({
    id: `PAY-${Date.now().toString().slice(-6)}`,
    quoteId,
    kind: 'escrow',
    files: 0,
    ...details,
  });

export async function getCheckout({ quoteId }) {
  if (USE_MOCKS) {
    answerMockChanges();
    const quote = findMockQuote(quoteId);
    if (!quote) {
      return mockError('We couldn’t find this quote.', {
        status: 404,
        data: { code: 'NOT_FOUND' },
      });
    }
    const { walletBalance, escrowFee, escrowAccount } = paymentsMock;
    return mockResponse(
      {
        quote: toQuote(quote),
        payment: findMockPayment(quoteId) && {
          ...findMockPayment(quoteId),
          jobId: findMockJobForQuote(quoteId)?.id ?? null,
        },
        walletBalance,
        escrowFee,
        escrowAccount,
      },
      200,
    );
  }

  const [job, payments, topUps] = await Promise.all([
    getJob(quoteId),
    jobPayments(quoteId),
    jobPayments(quoteId, 'top_up'),
  ]);
  const quote = quoteFromJob(job);
  const latest = payments.at(-1);
  const topUp = topUps.find((payment) => payment.status === 'succeeded');
  const payment = latest ? paymentFromApi(latest, job) : null;
  return {
    quote,
    payment:
      payment && topUp
        ? {
            ...payment,
            amount: payment.amount + topUp.amountKobo,
            topUp: {
              amount: topUp.amountKobo,
              paidWith: topUp.channel ?? 'Card',
              paidAt: topUp.settledAt,
            },
          }
        : payment,
    paymentId: latest?.id ?? null,
    walletBalance: 0,
    escrowFee: latest ? Math.max(0, latest.amountKobo - quote.total) : 0,
    escrowAccount: null,
  };
}

const RETURNS = 'askmico_payment_returns';
const returns = () => JSON.parse(sessionStorage.getItem(RETURNS) ?? '{}');

/** The payment that can be paid now: the pending one, else a short or failed one to pay again. */
const openPayment = (payments) =>
  payments.findLast((payment) => payment.status === 'pending') ??
  payments.findLast((payment) => ['underpaid', 'failed'].includes(payment.status)) ??
  null;

/** `paths` = { done, retry, failed? }: where /payments/:id goes afterwards. */
export async function checkoutPayment(paymentId, paths) {
  const { data } = await api.post(`/payments/${paymentId}/checkout`);
  sessionStorage.setItem(RETURNS, JSON.stringify({ ...returns(), [paymentId]: paths }));
  return { checkoutUrl: data.checkoutUrl };
}

const VERIFIED = { succeeded: 'succeeded', pending: 'pending', underpaid: 'underpaid' };

// Mock only: open /payments/PAY-PENDING, PAY-FAILED or PAY-UNDERPAID to see those results.
const MOCK_RESULTS = {
  'PAY-PENDING': 'pending',
  'PAY-FAILED': 'failed',
  'PAY-UNDERPAID': 'underpaid',
};

/** Where to go back to when this tab didn't start the payment (e.g. Payaza opened a new one). */
function defaultReturns() {
  return { done: ROUTES.myProjects, retry: ROUTES.myProjects };
}

/** A payment this tab started on the real API is checked there even when mocked. */
export async function verifyPayment({ id }) {
  const started = returns()[id];
  if (USE_MOCKS && !started) {
    const saved = mockPaymentList().find((payment) => payment.id === id);
    if (!saved && !MOCK_RESULTS[id]) {
      return mockError('We couldn’t find this payment.', {
        status: 404,
        data: { code: 'NOT_FOUND' },
      });
    }
    return mockResponse(
      {
        id,
        purpose: 'deposit',
        status: MOCK_RESULTS[id] ?? 'succeeded',
        amount: saved?.amount ?? 3200000,
        received: MOCK_RESULTS[id] === 'underpaid' ? 1000000 : null,
        paidWith: saved?.paidWith ?? paymentsMock.savedCard,
        next: saved
          ? {
              done: generatePath(ROUTES.quotePayDone, { id: saved.quoteId }),
              retry: generatePath(ROUTES.quotePay, { id: saved.quoteId }),
            }
          : defaultReturns(),
      },
      900,
    );
  }

  const { data } = await api.post(`/payments/${id}/verify`);
  return {
    id: data.id,
    purpose: data.purpose,
    status: VERIFIED[data.status] ?? 'failed',
    amount: data.amountKobo,
    received: data.receivedKobo ?? null,
    paidWith: data.channel ?? null,
    next: started ?? defaultReturns(),
  };
}

/** Returns { checkoutUrl }; null in mock mode, where checkout succeeds at once. */
export async function startCheckout({ quoteId, method }) {
  if (USE_MOCKS) {
    const payError = mockPayError(quoteId);
    if (payError) return payError;
    const quote = findMockQuote(quoteId);
    const amount = toQuote(quote).total + paymentsMock.escrowFee;
    if (method === 'wallet' && paymentsMock.walletBalance < amount) {
      return mockError(
        `Your wallet has ${formatCurrency(paymentsMock.walletBalance)}, which is less than ${formatCurrency(amount)}. Choose another way to pay.`,
        { status: 422, data: { code: 'INSUFFICIENT_BALANCE' } },
      );
    }
    newMockPayment(quoteId, {
      status: 'held',
      amount,
      paidWith: MOCK_PAID_WITH[method],
      paidAt: new Date().toISOString(),
    });
    setMockProjectStatus(quote.projectId, 'booked');
    return mockResponse({ checkoutUrl: null }, 1500);
  }

  if (method === 'wallet') {
    return mockError('The AskMico wallet isn’t available yet. Pay by card or bank on checkout.', {
      status: 422,
      data: { code: 'CHECKOUT_UNAVAILABLE' },
      delay: 0,
    });
  }
  const payment = openPayment(await jobPayments(quoteId));
  if (!payment) {
    return mockError('There’s nothing to pay for this quote now.', { status: 409, delay: 0 });
  }
  return checkoutPayment(payment.id, {
    done: generatePath(ROUTES.quotePayDone, { id: quoteId }),
    retry: generatePath(ROUTES.quotePay, { id: quoteId }),
  });
}

const topUpError = (message) => mockError(message, { status: 409, data: { code: 'NO_TOP_UP' } });

/** Pay the difference of the accepted revised quote into escrow (Payaza). */
export async function payTopUp({ quoteId, method }) {
  if (USE_MOCKS) {
    const quote = toQuote(findMockQuote(quoteId));
    if (quote.stage !== 'top-up') return topUpError('There’s no top-up to pay for this quote.');
    const { topUp } = quote.revision;
    if (method === 'wallet' && paymentsMock.walletBalance < topUp) {
      return mockError(
        `Your wallet has ${formatCurrency(paymentsMock.walletBalance)}, which is less than ${formatCurrency(topUp)}. Choose another way to pay.`,
        { status: 422, data: { code: 'INSUFFICIENT_BALANCE' } },
      );
    }
    const payment = findMockPayment(quoteId);
    saveMockPayment({
      ...payment,
      amount: payment.amount + topUp,
      topUp: { amount: topUp, paidWith: MOCK_PAID_WITH[method], paidAt: new Date().toISOString() },
    });
    setMockProjectStatus(findMockQuote(quoteId).projectId, 'in-progress');
    return mockResponse({ checkoutUrl: null }, 1500);
  }

  const payment = openPayment(await jobPayments(quoteId, 'top_up'));
  if (!payment) throw Object.assign(new Error('There’s no top-up to pay.'), { status: 409 });
  return checkoutPayment(payment.id, {
    done: generatePath(ROUTES.quoteTopUpDone, { id: quoteId }),
    retry: generatePath(ROUTES.quoteTopUp, { id: quoteId }),
  });
}

export async function submitTransfer({ quoteId, amount, paidOn, reference, files }) {
  if (USE_MOCKS) {
    const payError = mockPayError(quoteId);
    if (payError) return payError;
    const payment = newMockPayment(quoteId, {
      status: 'awaiting-confirmation',
      amount,
      paidWith: 'Bank transfer',
      paidAt: `${paidOn}T12:00`,
      reference,
      files: files.length,
    });
    return mockResponse(payment, 900);
  }

  // The API no longer takes bank transfers; that option is hidden in real mode.
  return mockError('Bank transfer isn’t available. Pay online instead.', {
    status: 422,
    data: { code: 'TRANSFER_UNAVAILABLE' },
    delay: 0,
  });
}

/** Mock only: what one quote adds to the Payments tab. */
function toProjectPayments(stored) {
  const quote = toQuote(stored);
  const { id: quoteId, status, total, provider, transportFee, stage } = quote;
  if (status !== 'accepted') return [];
  const payment = findMockPayment(quoteId);
  if (!payment)
    return [
      { id: `due-${quoteId}`, quoteId, kind: 'escrow', status: 'due', amount: total, provider },
    ];
  if (stage === 'closed') {
    const at = quote.revision.rejectedAt;
    return [
      { ...payment, amount: payment.amount - transportFee, paidAt: at, provider },
      {
        id: `fee-${quoteId}`,
        quoteId,
        kind: 'transport-fee',
        status: 'paid',
        amount: transportFee,
        paidWith: 'Escrow',
        paidAt: at,
        provider,
      },
    ];
  }
  return [{ ...payment, provider }];
}

/** Payments tab: payments made and due for one project: [payment + { provider }]. */
export async function getProjectPayments({ projectId }) {
  if (USE_MOCKS) {
    return mockResponse(
      mockQuotes()
        .filter((quote) => quote.projectId === projectId)
        .flatMap(toProjectPayments),
      200,
    );
  }

  const [jobs, { data: payments }] = await Promise.all([
    getJobsOf(projectId),
    api.get('/payments'),
  ]);
  return payments
    .filter((payment) => jobs.some((job) => job.id === payment.jobId))
    .map((payment) => {
      const job = jobs.find((item) => item.id === payment.jobId);
      const mapped = paymentFromApi(payment, job) ?? {
        id: payment.id,
        quoteId: payment.jobId,
        kind: 'escrow',
        status: 'due',
        amount: payment.amountKobo,
      };
      return { ...mapped, provider: { id: job.provider.id, name: job.provider.name } };
    });
}
