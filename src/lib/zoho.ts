// Server-side client for the Zoho Inventory REST API.
// Uses a self-client OAuth refresh token so the app can call Zoho without
// a user ever going through an OAuth consent screen.

const REGION_DOMAINS: Record<string, string> = {
  com: "zoho.com",
  eu: "zoho.eu",
  in: "zoho.in",
  "com.au": "zoho.com.au",
  jp: "zoho.jp",
  "com.cn": "zoho.com.cn",
  ca: "zohocloud.ca",
};

function region() {
  return process.env.ZOHO_REGION || "eu";
}

function domain() {
  return REGION_DOMAINS[region()] || REGION_DOMAINS.eu;
}

function accountsBase() {
  return `https://accounts.${domain()}`;
}

function apiBase() {
  return `https://www.zohoapis.${domain()}/inventory/v1`;
}

function orgId() {
  return process.env.ZOHO_ORGANIZATION_ID || "";
}

let cachedToken: { accessToken: string; expiresAt: number } | null = null;

async function getAccessToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 30_000) {
    return cachedToken.accessToken;
  }

  const clientId = process.env.ZOHO_CLIENT_ID;
  const clientSecret = process.env.ZOHO_CLIENT_SECRET;
  const refreshToken = process.env.ZOHO_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error(
      "Zoho credentials are not configured. Set ZOHO_CLIENT_ID, ZOHO_CLIENT_SECRET, ZOHO_REFRESH_TOKEN."
    );
  }

  const params = new URLSearchParams({
    refresh_token: refreshToken,
    client_id: clientId,
    client_secret: clientSecret,
    grant_type: "refresh_token",
  });

  const res = await fetch(`${accountsBase()}/oauth/v2/token?${params.toString()}`, {
    method: "POST",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to refresh Zoho access token: ${res.status} ${text}`);
  }

  const data = (await res.json()) as { access_token: string; expires_in: number };
  cachedToken = {
    accessToken: data.access_token,
    expiresAt: Date.now() + data.expires_in * 1000,
  };
  return cachedToken.accessToken;
}

class ZohoApiError extends Error {
  status: number;
  code?: number;
  constructor(message: string, status: number, code?: number) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

type QueryParams = Record<string, string | number | boolean | undefined>;

async function zohoFetch<T>(
  path: string,
  { method = "GET", query, body }: { method?: string; query?: QueryParams; body?: unknown } = {}
): Promise<T> {
  const token = await getAccessToken();
  const url = new URL(`${apiBase()}${path}`);
  url.searchParams.set("organization_id", orgId());
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined) url.searchParams.set(key, String(value));
  }

  const res = await fetch(url.toString(), {
    method,
    headers: {
      Authorization: `Zoho-oauthtoken ${token}`,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });

  const json = await res.json().catch(() => null);

  if (!res.ok || (json && typeof json.code === "number" && json.code !== 0)) {
    const message = json?.message || `Zoho API request failed: ${res.status}`;
    throw new ZohoApiError(message, res.status, json?.code);
  }

  return json as T;
}

// ---------- Types ----------

export type ZohoVariantAttribute = {
  id: string;
  name: string;
  order: number;
  options: { id: string; name: string }[];
};

export type ZohoItem = {
  item_id: string;
  group_id?: string;
  group_name?: string;
  name: string;
  item_name?: string;
  sku: string;
  rate: number;
  unit?: string;
  description?: string;
  brand?: string;
  stock_on_hand?: number;
  available_stock?: number;
  status: string;
  image_document_id?: string;
  attribute_option_name1?: string;
  attribute_option_name2?: string;
  attribute_option_name3?: string;
  can_be_sold?: boolean;
};

export type ZohoItemGroup = {
  group_id: string;
  group_name: string;
  brand?: string;
  description?: string;
  unit?: string;
  status: string;
  attributes?: ZohoVariantAttribute[];
  items: ZohoItem[];
  image_document_id?: string;
};

export type ZohoContact = {
  contact_id: string;
  contact_name: string;
  company_name?: string;
  contact_persons?: { email: string; first_name?: string; last_name?: string }[];
};

// ---------- Catalog ----------

export async function listItemGroups(opts: { page?: number; searchText?: string } = {}) {
  const res = await zohoFetch<{
    item_groups: ZohoItemGroup[];
    page_context: { page: number; has_more_page: boolean };
  }>("/itemgroups", {
    query: {
      page: opts.page ?? 1,
      per_page: 50,
      search_text: opts.searchText,
    },
  });
  return res;
}

export async function getItemGroup(groupId: string) {
  const res = await zohoFetch<{ item_group: ZohoItemGroup }>(`/itemgroups/${groupId}`);
  return res.item_group;
}

export async function listItems(opts: { page?: number; searchText?: string } = {}) {
  // Includes both standalone items and every variant of grouped items.
  const res = await zohoFetch<{
    items: ZohoItem[];
    page_context: { page: number; has_more_page: boolean };
  }>("/items", {
    query: {
      page: opts.page ?? 1,
      per_page: 200,
      search_text: opts.searchText,
      filter_by: "Status.Active",
    },
  });
  return res;
}

export async function getItem(itemId: string) {
  const res = await zohoFetch<{ item: ZohoItem }>(`/items/${itemId}`);
  return res.item;
}

export async function fetchItemImage(itemId: string): Promise<{ body: ArrayBuffer; contentType: string } | null> {
  const token = await getAccessToken();
  const url = new URL(`${apiBase()}/items/${itemId}/image`);
  url.searchParams.set("organization_id", orgId());

  const res = await fetch(url.toString(), {
    headers: { Authorization: `Zoho-oauthtoken ${token}` },
    cache: "no-store",
  });

  if (!res.ok) return null;
  const contentType = res.headers.get("content-type") || "image/jpeg";
  const body = await res.arrayBuffer();
  return { body, contentType };
}

// ---------- Contacts (B2B customers) ----------

export async function findContactByEmail(email: string): Promise<ZohoContact | null> {
  const res = await zohoFetch<{ contacts: ZohoContact[] }>("/contacts", {
    query: { email, contact_type: "customer" },
  });
  return res.contacts[0] ?? null;
}

export async function createCustomerContact(input: {
  companyName: string;
  contactName: string;
  email: string;
  phone?: string;
}) {
  const res = await zohoFetch<{ contact: ZohoContact }>("/contacts", {
    method: "POST",
    body: {
      contact_name: input.companyName,
      company_name: input.companyName,
      contact_type: "customer",
      contact_persons: [
        {
          first_name: input.contactName,
          email: input.email,
          phone: input.phone,
          is_primary_contact: true,
        },
      ],
    },
  });
  return res.contact;
}

// ---------- Sales orders ----------

export type SalesOrderLineItem = {
  item_id: string;
  quantity: number;
  rate: number;
  name?: string;
};

export async function createSalesOrder(input: {
  customerId: string;
  lineItems: SalesOrderLineItem[];
  notes?: string;
}) {
  const res = await zohoFetch<{ salesorder: { salesorder_id: string; salesorder_number: string } }>(
    "/salesorders",
    {
      method: "POST",
      body: {
        customer_id: input.customerId,
        line_items: input.lineItems,
        notes: input.notes,
      },
    }
  );
  return res.salesorder;
}

export async function listSalesOrdersForCustomer(customerId: string, page = 1) {
  const res = await zohoFetch<{
    salesorders: {
      salesorder_id: string;
      salesorder_number: string;
      date: string;
      status: string;
      total: number;
      currency_symbol?: string;
    }[];
    page_context: { page: number; has_more_page: boolean };
  }>("/salesorders", {
    query: { customer_id: customerId, page, per_page: 25, sort_column: "date", sort_order: "D" },
  });
  return res;
}

export type ZohoSalesOrderDetail = {
  salesorder_id: string;
  salesorder_number: string;
  customer_id: string;
  date: string;
  status: string;
  sub_total: number;
  tax_total: number;
  total: number;
  notes?: string;
  shipment_date?: string;
  line_items: {
    line_item_id: string;
    item_id: string;
    name: string;
    quantity: number;
    rate: number;
    item_total: number;
  }[];
};

export async function getSalesOrder(salesOrderId: string) {
  const res = await zohoFetch<{ salesorder: ZohoSalesOrderDetail }>(`/salesorders/${salesOrderId}`);
  return res.salesorder;
}

export { ZohoApiError };
