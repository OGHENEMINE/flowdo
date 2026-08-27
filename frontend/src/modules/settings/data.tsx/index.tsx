import Preference from '../preference';
import Profile from '../profile';
import Security from '../security';
import { Shield, Sliders, User } from 'lucide-react';

export const menuItems = [
  {
    label: 'Profile',
    icon: User,
    component: <Profile />,
  },
  {
    label: 'Security',
    icon: Shield,
    component: <Security />,
  },
  {
    label: 'Preferences',
    icon: Sliders,
    component: <Preference />,
  },
];

export const ACCENT_COLORS = [
  { value: 'default', label: 'Default', color: '#0f172a' },
  { value: 'blue', label: 'Blue', color: '#3b82f6' },
  { value: 'emerald', label: 'Emerald', color: '#10b981' },
  { value: 'orange', label: 'Orange', color: '#f97316' },
];
