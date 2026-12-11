import { Pressable, Text, type PressableProps } from "react-native";

type ButtonVariant = "primary" | "white" | "outline";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends Omit<PressableProps, "children"> {
  title: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const containerClasses: Record<ButtonVariant, string> = {
  primary: "bg-primary",
  white: "bg-white/70",
  outline: "border border-dashed border-border",
};

const disabledContainerClasses: Record<ButtonVariant, string> = {
  primary: "bg-border",
  white: "bg-white/40",
  outline: "border border-dashed border-border",
};

const textClasses: Record<ButtonVariant, string> = {
  primary: "text-primary-foreground",
  white: "text-primary-foreground",
  outline: "text-primary",
};

const disabledTextClasses: Record<ButtonVariant, string> = {
  primary: "text-muted",
  white: "text-primary-foreground/60",
  outline: "text-muted",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "px-5 py-2",
  md: "px-6 py-3.5",
  lg: "px-6 py-4",
};

const textSizeClasses: Record<ButtonSize, string> = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-lg",
};

export function Button({
  title,
  variant = "primary",
  size = "md",
  disabled,
  className,
  ...props
}: ButtonProps) {
  return (
    <Pressable
      disabled={disabled}
      className={`items-center rounded-full ${sizeClasses[size]} ${
        disabled ? disabledContainerClasses[variant] : containerClasses[variant]
      } ${className ?? ""}`.trim()}
      {...props}
    >
      <Text
        className={`${textSizeClasses[size]} font-bold ${
          disabled ? disabledTextClasses[variant] : textClasses[variant]
        }`}
      >
        {title}
      </Text>
    </Pressable>
  );
}
