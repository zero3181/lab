export type AccountKind = '적금' | '예금';
export type InterestMethod = '단리' | '복리';

export interface Account {
  id: string;
  bankName: string;
  productName: string;
  kind: AccountKind;
  /** 예금: 예치 원금 / 적금: 매월 납입액 */
  amount: number;
  interestRate: number; // 연 이율, %
  interestMethod: InterestMethod;
  taxFree: boolean; // 비과세 여부
  startDate: string; // ISO yyyy-MM-dd
  termMonths: number;
  color: string;
  memo?: string;
  createdAt: string;
}

export type AccountInput = Omit<Account, 'id' | 'createdAt'>;
