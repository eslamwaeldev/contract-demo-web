import Link from "next/link";
import { api, errorMessage } from "@/lib/api/client";

export const dynamic = "force-dynamic";

// Reads user.name and user.email. Renaming `email` in the backend breaks this page,
// and the backend PR's contract check points at the exact line below.
export default async function ProfilePage() {
  const { data: user, error } = await api.GET("/users/{user_id}", {
    params: { path: { user_id: 1 } },
  });
  if (error || !user) return <p>Could not load the user: {errorMessage(error)}</p>;

  return (
    <main>
      <h1>{user.name}</h1>
      <p>
        Email: <a href={`mailto:${user.email}`}>{user.email}</a>
      </p>
      <Link href="/orders">Orders</Link>
    </main>
  );
}
