export type RouteType = {
    route: string,
    title?: string,
    filePathTemplate?: string,
    useLayout?: boolean | string,
    styles?: string[],
    load(): void
}