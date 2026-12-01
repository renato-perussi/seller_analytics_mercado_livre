import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DollarSign, MapPin, Truck } from 'lucide-react';
import type { StateBreakdownItem } from '../../types/dashboard';
import {
  formatCompactCurrencyBRL,
  formatCurrencyBRL,
  formatDecimalBR,
  formatIntegerBR,
  formatPercentBR,
} from '../../utils/formatters';

interface StatePerformancePanelProps {
  states: StateBreakdownItem[];
  selectedState: string;
  onSelectState: (stateName: string) => void;
}

type StateViewMetric = 'revenue' | 'logistics';

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: StateBreakdownItem }>;
}

const StateTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const st = payload[0].payload;

  return (
    <div className="min-w-[235px] rounded border border-[#E0E0E0] bg-white/95 p-3 text-xs shadow-lg backdrop-blur-sm">
      <div className="flex items-center justify-between border-b border-[#F5F5F5] pb-1.5">
        <span className="font-bold text-[#333]">
          {st.state} ({st.state_code})
        </span>
        <span className="rounded bg-ml-blue-light px-1.5 py-0.5 font-mono text-[11px] font-bold text-ml-navy">
          {formatPercentBR(st.share_pct)} da receita
        </span>
      </div>

      <div className="mt-2 space-y-1">
        <div className="flex justify-between gap-4">
          <span className="text-[#666]">
            Receita Líquida:
          </span>
          <span className="font-mono font-bold text-[#00A650]">
            {formatCurrencyBRL(st.net_revenue)}
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-[#666]">
            Faturamento Bruto:
          </span>
          <span className="font-mono font-semibold text-[#333]">
            {formatCurrencyBRL(st.gross_revenue)}
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-[#666]">
            Pedidos Realizados:
          </span>
          <span className="font-semibold text-[#333]">
            {formatIntegerBR(st.orders)} ({formatIntegerBR(st.units)} unid.)
          </span>
        </div>
        <div className="my-1 border-t border-[#F5F5F5] pt-1">
          <div className="flex justify-between gap-4">
            <span className="text-[#666]">
              Prazo Médio Entrega:
            </span>
            <span className="font-mono font-semibold text-[#333]">
              {formatDecimalBR(st.avg_delivery_days, 1)} dias
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[#666]">
              Prazo Médio Postagem:
            </span>
            <span className="font-mono text-[#333]">
              {formatDecimalBR(st.avg_dispatch_days, 1)} dias
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[#666]">
              Tarifa Média de Frete:
            </span>
            <span className="font-mono font-medium text-[#A6600A]">
              {formatCurrencyBRL(st.avg_shipping_fee)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export const StatePerformancePanel: React.FC<StatePerformancePanelProps> = ({
  states,
  selectedState,
  onSelectState,
}) => {
  const [metricView, setMetricView] = useState<StateViewMetric>('revenue');

  const axisColor = '#999999';
  const gridColor = '#EEEEEE';

  const topStates = states.slice(0, 10);

  const handleStateClick = (stateName: string) => {
    const isCurrentlySelected =
      selectedState.toLowerCase() === stateName.toLowerCase();
    onSelectState(isCurrentlySelected ? 'all' : stateName);
  };

  return (
    <article className="flex h-full w-full flex-col justify-between rounded border border-[#E0E0E0] bg-white p-5 shadow-card">
      <div className="flex flex-1 flex-col justify-between">
        {/* Header & Dual View Toggle */}
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <MapPin
                className="h-4 w-4 text-ml-blue shrink-0"
                aria-hidden="true"
              />
              <h3 className="text-base font-bold text-[#333]">
                Desempenho Geográfico e Logístico por UF
              </h3>
            </div>
            <p className="mt-0.5 text-xs text-[#666]">
              Clique em um estado para filtrar vendas, prazos de entrega e custos de envio
            </p>
          </div>

          <div
            role="group"
            aria-label="Métrica geográfica exibida no gráfico"
            className="inline-flex self-start rounded-lg border border-[#E0E0E0] bg-[#F5F5F5] p-0.5"
          >
            <button
              type="button"
              onClick={() => setMetricView('revenue')}
              className={`inline-flex items-center gap-1 whitespace-nowrap rounded px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                metricView === 'revenue'
                  ? 'bg-ml-blue text-white shadow-sm'
                  : 'text-[#666] hover:text-[#333]'
              }`}
            >
              <DollarSign className="h-3.5 w-3.5" aria-hidden="true" />
              Receita Líquida
            </button>
            <button
              type="button"
              onClick={() => setMetricView('logistics')}
              className={`inline-flex items-center gap-1 whitespace-nowrap rounded px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                metricView === 'logistics'
                  ? 'bg-ml-blue text-white shadow-sm'
                  : 'text-[#666] hover:text-[#333]'
              }`}
            >
              <Truck className="h-3.5 w-3.5" aria-hidden="true" />
              Prazo Entrega (dias)
            </button>
          </div>
        </div>

        {/* Horizontal Bar Chart */}
        <div className="h-[210px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={topStates}
              layout="vertical"
              margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                horizontal={false}
                stroke={gridColor}
              />
              <XAxis
                type="number"
                tickFormatter={
                  metricView === 'revenue'
                    ? formatCompactCurrencyBRL
                    : (v) => `${v} d`
                }
                tick={{ fill: axisColor, fontSize: 10 }}
                tickLine={false}
                axisLine={{ stroke: gridColor }}
              />
              <YAxis
                type="category"
                dataKey="state_code"
                width={42}
                tick={{ fill: axisColor, fontSize: 11, fontWeight: 600 }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip content={<StateTooltip />} />
              <Bar
                dataKey={
                  metricView === 'revenue' ? 'net_revenue' : 'avg_delivery_days'
                }
                name={
                  metricView === 'revenue'
                    ? 'Receita Líquida'
                    : 'Prazo Médio (dias)'
                }
                radius={[0, 4, 4, 0]}
                maxBarSize={20}
                className="cursor-pointer"
                onClick={(barData) => {
                  if (barData && barData.state) {
                    handleStateClick(String(barData.state));
                  }
                }}
              >
                {topStates.map((entry) => {
                  const isSelected =
                    selectedState.toLowerCase() === entry.state.toLowerCase() ||
                    selectedState.toLowerCase() ===
                      entry.state_code.toLowerCase();
                  const defaultFill = '#3483FA';
                  return (
                    <Cell
                      key={entry.state}
                      fill={isSelected ? '#00A650' : defaultFill}
                    />
                  );
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* State Breakdown Table */}
        <div className="mt-3 max-h-[215px] overflow-y-auto rounded border border-[#F5F5F5]">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-[#F5F5F5] text-[11px] font-semibold text-[#666]">
              <tr>
                <th className="px-3 py-2">Estado (UF)</th>
                <th className="px-2 py-2 text-right">Ped.</th>
                <th className="px-2 py-2 text-right">Prazo Médio</th>
                <th className="px-2 py-2 text-right">Frete Médio</th>
                <th className="px-2 py-2 text-right">% Rec.</th>
                <th className="px-3 py-2 text-right">Líquido (BRL)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5F5F5]">
              {states.map((st) => {
                const isSelected =
                  selectedState.toLowerCase() === st.state.toLowerCase() ||
                  selectedState.toLowerCase() === st.state_code.toLowerCase();

                return (
                  <tr
                    key={st.state}
                    onClick={() => handleStateClick(st.state)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-ml-blue-light/80'
                        : 'hover:bg-[#F5F5F5]'
                    }`}
                  >
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex w-7 items-center justify-center rounded bg-ml-navy/10 px-1.5 py-0.5 font-mono text-[11px] font-bold text-ml-navy">
                          {st.state_code}
                        </span>
                        <span className="font-medium text-[#333] truncate">
                          {st.state}
                        </span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-2 py-2 text-right font-mono text-[#333]">
                      {formatIntegerBR(st.orders)}
                    </td>
                    <td className="whitespace-nowrap px-2 py-2 text-right font-mono text-[#333]">
                      {st.orders > 0
                        ? `${formatDecimalBR(st.avg_delivery_days, 1)} d`
                        : '—'}
                    </td>
                    <td className="whitespace-nowrap px-2 py-2 text-right font-mono text-[#A6600A]">
                      {st.orders > 0
                        ? formatCurrencyBRL(st.avg_shipping_fee)
                        : '—'}
                    </td>
                    <td className="whitespace-nowrap px-2 py-2 text-right font-mono text-[#666]">
                      {formatPercentBR(st.share_pct)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-right font-mono font-bold text-[#333]">
                      {formatCurrencyBRL(st.net_revenue)}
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
