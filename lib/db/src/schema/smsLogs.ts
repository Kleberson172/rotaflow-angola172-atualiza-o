import { pgTable, serial, text, boolean, timestamp, integer } from "drizzle-orm/pg-core";

export const smsLogsTable = pgTable("sms_logs", {
  id: serial("id").primaryKey(),
  telefone: text("telefone").notNull(),
  mensagem: text("mensagem").notNull(),
  estado: text("estado").notNull().default("simulado"),
  motivo: text("motivo"),
  entregaCodigo: text("entrega_codigo"),
  entregaId: integer("entrega_id"),
  destinatario: text("destinatario"),
  criadoEm: timestamp("criado_em").defaultNow().notNull(),
});

export type SmsLog = typeof smsLogsTable.$inferSelect;
