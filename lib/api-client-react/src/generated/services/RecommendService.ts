/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { RecommendRequest } from '../models/RecommendRequest';
import type { RecommendResponse } from '../models/RecommendResponse';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class RecommendService {
    /**
     * Get chocolate recommendations
     * @returns RecommendResponse OK
     * @throws ApiError
     */
    public static getRecommendations({
        requestBody,
    }: {
        requestBody: RecommendRequest,
    }): CancelablePromise<RecommendResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/recommend',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
}
