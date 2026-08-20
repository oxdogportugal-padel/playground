import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createCustomerContact, findContactByEmail } from "@/lib/zoho";

export const registerSchema = z.object({
  companyName: z.string().min(2, "Company name is required"),
  contactName: z.string().min(2, "Your name is required"),
  email: z.string().email("Enter a valid email"),
  phone: z.string().optional(),
  vatNumber: z.string().optional(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export class RegistrationError extends Error {}

export async function registerUser(input: RegisterInput) {
  const normalizedEmail = input.email.toLowerCase();

  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (existing) {
    throw new RegistrationError("An account with this email already exists");
  }

  let contact = await findContactByEmail(normalizedEmail);
  if (!contact) {
    contact = await createCustomerContact({
      companyName: input.companyName,
      contactName: input.contactName,
      email: normalizedEmail,
      phone: input.phone,
    });
  }

  const passwordHash = await bcrypt.hash(input.password, 12);

  return prisma.user.create({
    data: {
      email: normalizedEmail,
      passwordHash,
      contactName: input.contactName,
      companyName: input.companyName,
      phone: input.phone,
      vatNumber: input.vatNumber,
      zohoContactId: contact.contact_id,
    },
  });
}
