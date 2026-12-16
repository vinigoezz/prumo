"use client";

import { useActionState, useState } from "react";
import { saveAppointment } from "@/app/(app)/actions";
import { SubmitButton } from "@prumo/ui/primitives";

type Opt = { id: string; name: string };
type Svc = { id: string; name: string; priceCents: number; durationMin: number };

export function AppointmentForm({
  clients,
  services,
  initial,
}: {
  clients: Opt[];
  services: Svc[];
  initial: { id?: string; clientId?: string; serviceId?: string; date: string; time: string; price?: string; notes?: string };
}) {
  const [state, action] = useActionState(saveAppointment, undefined);
  const [clientId, setClientId] = useState(initial.clientId ?? (clients.length ? "" : "novo"));
  const [serviceId, setServiceId] = useState(initial.serviceId ?? services[0]?.id ?? "");
  const svc = services.find((s) => s.id === serviceId);
  const [price, setPrice] = useState(initial.price ?? (svc ? (svc.priceCents / 100).toFixed(2).replace(".", ",") : ""));

  return (
    <form action={action} className="space-y-4">
      {initial.id && <input type="hidden" name="id" value={initial.id} />}

      <div>
        <label className="label" htmlFor="clientId">Cliente</label>
        <select id="clientId" name="clientId" className="input" value={clientId} onChange={(e) => setClientId(e.target.value)}>
          <option value="" disabled>Escolha…</option>
          <option value="novo">Cliente novo (cadastrar agora)</option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {clientId === "novo" && (
        <div className="card space-y-3 p-3">
          <div>
            <label className="label" htmlFor="newClientName">Nome do cliente novo</label>
            <input id="newClientName" name="newClientName" className="input" defaultValue={state?.values?.newClientName} autoFocus />
          </div>
          <div>
            <label className="label" htmlFor="newClientPhone">WhatsApp (opcional)</label>
            <input id="newClientPhone" name="newClientPhone" className="input" inputMode="tel" placeholder="(11) 98765-4321" defaultValue={state?.values?.newClientPhone} />
          </div>
        </div>
      )}

      <div>
        <span className="label" id="servico-label">Serviço</span>
        <div role="radiogroup" aria-labelledby="servico-label" className="tray grid grid-cols-2 gap-1">
          {services.map((s) => (
            <label key={s.id} className="cursor-pointer">
              <input
                type="radio"
                name="serviceId"
                value={s.id}
                checked={serviceId === s.id}
                onChange={() => {
                  setServiceId(s.id);
                  setPrice((s.priceCents / 100).toFixed(2).replace(".", ","));
                }}
                className="peer sr-only"
              />
              <span className="key-option peer-checked:translate-y-[2px] peer-checked:border-accent peer-checked:bg-accent-wash peer-checked:text-accent-deep peer-checked:shadow-[var(--shadow-key-press)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus">
                <span className="block font-display font-medium">{s.name}</span>
                <span className="num text-sm opacity-75">{s.durationMin} min</span>
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor="date">Dia</label>
          <input id="date" name="date" type="date" className="input" defaultValue={state?.values?.date ?? initial.date} required />
        </div>
        <div>
          <label className="label" htmlFor="time">Hora</label>
          <input id="time" name="time" type="time" step={300} className="input" defaultValue={state?.values?.time ?? initial.time} required />
        </div>
      </div>

      <div>
        <label className="label" htmlFor="price">Valor (R$)</label>
        <input id="price" name="price" className="input" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} />
      </div>

      <div>
        <label className="label" htmlFor="notes">Observação (opcional)</label>
        <input id="notes" name="notes" className="input" defaultValue={state?.values?.notes ?? initial.notes} />
      </div>

      {state?.error && <p role="alert" className="border-l-2 border-error bg-key-face px-3 py-2 text-sm font-medium text-error">{state.error}</p>}
      <SubmitButton>{initial.id ? "Salvar alterações" : "Marcar"}</SubmitButton>
    </form>
  );
}
