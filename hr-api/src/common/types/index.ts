export interface BaseResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: any;
}

export enum UserType {
  CANDIDATE = 'CANDIDATE',
  EMPLOYER = 'EMPLOYER'
}
