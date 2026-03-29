/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type AdminCreateBrandBody = {
    name: string;
    nameKana?: string;
    country?: string;
    description?: string;
    logoUrl?: string;
    status?: AdminCreateBrandBody.status;
};
export namespace AdminCreateBrandBody {
    export enum status {
        PENDING = 'pending',
        APPROVED = 'approved',
        REJECTED = 'rejected',
    }
}

