import { formatCurrency } from '@/utils/format';
import Input from './Input';

/** `value` and `onChange` use kobo as a digit string; people type whole naira. */
export default function CurrencyInput({ value, onChange, prefix = false, ...props }) {
  const shown = value ? formatCurrency(Number(value)) : '';
  return (
    <Input
      inputMode="numeric"
      value={prefix ? shown.replace('₦', '') : shown}
      leftIcon={prefix ? <span className="flex items-center justify-center">₦</span> : undefined}
      onChange={(event) => {
        const naira = event.target.value.split('.')[0].replace(/\D/g, '').slice(0, 9);
        onChange(naira ? String(Number(naira) * 100) : '');
      }}
      {...props}
    />
  );
}
