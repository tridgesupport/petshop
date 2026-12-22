import { neon } from '@neondatabase/serverless';

let sql;
export const db = () => (sql ??= neon(process.env.DATABASE_URL));

export const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': status === 200 ? 'public, max-age=60, s-maxage=300, stale-while-revalidate=86400' : 'no-store',
    },
  });

export const guard = fn => async request => {
  try {
    return await fn(request);
  } catch (err) {
    console.error(err);
    return json({ error: 'The database could not be read.' }, 500);
  }
};
