import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CHART_AXIS_COLOR, CHART_GRID_COLOR } from '../../utils/chart-theme';
import { ArrowDownRight, ArrowUpRight, CheckCircle2, Equal, Scale } from 'lucide-react';
import type { FinancialBreakdownStep } from '../../types/dashboard';
import {
  formatCompactCurrencyBRL,
  formatCurrencyBRL,
  formatPercentBR,
} from '../../utils/formatters';

interface FinancialBreakdownChartProps {
  steps: FinancialBreakdownStep[];
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: FinancialBreakdownStep & { shortLabel: string } }>;
}

const BreakdownTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const step = payload[0].payload;

  return (
    <div className="min-w-[230px] rounded border border-[#E0E0E0] bg-white/95 p-3 text-xs shadow-lg backdrop-blur-sm">
      <p className="font-bold text-[#333]">{step.label}</p>
      <div className="mt-2 space-y-1 border-t border-[#F5F5F5] pt-1.5">
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#666]">Valor:</span>
          <span
            className={`font-mono font-bold ${
              step.type === 'debit'
                ? 'text-[#F23D4F]'
                : step.type === 'total'
                  ? 'text-[#00A650]'
                  : 'text-ml-blue'
            }`}
          >
            {step.type === 'credit' && step.value > 0 ? '+' : ''}
            {formatCurrencyBRL(step.value)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#666]">
            Saldo Acumulado:
          </span>
          <span className="font-mono font-semibold text-[#333]">
            {formatCurrencyBRL(step.running_total)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#666]">
            Peso s/ Entrada Bruta:
          </span>
          <span className="font-semibold text-[#333]">
            {formatPercentBR(step.share_of_gross_pct)}
          </span>
        </div>
      </div>
    </div>
  );
};

function getStepBarColor(step: FinancialBreakdownStep): string {
  if (step.type === 'total') return '#00A650';
  if (step.type === 'credit') return '#3483FA';
  if (step.key === 'cancellations') return '#F23D4F';
  return '#E6A817';
}

function getShortStepName(key: string, label: string): string {
  switch (key) {
    case 'gross_revenue_all':
      return 'Rec. Produtos';
    case 'shipping_revenue':
      return 'Rec. Envio';
    case 'sale_fees':
      return 'Tarifa Venda';
    case 'shipping_fees':
      return 'Tarifa Envio';
    case 'cancellations':
      return 'Cancelamentos';
    case 'net_revenue':
      return 'Líquido (Total)';
    default:
      return label;
  }
}

export const FinancialBreakdownChart: React.FC<FinancialBreakdownChartProps> = ({
  steps,
}) => {
  const axisColor = CHART_AXIS_COLOR;
  const gridColor = CHART_GRID_COLOR;

  const chartData = steps.map((step) => ({
    ...step,
    shortLabel: getShortStepName(step.key, step.label),
  }));

  const finalStep = steps.find((s) => s.key === 'net_revenue');

  return (
    <article className="flex h-full w-full flex-col justify-between rounded border border-[#E0E0E0] bg-white p-5 shadow-card">
      <div className="flex flex-1 flex-col justify-between">
        {/* Header */}
        <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Scale
                className="h-4 w-4 text-ml-blue shrink-0"
                aria-hidden="true"
              />
              <h3 className="text-base font-bold text-[#333]">
                Decomposição Financeira (Bruto → Líquido)
              </h3>
            </div>
            <p className="mt-0.5 text-xs text-[#666]">
              Conciliação exata ao centavo das entradas, tarifas ML e cancelamentos
            </p>
          </div>

          {finalStep && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#00A650]/30 bg-[#EAF8E6] px-2.5 py-1 text-xs font-bold text-[#00A650]">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Conciliado: {formatCurrencyBRL(finalStep.value)}
            </span>
          )}
        </div>

        {/* Bar Chart */}
        <div className="h-[175px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 8, right: 8, left: 0, bottom: 2 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={gridColor}
              />
              <XAxis
                dataKey="shortLabel"
                tick={{ fill: axisColor, fontSize: 10 }}
                tickLine={false}
                axisLine={{ stroke: gridColor }}
                interval={0}
                angle={-18}
                textAnchor="end"
                height={48}
              />
              <YAxis
                tickFormatter={formatCompactCurrencyBRL}
                tick={{ fill: axisColor, fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                width={68}
              />
              <ReferenceLine y={0} stroke={axisColor} strokeOpacity={0.5} />
              <Tooltip content={<BreakdownTooltip />} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={38}>
                {chartData.map((entry) => (
                  <Cell key={entry.key} fill={getStepBarColor(entry)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Reconciliation Summary Table */}
        <div className="mt-3 overflow-x-auto rounded border border-[#F5F5F5]">
          <table className="w-full min-w-[440px] text-left text-xs">
            <thead className="bg-[#F5F5F5] text-[11px] font-semibold text-[#666]">
              <tr>
                <th className="px-2.5 py-1.5">Componente Financeiro</th>
                <th className="px-2 py-1.5 text-right">% Entrada</th>
                <th className="px-2.5 py-1.5 text-right">Valor (BRL)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5F5F5]">
              {steps.map((step) => {
                const isTotal = step.type === 'total';
                const isDebit = step.type === 'debit';

                return (
                  <tr
                    key={step.key}
                    className={
                      isTotal
                        ? 'bg-[#EAF8E6]/70 font-bold text-[#333]'
                        : 'text-[#333]'
                    }
                  >
                    <td className="px-2.5 py-1.5 flex items-center gap-1.5">
                      {isTotal ? (
                        <Equal
                          className="h-3.5 w-3.5 text-[#00A650] shrink-0"
                          aria-hidden="true"
                        />
                      ) : isDebit ? (
                        <ArrowDownRight
                          className="h-3.5 w-3.5 text-[#A6600A] shrink-0"
                          aria-hidden="true"
                        />
                      ) : (
                        <ArrowUpRight
                          className="h-3.5 w-3.5 text-ml-blue shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <span className="truncate">{step.label}</span>
                    </td>
                    <td className="whitespace-nowrap px-2 py-1.5 text-right font-mono text-[11px] text-[#666]">
                      {formatPercentBR(step.share_of_gross_pct)}
                    </td>
                    <td
                      className={`px-2.5 py-1.5 text-right font-mono ${
                        isTotal
                          ? 'text-[#00A650]'
                          : isDebit
                            ? 'text-[#F23D4F]'
                            : 'text-[#333]'
                      }`}
                    >
                      {step.type === 'credit' && step.value > 0 ? '+' : ''}
                      {formatCurrencyBRL(step.value)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </article>
  );
};
