import React from 'react';
import {
  CheckCircle2,
  Clock,
  DollarSign,
  Percent,
  Receipt,
  Scale,
  ShoppingCart,
  TrendingUp,
  Truck,
  XCircle,
} from 'lucide-react';
import type { DashboardKPIs } from '../types/dashboard';
import {
  formatCurrencyBRL,
  formatDecimalBR,
  formatIntegerBR,
  formatPercentBR,
} from '../utils/formatters';

interface KpiSectionProps {
  kpis: DashboardKPIs;
}

const CARD =
  'flex flex-col rounded border border-[#E0E0E0] bg-white p-5 shadow-card transition-shadow hover:shadow-card-hover';
const EYEBROW = 'truncate text-[11px] font-medium text-[#666]';
const TITLE = 'mt-0.5 truncate text-[13px] font-semibold text-[#333]';
const VALUE =
  'truncate text-[26px] font-normal leading-8 tracking-tight text-[#333] tabular-nums';
const FOOT = 'mt-3 space-y-1.5 border-t border-[#F5F5F5] pt-2.5 text-xs';
const ROW = 'flex items-center justify-between gap-3';
const LABEL = 'truncate text-[#666]';
const NUM = 'whitespace-nowrap text-right font-semibold tabular-nums';
const TILE =
  'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg';

export const KpiSection: React.FC<KpiSectionProps> = ({ kpis }) => {
  return (
    <section
      aria-label="Resumo executivo de indicadores chave"
      className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5"
    >
      {/* KPI 1: Receita Líquida Realizada (Primary KPI) */}
      <article
        className={`${CARD} relative overflow-hidden border-2 border-ml-blue/35`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className="inline-block whitespace-nowrap rounded bg-ml-yellow px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#333]">
              KPI principal
            </span>
            <h2 className={TITLE}>Receita líquida</h2>
          </div>
          <div className={`${TILE} bg-[#EAF8E6] text-[#00A650]`}>
            <DollarSign className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>

        <div className="mt-3">
          <p className={VALUE}>{formatCurrencyBRL(kpis.net_revenue)}</p>
          <p className="mt-1.5">
            <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-[#00A650]/30 bg-[#EAF8E6] px-2 py-0.5 text-xs font-semibold text-[#00A650]">
              <TrendingUp className="h-3 w-3" aria-hidden="true" />
              Margem Líquida: {formatPercentBR(kpis.net_margin_pct)}
            </span>
          </p>
        </div>

        <div className={FOOT}>
          <div className={ROW}>
            <span className={LABEL}>Bruto realizado</span>
            <span className={`${NUM} text-[#333]`}>
              {formatCurrencyBRL(kpis.gross_revenue_realized)}
            </span>
          </div>
        </div>
      </article>

      {/* KPI 2: Faturamento Bruto Realizado */}
      <article className={CARD}>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className={EYEBROW}>Vendas válidas</span>
            <h2 className={TITLE}>Faturamento bruto</h2>
          </div>
          <div className={`${TILE} bg-[#EBF3FF] text-ml-blue`}>
            <Receipt className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>

        <div className="mt-3">
          <p className={VALUE}>{formatCurrencyBRL(kpis.gross_revenue_realized)}</p>
          <p className="mt-1 flex items-baseline justify-between gap-2 text-xs text-[#666]">
            <span className="truncate">Frete comprador:</span>
            <span className="whitespace-nowrap font-semibold tabular-nums text-[#333]">
              +{formatCurrencyBRL(kpis.shipping_revenue)}
            </span>
          </p>
        </div>

        <div className={FOOT}>
          <div className={ROW}>
            <span className={LABEL}>Ticket médio bruto</span>
            <span className={`${NUM} text-[#333]`}>
              {formatCurrencyBRL(kpis.gross_average_ticket)}
            </span>
          </div>
          <div className={ROW}>
            <span className={LABEL}>Ticket médio líquido</span>
            <span className={`${NUM} text-[#00A650]`}>
              {formatCurrencyBRL(kpis.average_ticket)}
            </span>
          </div>
        </div>
      </article>

      {/* KPI 3: Pedidos Realizados & Unidades */}
      <article className={CARD}>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className={EYEBROW}>Conversão operacional</span>
            <h2 className={TITLE}>Pedidos Realizados</h2>
          </div>
          <div className={`${TILE} bg-[#EBF3FF] text-ml-navy`}>
            <ShoppingCart className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>

        <div className="mt-3">
          <p className={VALUE}>
            {formatIntegerBR(kpis.realized_orders)}
            <span className="text-sm font-medium text-[#666]">
              {' '}
              / {formatIntegerBR(kpis.total_orders)} pedidos
            </span>
          </p>
          <p className="mt-1 flex items-center gap-1 text-xs font-medium text-[#666]">
            <CheckCircle2
              className="h-3.5 w-3.5 shrink-0 text-[#00A650]"
              aria-hidden="true"
            />
            <span className="truncate">
              {formatIntegerBR(kpis.units_sold)} unidades entregues
            </span>
          </p>
        </div>

        <div className={FOOT}>
          <div className={ROW}>
            <span className={`${LABEL} inline-flex items-center gap-1`}>
              <XCircle className="h-3 w-3 shrink-0 text-[#F23D4F]" aria-hidden="true" />
              <span className="truncate">
                Cancelamentos ({formatIntegerBR(kpis.canceled_orders)})
              </span>
            </span>
            <span className={`${NUM} text-[#F23D4F]`}>
              {formatPercentBR(kpis.cancellation_rate_pct)}
            </span>
          </div>
          <div className={ROW}>
            <span className={`${LABEL} inline-flex items-center gap-1`}>
              <Scale className="h-3 w-3 shrink-0 text-[#A6600A]" aria-hidden="true" />
              <span className="truncate">Mediações favoráveis</span>
            </span>
            <span className={`${NUM} text-[#A6600A]`}>
              {formatIntegerBR(kpis.mediation_orders)}
            </span>
          </div>
        </div>
      </article>

      {/* KPI 4: Tarifas ML & Custo de Frete */}
      <article className={CARD}>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className={EYEBROW}>Deduções & comissões ML</span>
            <h2 className={TITLE}>Tarifas ML</h2>
          </div>
          <div className={`${TILE} bg-[#FFF3CD] text-[#A6600A]`}>
            <Percent className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>

        <div className="mt-3">
          <p className={VALUE}>-{formatCurrencyBRL(kpis.total_fees)}</p>
          <p className="mt-1.5">
            <span className="inline-flex items-center whitespace-nowrap rounded-full border border-[#E6A817]/40 bg-[#FFF3CD] px-2 py-0.5 text-xs font-semibold text-[#A6600A]">
              Peso sobre entrada: {formatPercentBR(kpis.fee_burden_pct)}
            </span>
          </p>
        </div>

        <div className={FOOT}>
          <div className={ROW}>
            <span className={LABEL}>Tarifa de venda</span>
            <span className={`${NUM} text-[#333]`}>
              -{formatCurrencyBRL(kpis.sale_fees)}
            </span>
          </div>
          <div className={ROW}>
            <span className={LABEL}>Frete vendedor</span>
            <span className={`${NUM} text-[#333]`}>
              -{formatCurrencyBRL(kpis.net_shipping_cost)}
            </span>
          </div>
        </div>
      </article>

      {/* KPI 5: Prazo Médio de Entrega */}
      <article className={`${CARD} sm:col-span-2 xl:col-span-1`}>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className={EYEBROW}>SLA logístico</span>
            <h2 className={TITLE}>Prazo de entrega</h2>
          </div>
          <div className={`${TILE} bg-ml-blue-light text-ml-blue`}>
            <Truck className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>

        <div className="mt-3">
          <p className={VALUE}>
            {formatDecimalBR(kpis.avg_delivery_days, 1)}
            <span className="text-sm font-semibold text-[#666]">
              {' '}
              dias corridos
            </span>
          </p>
          <p className="mt-1 flex items-center gap-1 text-xs text-[#666]">
            <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span className="truncate">
              Sem cancelados (delta 0)
            </span>
          </p>
        </div>

        <div className={FOOT}>
          <div className={ROW}>
            <span className={LABEL}>Postagem (despacho)</span>
            <span className={`${NUM} text-[#333]`}>
              {formatDecimalBR(kpis.avg_dispatch_days, 1)} dias
            </span>
          </div>
          <div className={ROW}>
            <span className={LABEL}>Trânsito (Correios)</span>
            <span className={`${NUM} text-[#333]`}>
              {formatDecimalBR(kpis.avg_transit_days, 1)} dias
            </span>
          </div>
        </div>
      </article>
    </section>
  );
};
