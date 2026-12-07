import {Chart, PieController, ArcElement, Tooltip, Legend} from 'chart.js';
import {HttpUtils} from "../utils/http-utils.js";

Chart.register(PieController, ArcElement, Tooltip, Legend);

export class Dashboard {
    constructor() {
        this.curentPeriod = 'today';
        this.dateFromElement = document.getElementById('date-from');
        this.dateToElement = document.getElementById('date-to');

        this.incomesChart = null;
        this.expensesChart = null;

        // палитра для сегментов
        this.colors = [
            '#dc3545', '#fd7e14', '#ffc107', '#20c997', '#0d6efd',
            '#6f42c1', '#d63384', '#198754', '#0dcaf0', '#6c757d',
        ];

        this.initPeriodFilter();
        this.initCharts();
        this.getOperations();
    }

    initPeriodFilter() {
        document.querySelectorAll('.btn-period').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.btn-period').forEach(b =>
                    b.classList.remove('active'));
                btn.classList.add('active');

                this.curentPeriod = btn.dataset.period;
                this.getOperations().then();
            });
        });

        //  Фильтруем при смене дат в режиме "Интервал"
        this.dateFromElement?.addEventListener('change', () => {
            if (this.curentPeriod === 'interval') {
                this.getOperations().then();
            }
        });
        this.dateToElement?.addEventListener('change', () => {
            if (this.curentPeriod === 'interval') {
                this.getOperations().then();
            }
        });
    }

    async getOperations() {
        let url = '/operations';

        if (this.curentPeriod === 'interval') {
            const dateFrom = this.dateFromElement?.value;
            const dateTo = this.dateToElement?.value;

            if (!dateFrom || !dateTo) return;

            url += `?period=interval&dateFrom=${dateFrom}&dateTo=${dateTo}`;
        } else if (this.curentPeriod !== 'today') {
            url += `?period=${this.curentPeriod}`;
        }

        const result = await HttpUtils.request(url);

        if (result.error || !result.response || result.response.error) {
            return alert('Не удалось загрузить данные для графиков');
        }

        this.updateCharts(result.response);
    }

    // группировка: { "Зарплата": 500, "Фриланс": 200 }
    aggregateByCategory(operations, type) {
        const map = {};
        operations
            .filter(op => op.type === type)
            .forEach(op => {
                const name = op.category || 'Без категории';
                map[name] = (map[name] || 0) + Number(op.amount);
            });
        return map;
    }

    createLegend(containerId, labels, colors) {
        const el = document.getElementById(containerId);
        if (!el) return;

        if (!labels.length) {
            el.innerHTML = '<span class="text-muted">Нет данных</span>';
            return;
        }
        el.innerHTML = labels.map((label, i) => `
            <span class="chart-legend-item">
                <span class="chart-legend-color" style="background:${colors[i % colors.length]}"></span>
                ${label}
            </span>
        `).join('');
    }

    initCharts() {
        const incomesCanvas = document.getElementById('incomesChart');
        const expensesCanvas = document.getElementById('expensesChart');

        if (!incomesCanvas || !expensesCanvas) return;

        const commonOptions = {
            responsive: false,
            animation: false,
            plugins: {
                legend: {display: false},
                tooltip: {
                    callbacks: {
                        label: (ctx) => {
                            const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
                            const pct = total ? Math.round((ctx.raw / total) * 100) : 0;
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
                datasets: [{data: [], backgroundColor: [], borderWidth: 0}],
            },
            options: commonOptions,
        });
        this.expensesChart = new Chart(expensesCanvas, {
            type: 'pie',
            data: {
                labels: [],
                datasets: [{data: [], backgroundColor: [], borderWidth: 0}],
            },
            options: commonOptions,
        });
    }

    updateCharts(operations) {
        const incomesMap = this.aggregateByCategory(operations, 'income');
        const expensesMap = this.aggregateByCategory(operations, 'expense');

        this.renderChart(this.incomesChart, 'incomesLegend', incomesMap);
        this.renderChart(this.expensesChart, 'expensesLegend', expensesMap);
    }

    renderChart(chart, legendId, dataMap) {
        const labels = Object.keys(dataMap);
        const values = Object.values(dataMap);
        const colors = labels.map((_, i) => this.colors[i % this.colors.length]);

        this.createLegend(legendId, labels, colors);

        chart.data.labels = labels;
        chart.data.datasets[0].data = values;
        chart.data.datasets[0].backgroundColor = colors;
        chart.update();
    }
}