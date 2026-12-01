import React, { useEffect } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  MapPin,
  Megaphone,
  Package,
  Receipt,
  Scale,
  ShieldAlert,
  Truck,
  User,
  X,
} from 'lucide-react';
import type { OrderRecord } from '../types/dashboard';
import {
  formatCurrencyBRL,
  formatDateTimeBR,
  formatDaysBR,
  formatIntegerBR,
} from '../utils/formatters';
import { calcNetShipping } from '../utils/finance';
import { StatusBadge } from './StatusBadge';

interface OrderDetailModalProps {
  order: OrderRecord | null;
  onClose: () => void;
}

export const OrderDetailModal: React.FC<OrderDetailModalProps> = ({
  order,
  onClose,
}) => {
  useEffect(() => {
    if (!order) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [order, onClose]);

  if (!order) return null;

  const netShipping = calcNetShipping(
    order.shipping_revenue,
    order.shipping_fee_deduction,
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#000]/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-order-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-md border border-[#E0E0E0] bg-white shadow-[0_8px_24px_0_rgba(0,0,0,0.2)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Accent Strip */}
        <div className="h-1.5 w-full bg-ml-yellow" />

        {/* Modal Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[#E0E0E0] bg-white/95 px-6 py-4 backdrop-blur-sm">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#666]">
                Pedido N.º
              </span>
              <h2
                id="modal-order-title"
                className="font-mono text-base font-bold text-[#333]"
              >
                #{order.order_id}
              </h2>
              <StatusBadge status={order.status} size="sm" showFullLabel />
            </div>
            <p className="mt-1 text-xs text-[#666]">
              Venda registrada em {order.sale_date_br} • {order.status_description}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar detalhes do pedido"
            className="rounded border border-[#E0E0E0] p-1.5 text-[#666] transition-colors hover:bg-[#F5F5F5] hover:text-[#333]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="space-y-5 p-6">
          {/* Section 1: Financial Reconciliation */}
          <section className="rounded border border-[#E0E0E0] bg-[#F5F5F5]/60 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-xs font-bold text-[#333]">
                <Receipt className="h-4 w-4 text-ml-blue" aria-hidden="true" />
                Conciliação Financeira do Pedido (BRL)
              </h3>
              <span className="font-mono text-xs text-[#666]">
                {order.units} {order.units === 1 ? 'unidade' : 'unidades'} ×{' '}
                {formatCurrencyBRL(order.unit_price)}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#666]">
                  (+) Receita por produtos (BRL):
                </span>
                <span className="font-mono font-semibold text-[#333]">
                  +{formatCurrencyBRL(order.product_revenue)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[#666]">
                  (+) Receita por envio (BRL):
                </span>
                <span className="font-mono font-semibold text-[#333]">
                  +{formatCurrencyBRL(order.shipping_revenue)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[#666]">
                  (−) Tarifa de venda e impostos:
                </span>
                <span className="font-mono font-semibold text-[#A6600A]">
                  {formatCurrencyBRL(order.sale_fee_deduction)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[#666]">
                  (−) Tarifas de envio (Frete líquido:{' '}
                  {formatCurrencyBRL(netShipping)}):
                </span>
                <span className="font-mono font-semibold text-[#A6600A]">
                  {formatCurrencyBRL(order.shipping_fee_deduction)}
                </span>
              </div>

              {order.cancellation_amount > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-[#F23D4F]">
                    (−) Cancelamentos e reembolsos (BRL):
                  </span>
                  <span className="font-mono font-semibold text-[#F23D4F]">
                    {formatCurrencyBRL(order.cancellation_deduction)}
                  </span>
                </div>
              )}

              <div className="mt-2 flex items-center justify-between border-t border-[#E0E0E0] pt-2.5 text-sm font-bold">
                <span className="text-[#333]">
                  (=) Total Líquido Recebido (Total BRL):
                </span>
                <span className="font-mono text-base text-[#00A650]">
                  {formatCurrencyBRL(order.net_revenue)}
                </span>
              </div>
            </div>
          </section>

          {/* Section 2: Product, SKU & Channel Info */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded border border-[#E0E0E0] p-4">
              <h3 className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-[#333]">
                <Package className="h-4 w-4 text-ml-blue" aria-hidden="true" />
                Produto, SKU & Anúncio
              </h3>
              <dl className="space-y-1.5 text-xs">
                <div>
                  <dt className="text-[11px] text-[#666]">
                    Título do Anúncio
                  </dt>
                  <dd className="font-semibold text-[#333]">
                    {order.listing_title}
                  </dd>
                </div>
                <div className="flex justify-between pt-1">
                  <dt className="text-[#666]">SKU:</dt>
                  <dd className="font-mono font-bold text-ml-blue">
                    {order.sku}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#666]">
                    # de Anúncio:
                  </dt>
                  <dd className="font-mono font-semibold text-[#333]">
                    {order.listing_id} ({order.listing_type})
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#666]">
                    Sabor (via SKU):
                  </dt>
                  <dd className="font-semibold text-[#333]">
                    {order.flavor}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#666]">
                    Variação (CSV):
                  </dt>
                  <dd className="text-[#333]">
                    {order.variation}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#666]">
                    Canal de Venda:
                  </dt>
                  <dd className="inline-flex items-center gap-1 whitespace-nowrap font-semibold text-[#333]">
                    <Megaphone className="h-3 w-3 shrink-0 text-ml-blue" aria-hidden="true" />
                    {order.is_ad_sale ? 'Com Publicidade (Ads)' : 'Orgânico'}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Section 3: Customer, Geography & Logistics */}
            <div className="rounded border border-[#E0E0E0] p-4">
              <h3 className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-[#333]">
                <Truck className="h-4 w-4 text-ml-blue" aria-hidden="true" />
                Cliente, Destino & Logística
              </h3>
              <dl className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <dt className="flex items-center gap-1 text-[#666]">
                    <User className="h-3 w-3" aria-hidden="true" />
                    ID do Cliente:
                  </dt>
                  <dd className="font-mono font-semibold text-[#333]">
                    {order.customer_id}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="flex items-center gap-1 text-[#666]">
                    <MapPin className="h-3 w-3" aria-hidden="true" />
                    Estado / UF:
                  </dt>
                  <dd className="font-semibold text-[#333]">
                    {order.state} ({order.state_code}) — {order.country}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#666]">
                    Forma de Entrega:
                  </dt>
                  <dd className="font-medium text-[#333]">
                    {order.delivery_method}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-[#F5F5F5] pt-1.5">
                  <dt className="flex items-center gap-1 text-[#666]">
                    <Calendar className="h-3 w-3" aria-hidden="true" />
                    Data a caminho:
                  </dt>
                  <dd className="font-mono text-[#333]">
                    {order.is_canceled
                      ? 'Não enviado (Cancelado)'
                      : formatDateTimeBR(order.shipped_date)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="flex items-center gap-1 text-[#666]">
                    <Calendar className="h-3 w-3" aria-hidden="true" />
                    Data de entrega:
                  </dt>
                  <dd className="font-mono text-[#333]">
                    {order.is_canceled
                      ? 'Não entregue (Cancelado)'
                      : formatDateTimeBR(order.delivered_date)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#666]">
                    Lead Time (Postagem / Trânsito / Total):
                  </dt>
                  <dd className="mt-0.5 whitespace-nowrap font-mono font-bold text-[#333]">
                    {order.is_canceled
                      ? 'Excluído (Cancelado)'
                      : `${formatDaysBR(order.dispatch_days)} / ${formatDaysBR(
                          order.transit_days,
                        )} / ${formatDaysBR(order.delivery_days)}`}
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          {/* Section 4: Claims & Mediation */}
          <section className="flex flex-wrap items-center justify-between gap-3 rounded border border-[#E0E0E0] bg-[#F5F5F5]/50 px-4 py-3 text-xs">
            <div className="flex items-center gap-2">
              {order.has_open_claim || order.in_mediation ? (
                <ShieldAlert
                  className="h-4 w-4 text-[#A6600A]"
                  aria-hidden="true"
                />
              ) : order.has_closed_claim ? (
                <Scale
                  className="h-4 w-4 text-[#A6600A]"
                  aria-hidden="true"
                />
              ) : (
                <CheckCircle2
                  className="h-4 w-4 text-[#00A650]"
                  aria-hidden="true"
                />
              )}
              <span className="font-semibold text-[#333]">
                Histórico de Reclamações e Mediação:
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-[#E0E0E0] bg-white px-2 py-0.5 text-[11px] font-medium text-[#333]">
                Reclamação aberta: {order.has_open_claim ? 'Sim' : 'Não'}
              </span>
              <span className="rounded-full border border-[#E0E0E0] bg-white px-2 py-0.5 text-[11px] font-medium text-[#333]">
                Reclamação encerrada: {order.has_closed_claim ? 'Sim' : 'Não'}
              </span>
              <span className="rounded-full border border-[#E0E0E0] bg-white px-2 py-0.5 text-[11px] font-medium text-[#333]">
                Em mediação: {order.in_mediation ? 'Sim' : 'Não'}
              </span>
              <span className="rounded-full border border-[#E0E0E0] bg-white px-2 py-0.5 text-[11px] font-medium text-[#333]">
                Pacote múltiplos itens:{' '}
                {order.is_bundle ? `Sim (${formatIntegerBR(order.units)})` : 'Não'}
              </span>
            </div>
          </section>

          {order.is_canceled && (
            <div className="flex items-start gap-2 rounded-lg border border-[#E6A817]/40 bg-[#FFF3CD] p-3 text-xs text-[#A6600A]">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-[#A6600A]"
                aria-hidden="true"
              />
              <span>
                <strong>Nota de higienização analítica:</strong> Pedidos cancelados
                registram timestamps de envio e entrega idênticos à data da venda
                no CSV original do Mercado Livre (delta zero) e têm{' '}
                <code className="font-mono">Receita por produtos (BRL)</code>{' '}
                estornada em{' '}
                <code className="font-mono">Cancelamentos e reembolsos (BRL)</code>.
                Este registro é excluído automaticamente do cálculo de prazo médio de
                entrega e faturamento realizado.
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
