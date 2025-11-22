import { ComponentProps } from 'react';
import { TextField } from 'tosslib';
import { commaizeNumber } from '../utils/number';

export function TextFieldCommaizedNumber({
  value: valueNumber,
  onChange: onChangeNumber,
  ...props
}: {
  value?: number;
  onChange?: (value: number) => void;
} & Omit<ComponentProps<typeof TextField>, 'value' | 'onChange'>) {
  return (
    <TextField
      {...props}
      value={valueNumber ? commaizeNumber(valueNumber) : ''}
      onChange={e => {
        onChangeNumber?.(Number(e.target.value.replace(/[^0-9]/g, '')));
      }}
    />
  );
}
