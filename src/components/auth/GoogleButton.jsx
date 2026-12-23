import { Button } from '@/components/ui';
import googleIcon from '@/assets/icons/google.svg';

export default function GoogleButton({ children = 'Continue with Google', ...props }) {
  return (
    <Button variant="secondary" fullWidth leftIcon={<img src={googleIcon} alt="" />} {...props}>
      {children}
    </Button>
  );
}
