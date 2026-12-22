import type { jobStatus } from "../enums/JobStatus.js";

export interface IProcessingJob {
    JobId: number;
    documentId: number;
    status: jobStatus;
}