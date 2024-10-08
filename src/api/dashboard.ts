import axios from 'axios';
import type { TableData } from '@arco-design/web-vue/es/table/interface';

export interface ContentDataRecord {
  x: string;
  y: number;
}

export function queryContentData(employee, taskId, period) {
  // 如果employee为空或未定义，则传递'total'
  const employeeParam = employee || 'total';
  const url = `http://101.35.43.81:8111/api/dashboard?employee=${employeeParam}&task_id=${taskId}&period=${period}`;
  console.log(url);
  return axios.get(url);
}

export function queryEmployeeData(taskId) {
  const url = `http://101.35.43.81:8111/api/dashboard_employee?task_id=${taskId}`;
  console.log(url);
  return axios.get(url);
}

export interface PopularRecord {
  key: number;
  clickNumber: string;
  title: string;
  increases: number;
}

export function queryPopularList(params: { type: string }) {
  return axios.get<TableData[]>('/api/popular/list', { params });
}
