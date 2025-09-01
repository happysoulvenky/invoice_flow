
import { z } from "zod";

export const invoiceItemSchema = z.object({
  description: z.string().min(1, "Description is required"),
  quantity: z.coerce.number().min(1, "Quantity must be at least 1"),
  price: z.coerce.number().min(0, "Price cannot be negative"),
});

export const invoiceSchema = z.object({
  fromName: z.string().min(1, "Your name/company is required"),
  fromAddress: z.string().min(1, "Your address is required"),
  fromEmail: z.string().email("Invalid email address").or(z.literal('')).optional(),
  fromContact: z.string().optional(),
  toName: z.string().min(1, "Client's name/company is required"),
  toAddress: z.string().min(1, "Client's address is required"),
  toEmail: z.string().email("Invalid email address").or(z.literal('')).optional(),
  toContact: z.string().optional(),
  invoiceNumber: z.string().min(1, "Invoice number is required"),
  invoiceDate: z.date({ required_error: "Invoice date is required" }),
  dueDate: z.date({ required_error: "Due date is required" }),
  items: z.array(invoiceItemSchema).min(1, "Please add at least one item."),
  tax: z.coerce.number().min(0, "Tax must be a positive number.").optional(),
  discount: z.coerce.number().min(0, "Discount must be a positive number.").optional(),
  notes: z.string().optional(),
});

export type Invoice = z.infer<typeof invoiceSchema>;
export type InvoiceItem = z.infer<typeof invoiceItemSchema>;
