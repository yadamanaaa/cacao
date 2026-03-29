/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type Review = {
    id: number;
    productId: number;
    storeId?: string | null;
    userId: number;
    rating: number;
    sweetness: number;
    bitterness: number;
    textures: Array<string>;
    acidType?: string | null;
    fillings: Array<string>;
    pairingDrinks: Array<string>;
    comment?: string | null;
    reviewedAt?: string;
    createdAt?: string;
};

