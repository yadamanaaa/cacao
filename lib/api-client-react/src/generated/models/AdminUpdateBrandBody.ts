/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type AdminUpdateBrandBody = {
    name?: string;
    nameKana?: string | null;
    country?: string | null;
    description?: string | null;
    logoUrl?: string | null;
    status?: AdminUpdateBrandBody.status;
};
export namespace AdminUpdateBrandBody {
    export enum status {
        PENDING = 'pending',
        APPROVED = 'approved',
        REJECTED = 'rejected',
    }
}

