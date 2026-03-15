
export type LoginResponse = {
    access_token:string,
    refresh_token:string,
    expires_in:number,
    session_id:string,
    permissions:string[],
    scopes:string[],
    role:string
}

export type JSONServerResponse<T> = {
    first: number;
    prev:number | null;
    next:number | null;
    last:number;
    pages:number;
    items:number;
    data: T[];
}

export type Pagination = {
    page: number,
    limit: number,
    total: number,
    total_pages: number,
    has_next: boolean,
    has_prev: boolean
}


export type ServerTemplateResponse<D> = {
 status:string,
 message: string,
 data: D,
}



export type ServerResponseDataType = {
    [key:string]: unknown;
    pagination: Pagination;
}