/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CreateDuplicateReportBody } from '../models/CreateDuplicateReportBody';
import type { CreateReviewReportBody } from '../models/CreateReviewReportBody';
import type { DuplicateReport } from '../models/DuplicateReport';
import type { ReviewReport } from '../models/ReviewReport';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class ReportsService {
    /**
     * Report a review
     * @returns ReviewReport Created
     * @throws ApiError
     */
    public static createReviewReport({
        requestBody,
    }: {
        requestBody: CreateReviewReportBody,
    }): CancelablePromise<ReviewReport> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/review-reports',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Report a duplicate entity
     * @returns DuplicateReport Created
     * @throws ApiError
     */
    public static createDuplicateReport({
        requestBody,
    }: {
        requestBody: CreateDuplicateReportBody,
    }): CancelablePromise<DuplicateReport> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/duplicate-reports',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
}
