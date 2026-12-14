import { Account } from '@/types/account';

export const INTEREST_TAX_RATE = 0.154; // 이자소득세 15.4% (소득세14% + 지방소득세1.4%)

export interface InterestResult {
  principal: number; // 원금 총액 (적금은 월납입액 * 개월수)
  interest: number; // 세전 이자
  taxAmount: number; // 이자소득세
  afterTaxInterest: number; // 세후 이자
  maturityAmount: number; // 세후 수령 총액 (원금 + 세후이자)
}

function depositInterest(principal: number, rate: number, months: number, method: Account['interestMethod']) {
  const years = months / 12;
  if (method === '단리') {
    return principal * (rate / 100) * years;
  }
  const monthlyRate = rate / 100 / 12;
  return principal * (Math.pow(1 + monthlyRate, months) - 1);
}

function savingsInterest(monthlyAmount: number, rate: number, months: number, method: Account['interestMethod']) {
  if (method === '단리') {
    // 정액적립식 단리: 매월 납입금에 대해 남은 개월수만큼 단리 적용 (선입선출)
    return monthlyAmount * (rate / 100 / 12) * (months * (months + 1)) / 2;
  }
  const monthlyRate = rate / 100 / 12;
  if (monthlyRate === 0) {
    return 0;
  }
  // 매월초 납입, 월복리 가정한 적립식 만기이자 (연금의 미래가치 - 원금)
  const futureValue = monthlyAmount * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate);
  return futureValue - monthlyAmount * months;
}

export function calculateInterest(account: Pick<Account, 'kind' | 'amount' | 'interestRate' | 'interestMethod' | 'termMonths' | 'taxFree'>): InterestResult {
  const { kind, amount, interestRate, interestMethod, termMonths, taxFree } = account;

  const principal = kind === '예금' ? amount : amount * termMonths;
  const interest =
    kind === '예금'
      ? depositInterest(amount, interestRate, termMonths, interestMethod)
      : savingsInterest(amount, interestRate, termMonths, interestMethod);

  const taxAmount = taxFree ? 0 : interest * INTEREST_TAX_RATE;
  const afterTaxInterest = interest - taxAmount;

  return {
    principal,
    interest,
    taxAmount,
    afterTaxInterest,
    maturityAmount: principal + afterTaxInterest,
  };
}
