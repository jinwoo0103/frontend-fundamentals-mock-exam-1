import { queryOptions } from '@tanstack/react-query';
import { http } from 'tosslib';

export interface SavingsProduct {
  id: string;
  name: string;
  annualRate: number;
  minMonthlyAmount: number;
  maxMonthlyAmount: number;
  availableTerms: number;
}

export function apiSavingsProductsQueryOptions() {
  const pathname = '/api/savings-products';

  return queryOptions({
    queryKey: [pathname],
    queryFn: () => http.get<SavingsProduct[]>(pathname),
  });
}
