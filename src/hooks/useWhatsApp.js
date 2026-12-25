import { useAppConfig } from './useAppConfig';
import { whatsAppLink } from '@/utils/whatsapp';

export function useWhatsApp() {
  const { config } = useAppConfig();
  const number = config?.whatsappNumber ?? null;
  return { number, link: number ? whatsAppLink(number) : null };
}
