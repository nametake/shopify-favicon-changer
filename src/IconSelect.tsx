import Select, { StylesConfig } from 'react-select';
import { Icon } from '@/Icon';
import { IconType, iconTypes } from '@/types';

type Option = { value: IconType; label: string };

const options: Option[] = iconTypes.map((type) => ({
  value: type,
  label: type,
}));

// Shows the colors as a grid: one row per color does not fit in the popup.
const styles: StylesConfig<Option, false> = {
  menu: (base) => ({ ...base, width: 256, left: 'auto', right: 0 }),
  menuList: (base) => ({
    ...base,
    display: 'grid',
    gridTemplateColumns: 'repeat(7, 1fr)',
  }),
  option: (base, { data, isFocused, isSelected }) => ({
    ...base,
    display: 'flex',
    justifyContent: 'center',
    padding: '10px 0',
    // A filled background would hide the icon of a similar color.
    color: 'inherit',
    backgroundColor: isFocused ? '#deebff' : 'transparent',
    boxShadow: isSelected ? 'inset 0 0 0 2px #2684ff' : undefined,
    gridColumn: data.value === 'DEFAULT' ? '1 / -1' : undefined,
  }),
};

type IconSelectProps = {
  label: string;
  value: IconType;
  onChange: (type: IconType) => void;
};

export function IconSelect({ label, value, onChange }: IconSelectProps) {
  return (
    <Select
      aria-label={label}
      value={options.find((option) => option.value === value)}
      options={options}
      formatOptionLabel={(option) => <Icon type={option.value} />}
      onChange={(option) => option && onChange(option.value)}
      styles={styles}
    />
  );
}
