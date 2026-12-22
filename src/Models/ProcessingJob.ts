import type { IProcessingJob } from "../Interfaces/IProcessingJob.js";
import { jobStatus } from "../enums/JobStatus.js";

export const processingJobs: IProcessingJob[] = [
    {
        JobId:1,
        documentId: 1,
        status: jobStatus.PENDING
    },
    {
        JobId:2,
        documentId: 2,
        status: jobStatus.PROGESS
    },
    {
        JobId:3,
        documentId: 3,
        status: jobStatus.COMPLETED
    },
]