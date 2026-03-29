/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { Brand } from '../models/Brand';
import type { CreateBrandBody } from '../models/CreateBrandBody';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class BrandsService {
    /**
     * List approved brands
     * @returns Brand OK
     * @throws ApiError
     */
    public static listBrands({
        q,
    }: {
        q?: string,
    }): CancelablePromise<Array<Brand>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/brands',
            query: {
                'q': q,
            },
        });
    }
    /**
     * Create a new brand (user-submitted, pending approval)
     * @returns Brand Created
     * @throws ApiError
     */
    public static createBrand({
        requestBody,
    }: {
        requestBody: CreateBrandBody,
    }): CancelablePromise<Brand> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/brands',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Get brand by ID
     * @returns Brand OK
     * @throws ApiError
     */
    public static getBrand({
        id,
    }: {
        id: number,
    }): CancelablePromise<Brand> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/brands/{id}',
            path: {
                'id': id,
            },
            errors: {
                404: `Not found`,
            },
        });
    }
}
