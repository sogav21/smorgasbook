import { connection } from "next/server";

export default async function HomePage() {
  // Wait for a real request, so this page also proves that server code runs.
  await connection();
  const commit = process.env.VERCEL_GIT_COMMIT_SHA;

  return (
    <main>
      <h1>Smorgasbook</h1>
      <p>A little of everything, from everyone at the table.</p>
      <p>
        The kitchen is still being built. If you can read this, the app is
        running.
      </p>
      <p className="build">
        {commit ? `Commit ${commit.slice(0, 12)}` : "No commit information"}
      </p>
    </main>
  );
}
