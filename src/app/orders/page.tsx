import { api, type Schemas } from "@/lib/api/client";

export const dynamic = "force-dynamic";

// Reads id and total_cents only. Removing `status` in the backend is a breaking
// API change, but this page still compiles, and the check proves it.
function formatTotal(order: Schemas["Order"]): string {
  return `$${(order.total_cents / 100).toFixed(2)}`;
}

export default async function OrdersPage() {
  const { data: orders } = await api.GET("/orders");

  return (
    <main>
      <h1>Orders</h1>
      <ul>
        {(orders ?? []).map((order) => (
          <li key={order.id}>
            #{order.id}: {formatTotal(order)}
          </li>
        ))}
      </ul>
    </main>
  );
}
