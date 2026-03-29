/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { PlaceDetail } from '../models/PlaceDetail';
import type { PlacePrediction } from '../models/PlacePrediction';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class PlacesService {
    /**
     * Search places via Google Places API
     * @returns PlacePrediction OK
     * @throws ApiError
     */
    public static placesAutocomplete({
        input,
    }: {
        input: string,
    }): CancelablePromise<Array<PlacePrediction>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/places/autocomplete',
            query: {
                'input': input,
            },
        });
    }
    /**
     * Get place details from Google Places API
     * @returns PlaceDetail OK
     * @throws ApiError
     */
    public static getPlaceDetails({
        placeId,
    }: {
        placeId: string,
    }): CancelablePromise<PlaceDetail> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/places/{placeId}',
            path: {
                'placeId': placeId,
            },
        });
    }
}
