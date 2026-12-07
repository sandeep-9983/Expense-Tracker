import { forwardRef, type HTMLAttributes, type LabelHTMLAttributes, type FormHTMLAttributes } from "react";
import { cn } from "../../lib/utils";

const Form = forwardRef<HTMLFormElement, FormHTMLAttributes<HTMLFormElement>>(
  ({ children, ...props }, ref) => <form ref={ref} {...props}>{children}</form>
);
Form.displayName = "Form";

interface FormFieldProps {
  name: string;
  control: any;
  render: (field: any) => React.ReactNode;
}

export function FormField({ name, control, render }: FormFieldProps) {
  const field = control.getFieldState(name);
  return <>{render({ ...field, field: { onChange: control.setValue, onBlur: control.handleBlur, name } })}</>;
}

interface FormItemProps extends HTMLAttributes<HTMLDivElement> {}

export const FormItem = forwardRef<HTMLDivElement, FormItemProps>(
  ({ className, children, ...props }, ref) => (
    <div ref={ref} className={cn("space-y-2", className)} {...props}>
      {children}
    </div>
  )
);

FormItem.displayName = "FormItem";

interface FormLabelProps extends LabelHTMLAttributes<HTMLLabelElement> {}

export const FormLabel = forwardRef<HTMLLabelElement, FormLabelProps>(
  ({ className, children, ...props }, ref) => (
    <label ref={ref} className={cn("block text-sm font-medium text-text-secondary", className)} {...props}>
      {children}
    </label>
  )
);

FormLabel.displayName = "FormLabel";

interface FormControlProps extends HTMLAttributes<HTMLDivElement> {}

export const FormControl = forwardRef<HTMLDivElement, FormControlProps>(
  ({ className, children, ...props }, ref) => (
    <div ref={ref} className={cn("", className)} {...props}>
      {children}
    </div>
  )
);

FormControl.displayName = "FormControl";

interface FormDescriptionProps extends HTMLAttributes<HTMLParagraphElement> {}

export const FormDescription = forwardRef<HTMLParagraphElement, FormDescriptionProps>(
  ({ className, children, ...props }, ref) => (
    <p ref={ref} className={cn("text-sm text-text-tertiary", className)} {...props}>
      {children}
    </p>
  )
);

FormDescription.displayName = "FormDescription";

interface FormMessageProps extends HTMLAttributes<HTMLParagraphElement> {
  error?: string;
}

export const FormMessage = forwardRef<HTMLParagraphElement, FormMessageProps>(
  ({ className, error, children, ...props }, ref) => (
    <p
      ref={ref}
      className={cn("text-sm text-danger", className)}
      {...props}
      role="alert"
    >
      {error || children}
    </p>
  )
);

FormMessage.displayName = "FormMessage";

export { Form };