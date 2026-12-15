import { formatCurrency } from '@/utils/format';
import Input from './Input';

/**
 * <Input /> for money. `value` and `onChange` use kobo, like every amount in the app (₦1 = 100
 * kobo): it shows "₦40,000" for 4000000 and the customer types whole naira.
 * <CurrencyInput label="Amount paid" value={amount} onChange={(kobo) => setAmount(kobo)} />
 * `onChange` gets the kobo as a digit string ('' when empty).
 */
export default function CurrencyInput({ value, onChange, ...props }) {
  return (
    <Input
      inputMode="numeric"
      value={value ? formatCurrency(Number(value)) : ''}
      onChange={(event) => {
        const naira = event.target.value.split('.')[0].replace(/\D/g, '').slice(0, 9);
        onChange(naira ? String(Number(naira) * 100) : '');
      }}
      {...props}
    />
  );
}
