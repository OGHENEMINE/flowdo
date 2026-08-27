import type { AxiosError } from 'axios';

interface ApiErrorResponse {
  status: 'fail' | 'error';
  message: string;
  stack?: string;
}

export type ApiError = AxiosError<ApiErrorResponse>;
