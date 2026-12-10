import blackIcon from '@/assets/black.png';
import blueIcon from '@/assets/blue.png';
import brownIcon from '@/assets/brown.png';
import grayIcon from '@/assets/gray.png';
import greenIcon from '@/assets/green.png';
import magentaIcon from '@/assets/magenta.png';
import navyIcon from '@/assets/navy.png';
import orangeIcon from '@/assets/orange.png';
import pinkIcon from '@/assets/pink.png';
import purpleIcon from '@/assets/purple.png';
import redIcon from '@/assets/red.png';
import skyblueIcon from '@/assets/skyblue.png';
import tealIcon from '@/assets/teal.png';
import yellowIcon from '@/assets/yellow.png';
import { IconType } from '@/types';

export const icons: Record<Exclude<IconType, 'DEFAULT'>, string> = {
  RED: redIcon,
  ORANGE: orangeIcon,
  YELLOW: yellowIcon,
  GREEN: greenIcon,
  TEAL: tealIcon,
  SKYBLUE: skyblueIcon,
  BLUE: blueIcon,
  NAVY: navyIcon,
  PURPLE: purpleIcon,
  MAGENTA: magentaIcon,
  PINK: pinkIcon,
  BROWN: brownIcon,
  GRAY: grayIcon,
  BLACK: blackIcon,
};
