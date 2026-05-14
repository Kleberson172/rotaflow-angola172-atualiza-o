import { db } from "@workspace/db";
import { smsLogsTable } from "@workspace/db/schema";

const AT_USERNAME = process.env["AT_USERNAME"];
const AT_API_KEY = process.env["AT_API_KEY"];
const AT_SANDBOX = process.env["AT_SANDBOX"] === "true";

const AT_BASE = AT_SANDBOX
  ? "https://api.sandbox.africastalking.com/version1/messaging"
  : "https://api.africastalking.com/version1/messaging";

export async function enviarSMS(
  para: string,
  mensagem: string,
  meta?: { entregaId?: number; entregaCodigo?: string; destinatario?: string }
): Promise<{ enviado: boolean; motivo?: string }> {
  const numero = para.replace(/\s/g, "");
  let estado = "simulado";
  let motivo: string | undefined;

  if (!AT_API_KEY || !AT_USERNAME) {
    console.log(`[SMS-SIMULADO] Para: ${numero} | Mensagem: ${mensagem}`);
    estado = "simulado";
    motivo = "Credenciais Africa's Talking não configuradas";
  } else {
    const body = new URLSearchParams({
      username: AT_USERNAME,
      to: numero,
      message: mensagem,
      from: "RotaFlow",
    });

    try {
      const res = await fetch(AT_BASE, {
        method: "POST",
        headers: {
          apikey: AT_API_KEY,
          Accept: "application/json",
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: body.toString(),
      });

      if (!res.ok) {
        const txt = await res.text();
        console.error("[SMS] Erro Africa's Talking:", txt);
        estado = "erro";
        motivo = `Erro HTTP ${res.status}`;
      } else {
        const json = await res.json() as any;
        const atStatus = json?.SMSMessageData?.Recipients?.[0]?.status ?? "Unknown";
        estado = atStatus === "Success" ? "enviado" : "erro";
        motivo = atStatus !== "Success" ? atStatus : undefined;
        console.log(`[SMS] Para ${numero} — ${estado} (${atStatus})`);
      }
    } catch (err) {
      console.error("[SMS] Erro de rede:", err);
      estado = "erro";
      motivo = "Erro de rede ao enviar SMS";
    }
  }

  try {
    await db.insert(smsLogsTable).values({
      telefone: numero,
      mensagem,
      estado,
      motivo: motivo ?? null,
      entregaId: meta?.entregaId ?? null,
      entregaCodigo: meta?.entregaCodigo ?? null,
      destinatario: meta?.destinatario ?? null,
    });
  } catch (logErr) {
    console.error("[SMS] Erro ao registar log:", logErr);
  }

  return { enviado: estado === "enviado", motivo };
}
