import { SavingsProduct } from '../apis/useSavingsProducts';

export function filterSavingsProducts({
  products,
  monthlyAmount,
  term,
}: {
  products: SavingsProduct[];
  monthlyAmount?: number;
  term?: number;
}) {
  return products.filter(
    product =>
      (!monthlyAmount || (product.minMonthlyAmount <= monthlyAmount && monthlyAmount <= product.maxMonthlyAmount)) &&
      (!term || product.availableTerms === term)
  );
}

export function recommendSavingsProducts({ products, count }: { products: SavingsProduct[]; count: number }) {
  return products.sort((a, b) => b.annualRate - a.annualRate).slice(0, count);
}
