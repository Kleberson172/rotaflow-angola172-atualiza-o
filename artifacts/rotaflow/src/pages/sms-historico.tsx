import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageSquare, CheckCircle2, XCircle, Clock, Phone,
  Package, RefreshCw, Search, Filter, Download,
} from "lucide-react";
import { api, type SmsLog } from "@/lib/api";

function estadoConfig(estado: string): { label: string; color: string; bg: string; icon: typeof CheckCircle2 } {
  switch (estado) {
    case "enviado":
      return { label: "Enviado", color: "hsl(142 76% 30%)", bg: "hsl(142 76% 95%)", icon: CheckCircle2 };
    case "erro":
      return { label: "Erro", color: "hsl(0 84.2% 45%)", bg: "hsl(0 84.2% 95%)", icon: XCircle };
    default:
      return { label: "Simulado", color: "hsl(38 92% 40%)", bg: "hsl(38 92% 95%)", icon: Clock };
  }
}

function SmsCard({ log, idx }: { log: SmsLog; idx: number }) {
  const cfg = estadoConfig(log.estado);
  const Icon = cfg.icon;
  const date = new Date(log.criadoEm);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: idx * 0.04, duration: 0.3 }}
      className="flex items-start gap-4 px-6 py-4 border-b hover:bg-slate-50 transition-colors"
      style={{ borderColor: "hsl(214.3 31.8% 91.4%)" }}
    >
      <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
        style={{ background: cfg.bg }}>
        <Icon className="w-4 h-4" style={{ color: cfg.color }} />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap mb-1">
          <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ color: cfg.color, background: cfg.bg }}>
            {cfg.label}
          </span>
          {log.entregaCodigo && (
            <span className="text-xs px-2 py-0.5 rounded-full font-medium"
              style={{ color: "hsl(221 83% 45%)", background: "hsl(221 83% 95%)" }}>
              {log.entregaCodigo}
            </span>
          )}
          {log.motivo && (
            <span className="text-xs" style={{ color: "hsl(215.4 16.3% 55%)" }}>
              — {log.motivo}
            </span>
          )}
        </div>

        <div className="text-sm leading-relaxed mb-2" style={{ color: "hsl(222.2 84% 4.9%)" }}>
          {log.mensagem}
        </div>

        <div className="flex items-center gap-4 text-xs flex-wrap" style={{ color: "hsl(215.4 16.3% 55%)" }}>
          <span className="flex items-center gap-1">
            <Phone className="w-3 h-3" />
            {log.telefone}
          </span>
          {log.destinatario && (
            <span className="flex items-center gap-1">
              <Package className="w-3 h-3" />
              {log.destinatario}
            </span>
          )}
          <span>
            {date.toLocaleDateString("pt-PT", { day: "2-digit", month: "short", year: "numeric" })}
            {" às "}
            {date.toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" })}
          </span>
        </div>
      </div>

      <div className="text-right flex-shrink-0 hidden sm:block">
        <div className="text-xs font-mono" style={{ color: "hsl(215.4 16.3% 55%)" }}>#{log.id}</div>
      </div>
    </motion.div>
  );
}

function StatCard({ label, value, color, bg, icon: Icon }: {
  label: string; value: number; color: string; bg: string; icon: typeof CheckCircle2;
}) {
  return (
    <div className="bg-white rounded-xl border p-5 flex items-center gap-4"
      style={{ borderColor: "hsl(214.3 31.8% 91.4%)" }}>
      <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: bg }}>
        <Icon className="w-5 h-5" style={{ color }} />
      </div>
      <div>
        <div className="text-2xl font-bold" style={{ color: "hsl(222.2 84% 4.9%)" }}>{value}</div>
        <div className="text-xs mt-0.5" style={{ color: "hsl(215.4 16.3% 46.9%)" }}>{label}</div>
      </div>
    </div>
  );
}

export default function SmsHistorico() {
  const [search, setSearch] = useState("");
  const [filtroEstado, setFiltroEstado] = useState<"todos" | "enviado" | "simulado" | "erro">("todos");

  const { data: logs = [], isLoading, refetch, isFetching } = useQuery({
    queryKey: ["sms-logs"],
    queryFn: api.smsLogs.list,
    refetchInterval: 30000,
  });

  const filtrados = logs.filter((l) => {
    const matchEstado = filtroEstado === "todos" || l.estado === filtroEstado;
    const term = search.toLowerCase();
    const matchSearch = !term || [l.telefone, l.mensagem, l.entregaCodigo ?? "", l.destinatario ?? ""]
      .some((f) => f.toLowerCase().includes(term));
    return matchEstado && matchSearch;
  });

  const total = logs.length;
  const enviados = logs.filter((l) => l.estado === "enviado").length;
  const simulados = logs.filter((l) => l.estado === "simulado").length;
  const erros = logs.filter((l) => l.estado === "erro").length;

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-6 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "hsl(222.2 84% 4.9%)" }}>Histórico de SMS</h1>
          <p className="text-sm mt-0.5" style={{ color: "hsl(215.4 16.3% 46.9%)" }}>
            Registo de todas as mensagens enviadas ou simuladas para clientes
          </p>
        </div>
        <button
          onClick={() => refetch()}
          disabled={isFetching}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-colors hover:bg-slate-50 disabled:opacity-50"
          style={{ borderColor: "hsl(214.3 31.8% 91.4%)", color: "hsl(215.4 16.3% 46.9%)" }}
        >
          <RefreshCw className={`w-4 h-4 ${isFetching ? "animate-spin" : ""}`} />
          Actualizar
        </button>
      </div>



      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total de SMS" value={total} color="hsl(221 83% 53%)" bg="hsl(221 83% 95%)" icon={MessageSquare} />
        <StatCard label="Enviados" value={enviados} color="hsl(142 76% 30%)" bg="hsl(142 76% 95%)" icon={CheckCircle2} />
        <StatCard label="Simulados" value={simulados} color="hsl(38 92% 40%)" bg="hsl(38 92% 95%)" icon={Clock} />
        <StatCard label="Com Erro" value={erros} color="hsl(0 84.2% 45%)" bg="hsl(0 84.2% 95%)" icon={XCircle} />
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border overflow-hidden" style={{ borderColor: "hsl(214.3 31.8% 91.4%)" }}>
        {/* Filters */}
        <div className="flex items-center gap-3 px-6 py-4 border-b flex-wrap" style={{ borderColor: "hsl(214.3 31.8% 91.4%)" }}>
          <div className="flex items-center gap-2 flex-1 min-w-0 max-w-xs">
            <Search className="w-4 h-4 flex-shrink-0" style={{ color: "hsl(215.4 16.3% 55%)" }} />
            <input
              type="text"
              placeholder="Pesquisar telefone, entrega, destinatário..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 text-sm outline-none bg-transparent min-w-0"
              style={{ color: "hsl(222.2 84% 4.9%)" }}
            />
          </div>
          <div className="flex items-center gap-1 ml-auto">
            <Filter className="w-3.5 h-3.5" style={{ color: "hsl(215.4 16.3% 55%)" }} />
            {(["todos", "enviado", "simulado", "erro"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFiltroEstado(f)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors capitalize"
                style={{
                  background: filtroEstado === f ? "hsl(221 83% 53%)" : "hsl(210 40% 96%)",
                  color: filtroEstado === f ? "white" : "hsl(215.4 16.3% 46.9%)",
                }}
              >
                {f === "todos" ? "Todos" : f === "enviado" ? "Enviados" : f === "simulado" ? "Simulados" : "Erros"}
              </button>
            ))}
          </div>
        </div>

        {/* List */}
        {isLoading ? (
          <div className="divide-y" style={{ borderColor: "hsl(214.3 31.8% 91.4%)" }}>
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-start gap-4 px-6 py-4 animate-pulse">
                <div className="w-9 h-9 rounded-xl bg-gray-100 flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 bg-gray-100 rounded w-1/4" />
                  <div className="h-4 bg-gray-100 rounded w-3/4" />
                  <div className="h-3 bg-gray-100 rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : filtrados.length === 0 ? (
          <div className="py-16 text-center">
            <MessageSquare className="w-12 h-12 mx-auto mb-3" style={{ color: "hsl(214.3 31.8% 80%)" }} />
            <div className="text-sm font-medium mb-1" style={{ color: "hsl(222.2 84% 4.9%)" }}>
              {logs.length === 0 ? "Nenhum SMS registado ainda" : "Sem resultados para este filtro"}
            </div>
            <div className="text-xs" style={{ color: "hsl(215.4 16.3% 55%)" }}>
              {logs.length === 0
                ? "Os SMS são registados automaticamente quando uma entrega muda para 'Em Rota' ou 'Entregue'."
                : "Tente alterar os filtros de pesquisa."}
            </div>
          </div>
        ) : (
          <AnimatePresence>
            <div className="divide-y" style={{ borderColor: "hsl(214.3 31.8% 91.4%)" }}>
              {filtrados.map((log, idx) => (
                <SmsCard key={log.id} log={log} idx={idx} />
              ))}
            </div>
          </AnimatePresence>
        )}

        {filtrados.length > 0 && (
          <div className="px-6 py-3 border-t flex items-center justify-between text-xs"
            style={{ borderColor: "hsl(214.3 31.8% 91.4%)", color: "hsl(215.4 16.3% 55%)", background: "hsl(210 40% 99%)" }}>
            <span>{filtrados.length} {filtrados.length === 1 ? "mensagem" : "mensagens"} {filtroEstado !== "todos" ? `(${filtroEstado})` : "no total"}</span>
            <span>Actualizado de 30 em 30 segundos</span>
          </div>
        )}
      </div>
    </div>
  );
}
