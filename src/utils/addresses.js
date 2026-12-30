import { cityName, stateLabel } from '@/constants/nigeria';

/** A saved address ({ id, state, city, address }) as a select option: { value, label, area }. */
export function addressOption(address) {
  const city = cityName(address.state, address.city);
  return {
    value: address.id,
    label: [address.address, city].filter(Boolean).join(', '),
    area: [city, stateLabel(address.state)].filter(Boolean).join(', '),
  };
}
