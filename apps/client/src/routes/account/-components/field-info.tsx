import type { AnyFieldApi } from "@tanstack/react-form";

interface FieldInfoProps {
  field: AnyFieldApi;
}

export default function FieldInfo({ field }: FieldInfoProps) {
  if (field.state.meta.isValid) {
    return null;
  }

  const errors = field.state.meta.errors;

  return (
    <em className="text-error">
      {errors[0]?.message ?? errors[0] ?? "Invalid value"}
    </em>
  );
}
