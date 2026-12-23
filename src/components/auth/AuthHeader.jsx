import { IconBadge } from '@/components/ui';
import StepProgress from './StepProgress';

export default function AuthHeader({ step, icon, iconTone, title, children }) {
  return (
    <div className="flex flex-col gap-5">
      {step && <StepProgress {...step} />}
      {icon && <IconBadge icon={icon} tone={iconTone} />}
      <div className="flex flex-col gap-2.5">
        <h1>{title}</h1>
        {children && <p>{children}</p>}
      </div>
    </div>
  );
}
