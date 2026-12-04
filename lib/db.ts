import { Pool, type QueryResultRow } from "pg";

// One pool per server process. DATABASE_URL comes from Render's Postgres.
let pool: Pool | null = null;
let ready: Promise<void> | null = null;

export const hasDb = () => !!process.env.DATABASE_URL;

function getPool() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  if (!pool) {
    const url = process.env.DATABASE_URL;
    const external = /\.render\.com|sslmode=require/.test(url);
    pool = new Pool({ connectionString: url, max: 5, ssl: external ? { rejectUnauthorized: false } : undefined });
  }
  return pool;
}

const SCHEMA = `
create table if not exists users (
  id serial primary key,
  email text not null unique,
  name text not null default '',
  password_hash text not null,
  role text not null default 'member',
  created_at timestamptz not null default now()
);
create table if not exists sessions (
  token_hash text primary key,
  user_id int not null references users(id) on delete cascade,
  expires_at timestamptz not null
);
create table if not exists subscribers (
  id serial primary key,
  email text not null unique,
  token text not null,
  source text not null default 'site',
  created_at timestamptz not null default now(),
  unsubscribed_at timestamptz
);
create table if not exists posts (
  id serial primary key,
  slug text not null unique,
  title text not null,
  round text not null default '',
  summary text not null default '',
  body text not null default '',
  published boolean not null default false,
  author_id int references users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);
create table if not exists files (
  id serial primary key,
  post_id int references posts(id) on delete cascade,
  name text not null,
  mime text not null,
  size int not null,
  data bytea not null,
  uploaded_by int references users(id) on delete set null,
  created_at timestamptz not null default now()
);
create table if not exists results (
  id serial primary key,
  ext_id text unique,
  played_on date not null,
  round text not null default '',
  stage text not null default 'regular',
  home_name text not null,
  away_name text not null,
  home_code text,
  away_code text,
  home_score int,
  away_score int,
  created_at timestamptz not null default now()
);
create index if not exists results_played_on on results(played_on);
alter table results add column if not exists tip_at timestamptz;
alter table results add column if not exists venue text not null default '';
alter table posts add column if not exists kind text not null default 'update';
alter table posts add column if not exists game_id int references results(id) on delete set null;
create index if not exists posts_game on posts(game_id);
create table if not exists clubs (
  code text primary key,
  name text not null,
  city text not null default '',
  country text not null default '',
  arena text not null default '',
  crest_url text not null default '',
  logo_file_id int references files(id) on delete set null,
  catalog_slug text,
  season text not null default '',
  synced_at timestamptz
);
create table if not exists players (
  id serial primary key,
  club_code text not null references clubs(code) on delete cascade,
  season text not null default '',
  name text not null,
  number text not null default '',
  position text not null default '',
  nationality text not null default '',
  height text not null default '',
  image_url text not null default ''
);
create index if not exists players_club on players(club_code);
create table if not exists settings (
  key text primary key,
  value text not null
);
`;

async function ensureSchema() {
  if (!ready) ready = getPool().query(SCHEMA).then(() => undefined).catch((e) => { ready = null; throw e; });
  return ready;
}

export async function q<T extends QueryResultRow = QueryResultRow>(text: string, params: unknown[] = []): Promise<T[]> {
  await ensureSchema();
  const res = await getPool().query<T>(text, params);
  return res.rows;
}

export async function one<T extends QueryResultRow = QueryResultRow>(text: string, params: unknown[] = []): Promise<T | undefined> {
  return (await q<T>(text, params))[0];
}

export async function tx<T>(fn: (run: <R extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) => Promise<R[]>) => Promise<T>): Promise<T> {
  await ensureSchema();
  const client = await getPool().connect();
  try {
    await client.query("begin");
    const out = await fn(async (text, params = []) => (await client.query(text, params)).rows);
    await client.query("commit");
    return out;
  } catch (e) {
    await client.query("rollback");
    throw e;
  } finally {
    client.release();
  }
}
