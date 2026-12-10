// The order here is the order shown in the popup.
export const iconTypes = [
  'DEFAULT',
  'RED',
  'ORANGE',
  'YELLOW',
  'GREEN',
  'TEAL',
  'SKYBLUE',
  'BLUE',
  'NAVY',
  'PURPLE',
  'MAGENTA',
  'PINK',
  'BROWN',
  'GRAY',
  'BLACK',
] as const;

export type IconType = (typeof iconTypes)[number];

export const isIconType = (type: unknown): type is IconType =>
  iconTypes.some((iconType) => iconType === type);
