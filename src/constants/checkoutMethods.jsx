import { CreditCard, Landmark, Wallet } from 'lucide-react';
import { formatCurrency } from '@/utils/format';

/** Ways to pay on the payment partner's checkout (escrow top-up). */
export const checkoutMethods = (walletBalance) => [
  {
    value: 'card',
    icon: <CreditCard />,
    title: 'Debit / credit card',
    description: 'Entered on the secure checkout page, never inside AskMico',
  },
  {
    value: 'transfer',
    icon: <Landmark />,
    title: 'Bank transfer',
    description: 'One-time account number shown on the checkout',
  },
  {
    value: 'wallet',
    icon: <Wallet />,
    title: 'AskMico wallet',
    description: `Balance ${formatCurrency(walletBalance)}`,
  },
];
