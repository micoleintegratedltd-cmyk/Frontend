import { useState } from 'react';
import { CalendarDays, Upload, Wallet } from 'lucide-react';
import { generatePath, Navigate, useNavigate } from 'react-router';
import MediaPicker from '@/components/projects/MediaPicker';
import { Alert, Button, Card, CurrencyInput, DetailList, Input } from '@/components/ui';
import { useAppConfig } from '@/hooks/useAppConfig';
import { useFormState } from '@/hooks/useFormState';
import { ROUTES } from '@/routes/paths';
import { submitTransfer } from '@/services/paymentService';
import { formatCurrency } from '@/utils/format';
import { hasErrors } from '@/utils/validation';
import CheckoutGate from './CheckoutGate';
import { BookingSummary, PaymentStep } from '@/components/payments/PaymentStep';
import { errorMessage } from '@/utils/errors';

const today = () => new Date().toLocaleDateString('en-CA'); // "YYYY-MM-DD" in local time

function validate({ amount, paidOn }, receipts, total) {
  return {
    amount: Number(amount) === total ? '' : `Transfer the exact total, ${formatCurrency(total)}`,
    paidOn: !paidOn
      ? 'Choose the date you paid'
      : paidOn > today()
        ? 'Choose today or an earlier date'
        : '',
    receipts: receipts.length ? '' : 'Upload your receipt or a screenshot of the transfer',
  };
}

function EscrowAccount({ account, reference }) {
  return (
    <section className="flex flex-col gap-3 rounded-lg bg-surface p-4">
      <h2 className="font-semibold text-ink">AskMico escrow account</h2>
      <DetailList
        items={[
          { label: 'Bank', value: account.bank },
          { label: 'Account name', value: account.accountName },
          { label: 'Account number', value: account.accountNumber },
          { label: 'Use this reference', value: reference },
        ]}
      />
    </section>
  );
}

function TransferForm({ quote, escrowAccount }) {
  const navigate = useNavigate();
  const { values, errors, setErrors, setField, field } = useFormState({
    amount: String(quote.total),
    paidOn: today(),
    reference: '',
  });
  const [receipts, setReceipts] = useState([]);
  const [state, setState] = useState({ sending: false, error: '' });

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validate(values, receipts, quote.total);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setState({ sending: true, error: '' });
    try {
      await submitTransfer({
        quoteId: quote.id,
        amount: Number(values.amount),
        paidOn: values.paidOn,
        reference: values.reference.trim(),
        files: receipts.map((item) => item.file),
      });
      navigate(generatePath(ROUTES.quotePayDone, { id: quote.id }), { replace: true });
    } catch (error) {
      setState({ sending: false, error: errorMessage(error) });
    }
  };

  return (
    <Card
      as="form"
      rounded="xl"
      noValidate
      onSubmit={handleSubmit}
      className="flex flex-col gap-4.5 p-5 sm:p-6"
    >
      <EscrowAccount
        account={escrowAccount}
        reference={escrowAccount.reference ?? quote.bookingId}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <CurrencyInput
          label="Amount paid"
          leftIcon={<Wallet />}
          value={values.amount}
          onChange={(digits) => setField('amount', digits)}
          error={errors.amount}
        />
        <Input
          label="Date paid"
          type="date"
          leftIcon={<CalendarDays />}
          max={today()}
          {...field('paidOn')}
        />
      </div>
      <Input
        label="Reference (optional)"
        placeholder="TRF/GTB/0611/88420"
        {...field('reference')}
      />
      <MediaPicker
        media={receipts}
        onChange={(next) => {
          setReceipts(next);
          setErrors((current) => ({ ...current, receipts: '' }));
        }}
        title="Upload receipt or transfer screenshot"
        hint="PNG, JPG or PDF up to 10 MB"
        kinds={['image', 'document']}
        maxFiles={3}
        preview="rows"
      />
      {errors.receipts && (
        <p role="alert" className="text-sm text-danger">
          {errors.receipts}
        </p>
      )}
      {state.error && (
        <Alert variant="danger" title="We couldn’t submit your transfer">
          {state.error}
        </Alert>
      )}
      <Button type="submit" leftIcon={<Upload />} loading={state.sending} className="sm:self-end">
        Submit evidence
      </Button>
    </Card>
  );
}

/** Kept for when the API offers transfers again; mock mode only for now. */
export default function BankTransferPage() {
  const { config } = useAppConfig();
  const offered = config?.payments?.bankTransfer !== false;
  return (
    <CheckoutGate>
      {({ quote, escrowAccount }) =>
        !offered || !escrowAccount ? (
          <Navigate to={generatePath(ROUTES.quotePay, { id: quote.id })} replace />
        ) : (
          <PaymentStep
            quote={quote}
            step={2}
            title="Record your bank transfer"
            intro="Transfer to AskMico’s escrow account below, then upload your receipt. We’ll confirm it and hold the money until the job is done."
            aside={
              <>
                <BookingSummary quote={quote} />
                <Alert variant="info" title="We’ll confirm your transfer">
                  Once our team matches your receipt to the escrow account (usually within 2 hours),
                  the booking is marked as paid and {quote.provider.shortName} can start.
                </Alert>
              </>
            }
          >
            <TransferForm quote={quote} escrowAccount={escrowAccount} />
          </PaymentStep>
        )
      }
    </CheckoutGate>
  );
}
