"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createSalesOrder } from "@/lib/zoho";

async function requireUserId() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Not authenticated");
  return session.user.id;
}

export async function getCart() {
  const session = await auth();
  if (!session?.user?.id) return { items: [], total: 0, count: 0 };

  const items = await prisma.cartItem.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "asc" },
  });

  const total = items.reduce((sum, item) => sum + item.rate * item.quantity, 0);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  return { items, total, count };
}

export async function addToCart(input: {
  itemId: string;
  groupId?: string;
  name: string;
  sku?: string;
  rate: number;
  unit?: string;
  imageUrl?: string;
  quantity?: number;
}) {
  const userId = await requireUserId();
  const quantity = input.quantity ?? 1;

  await prisma.cartItem.upsert({
    where: { userId_itemId: { userId, itemId: input.itemId } },
    update: { quantity: { increment: quantity } },
    create: {
      userId,
      itemId: input.itemId,
      groupId: input.groupId,
      name: input.name,
      sku: input.sku,
      rate: input.rate,
      unit: input.unit,
      imageUrl: input.imageUrl,
      quantity,
    },
  });

  revalidatePath("/", "layout");
}

export async function updateCartItemQuantity(cartItemId: string, quantity: number) {
  const userId = await requireUserId();

  if (quantity <= 0) {
    await prisma.cartItem.deleteMany({ where: { id: cartItemId, userId } });
  } else {
    await prisma.cartItem.updateMany({ where: { id: cartItemId, userId }, data: { quantity } });
  }

  revalidatePath("/", "layout");
}

export async function removeFromCart(cartItemId: string) {
  const userId = await requireUserId();
  await prisma.cartItem.deleteMany({ where: { id: cartItemId, userId } });
  revalidatePath("/", "layout");
}

export async function clearCart(userId: string) {
  await prisma.cartItem.deleteMany({ where: { userId } });
}

export async function placeOrder(notes?: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Not authenticated");

  const { items } = await getCart();
  if (items.length === 0) throw new Error("Your cart is empty");

  const salesOrder = await createSalesOrder({
    customerId: session.user.zohoContactId,
    lineItems: items.map((item) => ({
      item_id: item.itemId,
      quantity: item.quantity,
      rate: item.rate,
      name: item.name,
    })),
    notes,
  });

  await clearCart(session.user.id);
  revalidatePath("/", "layout");

  return salesOrder;
}
