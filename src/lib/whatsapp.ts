import { withAdminRls } from "./prisma";
import { WhatsAppMessageStatus } from "@prisma/client";
import { normalizePhone } from "./format";

export async function sendEvolutionWhatsApp(params: {
  phone: string;
  message: string;
  kind: string;
  appointmentId?: string;
}): Promise<{ ok: boolean; error?: string }> {
  const phone = normalizePhone(params.phone);
  const apiUrl = process.env.EVOLUTION_API_URL?.replace(/\/$/, "");
  const apiKey = process.env.EVOLUTION_API_KEY;
  const instance = process.env.EVOLUTION_INSTANCE_NAME || "gabi-depil";

  if (!apiUrl || !apiKey) {
    await withAdminRls((tx) =>
      tx.whatsAppLog.create({
        data: {
          appointmentId: params.appointmentId,
          phone,
          kind: params.kind,
          message: params.message,
          status: WhatsAppMessageStatus.SKIPPED,
          errorMessage: "Evolution API não configurada no ambiente.",
        },
      }),
    );
    return { ok: false, error: "Evolution API não configurada." };
  }

  try {
    const res = await fetch(`${apiUrl}/message/sendText/${instance}`, {
      method: "POST",
      signal: AbortSignal.timeout(8000),
      headers: {
        "Content-Type": "application/json",
        apikey: apiKey,
      },
      body: JSON.stringify({
        number: phone,
        text: params.message,
      }),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      await withAdminRls((tx) =>
        tx.whatsAppLog.create({
          data: {
            appointmentId: params.appointmentId,
            phone,
            kind: params.kind,
            message: params.message,
            status: WhatsAppMessageStatus.FAILED,
            errorMessage: `HTTP ${res.status}: ${text.slice(0, 300)}`,
          },
        }),
      );
      return { ok: false, error: `Falha ao enviar (${res.status}).` };
    }

    await withAdminRls((tx) =>
      tx.whatsAppLog.create({
        data: {
          appointmentId: params.appointmentId,
          phone,
          kind: params.kind,
          message: params.message,
          status: WhatsAppMessageStatus.SENT,
        },
      }),
    );

    return { ok: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erro desconhecido";
    await withAdminRls((tx) =>
      tx.whatsAppLog.create({
        data: {
          appointmentId: params.appointmentId,
          phone,
          kind: params.kind,
          message: params.message,
          status: WhatsAppMessageStatus.FAILED,
          errorMessage: message,
        },
      }),
    );
    return { ok: false, error: message };
  }
}
