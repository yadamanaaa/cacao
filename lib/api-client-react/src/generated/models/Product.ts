/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type Product = {
    id: number;
    brandId: number;
    name: string;
    nameKana?: string | null;
    category: string;
    origin?: string | null;
    cacaoPercentage?: number | null;
    flavorProfile?: Array<string>;
    description?: string | null;
    imageUrl?: string | null;
    price?: string | null;
    shape?: string | null;
    ingredients?: string | null;
    salesChannel?: string | null;
    method?: string | null;
    certifications?: Array<string>;
    sweetnessLevel?: number | null;
    bitternessLevel?: number | null;
    moodTags?: Array<string>;
    sceneTags?: Array<string>;
    pairingTags?: Array<string>;
    status: Product.status;
    source: Product.source;
    createdBy?: number | null;
    createdAt?: string;
    updatedAt?: string;
};
export namespace Product {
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

