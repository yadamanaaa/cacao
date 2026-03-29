/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { AddWishlistBody } from '../models/AddWishlistBody';
import type { WishlistCheck } from '../models/WishlistCheck';
import type { WishlistItem } from '../models/WishlistItem';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class WishlistService {
    /**
     * List user wishlist items
     * @returns WishlistItem OK
     * @throws ApiError
     */
    public static listWishlist(): CancelablePromise<Array<WishlistItem>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/wishlist',
            errors: {
                401: `Unauthorized`,
            },
        });
    }
    /**
     * Add product to wishlist
     * @returns any Created
     * @throws ApiError
     */
    public static addToWishlist({
        requestBody,
    }: {
        requestBody: AddWishlistBody,
    }): CancelablePromise<any> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/wishlist',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                401: `Unauthorized`,
                409: `Already in wishlist`,
            },
        });
    }
    /**
     * Remove product from wishlist
     * @returns void
     * @throws ApiError
     */
    public static removeFromWishlist({
        productId,
    }: {
        productId: number,
    }): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/wishlist/{productId}',
            path: {
                'productId': productId,
            },
            errors: {
                401: `Unauthorized`,
            },
        });
    }
    /**
     * Check if product is in wishlist
     * @returns WishlistCheck OK
     * @throws ApiError
     */
    public static checkWishlist({
        productId,
    }: {
        productId: number,
    }): CancelablePromise<WishlistCheck> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/wishlist/check/{productId}',
            path: {
                'productId': productId,
            },
            errors: {
                401: `Unauthorized`,
            },
        });
    }
}
