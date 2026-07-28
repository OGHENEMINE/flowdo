export interface userWorkspaces {
    id: string,
    name: string,
    isPersonal: boolean,
}

export interface User {
    id: string,
    email: string,
    firstname: string,
    lastname: string,
    createdAt: string,
    workspaces: userWorkspaces[]
}

export interface LoginResponse {
    user: User,
    accessToken: string,
}

export interface LoginPayload {
    email: string,
    password: string,
    rememberMe: boolean,
}

export interface UpdateProfilePayload {
    firstname: string,
    lastname: string,
}