import {HttpUtils} from "../../utils/http-utils";
import {Logout} from "../logout";
import {AuthUtils} from "../../utils/auth-utils";
import {UserInfoType} from "../../types/user-info.type";
import {HttpResult} from "../../types/httpResult.type";
import {BalanceResponseType} from "../../types/balance-response.type";

export class Sidebar {

    readonly nameEl: HTMLElement | null = null;
    readonly userInfo: UserInfoType | null = null;
    private logOutProcessElement: HTMLElement | null = null;
    private closeLogOutElement: HTMLButtonElement | null = null;
    private exitSystemElement: HTMLButtonElement | null = null;
    private logOutSystemElement: HTMLElement | null = null;

    constructor() {

        this.userInfo = JSON.parse(AuthUtils.getAuthInfo(AuthUtils.userInfoTokenKey) || '{}');
        this.nameEl = document.getElementById('user-name');
        if (this.nameEl) {
            if(this.userInfo) {
                this.nameEl.innerText =
                    `${this.userInfo.name || ''} ${this.userInfo.lastName || ''}`.trim();
            }
        }

        this.initCategoriesToggle();
        this.initMobilSidebar();
        this.setActiveSidebarLink();
        this.loadBalance().then();
        // Слушатель на обновление баланса
        window.addEventListener('balance-update', () => {
            this.loadBalance();
        });

        this.logOutProcessElement = document.getElementById('log-out-process');
        this.closeLogOutElement = document.getElementById('close-log-out') as HTMLButtonElement;
        this.exitSystemElement = document.getElementById('exit-system') as HTMLButtonElement;
        this.logOutSystemElement = document.getElementById('log-out-system');

        // открытие — клик по блоку пользователя
        if (this.logOutSystemElement) {
            this.logOutSystemElement.addEventListener('click', (e: MouseEvent): void => {
                const target = e.target as HTMLElement;
                    if (target.closest('#log-out-process')) {
                        return;
                    }
                this.showLogOut();
            });
        }

        // закрытие крестиком
        this.closeLogOutElement.addEventListener('click', (e: MouseEvent  ): void => {
            e.preventDefault();
            e.stopPropagation();
            this.hideLogOut();
        });

        // выход из системы
        this.exitSystemElement.addEventListener('click', (e: MouseEvent): void => {
            e.preventDefault();
            e.stopPropagation();
            this.performLogout().then();
        })
    }

    private async loadBalance(): Promise<void> {
        try {
            const result: HttpResult<BalanceResponseType> = await HttpUtils.request('/balance');
            console.log('balance result', result);
            if (result.error || !result.response) {
                console.warn('Balance request failed', result);
                return;
            }

            const balance: number = result.response.balance ?? result.response;
            const balanceEl: HTMLElement | null = document.getElementById('balance');
            if (balanceEl) {
                balanceEl.textContent = Number(balance).toLocaleString('ru-RU') + '$';
            }
        } catch (e) {
            console.error('loadBalance error', e);
        }
    }
    // Переключатель категорий
    private initCategoriesToggle(): void {
        const categoriesLink: HTMLLinkElement | null = document.querySelector('.categories-link');
        if (!categoriesLink) return;

        const parentItem: HTMLElement | null = categoriesLink.closest('.nav-item');
        if (!parentItem) return;

        categoriesLink.addEventListener('click', (e: MouseEvent) => {
            e.preventDefault();
            e.stopPropagation();
            parentItem.classList.toggle('menu-open');
        });
    }
    // Функция переключения класса "active" по ссылкам
    private setActiveSidebarLink (): void {
        const currentHash: string = window.location.hash || '#/';

        // Снимаем active и menu-open со всего
        document.querySelectorAll('.app-sidebar .nav-link').forEach((link: Element): void => {
            link.classList.remove('active');
        });
        document.querySelectorAll('.app-sidebar .nav-item.menu-open').forEach((item: Element) => {
            item.classList.remove('menu-open');
        });

        let activeLink: Element | null = null;

        document.querySelectorAll('.app-sidebar .nav-link').forEach((link: Element): void => {
            const href: string | null = link.getAttribute('href');
            if (!href || href === '#' || href === 'javascript:void(0)') return;

            if (href === currentHash ||
                (href !== '#/' && currentHash.startsWith(href + '/'))) {
                activeLink = link;
            }
        });

        // Главная
        if (!activeLink && (currentHash === '#/' || currentHash === '#/dashboard')) {
            activeLink = document.querySelector('.app-sidebar a[href="#/"]') ||
            document.querySelector('.app-sidebar a[href="#/dashboard"]');
        }

        if (activeLink) {
            activeLink.classList.add('active');

            // Если пункт внутри «Категории» — открываем родителя
            const treeview: Element | null = activeLink.closest('.nav-treeview');
            if (treeview) {
                const parentItem: Element | null = treeview.closest('.nav-item');
                parentItem?.classList.add('menu-open');
                const categoriesLink: Element | null | undefined = parentItem?.querySelector('.categories-link');
                categoriesLink?.classList.add('active');
            }
        }
    }

    private initMobilSidebar(): void {
        const toggle: Element | null = document.querySelector('.sidebar-toggle');
        const backdrop: Element | null = document.querySelector('.sidebar-backdrop');
        const sidebar: Element | null = document.querySelector('.app-sidebar');

        if (!toggle || !sidebar) return;

        const open: ()=>void = () => {
            sidebar.classList.add('is-open');
            backdrop?.classList.add('is-visible');
            document.body.style.overflow = 'hidden';
        };

        const close: ()=>void = () => {
            sidebar.classList.remove('is-open');
            backdrop?.classList.remove('is-visible');
            document.body.style.overflow = '';
        };

        const newToggle: Node = toggle.cloneNode(true);
        toggle.parentNode?.replaceChild(newToggle, toggle);

        newToggle.addEventListener('click', (): void => {
            sidebar.classList.contains('is-open') ? close() : open();
        });
        backdrop?.addEventListener('click', close);

        window.addEventListener('resize', (): void => {
            if (window.innerWidth > 710) close();
        });
    }

    //Открытие окна функционала выхода из системы
    private showLogOut: ()=>void = () => {
        this.logOutProcessElement?.classList.remove('log-out-process');
        this.logOutProcessElement?.classList.add('log-out-active');
    }

    // закрытие крестиком
    private hideLogOut: ()=>void = () => {
        this.logOutProcessElement?.classList.add('log-out-process');
        this.logOutProcessElement?.classList.remove('log-out-active');
    }

    private async performLogout():Promise<void> {
        new Logout();
    }
}