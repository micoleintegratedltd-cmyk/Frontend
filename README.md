# AskMico — Frontend

Marketplace web app connecting customers with artisans and service providers.
Built with React (JavaScript) + Vite, Tailwind CSS v4, React Router, Axios and lucide-react.

## Install

Requires Node.js 20.19+ (or 22.12+).

```bash
npm install
cp .env.example .env
```

## Run

```bash
npm run dev           # start the dev server at http://localhost:5173
npm run build         # production build into dist/
npm run preview       # serve the production build locally
npm run lint          # ESLint
npm run format        # Prettier (writes)
npm run format:check  # Prettier (checks only)
```

## Settings (`.env`)

| Variable                   | Default                 | What it does                                                                                                                      |
| -------------------------- | ----------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_API_BASE_URL`        | `/api/v1`               | Base path for API calls.                                                                                                          |
| `VITE_API_PROXY_TARGET`    | `http://localhost:4000` | In development Vite forwards `/api` here, because the API only accepts its own origin.                                            |
| `VITE_USE_MOCKS`           | `true`                  | `true`: services return sample data from `src/mocks`. `false`: every service calls the API.                                       |
| `VITE_LIVE_SERVICES`       | (empty)                 | With mocks on, services listed here (comma-separated, e.g. `auth`) call the real API anyway. See [Live services](#live-services). |
| `VITE_GOOGLE_MAPS_API_KEY` | (empty)                 | Google Maps for the address map, place suggestions and "Use my current location". Empty shows a placeholder map.                  |

Restart `npm run dev` after changing `.env`.

## How data flows

Screens never call the API directly. They call functions in `src/services`, one file per feature,
and each service decides whether to return mock data or call the API. Only `src/services/api.js`
may import Axios; ESLint enforces this.

```js
// src/services/exampleService.js
import { api, isMocked, mockResponse } from './api';
import exampleMock from '@/mocks/example.json';

const USE_MOCKS = isMocked('example'); // name used in VITE_LIVE_SERVICES

export async function getExample() {
  if (USE_MOCKS) return mockResponse(exampleMock);
  const { data } = await api.get('/example');
  return data;
}
```

### API client (`src/services/api.js`)

- Sends the saved access token as `Authorization: Bearer …` (`src/utils/tokenStorage.js`).
- Unwraps `{ data }` responses, so services get the payload directly.
- Turns errors (including `application/problem+json`) into an `Error` with `message`, `status`,
  `code`, `errors` (field errors), `retryAfter` and `requestId`. Network errors and timeouts get
  readable messages.
- On a `401` it refreshes the tokens once and retries; if that fails, it clears the session and
  sends the user to `/login`.
- `getPage(url, { before, after, limit })` for cursor paging, `uploadFile(ticketUrl, file)` for
  uploads through a signed URL.

### Mock helpers (`src/mocks`)

| Helper                              | Use                                                                                                            |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `mockResponse(data, delay)`         | Resolves a copy of `data` after a short delay, like a real request (`api.js`).                                 |
| `mockError(message, { status })`    | Rejects like an API error, to show error states (`api.js`).                                                    |
| `withMockImages(data)`              | Mock JSON names images `"asset:providers/name.jpg"` (in `src/assets/images`); this turns them into URLs.       |
| `withMockDates(data)`               | Mock JSON writes dates relative to today (`"today+2"`, `"today-1T08:00"`, `"now-10m"`) so they never go stale. |
| `getMockState()` / `setMockState()` | Small state that survives reloads (`askmico_mock_state` in localStorage). Delete the key to start again.       |

App settings load once through `configService` (`GET /config`) and are shared with
`useAppConfig()`. The app name, logo URL and WhatsApp number aren't in `GET /config` yet, so they
always come from `src/mocks/appConfig.json`.

### Live services

| Name      | Screens                                                | Notes                                                                      |
| --------- | ------------------------------------------------------ | -------------------------------------------------------------------------- |
| `config`  | Every page (Google client id)                          | `GET /config`                                                              |
| `auth`    | Log in, two-step code, sign up, Google, reset password | Add `legal` too, so accepting the terms is recorded                        |
| `legal`   | Accepting the terms after sign-up                      | The Terms and Privacy pages always show the text in `src/mocks/legal.json` |
| `support` | Contact support                                        | `POST /support/messages`                                                   |
| `landing` | Explore categories (`/categories`)                     | The rest of the landing pages always use `src/mocks/landing.json`          |

Customer app (each name works on its own; list them all to try the whole flow):
`onboarding`, `account`, `dashboard`, `project`, `search`, `provider`, `request`, `quote`,
`booking`, `payment`, `job`, `dispute`, `message`, `notification`.

- Some functions have no endpoint and always return mock data: voice-note transcription, the
  support chat's canned replies and the visit time slots (worked out in the browser).
- Payments go through Payaza: the checkout returns to `/payments/:id`, which confirms the payment.
  Bank transfer and the wallet only show in mock mode.
- Live updates: when `message`, `notification` or `dashboard` is live, the app opens the WebSocket
  at `live.path` from `GET /config` (the dev proxy forwards it). Messages, read ticks, "typing…",
  unread badges and notifications arrive over it; while it's down (or in mock mode) the screens
  poll every few seconds instead.
- Push notifications aren't set up yet.

### Mock log-ins and triggers (`src/mocks/auth.json`)

- Log in with any password. `customer@test.com` is a set-up customer; `new.customer@test.com` has
  no address and an unverified phone, so posting a project asks to finish the setup first.
  `artisan@test.com`, `sme@test.com`, `agency@test.com` and `staff@test.com` open that role's app
  (Coming soon for now). Any other email opens the app of the account type picked in the form.
- `new@test.com` with the Client account type logs in as a new customer (goes to onboarding).
- The code `000000` fails phone verification and the authenticator app set-up.
- `wrong@test.com` gets "Incorrect email or password" and counts down the attempts left.
- Sign-up with `taken@test.com` says the email is taken; the code `000000` is always wrong.
- `/reset-password?token=expired` shows the expired-link screen.

### Customer app in mock mode

- Mock dates are relative to today, and mock progress (onboarding, published projects, payments,
  jobs) is kept in `askmico_mock_state` in localStorage. Delete it to start again.
- Main flow: post a project → open a quote → accept and pay into escrow → book the site visit →
  the revised quote → top up → the job → confirm completion → review.
- `/projects/PRJ-4900` has no suitable providers (the "better matches" panel).
- Booking a visit: FlowRight Plumbing suggests a new time, AquaFix Services declines, everyone else
  accepts. Tunde Plumbing Works never sends a quote after a request.
- Quote QT-77120 (₦32,000) drops to ₦25,000 after asking for changes; 8 s after its visit is
  booked, a revised quote of ₦37,000 arrives. Topping it up starts job JB-80211.
- On a job, the "Demo" card does what the provider would (start, mark done, ask for a change).
- Messages that share a phone number, @handle or WhatsApp are hidden.

## Design system

All design tokens live in the `@theme` block in `src/index.css`; with Tailwind v4 there is no
`tailwind.config.js`. Values come from the AskMico Figma design.

- Use only the theme tokens: `bg-primary`, `text-ink`, `border-border`, `rounded-md`, `text-label`…
  No hex values in components and no arbitrary values such as `bg-[#123456]` or `p-[13px]`.
- Tailwind's default colour palette and radius scale are switched off, so `bg-blue-500` does not
  exist. For hover shades use opacity on a theme colour (`hover:bg-primary/90`).
- Font: Plus Jakarta Sans (400–800), loaded in `index.html`.
- Icons: `lucide-react`, passed as elements (`leftIcon={<Mail />}`); components size and colour them.
- Combine class names with `cn()` from `src/utils/cn.js`.

### Shared components (`src/components/ui`)

Import them from `@/components/ui`.

| Group   | Components                                                                                                                                     |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Actions | `Button`, `TextLink`, `AskMicoButton`                                                                                                          |
| Forms   | `Field`, `Input`, `PasswordInput`, `Textarea`, `Select`, `MenuSelect`, `CurrencyInput`, `OtpInput`, `Checkbox`, `Switch`, `Chip`, `ChoiceCard` |
| Status  | `Alert`, `StatusPill`, `Spinner`, `ProgressBar`, `StepsBar`, `Timeline`                                                                        |
| Content | `Card`, `Divider`, `IconBadge`, `Tabs`, `Breadcrumbs`, `LinkRow`, `DetailList`, `DataTable`, `FaqAccordion`, `Modal`, `ResultCard`             |
| Images  | `Logo` (logo from the backend, with a built-in fallback), `AppImage` (backend images with loading and error states)                            |

Form controls share `Field.jsx` (label + error/helper text) and `fieldStyles.js` (default, filled,
focus and error states); reuse them for any new control. Logo and user images come from the
backend: use `<Logo />` and `<AppImage />`, never a raw `<img>`.

## Money

Amounts are integer **kobo** (₦1 = 100 kobo), as the API sends them. Show them with
`formatCurrency()` from `src/utils/format.js`; `CurrencyInput` takes and returns kobo while people
type whole naira.

## Project structure

| Folder                                  | Purpose                                                                      |
| --------------------------------------- | ---------------------------------------------------------------------------- |
| `src/components/ui`                     | Shared basic components (exported from `index.js`)                           |
| `src/components/layout`                 | Page layouts and route shells                                                |
| `src/pages/<user-type>/`                | Screens (`shared/` for public pages)                                         |
| `src/routes`                            | Routes (`index.jsx`), lazy page imports (`pages.jsx`) and paths (`paths.js`) |
| `src/services`                          | API calls, one file per feature                                              |
| `src/mocks`                             | Sample data returned by services in mock mode                                |
| `src/hooks`, `src/context`, `src/utils` | Shared hooks, React context, helpers                                         |

Conventions: import from `src` with the `@/` alias (`import { Button } from '@/components/ui'`),
use `ROUTES` from `src/routes/paths.js` instead of typing paths, and lazy-load every page in
`src/routes/pages.jsx`. Run `npm run lint` and `npm run format` before opening a pull request.
