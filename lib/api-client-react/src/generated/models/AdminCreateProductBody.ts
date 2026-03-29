/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type AdminCreateProductBody = {
    brandId: number;
    name: string;
    category: string;
    origin?: string;
    cacaoPercentage?: number;
    flavorProfile?: Array<string>;
    description?: string;
    imageUrl?: string;
    price?: string;
    shape?: string;
    ingredients?: string;
    salesChannel?: string;
    method?: string;
    certifications?: Array<string>;
    sweetnessLevel?: number;
    bitternessLevel?: number;
    moodTags?: Array<string>;
    sceneTags?: Array<string>;
    pairingTags?: Array<string>;
    status?: AdminCreateProductBody.status;
};
export namespace AdminCreateProductBody {
    export enum status {
        PENDING = 'pending',
        APPROVED = 'approved',
        REJECTED = 'rejected',
    }
}

