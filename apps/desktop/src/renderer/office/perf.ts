/** Diagnostics for `?perf` (frame times, status-change latency). Off unless the URL asks for it. */
export interface PerfLog {
  frames: number[];
  latency: { id: string; status: string; ms: number; seated: boolean }[];
  assets: string;
}
declare global {
  interface Window {
    __teamhousePerf?: PerfLog;
  }
}
