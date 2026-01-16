import type {ApiResponse} from "./api";

export interface SessionDetail {
    sessionData: SessionDetailData[];

    img: string;
}

export interface SessionDetailData {
    NumSession: number;
    Fecha: string;
    Notas: string;
}

export type SessionDetailResponse = ApiResponse<SessionDetail>;
