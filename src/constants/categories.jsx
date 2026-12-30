import {
  AirVent,
  BriefcaseBusiness,
  Hammer,
  LayoutGrid,
  PaintRoller,
  Scissors,
  Sparkles,
  Truck,
  Wrench,
  Zap,
} from 'lucide-react';

/** Service category id → icon (category selects, project rows). */
export const CATEGORY_ICONS = {
  plumbing: <Wrench />,
  electrical: <Zap />,
  cleaning: <Sparkles />,
  'ac-appliances': <AirVent />,
  carpentry: <Hammer />,
  painting: <PaintRoller />,
  'beauty-wellness': <Scissors />,
  'moving-haulage': <Truck />,
  tiling: <LayoutGrid />,
};

export const DEFAULT_CATEGORY_ICON = <BriefcaseBusiness />;
