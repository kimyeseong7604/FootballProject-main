import { Request } from "express";

declare module "express" {
    export interface Request {
        user?: { id: number }; // userId를 optional로 추가
    }
}