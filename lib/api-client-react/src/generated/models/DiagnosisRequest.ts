/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { DiagnosisAnswer } from './DiagnosisAnswer';
export type DiagnosisRequest = {
    diagnosisType: DiagnosisRequest.diagnosisType;
    answers: Array<DiagnosisAnswer>;
};
export namespace DiagnosisRequest {
    export enum diagnosisType {
        PERSONALITY = 'personality',
        MOOD = 'mood',
    }
}

