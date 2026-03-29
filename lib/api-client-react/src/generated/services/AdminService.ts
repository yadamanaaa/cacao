/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { AdminCreateBrandBody } from '../models/AdminCreateBrandBody';
import type { AdminCreateProductBody } from '../models/AdminCreateProductBody';
import type { AdminUpdateBrandBody } from '../models/AdminUpdateBrandBody';
import type { AdminUpdateProductBody } from '../models/AdminUpdateProductBody';
import type { Brand } from '../models/Brand';
import type { DuplicateReport } from '../models/DuplicateReport';
import type { Product } from '../models/Product';
import type { ProductWithBrand } from '../models/ProductWithBrand';
import type { ReviewReport } from '../models/ReviewReport';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class AdminService {
    /**
     * List all products (admin, all statuses)
     * @returns ProductWithBrand OK
     * @throws ApiError
     */
    public static adminListAllProducts({
        q,
        status,
    }: {
        q?: string,
        status?: 'pending' | 'approved' | 'rejected',
    }): CancelablePromise<Array<ProductWithBrand>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/admin/products/all',
            query: {
                'q': q,
                'status': status,
            },
        });
    }
    /**
     * List all brands (admin, all statuses)
     * @returns Brand OK
     * @throws ApiError
     */
    public static adminListAllBrands({
        q,
        status,
    }: {
        q?: string,
        status?: 'pending' | 'approved' | 'rejected',
    }): CancelablePromise<Array<Brand>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/admin/brands/all',
            query: {
                'q': q,
                'status': status,
            },
        });
    }
    /**
     * Create product directly (admin, auto-approved)
     * @returns Product Created
     * @throws ApiError
     */
    public static adminCreateProduct({
        requestBody,
    }: {
        requestBody: AdminCreateProductBody,
    }): CancelablePromise<Product> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/admin/products',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Update any product field (admin)
     * @returns Product OK
     * @throws ApiError
     */
    public static adminUpdateProduct({
        id,
        requestBody,
    }: {
        id: number,
        requestBody: AdminUpdateProductBody,
    }): CancelablePromise<Product> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/admin/products/{id}',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Delete a product and its reviews (admin)
     * @returns void
     * @throws ApiError
     */
    public static adminDeleteProduct({
        id,
    }: {
        id: number,
    }): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/admin/products/{id}',
            path: {
                'id': id,
            },
        });
    }
    /**
     * Create brand directly (admin, auto-approved)
     * @returns Brand Created
     * @throws ApiError
     */
    public static adminCreateBrand({
        requestBody,
    }: {
        requestBody: AdminCreateBrandBody,
    }): CancelablePromise<Brand> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/admin/brands',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Update any brand field (admin)
     * @returns Brand OK
     * @throws ApiError
     */
    public static adminUpdateBrand({
        id,
        requestBody,
    }: {
        id: number,
        requestBody: AdminUpdateBrandBody,
    }): CancelablePromise<Brand> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/admin/brands/{id}',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Delete a brand (admin, must have no products)
     * @returns void
     * @throws ApiError
     */
    public static adminDeleteBrand({
        id,
    }: {
        id: number,
    }): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/admin/brands/{id}',
            path: {
                'id': id,
            },
        });
    }
    /**
     * Merge duplicate products (moves reviews to kept product)
     * @returns any OK
     * @throws ApiError
     */
    public static mergeProducts({
        requestBody,
    }: {
        requestBody: {
            keepId: number;
            mergeId: number;
        },
    }): CancelablePromise<{
        message?: string;
        keptId?: number;
        removedId?: number;
    }> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/admin/products/merge',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Merge duplicate brands (moves products to kept brand)
     * @returns any OK
     * @throws ApiError
     */
    public static mergeBrands({
        requestBody,
    }: {
        requestBody: {
            keepId: number;
            mergeId: number;
        },
    }): CancelablePromise<{
        message?: string;
        keptId?: number;
        removedId?: number;
    }> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/admin/brands/merge',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * List all reports (review + duplicate)
     * @returns any OK
     * @throws ApiError
     */
    public static listAllReports(): CancelablePromise<{
        reviewReports?: Array<ReviewReport>;
        duplicateReports?: Array<DuplicateReport>;
    }> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/admin/reports',
        });
    }
    /**
     * List products pending approval
     * @returns Product OK
     * @throws ApiError
     */
    public static listPendingProducts(): CancelablePromise<Array<Product>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/admin/products/pending',
        });
    }
    /**
     * List brands pending approval
     * @returns Brand OK
     * @throws ApiError
     */
    public static listPendingBrands(): CancelablePromise<Array<Brand>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/admin/brands/pending',
        });
    }
    /**
     * Approve or reject a product
     * @returns Product OK
     * @throws ApiError
     */
    public static updateProductStatus({
        id,
        requestBody,
    }: {
        id: number,
        requestBody: {
            status: 'pending' | 'approved' | 'rejected';
        },
    }): CancelablePromise<Product> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/admin/products/{id}/status',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Approve or reject a brand
     * @returns Brand OK
     * @throws ApiError
     */
    public static updateBrandStatus({
        id,
        requestBody,
    }: {
        id: number,
        requestBody: {
            status: 'pending' | 'approved' | 'rejected';
        },
    }): CancelablePromise<Brand> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/admin/brands/{id}/status',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Admin delete a review
     * @returns void
     * @throws ApiError
     */
    public static adminDeleteReview({
        id,
    }: {
        id: number,
    }): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/admin/reviews/{id}',
            path: {
                'id': id,
            },
        });
    }
    /**
     * List review reports
     * @returns ReviewReport OK
     * @throws ApiError
     */
    public static listReviewReports(): CancelablePromise<Array<ReviewReport>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/admin/review-reports',
        });
    }
    /**
     * Update review report status
     * @returns ReviewReport OK
     * @throws ApiError
     */
    public static updateReviewReportStatus({
        id,
        requestBody,
    }: {
        id: number,
        requestBody: {
            status: 'pending' | 'resolved' | 'dismissed';
        },
    }): CancelablePromise<ReviewReport> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/admin/review-reports/{id}/status',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * List duplicate reports
     * @returns DuplicateReport OK
     * @throws ApiError
     */
    public static listDuplicateReports(): CancelablePromise<Array<DuplicateReport>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/admin/duplicate-reports',
        });
    }
    /**
     * Update duplicate report status
     * @returns DuplicateReport OK
     * @throws ApiError
     */
    public static updateDuplicateReportStatus({
        id,
        requestBody,
    }: {
        id: number,
        requestBody: {
            status: 'pending' | 'resolved' | 'dismissed';
        },
    }): CancelablePromise<DuplicateReport> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/admin/duplicate-reports/{id}/status',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
}
