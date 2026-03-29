/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CreateReviewBody } from '../models/CreateReviewBody';
import type { MyReview } from '../models/MyReview';
import type { Review } from '../models/Review';
import type { ReviewWithUser } from '../models/ReviewWithUser';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class ReviewsService {
    /**
     * List reviews for a product
     * @returns ReviewWithUser OK
     * @throws ApiError
     */
    public static listProductReviews({
        id,
    }: {
        id: number,
    }): CancelablePromise<Array<ReviewWithUser>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/products/{id}/reviews',
            path: {
                'id': id,
            },
        });
    }
    /**
     * Create a review for a product
     * @returns Review Created
     * @throws ApiError
     */
    public static createReview({
        id,
        requestBody,
    }: {
        id: number,
        requestBody: CreateReviewBody,
    }): CancelablePromise<Review> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/products/{id}/reviews',
            path: {
                'id': id,
            },
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Delete own review
     * @returns void
     * @throws ApiError
     */
    public static deleteReview({
        id,
    }: {
        id: number,
    }): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/reviews/{id}',
            path: {
                'id': id,
            },
        });
    }
    /**
     * List current user's reviews
     * @returns MyReview OK
     * @throws ApiError
     */
    public static listMyReviews(): CancelablePromise<Array<MyReview>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/my/reviews',
        });
    }
}
