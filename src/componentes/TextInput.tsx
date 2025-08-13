import type {
  InputHTMLAttributes,
  TextareaHTMLAttributes,
  HTMLInputTypeAttribute,
} from 'react';
import React from 'react';

type BaseProps = {
  label: string;
  value: string | number;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
};

type InputProps = BaseProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> & {
    textarea?: false;
    type?: HTMLInputTypeAttribute;
  };


type TextareaProps = BaseProps &
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'onChange'> & {
    textarea: true;
  };

type Props = InputProps | TextareaProps;

export default function TextInput(props: Props) {
  const { label, value, onChange, textarea, className, ...rest } = props as any;

  return (
    <label className={`block text-sm ${className ?? ''}`}>
      <span className="text-gray-700">{label}</span>

      {textarea ? (
        <textarea
          className="mt-1 w-full border rounded-md px-3 py-2 outline-none focus:ring-2 ring-indigo-500"
          value={value as any}
          onChange={(e) => onChange(e.target.value)}
          {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)}
        />
      ) : (
        <input
          className="mt-1 w-full border rounded-md px-3 py-2 outline-none focus:ring-2 ring-indigo-500"
          value={value as any}
          onChange={(e) => onChange(e.target.value)}
          {...(rest as InputHTMLAttributes<HTMLInputElement>)}
        />
      )}
    </label>
  );
}