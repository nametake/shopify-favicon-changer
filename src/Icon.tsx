import { IconType } from '@/types';
import { icons } from '@/icons';

type IconProps = {
  type: IconType;
};

export function Icon({ type }: IconProps) {
  if (type === 'DEFAULT') return 'DEFAULT';
  return <img className="h-4" src={icons[type]} alt={type.toLowerCase()} />;
}
