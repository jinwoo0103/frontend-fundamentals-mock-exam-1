import { Suspense, useState } from 'react';
import { Border, ListHeader, ListRow, NavigationBar, SelectBottomSheet, Spacing, Tab } from 'tosslib';
import { SavingsProductsSelectList } from './components/SavingsProductSelectList';
import { SavingsCalculateResultList } from './components/SavingsCalculateResultList';
import { TextFieldCommaizedNumber } from './components/TextFieldCommaizedNumber';
import { useSavingsGoalStore } from './stores/savingsGoalStore';
import { filterSavingsProducts, recommendSavingsProducts } from './utils/savingsProducts';
import { apiSavingsProductsQueryOptions, SavingsProduct } from 'remotes/queryOptions';
import { useSuspenseQuery } from '@tanstack/react-query';

export function SavingsCalculatorPage() {
  return (
    <>
      {/* 타이틀 */}
      <NavigationBar title="적금 계산기" />
      <Spacing size={16} />

      {/* 목표 입력받는 영역 */}
      <SavingsGoalSection />

      <Spacing size={24} />
      <Border height={16} />
      <Spacing size={8} />

      {/* 적금 상품, 계산 결과 영역 */}
      <SavingsProductsResultsSection />
    </>
  );
}

function SavingsGoalSection() {
  return (
    <>
      <SavingsGoalTargetAmount />
      <Spacing size={16} />
      <SavingsGoalMonthlyAmount />
      <Spacing size={16} />
      <SavingsGoalTerm />
    </>
  );
}

function SavingsGoalTargetAmount() {
  const targetAmount = useSavingsGoalStore(state => state.targetAmount);
  const setTargetAmount = useSavingsGoalStore(state => state.setTargetAmount);

  return (
    <TextFieldCommaizedNumber
      label="목표 금액"
      placeholder="목표 금액을 입력하세요"
      suffix="원"
      value={targetAmount}
      onChange={setTargetAmount}
    />
  );
}

function SavingsGoalMonthlyAmount() {
  const monthlyAmount = useSavingsGoalStore(state => state.monthlyAmount);
  const setMonthlyAmount = useSavingsGoalStore(state => state.setMonthlyAmount);

  return (
    <TextFieldCommaizedNumber
      label="월 납입액"
      placeholder="희망 월 납입액을 입력하세요"
      suffix="원"
      value={monthlyAmount}
      onChange={setMonthlyAmount}
    />
  );
}

function SavingsGoalTerm() {
  const term = useSavingsGoalStore(state => state.term);
  const setTerm = useSavingsGoalStore(state => state.setTerm);

  return (
    <SelectBottomSheet label="저축 기간" title="저축 기간을 선택해주세요" value={term} onChange={setTerm}>
      <SelectBottomSheet.Option value={6}>6개월</SelectBottomSheet.Option>
      <SelectBottomSheet.Option value={12}>12개월</SelectBottomSheet.Option>
      <SelectBottomSheet.Option value={24}>24개월</SelectBottomSheet.Option>
    </SelectBottomSheet>
  );
}

function SavingsProductsResultsSection() {
  const [selectedSavingsProduct, setSelectedSavingsProduct] = useState<SavingsProduct | undefined>(undefined);
  const [selectedTab, setSelectedTab] = useState<string>('products');

  return (
    <>
      <Tab onChange={setSelectedTab}>
        <Tab.Item value="products" selected={selectedTab === 'products'}>
          적금 상품
        </Tab.Item>
        <Tab.Item value="results" selected={selectedTab === 'results'}>
          계산 결과
        </Tab.Item>
      </Tab>

      {selectedTab === 'products' && (
        <Suspense
          fallback={<ListRow contents={<ListRow.Texts type="1RowTypeA" top="적금 상품을 불러오고 있어요..." />} />}
        >
          <SavingsProductsList selectedId={selectedSavingsProduct?.id} onSelect={setSelectedSavingsProduct} />
        </Suspense>
      )}

      {selectedTab === 'results' && (
        <>
          <Spacing size={8} />
          <SavingsCalculateResult savingsProduct={selectedSavingsProduct} />
          <Spacing size={8} />
          <Border height={16} />
          <Spacing size={8} />

          <ListHeader title={<ListHeader.TitleParagraph fontWeight="bold">추천 상품 목록</ListHeader.TitleParagraph>} />
          <Spacing size={12} />
          <Suspense
            fallback={
              <ListRow contents={<ListRow.Texts type="1RowTypeA" top="추천 상품 목록을 불러오고 있어요..." />} />
            }
          >
            <SavingsProductsRecommendList
              selectedId={selectedSavingsProduct?.id}
              onSelect={setSelectedSavingsProduct}
            />
          </Suspense>
          <Spacing size={40} />
        </>
      )}
    </>
  );
}

function SavingsProductsList({
  selectedId,
  onSelect,
}: {
  selectedId: string | undefined;
  onSelect?: (product: SavingsProduct) => void;
}) {
  const { data: savingsProducts } = useSuspenseQuery(apiSavingsProductsQueryOptions());

  const monthlyAmount = useSavingsGoalStore(state => state.monthlyAmount);
  const term = useSavingsGoalStore(state => state.term);

  const filteredSavingsProducts = filterSavingsProducts({ products: savingsProducts, monthlyAmount, term });

  return <SavingsProductsSelectList products={filteredSavingsProducts} selectedId={selectedId} onSelect={onSelect} />;
}

function SavingsCalculateResult({ savingsProduct }: { savingsProduct?: SavingsProduct }) {
  const monthlyAmount = useSavingsGoalStore(state => state.monthlyAmount);
  const term = useSavingsGoalStore(state => state.term);
  const targetAmount = useSavingsGoalStore(state => state.targetAmount);

  if (!savingsProduct) {
    return <ListRow contents={<ListRow.Texts type="1RowTypeA" top="상품을 선택해주세요." />} />;
  }

  if (!monthlyAmount || !term || !targetAmount) {
    return <ListRow contents={<ListRow.Texts type="1RowTypeA" top="상단의 저축 목표를 입력해주세요." />} />;
  }

  // 최종 금액 = 월 납입액 * 저축 기간 * (1 + 연이자율 * 0.5)
  const expectedAmount = monthlyAmount * term * (1 + savingsProduct.annualRate * 0.5);

  // 목표 금액과의 차이 = 목표 금액 - 예상 수익 금액
  const amountDifference = targetAmount - expectedAmount;

  // 추천 월 납입액 = 목표 금액 ÷ (저축 기간 * (1 + 연이자율 * 0.5))
  const recommendedMonthlyAmount = targetAmount / (term * (1 + savingsProduct.annualRate * 0.5));

  return (
    <SavingsCalculateResultList
      resultList={[
        {
          title: '예상 수익 금액',
          value: expectedAmount,
        },
        {
          title: '목표 금액과의 차이',
          value: amountDifference,
        },
        {
          title: '추천 월 납입 금액',
          value: recommendedMonthlyAmount,
        },
      ]}
    />
  );
}

function SavingsProductsRecommendList({
  selectedId,
  onSelect,
}: {
  selectedId: string | undefined;
  onSelect?: (product: SavingsProduct) => void;
}) {
  const { data: savingsProducts } = useSuspenseQuery(apiSavingsProductsQueryOptions());

  const monthlyAmount = useSavingsGoalStore(state => state.monthlyAmount);
  const term = useSavingsGoalStore(state => state.term);

  const recommendedSavingsProducts = recommendSavingsProducts({
    products: filterSavingsProducts({ products: savingsProducts, monthlyAmount, term }),
    count: 2,
  });

  return (
    <SavingsProductsSelectList products={recommendedSavingsProducts} selectedId={selectedId} onSelect={onSelect} />
  );
}
