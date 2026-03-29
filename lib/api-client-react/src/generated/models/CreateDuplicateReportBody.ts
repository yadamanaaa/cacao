/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type CreateDuplicateReportBody = {
    entityType: CreateDuplicateReportBody.entityType;
    sourceId: number;
    duplicateId: number;
};
export namespace CreateDuplicateReportBody {
    export enum entityType {
        PRODUCT = 'product',
        BRAND = 'brand',
    }
}

