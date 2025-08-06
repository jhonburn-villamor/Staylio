import { useCurrency } from "@/contexts/CurrencyContext";
import { CURRENCIES } from "@/services/currencyService";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function CurrencySelector() {
  const { currentCurrency, setCurrency } = useCurrency();

  return (
    <Select value={currentCurrency} onValueChange={setCurrency}>
      <SelectTrigger className="w-[100px] h-9">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {Object.entries(CURRENCIES).map(([code, info]) => (
          <SelectItem key={code} value={code}>
            <span className="flex items-center gap-1">
              <span className="font-medium">{info.symbol}</span>
              <span className="text-sm">{code}</span>
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}