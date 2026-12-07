import { Pressable, Text, type PressableProps } from "react-native";

type TextButtonAlign = "left" | "center" | "right";

interface TextButtonProps extends Omit<PressableProps, "children"> {
  title: string;
  align?: TextButtonAlign;
}

const alignClasses: Record<TextButtonAlign, string> = {
  left: "self-start",
  center: "self-center",
  right: "self-end",
};

export function TextButton({
  title,
  align = "left",
  className,
  ...props
}: TextButtonProps) {
  return (
    <Pressable
      hitSlop={8}
      className={`${alignClasses[align]} ${className ?? ""}`.trim()}
      {...props}
    >
      <Text className="text-base font-semibold text-primary">{title}</Text>
    </Pressable>
  );
}
