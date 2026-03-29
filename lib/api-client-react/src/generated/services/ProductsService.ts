/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CreateProductBody } from '../models/CreateProductBody';
import type { DuplicateCheckResult } from '../models/DuplicateCheckResult';
import type { Product } from '../models/Product';
import type { ProductWithBrand } from '../models/ProductWithBrand';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class ProductsService {
    /**
     * List products
     * @returns ProductWithBrand OK
     * @throws ApiError
     */
    public static listProducts({
        q,
        category,
        origin,
        brandId,
        minCacao,
        maxCacao,
        sweetnessLevel,
        status,
    }: {
        q?: string,
        category?: string,
        origin?: string,
        brandId?: number,
        minCacao?: number,
        maxCacao?: number,
        sweetnessLevel?: number,
        /**
         * Filter by status (default: approved + pending)
         */
        status?: 'pending' | 'approved' | 'rejected',
    }): CancelablePromise<Array<ProductWithBrand>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/products',
            query: {
                'q': q,
                'category': category,
                'origin': origin,
                'brandId': brandId,
                'minCacao': minCacao,
                'maxCacao': maxCacao,
                'sweetnessLevel': sweetnessLevel,
                'status': status,
            },
        });
    }
    /**
     * Create a new product (user-submitted, pending approval)
     * @returns Product Created
     * @throws ApiError
     */
    public static createProduct({
        requestBody,
    }: {
        requestBody: CreateProductBody,
    }): CancelablePromise<Product> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/products',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Check for duplicate products
     * @returns DuplicateCheckResult OK
     * @throws ApiError
     */
    public static checkProductDuplicates({
        name,
        brandId,
    }: {
        name: string,
        brandId?: number,
    }): CancelablePromise<DuplicateCheckResult> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/products/check-duplicates',
            query: {
                'name': name,
                'brandId': brandId,
            },
        });
    }
    /**
     * Get product by ID
     * @returns ProductWithBrand OK
     * @throws ApiError
     */
    public static getProduct({
        id,
    }: {
        id: number,
    }): CancelablePromise<ProductWithBrand> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/products/{id}',
            path: {
                'id': id,
            },
            errors: {
                404: `Not found`,
            },
        });
    }
    /**
     * Compare multiple products
     * @returns ProductWithBrand OK
     * @throws ApiError
     */
    public static compareProducts({
        requestBody,
    }: {
        requestBody: {
            ids: Array<number>;
        },
    }): CancelablePromise<Array<ProductWithBrand>> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/products/compare',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * List distinct product categories
     * @returns string OK
     * @throws ApiError
     */
    public static listCategories(): CancelablePromise<Array<string>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/categories',
        });
    }
    /**
     * List distinct product origins
     * @returns string OK
     * @throws ApiError
     */
    public static listOrigins(): CancelablePromise<Array<string>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/origins',
        });
    }
}
