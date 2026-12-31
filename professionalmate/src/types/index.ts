export interface ApiResponse<T> {
  data: T;
  message?: string;
  status: number;
}

export interface ProjectInfo {
  name: string;
  version: string;
  platform: string;
  router: string;
}
