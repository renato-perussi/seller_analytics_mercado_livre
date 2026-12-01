import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CHART_AXIS_COLOR, CHART_GRID_COLOR } from '../../utils/chart-theme';
import { Megaphone, ShieldCheck, Sparkles } from 'lucide-react';
import type {
  AdsBreakdownItem,
  AdSaleFilterValue,
  StatusBreakdownItem,
} from '../../types/dashboard';
import {
  formatCompactCurrencyBRL,
  formatCurrencyBRL,
  formatIntegerBR,
  formatPercentBR,
} from '../../utils/formatters';
import { StatusBadge } from '../StatusBadge';

interface AdsAndStatusPanelProps {
  adsBreakdown: AdsBreakdownItem[];
  statusBreakdown: StatusBreakdownItem[];
  selectedAdSale: AdSaleFilterValue;
  selectedStatus: string;
  onSelectAdSale: (adSale: AdSaleFilterValue) => void;
  onSelectStatus: (status: string) => void;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: AdsBreakdownItem }>;
}

const AdsTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;

  return (
    <div className="min-w-[230px] rounded border border-[#E0E0E0] bg-white/95 p-3 text-xs shadow-lg backdrop-blur-sm">
      <p className="font-bold text-[#333]">{item.segment}</p>
      <div className="mt-2 space-y-1 border-t border-[#F5F5F5] pt-1.5">
        <div className="flex justify-between gap-4">
          <span className="text-[#666]">
            Faturamento Bruto:
          </span>
          <span className="font-mono font-semibold text-[#333]">
            {formatCurrencyBRL(item.gross_revenue_realized)}
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-[#666]">
            Receita Líquida:
          </span>
          <span className="font-mono font-bold text-[#00A650]">
            {formatCurrencyBRL(item.net_revenue)} ({formatPercentBR(item.share_revenue_pct)})
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-[#666]">
            Ticket Médio Líquido:
          </span>
          <span className="font-mono font-semibold text-[#333]">
            {formatCurrencyBRL(item.average_ticket)}
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-[#666]">
            Margem Líquida:
          </span>
          <span className="font-mono font-semibold text-[#00A650]">
            {formatPercentBR(item.net_margin_pct)}
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-[#666]">
            Pedidos Realizados:
          </span>
          <span className="font-semibold text-[#333]">
            {formatIntegerBR(item.realized_orders)} ({formatPercentBR(item.share_orders_pct)})
          </span>
        </div>
      </div>
    </div>
  );
};

export const AdsAndStatusPanel: React.FC<AdsAndStatusPanelProps> = ({
  adsBreakdown,
  statusBreakdown,
  selectedAdSale,
  selectedStatus,
  onSelectAdSale,
  onSelectStatus,
}) => {
  const axisColor = CHART_AXIS_COLOR;
  const gridColor = CHART_GRID_COLOR;

  const handleSegmentClick = (isAdSale: boolean) => {
    const targetVal: AdSaleFilterValue = isAdSale ? 'true' : 'false';
    onSelectAdSale(selectedAdSale === targetVal ? 'all' : targetVal);
  };

  const handleStatusClick = (statusVal: string) => {
    onSelectStatus(selectedStatus === statusVal ? 'all' : statusVal);
  };

  return (
    <section
      aria-label="Eficiência de publicidade e distribuição por status"
      className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-12"
    >
      {/* Left 7 cols: Eficiência de Publicidade (Mercado Ads vs. Orgânico) */}
      <article className="lg:col-span-7 flex flex-col justify-between rounded border border-[#E0E0E0] bg-white p-5 shadow-card">
        <div>
          <div className="mb-4">
            <div className="flex items-center gap-2">
              <Megaphone
                className="h-4 w-4 text-ml-blue shrink-0"
                aria-hidden="true"
              />
              <h3 className="text-base font-bold text-[#333]">
                Eficiência de Publicidade (Mercado Ads vs. Orgânico)
              </h3>
            </div>
            <p className="mt-0.5 text-xs text-[#666]">
              Comparação de participação na receita, ticket médio e margem líquida entre canais (clique para filtrar)
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            {/* Comparison Cards */}
            <div className="md:col-span-6 space-y-3">
              {adsBreakdown.map((seg) => {
                const filterVal: AdSaleFilterValue = seg.is_ad_sale
                  ? 'true'
                  : 'false';
                const isSelected = selectedAdSale === filterVal;

                return (
                  <div
                    key={seg.segment}
                    role="button"
                    tabIndex={0}
                    onClick={() => handleSegmentClick(seg.is_ad_sale)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSegmentClick(seg.is_ad_sale);
                      }
                    }}
                    className={`cursor-pointer rounded border p-3.5 transition-all ${
                      isSelected
                        ? 'border-ml-blue bg-ml-blue-light/60 ring-2 ring-ml-blue/25'
                        : 'border-[#E0E0E0] bg-[#F5F5F5]/50 hover:border-[#BDBDBD]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#333]">
                        <Sparkles
                          className={`h-3.5 w-3.5 ${
                            seg.is_ad_sale ? 'text-ml-blue' : 'text-[#00A650]'
                          }`}
                          aria-hidden="true"
                        />
                        {seg.segment}
                      </span>
                      <span
                        className="shrink-0 whitespace-nowrap rounded-full bg-ml-yellow px-2 py-0.5 font-mono text-[11px] font-bold text-[#333]"
                        title={`${formatPercentBR(seg.share_revenue_pct)} da receita`}
                      >
                        {formatPercentBR(seg.share_revenue_pct)}
                      </span>
                    </div>

                    <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-[11px] text-[#666]">
                          Receita Líquida
                        </span>
                        <p className="font-mono text-sm font-bold text-[#333]">
                          {formatCurrencyBRL(seg.net_revenue)}
                        </p>
                      </div>
                      <div>
                        <span className="text-[11px] text-[#666]">
                          Pedidos Realizados
                        </span>
                        <p className="font-mono text-sm font-bold text-[#333]">
                          {formatIntegerBR(seg.realized_orders)}{' '}
                          <span className="text-[11px] font-normal text-[#666]">
                            ({formatPercentBR(seg.share_orders_pct)})
                          </span>
                        </p>
                      </div>
                      <div>
                        <span className="text-[11px] text-[#666]">
                          Ticket Médio Líq.
                        </span>
                        <p className="font-mono font-semibold text-[#333]">
                          {formatCurrencyBRL(seg.average_ticket)}
                        </p>
                      </div>
                      <div>
                        <span className="text-[11px] text-[#666]">
                          Margem Líquida
                        </span>
                        <p className="font-mono font-semibold text-[#00A650]">
                          {formatPercentBR(seg.net_margin_pct)}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Ads vs Organic BarChart */}
            <div className="md:col-span-6 h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={adsBreakdown}
                  margin={{ top: 10, right: 8, left: 0, bottom: 4 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={gridColor}
                  />
                  <XAxis
                    dataKey="segment"
                    tick={{ fill: axisColor, fontSize: 11 }}
                    tickLine={false}
                    axisLine={{ stroke: gridColor }}
                  />
                  <YAxis
                    tickFormatter={formatCompactCurrencyBRL}
                    tick={{ fill: axisColor, fontSize: 10 }}
                    tickLine={false}
                    axisLine={false}
                    width={66}
                  />
                  <Tooltip content={<AdsTooltip />} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar
                    dataKey="gross_revenue_realized"
                    name="Faturamento Bruto"
                    fill="#3483FA"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={36}
                  />
                  <Bar
                    dataKey="net_revenue"
                    name="Receita Líquida"
                    fill="#00A650"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={36}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </article>

      {/* Right 5 cols: Status dos Pedidos & Reconhecimento de Receita */}
      <article className="lg:col-span-5 flex flex-col justify-between rounded border border-[#E0E0E0] bg-white p-5 shadow-card">
        <div>
          <div className="mb-4">
            <div className="flex items-center gap-2">
              <ShieldCheck
                className="h-4 w-4 text-ml-blue shrink-0"
                aria-hidden="true"
              />
              <h3 className="text-base font-bold text-[#333]">
                Status dos Pedidos e Reconhecimento de Receita
              </h3>
            </div>
            <p className="mt-0.5 text-xs text-[#666]">
              Distribuição operacional por status (clique em um status para filtrar)
            </p>
          </div>

          <div className="space-y-3">
            {statusBreakdown.map((item) => {
              const isSelected = selectedStatus === item.status;

              return (
                <div
                  key={item.status}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleStatusClick(item.status)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleStatusClick(item.status);
                    }
                  }}
                  className={`cursor-pointer rounded border p-3.5 transition-all ${
                    isSelected
                      ? 'border-ml-blue bg-ml-blue-light/60 ring-2 ring-ml-blue/25'
                      : 'border-[#E0E0E0] bg-[#F5F5F5]/40 hover:border-[#BDBDBD]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <StatusBadge status={item.status} size="sm" showFullLabel />
                    <span className="font-mono text-xs font-bold text-[#333]">
                      {formatIntegerBR(item.orders)} ped. ({formatPercentBR(item.share_orders_pct)})
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E0E0E0]">
                    <div
                      className={`h-full rounded-full ${
                        item.status.toLowerCase().includes('cancelada')
                          ? 'bg-[#F23D4F]'
                          : item.status.toLowerCase().includes('mediação')
                            ? 'bg-[#E6A817]'
                            : 'bg-[#00A650]'
                      }`}
                      style={{ width: `${Math.min(100, item.share_orders_pct)}%` }}
                    />
                  </div>

                  <div className="mt-2.5 flex items-center justify-between text-xs text-[#666]">
                    <span>
                      Unidades: <strong className="text-[#333]">{formatIntegerBR(item.units)}</strong>
                    </span>
                    <span>
                      Rec. Produtos: <strong className="font-mono text-[#333]">{formatCurrencyBRL(item.gross_revenue_all)}</strong>
                    </span>
                    <span>
                      Líquido: <strong className="font-mono text-[#00A650]">{formatCurrencyBRL(item.net_revenue)}</strong>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </article>
    </section>
  );
};
