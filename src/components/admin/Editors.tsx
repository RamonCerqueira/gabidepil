"use client";
import { useEffect, useState } from "react";
import { ArrowUp, Plus, Trash2, Upload, Check } from "lucide-react";
import { Editorial, Field, fields, defaults } from "@/lib/editorial";

type Toast = { onToast: (message: string) => void };
type Review = {
  id?: string;
  authorName: string;
  rating: number;
  source: string;
  comment: string;
  dateLabel: string;
  sortOrder: number;
  active: boolean;
};
type Member = {
  id?: string;
  name: string;
  email: string;
  role: "ADMIN" | "STAFF";
  active: boolean;
};

async function api(path: string, method = "GET", value?: unknown) {
  const res = await fetch("/api/admin/" + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(value),
  });
  const data = await res.json();
  if (!res.ok) throw Error(data.error || "Não foi possível concluir.");
  return data;
}
function useData<T>(path: string) {
  const [data, set] = useState<T>();
  const [error, fail] = useState(false);
  const [revision, refresh] = useState(0);
  useEffect(() => {
    let active = true;
    fail(false);
    api(path)
      .then((d) => {
        if (active) set(d);
      })
      .catch(() => {
        if (active) fail(true);
      });
    return () => {
      active = false;
    };
  }, [path, revision]);
  return {
    data,
    set,
    placeholder: error ? (
      <button className="studio-action" onClick={() => refresh(revision + 1)}>
        Falha ao carregar · Tentar novamente
      </button>
    ) : (
      <p role="status">Carregando…</p>
    ),
  };
}

export function Records({
  users = false,
  onToast,
}: Toast & { users?: boolean }) {
  const path = users ? "users" : "reviews";
  const { data, set, placeholder } = useData<{
    users: Member[];
    self: string;
    reviews: Review[];
  }>(path);
  const [entry, edit] = useState<Member | Review>();
  const [busy, wait] = useState(false);
  const [error, fail] = useState("");
  if (!data) return placeholder;
  const entries = users ? data.users : data.reviews;
  function choose(item?: Member | Review) {
    fail("");
    edit(item);
  }
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!entry || !data || busy) return;
    const form = new FormData(e.currentTarget);
    const get = (k: string) => String(form.get(k) ?? "").trim();
    wait(true);
    fail("");
    try {
      if ("email" in entry) {
        const { user } = await api("users", entry.id ? "PATCH" : "POST", {
          id: entry.id,
          name: get("name"),
          email: get("email"),
          role: get("role") || "ADMIN",
          active: entry.id === data.self || form.has("active"),
          password: form.get("password") || undefined,
        });
        if (user.id === data.self) {
          location.assign("/admin/login");
          return;
        }
        set({
          ...data,
          users: [user, ...data.users.filter((u) => u.id !== user.id)],
        });
      } else {
        const { review } = await api("reviews", "PUT", {
          id: entry.id,
          authorName: get("authorName"),
          source: get("source"),
          dateLabel: get("dateLabel"),
          rating: Number(get("rating")),
          sortOrder: Number(get("sortOrder")),
          comment: get("comment"),
          active: form.has("active"),
        });
        set({
          ...data,
          reviews: [
            review,
            ...data.reviews.filter((r) => r.id !== review.id),
          ].sort((a, b) => a.sortOrder - b.sortOrder),
        });
      }
      choose();
      onToast("Alterações salvas.");
    } catch (e) {
      fail(e instanceof Error ? e.message : "Erro ao salvar.");
    } finally {
      wait(false);
    }
  }
  return (
    <section className="studio-editor">
      <div className="editor-title">
        <div>
          <h2>{users ? "Equipe e permissões" : "Avaliações"}</h2>
          <p>
            {users
              ? "A equipe cuida da agenda e dos bloqueios. Administradores têm acesso a todas as áreas."
              : "Publique depoimentos autorizados e defina a ordem no site."}
          </p>
        </div>
        <button
          className="studio-action"
          onClick={() =>
            choose(
              users
                ? { name: "", email: "", role: "STAFF", active: true }
                : {
                    authorName: "",
                    rating: 5,
                    comment: "",
                    source: "Google",
                    dateLabel: "",
                    sortOrder: entries.length,
                    active: false,
                  },
            )
          }
        >
          <Plus size={17} />
          {users ? "Novo acesso" : "Nova avaliação"}
        </button>
      </div>
      {entry && (
        <form key={entry.id ?? "new"} onSubmit={save} className="studio-form">
          {"email" in entry ? (
            <>
              <label>
                Nome
                <input
                  name="name"
                  required
                  minLength={2}
                  defaultValue={entry.name}
                />
              </label>
              <label>
                E-mail
                <input
                  name="email"
                  type="email"
                  required
                  defaultValue={entry.email}
                />
              </label>
              <label>
                Perfil
                <select
                  name="role"
                  disabled={entry.id === data.self}
                  defaultValue={entry.role}
                >
                  <option value="STAFF">Equipe</option>
                  <option value="ADMIN">Administrador</option>
                </select>
              </label>
              <label>
                {entry.id ? "Nova senha (opcional)" : "Senha inicial"}
                <input
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required={!entry.id}
                  minLength={12}
                  placeholder="Pelo menos 12 caracteres"
                />
              </label>
              {entry.id === data.self && (
                <p>Ao salvar sua conta, entre novamente.</p>
              )}
            </>
          ) : (
            <>
              <label>
                Cliente
                <input
                  required
                  name="authorName"
                  defaultValue={entry.authorName}
                />
              </label>
              <label>
                Fonte
                <input required name="source" defaultValue={entry.source} />
              </label>
              <label>
                Data ou referência
                <input name="dateLabel" defaultValue={entry.dateLabel ?? ""} />
              </label>
              <label>
                Estrelas
                <input
                  required
                  name="rating"
                  type="number"
                  min={1}
                  max={5}
                  defaultValue={entry.rating}
                />
              </label>
              <label>
                Ordem
                <input
                  required
                  type="number"
                  min={0}
                  max={9999}
                  name="sortOrder"
                  defaultValue={entry.sortOrder}
                />
              </label>
              <label className="wide">
                Depoimento
                <textarea
                  name="comment"
                  required
                  rows={4}
                  maxLength={1500}
                  defaultValue={entry.comment}
                />
              </label>
            </>
          )}
          <label>
            <input
              type="checkbox"
              name="active"
              disabled={entry.id === data.self}
              defaultChecked={entry.active}
            />{" "}
            {users ? "Acesso ativo" : "Exibir no site"}
          </label>
          {error && <p role="alert">{error}</p>}
          <div className="wide flex flex-wrap gap-4">
            <button disabled={busy} className="studio-action">
              Salvar
            </button>
            <button type="button" disabled={busy} onClick={() => choose()}>
              Cancelar
            </button>
            {!users && entry.id && (
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  if (!confirm("Excluir esta avaliação definitivamente?"))
                    return;
                  wait(true);
                  try {
                    await api("reviews?id=" + entry.id, "DELETE");
                    set({
                      ...data,
                      reviews: data.reviews.filter((r) => r.id !== entry.id),
                    });
                    choose();
                  } catch {
                    fail("Não foi possível excluir.");
                  } finally {
                    wait(false);
                  }
                }}
              >
                Excluir avaliação
              </button>
            )}
          </div>
        </form>
      )}
      <div className="record-list">
        {!entries.length && <p>Nenhum registro cadastrado.</p>}
        {entries.map((item) => (
          <button key={item.id} disabled={busy} onClick={() => choose(item)}>
            <span>
              {"email" in item ? (
                <>
                  <b>
                    {item.name} {item.id === data.self && "· Você"}
                  </b>
                  <small>
                    {item.email} ·{" "}
                    {item.role === "ADMIN" ? "Administrador" : "Equipe"}
                  </small>
                </>
              ) : (
                <>
                  <b>
                    {item.authorName} · {"★".repeat(item.rating)}
                  </b>
                  <small>{item.comment}</small>
                </>
              )}
            </span>
            <span>
              {item.active
                ? users
                  ? "Ativo"
                  : "Publicado"
                : users
                  ? "Suspenso"
                  : "Oculto"}
            </span>
            <strong>Editar</strong>
          </button>
        ))}
      </div>
    </section>
  );
}

export function ContentEditor({ onToast }: Toast) {
  const { data, set, placeholder } = useData<{ content: Editorial }>("content");
  const [busy, wait] = useState(false);
  const [section, show] = useState("Textos");
  const [dirty, change] = useState(false);
  if (!data) return placeholder;
  const content = data.content;
  function update(patch: Partial<Editorial>) {
    set({ content: { ...content, ...patch } });
    change(true);
  }
  function copy(key: Field, value: string) {
    update({ copy: { ...content.copy, [key]: value } });
  }
  async function upload(key: Field, file: File) {
    wait(true);
    try {
      const body = new FormData();
      body.set("file", file);
      const r = await fetch("/api/admin/upload", { method: "POST", body });
      const d = await r.json();
      if (!r.ok) throw Error(d.error);
      copy(key, d.url);
    } catch (e) {
      onToast(e instanceof Error ? e.message : "Falha ao enviar a imagem.");
    } finally {
      wait(false);
    }
  }
  const list = section === "Perguntas" ? "faq" : "treatments";
  const rows = content[list];
  function modify(i: number, op: string, value = "") {
    const next = structuredClone(content);
    if (op === "remove") next[list].splice(i, 1);
    else if (op === "up") {
      function move<T>(a: T[]) {
        [a[i - 1], a[i]] = [a[i], a[i - 1]];
      }
      if (list === "faq") move(next.faq);
      else move(next.treatments);
    } else Object.assign(next[list][i], { [op]: value });
    update(next);
  }
  return (
    <section className="studio-editor">
      <div className="editor-title">
        <div>
          <h2>Conteúdo do site</h2>
          <p>
            Edite os destaques, as fotos e as informações da página inicial.
          </p>
        </div>
        <a href="/" target="_blank" rel="noreferrer">
          Ver site publicado ↗
        </a>
      </div>
      <div className="studio-switch">
        {["Textos", "Fotos", "Tratamentos", "Perguntas"].map((s) => (
          <button key={s} aria-pressed={section === s} onClick={() => show(s)}>
            {s}
          </button>
        ))}
      </div>
      <fieldset disabled={busy} className="studio-form">
        {["Textos", "Fotos"].includes(section) ? (
          (Object.keys(fields) as Field[])
            .filter((k) => k.endsWith("Photo") === (section === "Fotos"))
            .map((k) => (
              <div key={k}>
                {section === "Fotos" ? (
                  <>
                    <img
                      src={content.copy[k]}
                      className="aspect-video w-full object-cover rounded-2xl mb-3"
                      alt={fields[k][0]}
                    />
                    <b>{fields[k][0]}</b>
                    <div className="flex gap-4 mt-2">
                      <label className="cursor-pointer inline-flex items-center gap-2">
                        <Upload size={16} /> Trocar foto
                        <input
                          className="sr-only"
                          type="file"
                          accept="image/jpeg,image/webp,image/png"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) upload(k, file);
                            e.target.value = "";
                          }}
                        />
                      </label>
                      <button onClick={() => copy(k, defaults.copy[k])}>
                        Restaurar original
                      </button>
                    </div>
                  </>
                ) : (
                  <label>
                    {fields[k][0]}
                    <textarea
                      rows={fields[k][1].length > 75 ? 4 : 2}
                      maxLength={1200}
                      value={content.copy[k]}
                      onChange={(e) => copy(k, e.target.value)}
                    />
                  </label>
                )}
              </div>
            ))
        ) : (
          <>
            {rows.map((row, i) => (
              <div className="editor-item" key={i}>
                <div className="flex justify-between">
                  <b>{String(i + 1).padStart(2, "0")}</b>
                  <div className="flex gap-4">
                    {i > 0 && (
                      <button
                        aria-label="Mover para cima"
                        onClick={() => modify(i, "up")}
                      >
                        <ArrowUp size={18} />
                      </button>
                    )}
                    {rows.length > 1 && (
                      <button
                        aria-label="Remover"
                        onClick={() => modify(i, "remove")}
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                  </div>
                </div>
                {Object.entries(row)
                  .filter(([key]) => key !== "index")
                  .map(([key, value]) => (
                    <label key={key}>
                      {
                        (
                          {
                            title: "Título",
                            desc: "Descrição",
                            tag: "Categoria",
                            q: "Pergunta",
                            a: "Resposta",
                            href: "Destino",
                          } as Record<string, string>
                        )[key]
                      }
                      {key === "href" ? (
                        <select
                          value={value}
                          onChange={(e) => modify(i, key, e.target.value)}
                        >
                          <option value="#agendamento">Agenda</option>
                          <option value="#clareamento">Clareamento</option>
                          <option value="#contato">Contato</option>
                        </select>
                      ) : (
                        <textarea
                          maxLength={1200}
                          rows={key === "a" || key === "desc" ? 4 : 2}
                          value={value}
                          onChange={(e) => modify(i, key, e.target.value)}
                        />
                      )}
                    </label>
                  ))}
              </div>
            ))}
            <button
              className="studio-action"
              disabled={rows.length >= (list === "faq" ? 40 : 30)}
              onClick={() =>
                list === "faq"
                  ? update({ faq: [...content.faq, { q: "", a: "" }] })
                  : update({
                      treatments: [
                        ...content.treatments,
                        {
                          index: "",
                          title: "",
                          tag: "",
                          desc: "",
                          href: "#agendamento",
                        },
                      ],
                    })
              }
            >
              <Plus size={16} />
              Adicionar
            </button>
          </>
        )}
      </fieldset>
      <div className="editor-save">
        <span>
          {busy
            ? "Processando…"
            : dirty
              ? "Alterações não publicadas"
              : "Conteúdo atual"}
        </span>
        <button
          className="studio-action"
          disabled={busy || !dirty}
          onClick={async () => {
            wait(true);
            try {
              set(await api("content", "PUT", content));
              change(false);
              onToast("Conteúdo publicado.");
            } catch (e) {
              onToast(e instanceof Error ? e.message : "Falha ao publicar.");
            } finally {
              wait(false);
            }
          }}
        >
          <Check size={16} />
          Publicar alterações
        </button>
      </div>
    </section>
  );
}
