import {Chart, PieController, ArcElement, Tooltip, Legend, TooltipItem} from
        'chart.js';
import {HttpUtils} from "../utils/http-utils";
import {HttpResult} from "../types/httpResult.type";
import {OperationsResponseType, OperationType} from "../types/operations-response.type";

Chart.register(PieController, ArcElement, Tooltip, Legend);

export class Dashboard {

    private currentPeriod: string = 'today';
    private dateFromElement: HTMLInputElement | null = null;
    private dateToElement: HTMLInputElement | null = null;
    private incomesChart: Chart | null = null;
    private expensesChart: Chart | null = null;
    readonly colors: string[] = [
        '#dc3545', '#fd7e14', '#ffc107', '#20c997', '#0d6efd',
        '#6f42c1', '#d63384', '#198754', '#0dcaf0', '#6c757d',
    ];

    constructor() {
        this.dateFromElement = document.getElementById('date-from') as HTMLInputElement;
        this.dateToElement = document.getElementById('date-to') as HTMLInputElement;

        this.initPeriodFilter();
        this.initCharts();
        this.getOperations().then();
    }

    private initPeriodFilter(): void {
        document.querySelectorAll('.btn-period').forEach((btn: Element) => {
            btn.addEventListener('click', (): void => {
                document.querySelectorAll('.btn-period').forEach((b: Element) =>
                    b.classList.remove('active')
                );
                btn.classList.add('active');

                const period: string | undefined = (btn as HTMLElement).dataset.period;
                if (period) {
                    this.currentPeriod = period;
                    this.getOperations().then();
                }
            });
        });

        // При выборе любой даты активируем «Интервал» и обновляем, если обе даты заполнены
        const onDateChange: ()=>void = (): void => {
            document.querySelectorAll('.btn-period').forEach((b: Element) =>
                b.classList.remove('active'));
            const intervalBtn = document.querySelector('.btn-period[data-period="interval"]');
            intervalBtn?.classList.add('active');

            this.currentPeriod = 'interval';
            const dateFrom: string | undefined =this.dateFromElement?.value;
            const dateTo: string | undefined = this.dateToElement?.value;
            if (dateFrom && dateTo) {
                this.getOperations().then();
            }
        };

        //  Фильтруем при смене дат в режиме "Интервал"
        this.dateFromElement?.addEventListener('change', onDateChange);
        this.dateToElement?.addEventListener('change', onDateChange);
    }

    private async getOperations(): Promise<void> {
        let url: string = '/operations';

        if (this.currentPeriod === 'interval') {
            const dateFrom: string | undefined = this.dateFromElement?.value;
            const dateTo: string | undefined = this.dateToElement?.value;

            if (!dateFrom || !dateTo) return;

            url += `?period=interval&dateFrom=${dateFrom}&dateTo=${dateTo}`;
        } else if (this.currentPeriod !== 'today') {
            url += `?period=${this.currentPeriod}`;
        }

        const result: HttpResult<OperationsResponseType> = await HttpUtils.request(url);

        if (result.error || !result.response) {
            alert('Не удалось загрузить данные для графиков');
            return;
        }

        this.updateCharts(result.response);
    }


    private aggregateByCategory(
        operations: OperationType[],
        type: 'income' | 'expense'
    ): Record<string, number> {
        const map: Record<string, number> = {};
        operations
            .filter((op: OperationType): boolean => op.type === type)
            .forEach((op: OperationType): void => {
                const name: string = op.category || 'Без категории';
                map[name] = (map[name] || 0) + Number(op.amount);
            });
        return map;
    }

    private createLegend(
        containerId: string,
        labels: string[],
        colors: string[]
    ): void {
        const el: HTMLElement | null = document.getElementById(containerId);
        if (!el) return;

        if (!labels.length) {
            el.innerHTML = '<span class="text-muted">Нет данных</span>';
            return;
        }
        el.innerHTML = labels.map((label: string, i: number): string => `
            <span class="chart-legend-item">
                <span class="chart-legend-color" style="background:${colors[i % colors.length]}"></span>
                ${label}
            </span>
        `).join('');
    }

    private initCharts(): void {
        const incomesCanvas = document.getElementById('incomesChart') as
        HTMLCanvasElement | null;
        const expensesCanvas = document.getElementById('expensesChart') as
        HTMLCanvasElement | null;

        if (!incomesCanvas || !expensesCanvas) return;

        const commonOptions = {
            responsive: false,
            animation: false as const,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: (ctx: TooltipItem<'pie'>): string => {
                            const data = ctx.dataset.data as number[];
                            const total: number = data.reduce((a: number, b: number): number => a + b, 0);
                            const pct: number = total ? Math.round((Number(ctx.raw) / total) * 100) : 0;
                            return `${ctx.label}: ${ctx.raw}$ (${pct}%)`;
                        },
                    },
                },
            },
        };

        this.incomesChart = new Chart(incomesCanvas, {
            type: 'pie',
            data: {
                labels: [],
                datasets: [{
                    data: [],
                    backgroundColor: [],
                    borderWidth: 0
                }],
            },
            options: commonOptions,
        });
        this.expensesChart = new Chart(expensesCanvas, {
            type: 'pie',
            data: {
                labels: [],
                datasets: [{
                    data: [],
                    backgroundColor: [],
                    borderWidth: 0
                }],
            },
            options: commonOptions,
        });
    }

    private updateCharts(operations: OperationType[]): void {
        const incomesMap: Record<string, number> = this.aggregateByCategory(operations, 'income');
        const expensesMap: Record<string, number> = this.aggregateByCategory(operations, 'expense');

        if (this.incomesChart) {
            this.renderChart(this.incomesChart, 'incomesLegend', incomesMap);
        }
        if (this.expensesChart) {
            this.renderChart(this.expensesChart, 'expensesLegend', expensesMap);
        }
    }

    private renderChart(
        chart: Chart,
        legendId: string,
        dataMap: Record<string, number>
    ): void {
        const labels: string[] = Object.keys(dataMap);
        const values: number[] = Object.values(dataMap);
        const colors: string[] = labels.map(
            (_: string, i: number): string => this.colors[i % this.colors.length]
        );

        this.createLegend(legendId, labels, colors);

        chart.data.labels = labels;
        chart.data.datasets[0].data = values;
        chart.data.datasets[0].backgroundColor = colors;
        chart.update();
    }
}