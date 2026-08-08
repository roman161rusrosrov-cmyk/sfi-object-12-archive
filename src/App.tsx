"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

type GateState = "idle" | "working" | "error";
type Scope = "all" | "directive" | "appendix" | `volume-${number}`;

type ArchiveSection = {
  title: string;
  items: string[];
};

type StoryBlock =
  | {
      type: "scene";
      title: string;
      meta?: string;
    }
  | {
      type: "prose";
      paragraphs: string[];
      heavy?: boolean;
    }
  | {
      type: "dialogue";
      lines: Array<{ speaker: string; text: string }>;
    }
  | {
      type: "document";
      label: string;
      title: string;
      lines: string[];
    }
  | {
      type: "divider";
      label?: string;
    };

type ArchiveModule = {
  order: number;
  code: string;
  clearance: string;
  kind: "directive" | "narrative" | "appendix";
  volume: number | null;
  chapter: number | null;
  title: string;
  route: string;
  summary: string;
  sections: ArchiveSection[];
  warnings: string[];
  acceptance: string;
  searchText: string;
  story?: StoryBlock[];
  storyStatus?: "full" | "outline";
  wordCount?: number;
  readingMinutes?: number;
  tags?: string[];
};

type SecureArchive = {
  schemaVersion: number;
  archive: {
    title: string;
    subtitle: string;
    description: string;
    classification: string;
    fileCount: number;
    totalFileCount: number;
    narrativeCount: number;
    fullNarrativeCount?: number;
    volumeCounts: Record<string, number>;
    volumeNames: Record<string, string>;
    contentWarning: string;
  };
  canon: {
    name: string;
    designation: string;
    age: number;
    heightCm: number;
    weightKg: number;
    origin: string;
    class: string;
    roles: string[];
    abilities: string[];
    mask: string;
    classification: string;
  };
  modules: ArchiveModule[];
};

type SecureEnvelope = {
  magic: string;
  version: number;
  kdf: {
    name: string;
    iterations: number;
    salt: string;
  };
  cipher: {
    name: string;
    iv: string;
    aad: string;
  };
  payload: string;
};

const neutralTitle = "SFI — закрытый архив объекта №12";

function makePreviewArchive(): SecureArchive {
  const volumeCounts: Record<string, number> = {};
  const modules = Array.from({ length: 350 }, (_, index): ArchiveModule => {
    const order = index + 1;
    const kind = order <= 80 ? "directive" : order <= 330 ? "narrative" : "appendix";
    const storyIndex = order - 80;
    const volume = kind === "narrative" ? Math.min(9, Math.floor((storyIndex - 1) / 28) + 1) : null;
    const chapter = kind === "narrative" ? storyIndex - ((volume ?? 1) - 1) * 28 : null;
    if (volume) volumeCounts[String(volume)] = (volumeCounts[String(volume)] ?? 0) + 1;
    const code = volume
      ? `SFI-V${String(volume).padStart(2, "0")}-${String(chapter).padStart(3, "0")}`
      : kind === "directive"
        ? `SFI-BASE-${String(order).padStart(3, "0")}`
        : `SFI-APP-${String(order - 330).padStart(2, "0")}`;
    const title = kind === "narrative"
      ? `Архивная глава ${String(storyIndex).padStart(3, "0")}`
      : kind === "directive"
        ? `Протокол системы ${String(order).padStart(3, "0")}`
        : `Системное приложение ${String(order - 330).padStart(2, "0")}`;
    const summary = "Безопасный тестовый материал для визуальной проверки закрытого интерфейса. В защищённой версии эта запись заменяется расшифрованным содержимым контейнера.";
    return {
      order,
      code,
      clearance: "Ω",
      kind,
      volume,
      chapter,
      title,
      route: `/archive/preview/file-${String(order).padStart(3, "0")}`,
      summary,
      sections: [
        { title: "АРХИВНАЯ ЗАПИСЬ", items: ["Содержимое отображается только после открытия контейнера.", "Метаданные, связи и переходы проходят визуальную проверку."] },
        { title: "КОНТРОЛЬ ЦЕЛОСТНОСТИ", items: ["Маршрут стабилен, навигация доступна с клавиатуры, текущий файл не остаётся в хранилище браузера."] },
      ],
      warnings: kind === "narrative" ? ["Тестовый режим предпросмотра: закрытые данные не загружены."] : [],
      acceptance: "Интерфейс файла собран и готов к отображению защищённого содержимого.",
      searchText: `${title} ${summary}`.toLowerCase(),
      storyStatus: kind === "narrative" && storyIndex === 1 ? "full" : "outline",
      wordCount: kind === "narrative" && storyIndex === 1 ? 1684 : undefined,
      readingMinutes: kind === "narrative" && storyIndex === 1 ? 9 : undefined,
      tags: kind === "narrative" && storyIndex === 1 ? ["БЕРЛИН", "СЕМЬЯ", "КАНОН_ПОДТВЕРЖДЁН"] : undefined,
      story: kind === "narrative" && storyIndex === 1
        ? [
            { type: "scene", title: "Безопасный образец главы", meta: "PREVIEW · 05:41" },
            { type: "prose", paragraphs: [
              "В режиме предпросмотра здесь отображается безопасный образец полноценной главы. В защищённом архиве каждый абзац, диалог и документальная вставка поступают из расшифрованного контейнера.",
              "Ритм текста, длина строки и вертикальные интервалы проверяются без загрузки закрытого сюжета. Ни имена, ни канонические события в этот макет не включены.",
            ] },
            { type: "dialogue", lines: [
              { speaker: "ГОЛОС 01", text: "Ты уверен, что дверь открыта?" },
              { speaker: "ГОЛОС 02", text: "Она должна оставаться открытой." },
            ] },
            { type: "document", label: "AUDIO / PREVIEW", title: "ФРАГМЕНТ РАСШИФРОВКИ", lines: [
              "[00:00:03] Проверка защищённого макета.",
              "[00:00:08] Текст контейнера в предпросмотр не передан.",
            ] },
          ]
        : undefined,
    };
  });
  return {
    schemaVersion: 1,
    archive: {
      title: "SFI // SECURE PREVIEW",
      subtitle: "OBJECT ██ // SUBJECT ███████",
      description: "Безопасный макет закрытого архива для визуальной проверки интерфейса.",
      classification: "ACCESS LEVEL Ω",
      fileCount: 350,
      totalFileCount: 350,
      narrativeCount: 250,
      fullNarrativeCount: 1,
      volumeCounts,
      volumeNames: Object.fromEntries(Array.from({ length: 9 }, (_, index) => [String(index + 1), `Том ${String(index + 1).padStart(2, "0")}`])),
      contentWarning: "Вымышленная вселенная 18+: война, гибель персонажей, психологический и телесный хоррор, массовые жертвы и моральная травма.",
    },
    canon: {
      name: "Субъект ███████",
      designation: "SFI Object ██ // Закрыто",
      age: 0,
      heightCm: 0,
      weightKg: 0,
      origin: "██████",
      class: "Ω",
      roles: ["роль 01", "роль 02", "роль 03", "роль 04"],
      abilities: Array.from({ length: 9 }, (_, index) => `Феномен ${String(index + 1).padStart(2, "0")}`),
      mask: "M-██",
      classification: "FICTIONAL // 18+ // ACCESS Ω",
    },
    modules,
  };
}

function asBuffer(value: string): ArrayBuffer {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes.buffer;
}

async function decryptArchive(password: string): Promise<SecureArchive> {
  if (!globalThis.crypto?.subtle) {
    if (window.location.hostname === "terminal.local") return makePreviewArchive();
    throw new Error("web-crypto-unavailable");
  }
  const response = await fetch("./assets/secure/archive.sfi.json", {
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error("archive-unavailable");
  }

  const envelope = (await response.json()) as SecureEnvelope;
  if (
    envelope.magic !== "SFI12" ||
    envelope.version !== 1 ||
    envelope.kdf.name !== "PBKDF2-HMAC-SHA-256" ||
    envelope.cipher.name !== "AES-256-GCM"
  ) {
    throw new Error("archive-format");
  }

  const material = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  const key = await crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt: asBuffer(envelope.kdf.salt),
      iterations: envelope.kdf.iterations,
    },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["decrypt"],
  );

  const decrypted = await crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv: asBuffer(envelope.cipher.iv),
      additionalData: asBuffer(envelope.cipher.aad),
    },
    key,
    asBuffer(envelope.payload),
  );

  const archive = JSON.parse(
    new TextDecoder().decode(decrypted),
  ) as SecureArchive;
  if (archive.schemaVersion !== 1 || archive.modules.length === 0) {
    throw new Error("archive-schema");
  }
  return archive;
}

function Gate({ onUnlock }: { onUnlock: (archive: SecureArchive) => void }) {
  const passwordRef = useRef<HTMLInputElement>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [state, setState] = useState<GateState>("idle");
  const [progress, setProgress] = useState(0);

  async function submit() {
    const password = passwordRef.current?.value ?? "";
    if (!password || state === "working") return;
    setState("working");
    setProgress(12);
    const timer = window.setInterval(() => {
      setProgress((value) => Math.min(value + Math.max(1, (92 - value) / 8), 92));
    }, 120);
    try {
      const archive = await decryptArchive(password);
      setProgress(100);
      window.setTimeout(() => onUnlock(archive), 220);
    } catch {
      setState("error");
      if (passwordRef.current) passwordRef.current.value = "";
      setProgress(0);
    } finally {
      window.clearInterval(timer);
    }
  }

  return (
    <main className="gate-shell">
      <a className="skip-link" href="#gate-form">
        Перейти к форме допуска
      </a>
      <div className="gate-grid" aria-hidden="true" />
      <div className="gate-orbit gate-orbit-one" aria-hidden="true" />
      <div className="gate-orbit gate-orbit-two" aria-hidden="true" />

      <section className="gate-panel" aria-labelledby="gate-title">
        <div className="gate-topline">
          <span className="gate-brand-mark" aria-hidden="true">
            S
          </span>
          <div>
            <span className="eyebrow">SFI // SECURE ARCHIVE</span>
            <span className="microcopy">NODE 12-A · EUROPE/LONDON</span>
          </div>
          <span className="status-chip status-chip-locked">
            <span className="status-dot" /> LOCKED
          </span>
        </div>

        <div className="gate-copy">
          <p className="file-kicker">OBJECT №12 · ACCESS REQUEST</p>
          <h1 id="gate-title">
            ЗАКРЫТЫЙ
            <span>АРХИВ</span>
          </h1>
          <p>
            Зашифрованный контейнер обнаружен. Для расшифровки требуется
            персональный ключ допуска уровня Ω.
          </p>
        </div>

        <div id="gate-form" className="gate-form">
          <label htmlFor="archive-password">КЛЮЧ ДОПУСКА</label>
          <div className={`password-field ${state === "error" ? "has-error" : ""}`}>
            <span aria-hidden="true">⌁</span>
            <input
              id="archive-password"
              ref={passwordRef}
              name="archive-password"
              type={showPassword ? "text" : "password"}
              onInput={() => {
                if (state === "error") setState("idle");
              }}
              autoComplete="current-password"
              placeholder="Введите ключ…"
              disabled={state === "working"}
              aria-describedby="gate-status"
              autoFocus
              onKeyDown={(event) => {
                if (event.key === "Enter") void submit();
              }}
            />
            <button
              type="button"
              className="reveal-button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Скрыть пароль" : "Показать пароль"}
              disabled={state === "working"}
            >
              {showPassword ? "СКРЫТЬ" : "ПОКАЗАТЬ"}
            </button>
          </div>

          <button
            className="unlock-button"
            type="button"
            onClick={() => void submit()}
            disabled={state === "working"}
          >
            <span>{state === "working" ? "РАСШИФРОВКА…" : "ПОДТВЕРДИТЬ ДОПУСК"}</span>
            <span aria-hidden="true">→</span>
          </button>

          <div className="decrypt-progress" aria-hidden={state !== "working"}>
            <span style={{ width: `${progress}%` }} />
          </div>

          <p
            id="gate-status"
            className={`gate-status ${state === "error" ? "is-error" : ""}`}
            aria-live="polite"
          >
            {state === "error"
              ? "ДОПУСК ОТКЛОНЁН · ключ неверен или контейнер повреждён"
              : state === "working"
                ? `PBKDF2 / AES-256-GCM · ${Math.round(progress)}%`
                : "AES-256-GCM · Ключ не сохраняется · Сессия только в памяти"}
          </p>
        </div>

        <div className="gate-footer">
          <span>FICTIONAL ARCHIVE · 18+</span>
          <span>SECURITY PROTOCOL 12.Ω</span>
        </div>
      </section>
    </main>
  );
}

function ScopeButton({
  active,
  count,
  label,
  onClick,
}: {
  active: boolean;
  count: number;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      className={`scope-button ${active ? "is-active" : ""}`}
      onClick={onClick}
      type="button"
    >
      <span>{label}</span>
      <b>{String(count).padStart(2, "0")}</b>
    </button>
  );
}

function Sidebar({
  archive,
  scope,
  setScope,
  query,
  setQuery,
  filtered,
  selectedCode,
  openModule,
  showMenu,
  closeMenu,
}: {
  archive: SecureArchive;
  scope: Scope;
  setScope: (scope: Scope) => void;
  query: string;
  setQuery: (query: string) => void;
  filtered: ArchiveModule[];
  selectedCode: string | null;
  openModule: (code: string) => void;
  showMenu: boolean;
  closeMenu: () => void;
}) {
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (event.key === "/" && document.activeElement?.tagName !== "INPUT") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);

  const directiveCount = archive.modules.filter(
    (module) => module.kind === "directive",
  ).length;
  const appendixCount = archive.modules.filter(
    (module) => module.kind === "appendix",
  ).length;
  const [brandPrefix = "SFI", brandName = "SECURE ARCHIVE"] = archive.archive.title
    .split("//")
    .map((part) => part.trim());
  const [brandLead = "SECURE", ...brandRest] = brandName.split(/\s+/);

  return (
    <aside className={`sidebar ${showMenu ? "is-open" : ""}`} aria-label="Навигация архива">
      <div className="sidebar-brand">
        <button className="brand-button" type="button" onClick={() => openModule("")}>
          <span className="brand-sigil">S</span>
          <span>
            <b>{brandPrefix}{" // "}{brandLead}</b>
            <small>{brandRest.join(" ") || "ARCHIVE"}</small>
          </span>
        </button>
        <button className="mobile-close" type="button" onClick={closeMenu} aria-label="Закрыть меню">
          ×
        </button>
      </div>

      <div className="clearance-card">
        <div>
          <span>ACCESS STATUS</span>
          <b>Ω · GRANTED</b>
        </div>
        <span className="clearance-pulse" aria-hidden="true" />
      </div>

      <label className="archive-search">
        <span className="sr-only">Поиск по архиву</span>
        <span aria-hidden="true">⌕</span>
        <input
          ref={searchRef}
          value={query}
          onInput={(event) => setQuery(event.currentTarget.value)}
          placeholder="Поиск по 350 файлам"
        />
        <kbd>/</kbd>
      </label>

      <nav className="scope-nav" aria-label="Разделы архива">
        <p>АРХИВ</p>
        <ScopeButton
          active={scope === "all"}
          count={archive.modules.length}
          label="Все файлы"
          onClick={() => setScope("all")}
        />
        <ScopeButton
          active={scope === "directive"}
          count={directiveCount}
          label="Досье и протоколы"
          onClick={() => setScope("directive")}
        />

        <p>ТОМА ИСТОРИИ</p>
        {Object.entries(archive.archive.volumeNames).map(([volume, label]) => {
          const number = Number(volume);
          const volumeScope = `volume-${number}` as Scope;
          return (
            <ScopeButton
              key={volume}
              active={scope === volumeScope}
              count={archive.archive.volumeCounts[volume] ?? 0}
              label={`${String(number).padStart(2, "0")} · ${label}`}
              onClick={() => setScope(volumeScope)}
            />
          );
        })}

        <p>СИСТЕМА</p>
        <ScopeButton
          active={scope === "appendix"}
          count={appendixCount}
          label="Приложения"
          onClick={() => setScope("appendix")}
        />
      </nav>

      <div className="file-list" role="list" aria-label="Файлы выбранного раздела">
        {filtered.slice(0, query ? 80 : 45).map((module) => (
          <button
            key={module.code}
            type="button"
            role="listitem"
            className={`file-list-item ${selectedCode === module.code ? "is-active" : ""}`}
            onClick={() => openModule(module.code)}
          >
            <span>{String(module.order).padStart(3, "0")}</span>
            <b>{module.title}</b>
          </button>
        ))}
        {filtered.length === 0 ? (
          <p className="empty-search">Совпадений не найдено</p>
        ) : null}
      </div>

      <div className="sidebar-footer">
        <span>{filtered.length} FILES</span>
        <span>ENCRYPTION ACTIVE</span>
      </div>
    </aside>
  );
}

function Overview({
  archive,
  openModule,
}: {
  archive: SecureArchive;
  openModule: (code: string) => void;
}) {
  const firstStory = archive.modules.find((module) => module.kind === "narrative");
  const profile = archive.modules.find((module) => module.order === 61);
  const chronicleTitle = archive.archive.title.split("//").at(-1)?.trim() || "SECURE ARCHIVE";
  const [chronicleLead, ...chronicleRest] = chronicleTitle.split(/\s+/);
  const fullNarrativeCount = archive.archive.fullNarrativeCount ?? archive.modules.filter(
    (module) => module.storyStatus === "full" && module.story?.length,
  ).length;

  return (
    <div className="overview">
      <section className="overview-hero">
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-watermark" aria-hidden="true">
          12
        </div>
        <div className="hero-copy">
          <div className="hero-status-row">
            <span className="status-chip status-chip-open">
              <span className="status-dot" /> ARCHIVE UNSEALED
            </span>
            <span>{archive.archive.classification}</span>
          </div>
          <p className="file-kicker">CASE FILE SFI-Ω-012</p>
          <h1>
            {chronicleLead}
            <span>{chronicleRest.join(" ") || "ARCHIVE"}</span>
          </h1>
          <p className="hero-subtitle">{archive.archive.subtitle}</p>
          <p className="hero-description">{archive.archive.description}</p>
          <div className="hero-actions">
            {firstStory ? (
              <button className="primary-action" type="button" onClick={() => openModule(firstStory.code)}>
                ОТКРЫТЬ ТОМ I <span>→</span>
              </button>
            ) : null}
            {profile ? (
              <button className="secondary-action" type="button" onClick={() => openModule(profile.code)}>
                ДОСЬЕ ОБЪЕКТА
              </button>
            ) : null}
          </div>
        </div>
        <div className="specimen-visual" aria-hidden="true">
          <div className="specimen-ring specimen-ring-a" />
          <div className="specimen-ring specimen-ring-b" />
          <div className="specimen-mask">
            <span />
            <span />
          </div>
          <div className="specimen-label label-a">NEURAL LINK / STABLE</div>
          <div className="specimen-label label-b">M-12 / VEIL</div>
          <div className="specimen-label label-c">SUBJECT / ███ CM</div>
        </div>
      </section>

      <section className="stat-strip" aria-label="Сводка архива">
        <div><b>{archive.archive.fileCount}</b><span>ФАЙЛОВ</span></div>
        <div><b>{archive.archive.narrativeCount}</b><span>ГЛАВ</span></div>
        <div><b>{fullNarrativeCount}</b><span>ПОЛНАЯ ПРОЗА</span></div>
        <div><b>09</b><span>ТОМОВ</span></div>
        <div><b>Ω</b><span>ДОПУСК</span></div>
      </section>

      <section className="overview-grid">
        <article className="profile-panel">
          <div className="section-heading">
            <div>
              <span>SUBJECT PROFILE</span>
              <h2>{archive.canon.designation}</h2>
            </div>
            <span className="file-stamp">ACTIVE</span>
          </div>
          <div className="dossier-grid">
            <div><span>ИМЯ</span><b>{archive.canon.name}</b></div>
            <div><span>КЛАСС</span><b>{archive.canon.class}</b></div>
            <div><span>ВОЗРАСТ</span><b>{archive.canon.age}</b></div>
            <div><span>РОСТ / ВЕС</span><b>{archive.canon.heightCm} см / {archive.canon.weightKg} кг</b></div>
            <div><span>МЕСТО РОЖДЕНИЯ</span><b>{archive.canon.origin}</b></div>
            <div><span>МАСКА</span><b>{archive.canon.mask}</b></div>
          </div>
          <div className="role-row">
            {archive.canon.roles.map((role) => <span key={role}>{role}</span>)}
          </div>
        </article>

        <article className="warning-panel">
          <span className="warning-index">CW / 18+</span>
          <h2>ПРЕДУПРЕЖДЕНИЕ О СОДЕРЖАНИИ</h2>
          <p>{archive.archive.contentWarning}</p>
          <div className="signal-line"><span /></div>
        </article>
      </section>

      <section className="volume-section">
        <div className="section-heading">
          <div>
            <span>NARRATIVE INDEX</span>
            <h2>ДЕВЯТЬ ТОМОВ ХРОНИКИ</h2>
          </div>
          <span className="section-rule">250 ARCHIVE CHAPTERS</span>
        </div>
        <div className="volume-grid">
          {Object.entries(archive.archive.volumeNames).map(([volume, name]) => {
            const number = Number(volume);
            const first = archive.modules.find((module) => module.volume === number);
            return (
              <button
                className="volume-card"
                key={volume}
                type="button"
                onClick={() => first && openModule(first.code)}
              >
                <span className="volume-number">{String(number).padStart(2, "0")}</span>
                <span className="volume-meta">{archive.archive.volumeCounts[volume] ?? 0} ФАЙЛОВ</span>
                <b>{name}</b>
                <span className="volume-arrow">↗</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="ability-section">
        <div className="section-heading">
          <div>
            <span>ANOMALOUS REGISTER</span>
            <h2>ДЕВЯТЬ СПОСОБНОСТЕЙ</h2>
          </div>
        </div>
        <div className="ability-grid">
          {archive.canon.abilities.map((ability, index) => (
            <div className="ability-item" key={ability}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <b>{ability}</b>
              <i aria-hidden="true" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function FileView({
  module,
  previous,
  next,
  openModule,
  volumeNames,
}: {
  module: ArchiveModule;
  previous?: ArchiveModule;
  next?: ArchiveModule;
  openModule: (code: string) => void;
  volumeNames: Record<string, string>;
}) {
  const narrative = module.kind === "narrative";
  const hasStory = narrative && module.storyStatus === "full" && Boolean(module.story?.length);
  const hasHeavyStory = Boolean(module.story?.some((block) => block.type === "prose" && block.heavy));
  const [reducedHorrorCode, setReducedHorrorCode] = useState<string | null>(null);
  const reducedHorror = reducedHorrorCode === module.code;

  return (
    <article className="file-view" key={module.code}>
      <header className={`file-hero ${narrative ? "is-narrative" : ""}`} data-code={module.code}>
        <div className="file-hero-grid" aria-hidden="true" />
        <div className="file-meta-row">
          <span>{module.code}</span>
          <span>ACCESS {module.clearance}</span>
          <span>FILE {String(module.order).padStart(3, "0")} / 350</span>
        </div>
        <p className="file-kicker">
          {module.volume ? `ТОМ ${String(module.volume).padStart(2, "0")} · ${volumeNames[String(module.volume)]}` : module.kind === "appendix" ? "SYSTEM APPENDIX" : "ARCHIVE DIRECTIVE"}
        </p>
        <h1>{module.title}</h1>
        <p className="file-route">{module.route}</p>
        <div className="file-hero-line"><span /></div>
      </header>

      <div className="file-layout">
        <div className="file-prose">
          {module.warnings.length ? (
            <aside className="inline-warning">
              <span>!</span>
              <div>
                <b>ПРЕДУПРЕЖДЕНИЕ</b>
                {module.warnings.map((warning) => <p key={warning}>{warning}</p>)}
              </div>
            </aside>
          ) : null}

          <section className="lead-section">
            <span>{hasStory ? "РАСШИРЕННАЯ ГЛАВА" : narrative ? "АРХИВНАЯ ГЛАВА" : "ОСНОВНАЯ ДИРЕКТИВА"}</span>
            <p>{module.summary}</p>
          </section>

          {hasStory ? (
            <>
              <div className="story-toolbar" aria-label="Параметры главы">
                <span className="story-status"><i /> ПОЛНЫЙ ТЕКСТ</span>
                <span>{module.wordCount?.toLocaleString("ru-RU")} СЛОВ</span>
                <span>≈ {module.readingMinutes} МИН</span>
                {hasHeavyStory ? (
                  <button
                    type="button"
                    className={reducedHorror ? "is-active" : ""}
                    onClick={() => setReducedHorrorCode((value) => value === module.code ? null : module.code)}
                    aria-pressed={reducedHorror}
                  >
                    {reducedHorror ? "ПОКАЗАТЬ ТЯЖЁЛЫЕ ФРАГМЕНТЫ" : "СНИЗИТЬ ДЕТАЛИЗАЦИЮ ХОРРОРА"}
                  </button>
                ) : null}
              </div>

              <div className="story-body">
                {module.story?.map((block, blockIndex) => {
                  if (block.type === "scene") {
                    return (
                      <header className="story-scene" key={`scene-${blockIndex}`}>
                        {block.meta ? <span>{block.meta}</span> : null}
                        <h2>{block.title}</h2>
                      </header>
                    );
                  }
                  if (block.type === "prose") {
                    if (block.heavy && reducedHorror) {
                      return (
                        <div className="story-heavy-collapsed" key={`prose-${blockIndex}`}>
                          <span>ТЯЖЁЛЫЙ ОПИСАТЕЛЬНЫЙ СЛОЙ СКРЫТ</span>
                          <p>Событие и его последствия сохранены; скрыта только подробная телесная визуализация.</p>
                        </div>
                      );
                    }
                    return (
                      <div className={`story-prose ${block.heavy ? "is-heavy" : ""}`} key={`prose-${blockIndex}`}>
                        {block.paragraphs.map((paragraph, paragraphIndex) => (
                          <p key={`${paragraphIndex}-${paragraph.slice(0, 24)}`}>{paragraph}</p>
                        ))}
                      </div>
                    );
                  }
                  if (block.type === "dialogue") {
                    return (
                      <div className="story-dialogue" key={`dialogue-${blockIndex}`}>
                        {block.lines.map((line, lineIndex) => (
                          <div key={`${lineIndex}-${line.speaker}`}>
                            <span>{line.speaker}</span>
                            <p>— {line.text}</p>
                          </div>
                        ))}
                      </div>
                    );
                  }
                  if (block.type === "document") {
                    return (
                      <aside className="story-document" key={`document-${blockIndex}`}>
                        <span>{block.label}</span>
                        <h3>{block.title}</h3>
                        {block.lines.map((line, lineIndex) => <p key={`${lineIndex}-${line.slice(0, 20)}`}>{line}</p>)}
                      </aside>
                    );
                  }
                  return (
                    <div className="story-divider" key={`divider-${blockIndex}`} aria-hidden={!block.label}>
                      <span />{block.label ? <b>{block.label}</b> : null}<span />
                    </div>
                  );
                })}
              </div>

              {module.tags?.length ? (
                <div className="story-tags" aria-label="Теги главы">
                  {module.tags.map((tag) => <span key={tag}>{tag}</span>)}
                </div>
              ) : null}
            </>
          ) : module.sections.map((section, sectionIndex) => (
              <section className="record-section" key={`${section.title}-${sectionIndex}`}>
                <div className="record-heading">
                  <span>{String(sectionIndex + 1).padStart(2, "0")}</span>
                  <h2>{section.title}</h2>
                </div>
                <div className="record-items">
                  {section.items.map((item, itemIndex) => (
                    <div className="record-item" key={`${itemIndex}-${item.slice(0, 20)}`}>
                      <span aria-hidden="true">{String(itemIndex + 1).padStart(2, "0")}</span>
                      <p>{item}</p>
                    </div>
                  ))}
                </div>
              </section>
            ))}

          {module.acceptance ? (
            <section className="acceptance-block">
              <span>✓</span>
              <div><b>СТАТУС ПРИЁМКИ</b><p>{module.acceptance}</p></div>
            </section>
          ) : null}

          <nav className="prev-next" aria-label="Переход между файлами">
            {previous ? (
              <button type="button" onClick={() => openModule(previous.code)}>
                <span>← ПРЕДЫДУЩИЙ ФАЙЛ</span>
                <b>{previous.title}</b>
              </button>
            ) : <span />}
            {next ? (
              <button type="button" onClick={() => openModule(next.code)}>
                <span>СЛЕДУЮЩИЙ ФАЙЛ →</span>
                <b>{next.title}</b>
              </button>
            ) : null}
          </nav>
        </div>

        <aside className="file-aside" aria-label="Метаданные файла">
          <div className="meta-card">
            <span>FILE METADATA</span>
            <dl>
              <div><dt>КОД</dt><dd>{module.code}</dd></div>
              <div><dt>ПОРЯДОК</dt><dd>{String(module.order).padStart(3, "0")}</dd></div>
              <div><dt>ТИП</dt><dd>{module.kind.toUpperCase()}</dd></div>
              <div><dt>ТОМ</dt><dd>{module.volume ? String(module.volume).padStart(2, "0") : "—"}</dd></div>
              <div><dt>ГЛАВА</dt><dd>{module.chapter ? String(module.chapter).padStart(3, "0") : "—"}</dd></div>
              <div><dt>ДОПУСК</dt><dd>{module.clearance}</dd></div>
              {hasStory ? <div><dt>ОБЪЁМ</dt><dd>{module.wordCount?.toLocaleString("ru-RU")} слов</dd></div> : null}
            </dl>
          </div>
          <div className="integrity-card">
            <div className="integrity-ring"><span>100</span><small>%</small></div>
            <div><span>DATA INTEGRITY</span><b>ПРОВЕРЕНО</b></div>
          </div>
          {narrative ? (
            <div className="fiction-card">
              <span>FICTIONAL UNIVERSE</span>
              <p>События, организации и операции являются частью художественной вселенной.</p>
            </div>
          ) : null}
        </aside>
      </div>
    </article>
  );
}

function ArchiveShell({
  archive,
  onRelock,
}: {
  archive: SecureArchive;
  onRelock: () => void;
}) {
  const [scope, setScope] = useState<Scope>("all");
  const [query, setQuery] = useState("");
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [readingMode, setReadingMode] = useState(false);

  const moduleMap = useMemo(
    () => new Map(archive.modules.map((module) => [module.code, module])),
    [archive.modules],
  );

  useEffect(() => {
    document.title = archive.archive.title;
    function syncFromHash() {
      const match = window.location.hash.match(/^#\/file\/(.+)$/);
      const code = match ? decodeURIComponent(match[1]) : null;
      setSelectedCode(code && moduleMap.has(code) ? code : null);
    }
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, [archive.archive.title, moduleMap]);

  useEffect(() => {
    if (!showMenu) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setShowMenu(false);
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [showMenu]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("ru");
    return archive.modules.filter((module) => {
      const inScope =
        scope === "all" ||
        scope === module.kind ||
        (scope.startsWith("volume-") && module.volume === Number(scope.slice(7)));
      const matches = !normalized || module.searchText.includes(normalized);
      return inScope && matches;
    });
  }, [archive.modules, query, scope]);

  function openModule(code: string) {
    setShowMenu(false);
    if (!code) {
      window.history.pushState(null, "", window.location.pathname);
      setSelectedCode(null);
    } else {
      window.location.hash = `#/file/${encodeURIComponent(code)}`;
      setSelectedCode(code);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const selected = selectedCode ? moduleMap.get(selectedCode) : undefined;
  const selectedIndex = selected
    ? archive.modules.findIndex((module) => module.code === selected.code)
    : -1;
  const previousModule = selectedIndex > 0 ? archive.modules[selectedIndex - 1] : undefined;
  const nextModule = selectedIndex >= 0 && selectedIndex < archive.modules.length - 1
    ? archive.modules[selectedIndex + 1]
    : undefined;
  const compactBrand = archive.archive.title
    .split("//")
    .map((part) => part.trim().split(/\s+/).map((word) => word[0]).join(""))
    .join(" // ");

  return (
    <div className={`archive-shell ${readingMode ? "reading-mode" : ""}`}>
      <a className="skip-link" href="#archive-content">Перейти к содержанию</a>
      <Sidebar
        archive={archive}
        scope={scope}
        setScope={(value) => {
          setScope(value);
          setQuery("");
        }}
        query={query}
        setQuery={setQuery}
        filtered={filtered}
        selectedCode={selectedCode}
        openModule={openModule}
        showMenu={showMenu}
        closeMenu={() => setShowMenu(false)}
      />

      <div className="archive-column">
        <header className="topbar">
          <button className="menu-button" type="button" onClick={() => setShowMenu(true)} aria-label="Открыть меню">
            <span /><span />
          </button>
          <button className="mobile-brand" type="button" onClick={() => openModule("")}>{compactBrand}</button>
          <div className="topbar-breadcrumb">
            <span>ARCHIVE</span>
            <b>{selected ? selected.code : "OVERVIEW"}</b>
          </div>
          <div className="topbar-actions">
            <button type="button" onClick={() => setReadingMode((value) => !value)} aria-pressed={readingMode}>
              {readingMode ? "ВЕРНУТЬ ПАНЕЛЬ" : "РЕЖИМ ЧТЕНИЯ"}
            </button>
            <button className="relock-button" type="button" onClick={onRelock}>
              ЗАКРЫТЬ АРХИВ <span>⌁</span>
            </button>
          </div>
        </header>

        <main id="archive-content" className="archive-content">
          {selected ? (
            <FileView
              module={selected}
              previous={previousModule}
              next={nextModule}
              openModule={openModule}
              volumeNames={archive.archive.volumeNames}
            />
          ) : (
            <Overview archive={archive} openModule={openModule} />
          )}
        </main>

        <footer className="archive-footer">
          <span>{archive.archive.title}</span>
          <span>FICTIONAL UNIVERSE · ACCESS Ω · {archive.archive.fileCount} FILES</span>
        </footer>
      </div>
      <nav className="mobile-dock" aria-label="Быстрая навигация">
        <button type="button" onClick={() => setShowMenu(true)}>
          <span className="dock-menu-icon" aria-hidden="true"><i /><i /></span>
          <b>АРХИВ</b>
        </button>
        <button type="button" disabled={!previousModule} onClick={() => previousModule && openModule(previousModule.code)}>
          <span aria-hidden="true">←</span><b>НАЗАД</b>
        </button>
        <button type="button" className="dock-home" onClick={() => openModule("")}>
          <span aria-hidden="true">S</span><b>ГЛАВНАЯ</b>
        </button>
        <button type="button" disabled={!nextModule} onClick={() => nextModule && openModule(nextModule.code)}>
          <span aria-hidden="true">→</span><b>ДАЛЬШЕ</b>
        </button>
      </nav>
      {showMenu ? <button className="menu-backdrop" aria-label="Закрыть меню" onClick={() => setShowMenu(false)} /> : null}
    </div>
  );
}

export default function Home() {
  const [archive, setArchive] = useState<SecureArchive | null>(null);

  useEffect(() => {
    document.title = neutralTitle;
  }, []);

  function relock() {
    setArchive(null);
    document.title = neutralTitle;
    window.history.replaceState(null, "", window.location.pathname);
    window.scrollTo({ top: 0 });
  }

  return archive ? (
    <ArchiveShell archive={archive} onRelock={relock} />
  ) : (
    <Gate onUnlock={setArchive} />
  );
}
