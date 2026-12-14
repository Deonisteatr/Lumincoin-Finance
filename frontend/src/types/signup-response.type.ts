export type SignupResponseType = {
    user: SignupUserType,
}

export type SignupUserType = {
    id: number,
    email: string,
    name: string,
    lastName: string
}