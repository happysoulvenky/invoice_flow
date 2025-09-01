
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import type { Invoice } from "@/lib/validators";
import { Download, Send, Loader2 } from "lucide-react";
import { useRef, useState } from "react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";


interface InvoicePreviewProps {
  invoice: Invoice;
  onClose: (() => void) | null;
}

export function InvoicePreview({ invoice, onClose }: InvoicePreviewProps) {
  const { toast } = useToast();
  const invoicePreviewRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const subtotal = invoice.items.reduce((acc, item) => acc + item.quantity * item.price, 0);
  const discountRate = (invoice.discount || 0) / 100;
  const discountAmount = subtotal * discountRate;
  const subtotalAfterDiscount = subtotal - discountAmount;
  const taxRate = (invoice.tax || 0) / 100;
  const tax = subtotalAfterDiscount * taxRate;
  const total = subtotalAfterDiscount + tax;

  const handleSend = () => {
    if (onClose) {
        toast({
        title: "Invoice Sent!",
        description: `Invoice ${invoice.invoiceNumber} has been sent to ${invoice.toName}.`,
        });
        onClose();
    }
  };
  
  const handleDownloadPdf = async () => {
    const element = invoicePreviewRef.current;
    if (!element) return;

    setIsDownloading(true);

    try {
      const canvas = await html2canvas(element, {
        scale: 2, 
        useCORS: true,
        backgroundColor: null,
      });
      const imgData = canvas.toDataURL('image/jpeg', 0.7); // Use JPEG with quality 0.7
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'pt',
        format: 'a4'
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const canvasWidth = canvas.width;
      const canvasHeight = canvas.height;
      const ratio = canvasWidth / pdfWidth;
      const finalHeight = canvasHeight / ratio;

      if (finalHeight > pdfHeight) {
        // Not handling multi-page for this simple case
        console.warn("PDF content is taller than one page. Some content might be cut off.");
      }

      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, finalHeight);
      pdf.save(`invoice-${invoice.invoiceNumber}.pdf`);

    } catch (error) {
      console.error("Error generating PDF:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to generate PDF. Please try again.",
      })
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="bg-card text-card-foreground rounded-lg">
      <div id="invoice-preview" ref={invoicePreviewRef}>
        <Card className="w-full max-w-4xl mx-auto my-0 shadow-lg border-2 border-primary/20 print:shadow-none print:border-none print:my-0">
          <CardHeader className="bg-primary/5 p-6 md:p-8">
            <div className="flex justify-between items-start flex-wrap gap-4">
              <div>
                <h1 className="text-4xl font-bold text-foreground">INVOICE</h1>
                <p className="text-muted-foreground mt-1"># {invoice.invoiceNumber}</p>
              </div>
              <div className="text-left sm:text-right">
                <h2 className="text-xl font-semibold text-foreground">{invoice.fromName}</h2>
                <div className="text-muted-foreground text-sm">
                  {invoice.fromAddress.split('\n').map((line, i) => <span key={i}>{line}<br/></span>)}
                  {invoice.fromEmail && <span>{invoice.fromEmail}<br/></span>}
                  {invoice.fromContact && <span>{invoice.fromContact}<br/></span>}
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6 md:p-8">
            <div className="grid md:grid-cols-2 gap-8 mb-8">
              <div>
                <h3 className="font-semibold mb-2 text-muted-foreground">BILL TO</h3>
                <p className="font-bold text-lg text-foreground">{invoice.toName}</p>
                 <div className="text-muted-foreground text-sm">
                   {invoice.toAddress.split('\n').map((line, i) => <span key={i}>{line}<br/></span>)}
                   {invoice.toEmail && <span>{invoice.toEmail}<br/></span>}
                   {invoice.toContact && <span>{invoice.toContact}<br/></span>}
                 </div>
              </div>
              <div className="text-left md:text-right space-y-1">
                <div>
                  <span className="font-semibold text-muted-foreground">Invoice Date: </span>
                  <span className="font-medium text-foreground">{invoice.invoiceDate.toLocaleDateString()}</span>
                </div>
                <div>
                  <span className="font-semibold text-muted-foreground">Due Date: </span>
                  <span className="font-medium text-foreground">{invoice.dueDate.toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-primary/5">
                  <TableRow>
                    <TableHead className="w-[50%]">Description</TableHead>
                    <TableHead className="text-right">Quantity</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoice.items.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium text-foreground">{item.description}</TableCell>
                      <TableCell className="text-right text-muted-foreground">{item.quantity}</TableCell>
                      <TableCell className="text-right text-muted-foreground">₹{item.price.toFixed(2)}</TableCell>
                      <TableCell className="text-right font-semibold text-foreground">₹{(item.quantity * item.price).toFixed(2)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="flex justify-end mt-6">
              <div className="w-full max-w-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium text-foreground">₹{subtotal.toFixed(2)}</span>
                </div>
                {invoice.discount > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Discount ({(invoice.discount || 0).toFixed(2)}%)</span>
                    <span className="font-medium text-destructive">-₹{discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tax ({(invoice.tax || 0).toFixed(2)}%)</span>
                  <span className="font-medium text-foreground">₹{tax.toFixed(2)}</span>
                </div>
                <Separator className="my-2"/>
                <div className="flex justify-between font-bold text-lg text-foreground">
                  <span>Total</span>
                  <span>₹{total.toFixed(2)}</span>
                </div>
              </div>
            </div>
            
            {invoice.notes && (
              <div className="mt-8 pt-6 border-t">
                <h3 className="font-semibold mb-2 text-muted-foreground">Notes</h3>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{invoice.notes}</p>
              </div>
            )}

          </CardContent>
        </Card>
      </div>
      {onClose !== null && (
        <CardFooter className="no-print p-6 border-t bg-primary/5 flex justify-end gap-2 rounded-b-lg">
            <Button variant="outline" onClick={handleDownloadPdf} disabled={isDownloading}>
                {isDownloading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <Download className="mr-2 h-4 w-4" />
                )}
                Download PDF
            </Button>
            <Button onClick={handleSend} className="bg-accent text-accent-foreground hover:bg-accent/90"><Send className="mr-2 h-4 w-4" /> Send Invoice</Button>
        </CardFooter>
      )}
    </div>
  );
}
