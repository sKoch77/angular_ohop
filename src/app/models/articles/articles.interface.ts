import { Articles } from './articles.model';

export interface ArticlesListData {
  data: Articles[];
  error?: string;
}

export interface ArticlesData {
  data: Articles;
  error?: string;
}
