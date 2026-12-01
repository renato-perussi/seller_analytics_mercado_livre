import React from 'react';
import { AlertTriangle, FilterX, RefreshCw } from 'lucide-react';

export const DashboardSkeleton: React.FC = () => {
  return (
    <div
      className="space-y-6 animate-pulse"
      role="status"
      aria-label="Carregando dados analíticos do painel"
    >
      {/* 5 KPI Skeletons */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div
            key={idx}
            className="h-36 rounded border border-[#E0E0E0] bg-white p-5"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="h-4 w-28 rounded bg-[#E0E0E0]" />
              <div className="h-8 w-8 rounded bg-[#F5F5F5]" />
            </div>
            <div className="h-8 w-36 rounded bg-[#E0E0E0] mb-3" />
            <div className="h-3.5 w-44 rounded bg-[#F5F5F5]" />
          </div>
        ))}
      </div>

      {/* Main Charts Skeletons */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 h-96 rounded border border-[#E0E0E0] bg-white p-6">
          <div className="h-5 w-52 rounded bg-[#E0E0E0] mb-2" />
          <div className="h-3.5 w-72 rounded bg-[#F5F5F5] mb-6" />
          <div className="h-64 w-full rounded bg-[#F5F5F5]" />
        </div>
        <div className="lg:col-span-5 h-96 rounded border border-[#E0E0E0] bg-white p-6">
          <div className="h-5 w-48 rounded bg-[#E0E0E0] mb-2" />
          <div className="h-3.5 w-64 rounded bg-[#F5F5F5] mb-6" />
          <div className="h-64 w-full rounded bg-[#F5F5F5]" />
        </div>
      </div>

      {/* Secondary Charts Skeletons */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6 h-80 rounded border border-[#E0E0E0] bg-white p-6" />
        <div className="lg:col-span-6 h-80 rounded border border-[#E0E0E0] bg-white p-6" />
      </div>
    </div>
  );
};

interface EmptyFilterStateProps {
  onResetFilters: () => void;
}

export const EmptyFilterState: React.FC<EmptyFilterStateProps> = ({
  onResetFilters,
}) => {
  return (
    <div className="rounded border border-[#E0E0E0] bg-white p-10 text-center shadow-card">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#FFF3CD] text-[#A6600A]">
        <FilterX className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-semibold text-[#333]">
        Nenhum pedido encontrado para os filtros selecionados
      </h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-[#666]">
        Não há registros que combinem com a combinação atual de período, UF, SKU,
        status ou termo de busca. Limpe os filtros para visualizar novamente todo
        o histórico de vendas.
      </p>
      <div className="mt-5">
        <button
          type="button"
          onClick={onResetFilters}
          className="inline-flex items-center gap-2 rounded bg-ml-blue px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-ml-blue-hover focus:outline-none focus:ring-2 focus:ring-ml-blue focus:ring-offset-2"
        >
          <FilterX className="h-4 w-4" aria-hidden="true" />
          Limpar Filtros
        </button>
      </div>
    </div>
  );
};

interface DashboardErrorStateProps {
  message: string;
  onRetry: () => void;
}

export const DashboardErrorState: React.FC<DashboardErrorStateProps> = ({
  message,
  onRetry,
}) => {
  return (
    <div
      role="alert"
      className="rounded border border-[#F23D4F]/30 bg-[#FCE4E8]/80 p-8 text-center"
    >
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#FCE4E8] text-[#F23D4F]">
        <AlertTriangle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="text-base font-semibold text-[#F23D4F]">
        Não foi possível carregar os dados do painel
      </h3>
      <p className="mx-auto mt-1 max-w-lg text-sm text-[#F23D4F]">
        {message}
      </p>
      <div className="mt-5">
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded bg-ml-blue px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-ml-blue-hover focus:outline-none focus:ring-2 focus:ring-ml-blue focus:ring-offset-2"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Tentar Novamente
        </button>
      </div>
    </div>
  );
};
