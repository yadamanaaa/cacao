/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type Brand = {
    id: number;
    name: string;
    nameKana?: string | null;
    country?: string | null;
    description?: string | null;
    logoUrl?: string | null;
    status: Brand.status;
    source: Brand.source;
    createdBy?: number | null;
    createdAt?: string;
    updatedAt?: string;
};
export namespace Brand {
    export enum status {
        PENDING = 'pending',
        APPROVED = 'approved',
        REJECTED = 'rejected',
    }
    export enum source {
        OFFICIAL = 'official',
        USER = 'user',
    }
}

