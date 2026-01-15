import React from 'react';
import type { FormValidationError } from '../../types';

export interface FormFieldProps {
  label?: string;
  children: React.ReactNode;
  error?: string | FormValidationError;
  required?: boolean;
  helpText?: string;
  className?: string;
  labelClassName?: string;
  errorClassName?: string;
  helpTextClassName?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  children,
  error,
  required = false,
  helpText,
  className = '',
  labelClassName = '',
  errorClassName = '',
  helpTextClassName = ''
}) => {
  const errorMessage = typeof error === 'string' ? error : error?.message;
  const hasError = !!errorMessage;

  return (
    <div className={`space-y-1 ${className}`}>
      {label && (
        <label className={`block text-sm font-medium text-gray-700 ${labelClassName}`}>
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      
      <div className={hasError ? 'relative' : ''}>
        {children}
      </div>
      
      {hasError && (
        <p className={`text-sm text-red-600 ${errorClassName}`}>
          {errorMessage}
        </p>
      )}
      
      {helpText && !hasError && (
        <p className={`text-sm text-gray-500 ${helpTextClassName}`}>
          {helpText}
        </p>
      )}
    </div>
  );
};

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(({ 
  error = false, 
  className = '', 
  ...props 
}, ref) => {
  const baseClasses = 'block w-full px-3 py-2 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-0 sm:text-sm';
  const normalClasses = 'border-gray-300 focus:ring-blue-500 focus:border-blue-500';
  const errorClasses = 'border-red-300 focus:ring-red-500 focus:border-red-500';
  
  const classes = `${baseClasses} ${error ? errorClasses : normalClasses} ${className}`;

  return <input ref={ref} className={classes} {...props} />;
});

Input.displayName = 'Input';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

export const Textarea: React.FC<TextareaProps> = ({ 
  error = false, 
  className = '', 
  ...props 
}) => {
  const baseClasses = 'block w-full px-3 py-2 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-0 sm:text-sm';
  const normalClasses = 'border-gray-300 focus:ring-blue-500 focus:border-blue-500';
  const errorClasses = 'border-red-300 focus:ring-red-500 focus:border-red-500';
  
  const classes = `${baseClasses} ${error ? errorClasses : normalClasses} ${className}`;

  return <textarea className={classes} {...props} />;
};

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean;
  options: Array<{ value: string; label: string; disabled?: boolean }>;
  placeholder?: string;
}

export const Select: React.FC<SelectProps> = ({ 
  error = false, 
  className = '', 
  options,
  placeholder,
  ...props 
}) => {
  const baseClasses = 'block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-0 sm:text-sm bg-white';
  const normalClasses = 'border-gray-300 focus:ring-blue-500 focus:border-blue-500';
  const errorClasses = 'border-red-300 focus:ring-red-500 focus:border-red-500';
  
  const classes = `${baseClasses} ${error ? errorClasses : normalClasses} ${className}`;

  return (
    <select className={classes} {...props}>
      {placeholder && (
        <option value="" disabled>
          {placeholder}
        </option>
      )}
      {options.map((option) => (
        <option 
          key={option.value} 
          value={option.value} 
          disabled={option.disabled}
        >
          {option.label}
        </option>
      ))}
    </select>
  );
};

export interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: boolean;
}

export const Checkbox: React.FC<CheckboxProps> = ({ 
  label,
  error = false, 
  className = '', 
  ...props 
}) => {
  const baseClasses = 'h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500';
  const errorClasses = error ? 'border-red-300' : '';
  
  const classes = `${baseClasses} ${errorClasses} ${className}`;

  if (label) {
    return (
      <div className="flex items-center">
        <input type="checkbox" className={classes} {...props} />
        <label className="ml-2 block text-sm text-gray-900">
          {label}
        </label>
      </div>
    );
  }

  return <input type="checkbox" className={classes} {...props} />;
};

export interface RadioProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: boolean;
}

export const Radio: React.FC<RadioProps> = ({ 
  label,
  error = false, 
  className = '', 
  ...props 
}) => {
  const baseClasses = 'h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-500';
  const errorClasses = error ? 'border-red-300' : '';
  
  const classes = `${baseClasses} ${errorClasses} ${className}`;

  if (label) {
    return (
      <div className="flex items-center">
        <input type="radio" className={classes} {...props} />
        <label className="ml-2 block text-sm text-gray-900">
          {label}
        </label>
      </div>
    );
  }

  return <input type="radio" className={classes} {...props} />;
};

export interface RadioGroupProps {
  name: string;
  options: Array<{ value: string; label: string; disabled?: boolean }>;
  value?: string;
  onChange?: (value: string) => void;
  error?: boolean;
  className?: string;
}

export const RadioGroup: React.FC<RadioGroupProps> = ({
  name,
  options,
  value,
  onChange,
  error = false,
  className = ''
}) => (
  <div className={`space-y-2 ${className}`}>
    {options.map((option) => (
      <Radio
        key={option.value}
        name={name}
        value={option.value}
        checked={value === option.value}
        onChange={(e) => onChange?.(e.target.value)}
        disabled={option.disabled}
        label={option.label}
        error={error}
      />
    ))}
  </div>
);

export default FormField;