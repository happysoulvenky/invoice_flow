import { InvoiceForm } from "@/components/invoice-form";

export default function Home() {
  return (
    <div className="bg-background">
      <main className="min-h-screen p-4 sm:p-8">
        <div className="max-w-5xl mx-auto">
          <header className="mb-8 text-center">
            <h1 className="text-4xl font-headline font-bold text-foreground">
              InvoiceFlow
            </h1>
            <p className="text-muted-foreground mt-2">
              Create and manage your invoices with ease.
            </p>
          </header>
          <InvoiceForm />
        </div>
      </main>
    </div>
  );
}
