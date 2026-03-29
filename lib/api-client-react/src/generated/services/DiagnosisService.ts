/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { DiagnosisRequest } from '../models/DiagnosisRequest';
import type { DiagnosisResponse } from '../models/DiagnosisResponse';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class DiagnosisService {
    /**
     * Get chocolate personality diagnosis
     * @returns DiagnosisResponse OK
     * @throws ApiError
     */
    public static getDiagnosis({
        requestBody,
    }: {
        requestBody: DiagnosisRequest,
    }): CancelablePromise<DiagnosisResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/diagnosis',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
}
