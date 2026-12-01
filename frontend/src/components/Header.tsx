import React from 'react';
import { Database, Search } from 'lucide-react';
import { formatIntegerBR } from '../utils/formatters';

interface HeaderProps {
  activeSource: string;
  totalRows: number;
  filteredRows: number;
  searchValue: string;
  onSearchChange: (value: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeSource,
  totalRows,
  filteredRows,
  searchValue,
  onSearchChange,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-ml-yellow shadow-sm">
      {/* Main Header Row: logo + search + actions */}
      <div className="mx-auto flex max-w-[1220px] items-center gap-4 px-4 py-2.5 sm:px-6 lg:gap-12">
        <a href="#" className="flex shrink-0 items-center" aria-label="Mercado Livre Seller Analytics - início">
          <img
            src="/logo-ml.png"
            alt="Mercado Livre"
            className="h-9 w-auto"
          />
        </a>

        {/* Global Search (wired to the dashboard text filter) */}
        <div className="hidden max-w-xl flex-1 md:flex">
          <div className="flex h-10 w-full items-center overflow-hidden rounded-sm bg-white shadow-[0_1px_2px_0_rgba(0,0,0,0.2)] focus-within:shadow-[0_0_0_2px_#3483FA]">
            <input
              type="text"
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Buscar produtos, marcas e muito mais…"
              aria-label="Buscar no painel"
              className="h-full min-w-0 flex-1 border-0 bg-transparent px-4 text-sm text-[#333] placeholder:text-[rgba(0,0,0,0.55)] focus:outline-none"
            />
            <span
              aria-hidden="true"
              className="mx-1 h-5 w-px shrink-0 self-center bg-[#e6e6e6]"
            />
            <span className="flex w-11 shrink-0 items-center justify-center self-stretch text-[#666]">
              <Search className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
        </div>

      </div>

      {/* Secondary Nav Row: seller center sections + dataset badge */}
      <div className="border-t border-ml-navy/10">
        <div className="mx-auto flex max-w-[1220px] items-center justify-between gap-4 px-4 py-1.5 text-sm sm:px-6">
          <nav
            aria-label="Navegação do Seller Center"
            className="flex items-center gap-4 overflow-x-auto whitespace-nowrap text-[rgba(0,0,0,0.9)]"
          >
            <span className="font-semibold text-ml-navy">
              📍 Seller Center
            </span>
            <span className="text-[rgba(0,0,0,0.55)]">Dashboard de vendas</span>
            <span className="text-[rgba(0,0,0,0.55)]">Pedidos</span>
            <span className="text-[rgba(0,0,0,0.55)]">Anúncios</span>
            <span className="text-[rgba(0,0,0,0.55)]">Publicidade</span>
            <span className="text-[rgba(0,0,0,0.55)]">Mercado Envios</span>
          </nav>

          {/* Active Dataset Badge */}
          <div
            className="hidden shrink-0 items-center gap-1.5 rounded-full bg-ml-navy px-2.5 py-0.5 text-xs font-medium text-white sm:inline-flex"
            title={`Fonte ativa: ${activeSource || 'sales_2023.csv'}`}
          >
            <Database className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span className="font-mono font-semibold">
              {activeSource || 'sales_2023.csv'}
            </span>
            <span className="opacity-70">•</span>
            <span>
              {filteredRows !== totalRows
                ? `${formatIntegerBR(filteredRows)} de ${formatIntegerBR(totalRows)} pedidos`
                : `${formatIntegerBR(totalRows)} pedidos`}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
