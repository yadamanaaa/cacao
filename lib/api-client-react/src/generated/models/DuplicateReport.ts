/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type DuplicateReport = {
    id: number;
    entityType: DuplicateReport.entityType;
    sourceId: number;
    duplicateId: number;
    userId: number;
    status: DuplicateReport.status;
    createdAt?: string;
};
export namespace DuplicateReport {
    export enum entityType {
        PRODUCT = 'product',
        BRAND = 'brand',
    }
    export enum status {
        PENDING = 'pending',
        RESOLVED = 'resolved',
        DISMISSED = 'dismissed',
    }
}

