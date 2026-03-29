/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CreateStoreBody } from '../models/CreateStoreBody';
import type { PlacePrediction } from '../models/PlacePrediction';
import type { Store } from '../models/Store';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class StoresService {
    /**
     * Get store by Google Place ID
     * @returns Store OK
     * @throws ApiError
     */
    public static getStore({
        placeId,
    }: {
        placeId: string,
    }): CancelablePromise<Store> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/stores/{placeId}',
            path: {
                'placeId': placeId,
            },
            errors: {
                404: `Not found`,
            },
        });
    }
    /**
     * Create or get store by Google Place ID
     * @returns Store Already exists
     * @throws ApiError
     */
    public static createStore({
        requestBody,
    }: {
        requestBody: CreateStoreBody,
    }): CancelablePromise<Store> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/stores',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * Search stores via Google Places API
     * @returns PlacePrediction OK
     * @throws ApiError
     */
    public static searchStores({
        input,
    }: {
        input: string,
    }): CancelablePromise<Array<PlacePrediction>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/stores/search',
            query: {
                'input': input,
            },
        });
    }
}
