"use server";

import { redirect } from "next/navigation";
import { placeOrder } from "@/lib/cart";
import { ZohoApiError } from "@/lib/zoho";

export async function checkout(_prevState: string | undefined, formData: FormData) {
  const notes = (formData.get("notes") as string) || undefined;
  let salesOrderId: string;

  try {
    const salesOrder = await placeOrder(notes);
    salesOrderId = salesOrder.salesorder_id;
  } catch (error) {
    if (error instanceof ZohoApiError) {
      return `Order could not be placed: ${error.message}`;
    }
    if (error instanceof Error) return error.message;
    return "Order could not be placed. Please try again.";
  }

  redirect(`/orders/${salesOrderId}?placed=1`);
}
