export interface Todo {
  id: number;
  title: string;
  description: string;
  status: '未着手' | '進行中' | '完了' | '保留' | 'クローズ';
  created_at: string;
  updated_at: string;
}

export const STATUS_OPTIONS = [
  '未着手',
  '進行中',
  '完了',
  '保留',
  'クローズ',
] as const;
