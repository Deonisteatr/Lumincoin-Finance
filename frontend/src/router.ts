import {Dashboard} from "./components/dashboard";
import {Login} from "./components/auth/login";
import {SignUp} from "./components/auth/sign-up";
import {Sidebar} from "./components/auth/sidebar";
import {Incomes} from "./components/incomes/incomes";
import {IncomesCreate} from "./components/incomes/incomes-create";
import {IncomesEdit} from "./components/incomes/incomes-edit";
import {Expenses} from "./components/expenses/expenses";
import {ExpensesCreate} from "./components/expenses/expenses-create";
import {ExpensesEdit} from "./components/expenses/expenses-edit";
import {Operations} from "./components/operations/operations";
import {OperationsCreate} from "./components/operations/operations-create";
import {OperationsEdit} from "./components/operations/operations-edit";
import {Logout} from "./components/logout";
import {CheckOfSession} from "./utils/check-of-session";
import {RouteType} from "./types/route.type";

export class Router {
    private titlePageElement: HTMLElement | null;
    readonly adminLteStyleElement: HTMLElement | null;
    private routeStyleLinks: HTMLLinkElement[];
    private routes: RouteType[];

    constructor() {
        this.titlePageElement = document.getElementById('title');
        this.adminLteStyleElement = document.getElementById('adminlte_style');
        this.routeStyleLinks = [];

        this.initEvents();

        this.routes = [
            {
                route: '#/',
                title: 'Дашборд',
                filePathTemplate: '/templates/pages/dashboard.html',
                useLayout: '/templates/sidebar.html',
                load: () => {
                    new Sidebar();
                    new Dashboard();
                },
            },
            {
                route: '#/404',
                title: 'Страница не найдена',
                filePathTemplate: '/templates/pages/404.html',
                useLayout: false,
                load() {}
            },
            {
                route: '#/login',
                title: 'Авторизация',
                filePathTemplate: '/templates/pages/auth/login.html',
                useLayout: false,
                load: () => {
                    new Login();
                },
                styles: ['icheck-bootstrap.min.css'],
            },
            {
                route: '#/sign-up',
                title: 'Регистрация',
                filePathTemplate: '/templates/pages/auth/sign-up.html',
                useLayout: false,
                load: () => {
                    new SignUp();
                },
                styles: ['icheck-bootstrap.min.css'],
            },
            {
                route: '#/sidebar',
                filePathTemplate: '/templates/sidebar.html',
                load: () => {
                    new Sidebar();
                },
            },
            {
                route: '#/incomes',
                title: 'Доходы',
                filePathTemplate: '/templates/pages/incomes/incomes.html',
                useLayout: '/templates/sidebar.html',
                load: () => {
                    new Sidebar();
                    new Incomes();
                },
            },
            {
                route: '#/incomes/create',
                title: 'Создание категории доходов',
                filePathTemplate: '/templates/pages/incomes/create.html',
                useLayout: '/templates/sidebar.html',
                load: () => {
                    new Sidebar();
                    new IncomesCreate();
                },
            },
            {
                route: '#/incomes/edit',
                title: 'Редактирование категории доходов',
                filePathTemplate: '/templates/pages/incomes/edit.html',
                useLayout: '/templates/sidebar.html',
                load: () => {
                    new Sidebar();
                    new IncomesEdit();
                },
            },
            {
                route: '#/expenses',
                title: 'Расходы',
                filePathTemplate: '/templates/pages/expenses/expenses.html',
                useLayout: '/templates/sidebar.html',
                load: () => {
                    new Sidebar();
                    new Expenses();
                },
            },
            {
                route: '#/expenses/create',
                title: 'Создание категории расходов',
                filePathTemplate: '/templates/pages/expenses/create.html',
                useLayout: '/templates/sidebar.html',
                load: () => {
                    new Sidebar();
                    new ExpensesCreate();
                },
            },
            {
                route: '#/expenses/edit',
                title: 'Редактирование категории расходов',
                filePathTemplate: '/templates/pages/expenses/edit.html',
                useLayout: '/templates/sidebar.html',
                load: () => {
                    new Sidebar();
                    new ExpensesEdit();
                },
            },
            {
                route: '#/operations',
                title: 'Доходы и расходы',
                filePathTemplate: '/templates/pages/operations/operations.html',
                useLayout: '/templates/sidebar.html',
                load: () => {
                    new Sidebar();
                    new Operations();
                },
            },
            {
                route: '#/operations/create',
                title: 'Создание дохода/расхода',
                filePathTemplate: '/templates/pages/operations/create.html',
                useLayout: '/templates/sidebar.html',
                load: () => {
                    new Sidebar();
                    new OperationsCreate();
                },
            },
            {
                route: '#/operations/edit',
                title: 'Редактирование дохода/расхода',
                filePathTemplate: '/templates/pages/operations/edit.html',
                useLayout: '/templates/sidebar.html',
                load: () => {
                    new Sidebar();
                    new OperationsEdit();
                },
            },
            {
                route: '#/dashboard',
                title: 'Доходы и расходы',
                filePathTemplate: '/templates/pages/dashboard.html',
                useLayout: '/templates/sidebar.html',
                load: () => {
                    new Sidebar();
                    new Dashboard();
                },
            },
            {
                route: '#/logout',
                load: () => {
                    new Logout();
                },
            },
        ]
    }

    private initEvents(): void {
        window.addEventListener('DOMContentLoaded', this.activateRoute.bind(this));
        window.addEventListener('hashchange', this.activateRoute.bind(this));
    }


    private clearRouteStyles(): void {
        this.routeStyleLinks.forEach(link => link.remove());
        this.routeStyleLinks = [];
    }

    private applyRouteStyles(styles: string[] = []): void {
        this.clearRouteStyles();

        styles.forEach(style => {
            // не дублируем, если уже есть такой href
            const exists: HTMLLinkElement | null = document.querySelector(`link[href="/css/${style}"]`);
            if (exists) {
                this.routeStyleLinks.push(exists);
                return;
            }

            const link: HTMLLinkElement | null = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = '/css/' + style;
            link.dataset.routeStyle = 'true'; // метка «свой» стиль
            document.head.insertBefore(link, this.adminLteStyleElement);
            this.routeStyleLinks.push(link);
        });
    }

    private async activateRoute(): Promise<void> {
        const fullHash: string = window.location.hash || '#/';
        const urlRoute: string = fullHash.split('?')[0];
        const newRoute: RouteType | undefined = this.routes.find(item => item.route === urlRoute);

        if (!newRoute) {
            window.location.hash = '#/404';
            console.log('No route found');
            return;
        }

        // Страницы без layout (login / sign-up / 404 / logout) — пропускаем проверку
        const isPublic: boolean = !newRoute.useLayout ||
            newRoute.route === '#/login' ||
            newRoute.route === '#/sign-up' ||
            newRoute.route === '#/logout' ||
            newRoute.route === '#/404';

        if (!isPublic) {
            const isAuthenticated: boolean = await CheckOfSession.check(true);
            if (!isAuthenticated) {
                return; // CheckOfSession уже сделал редирект на #/login
            }
        }

        if (newRoute.route === '#/login' || newRoute.route === '#/sign-up') {
            const alreadyAuth: boolean = await CheckOfSession.check(false);
            if (alreadyAuth) {
                window.location.hash = '#/';
                return;
            }
        }

        this.applyRouteStyles(newRoute.styles || []);

        if (newRoute.title) {
            if (this.titlePageElement) {
                this.titlePageElement.innerText = newRoute.title + ' | Lumincoin Finance';
            }
        }
        if (newRoute.filePathTemplate) {
            const contentElement: HTMLElement | null = document.getElementById('content');

            if (newRoute.useLayout) {
                if (contentElement) {
                    if (typeof newRoute.useLayout === 'string') {
                    // Загружаем layout (сайдбар) в #content
                    contentElement.innerHTML =
                        await fetch(newRoute.useLayout)
                            .then(response => response.text());
                }
                }
                //  Внутрь layout кладём страницу
                const layoutContent: HTMLElement | null = document.getElementById('content-layout');
                if (layoutContent) {
                    layoutContent.innerHTML = await
                        fetch(newRoute.filePathTemplate)
                            .then(response => response.text());
                }
            } else {
                if (contentElement) {
                    // Без layout — просто вставляем страницу в #content
                    contentElement.innerHTML = await fetch(newRoute.filePathTemplate)
                        .then(response => response.text());
                }
            }
        }
        if (newRoute.load && typeof newRoute.load === 'function') {
            newRoute.load();
        }
    }
}