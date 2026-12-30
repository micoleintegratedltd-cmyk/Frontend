import { useContext } from 'react';
import { CustomerContext } from '@/context/customerContext';

/** `startProject` opens Post a project, or asks to finish setup first. */
export function useCustomer() {
  const value = useContext(CustomerContext);
  if (!value) throw new Error('useCustomer must be used inside <CustomerLayout>.');
  return value;
}
