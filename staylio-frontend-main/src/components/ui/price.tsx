import { useFormattedPrice } from "@/hooks/use-currency";

interface PriceProps {
  amount: number;
  className?: string;
  showCurrency?: boolean;
  suffix?: string;
}

export function Price({ amount, className = "", suffix = "", showCurrency = true }: PriceProps) {
  const formattedPrice = useFormattedPrice(amount);
  
  return (
    <span className={className}>
      {formattedPrice}{suffix}
    </span>
  );
}