import { MessageCircle } from 'lucide-react';
import { Link } from 'react-router';
import getStartedImage from '@/assets/images/landing/get-started-phone.jpg';
import { ROUTES } from '@/routes/paths';

const whiteButton =
  'inline-flex h-13 items-center gap-2 rounded-md bg-white px-5 text-control font-semibold text-ink transition-colors hover:bg-primary-soft';

export default function GetStartedBanner() {
  return (
    <section className="px-5 pt-10 pb-16 sm:px-10 lg:pb-22">
      <div className="mx-auto flex w-full max-w-312 overflow-hidden rounded-xl bg-linear-90 from-navy to-cobalt">
        <div className="flex flex-1 flex-col items-start gap-5 px-6 py-10 sm:px-14 sm:py-16">
          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Get started in under 2 minutes
          </h2>
          <p className="max-w-160 text-lead text-white/85">
            Create a free account, or chat with Mico on WhatsApp. Same marketplace, same protection.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to={ROUTES.signup} className={whiteButton}>
              Create a free account
            </Link>
            <Link to={ROUTES.chat} className={whiteButton}>
              <MessageCircle className="size-5" aria-hidden="true" />
              Chat on WhatsApp
            </Link>
          </div>
        </div>
        <img
          src={getStartedImage}
          alt="A woman smiling at her phone in her kitchen"
          className="hidden w-115 shrink-0 object-cover lg:block"
        />
      </div>
    </section>
  );
}
