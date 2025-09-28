import { useEffect, useState } from "react";

interface DebounceOptions {
  value: string;
  delay: number;
}
export default function useDebounce({ value, delay }: DebounceOptions) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timeout);
  }, [value, delay]);

  return debouncedValue;
}
