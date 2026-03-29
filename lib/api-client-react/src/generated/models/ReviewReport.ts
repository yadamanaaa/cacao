/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type ReviewReport = {
    id: number;
    reviewId: number;
    userId: number;
    reason: string;
    status: ReviewReport.status;
    createdAt?: string;
};
export namespace ReviewReport {
    export enum status {
        PENDING = 'pending',
        RESOLVED = 'resolved',
        DISMISSED = 'dismissed',
    }
}

