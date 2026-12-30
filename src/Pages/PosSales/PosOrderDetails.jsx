import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, FileText, Loader2, Receipt } from "lucide-react";
import { toast } from "sonner";
import api from "@/api/axios";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageShell, SimpleTable, Stats, errorMessage, usePosQuery, usePosText } from "./shared";

export default function PosOrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { p, label, money, dateTime, name, isRTL, language } = usePosText();
  const query = usePosQuery(`/api/restaurant/pos/orders/${id}`);
  const order = query.data?.data;
  const [pdfUrl, setPdfUrl] = useState("");
  const [loadingPdf, setLoadingPdf] = useState(false);

  useEffect(() => () => { if (pdfUrl) URL.revokeObjectURL(pdfUrl); }, [pdfUrl]);

  const openInvoice = async () => {
    setLoadingPdf(true);
    try {
      const response = await api.get(`/api/restaurant/pos/orders/${id}/invoice`, {
        params: { lang: language },
        responseType: "blob",
      });
      setPdfUrl(URL.createObjectURL(new Blob([response.data], { type: "application/pdf" })));
    } catch (error) {
      toast.error(errorMessage(error) || p("loadError"));
    } finally {
      setLoadingPdf(false);
    }
  };

  const Back = isRTL ? ArrowRight : ArrowLeft;
  // Items and amounts come from the POS Order object; show whatever of it is there
  const items = order?.items || order?.orderItems || [];
  const amounts = ["subtotal", "discountAmount", "taxAmount", "serviceFee", "deliveryFee", "totalAmount"]
    .filter((key) => order?.[key] != null);

  return (
    <PageShell title={`${p("orderDetails")} ${order?.orderNumber || ""}`} icon={Receipt} query={query}>
      <div className="flex flex-wrap justify-between gap-2">
        <Button type="button" variant="outline" className="gap-2" onClick={() => navigate("/pos/orders")}>
          <Back className="h-4 w-4" />
          {p("orders")}
        </Button>
        <Button type="button" className="gap-2" onClick={openInvoice} disabled={loadingPdf || !order}>
          {loadingPdf ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
          {p("invoice")}
        </Button>
      </div>

      {order && (
        <>
          <Stats
            items={[
              [p("number"), order.dailyOrderNumber],
              [p("status"), label(order.status)],
              [p("orderType"), label(order.orderType)],
              [p("payment"), label(order.paymentStatus)],
              [p("branch"), name(order.branch)],
              [p("cashier"), order.cashier?.name],
              [p("pos"), order.cashPoint?.name],
              order.platform && [p("platform"), order.platform.groupName || order.platform.name],
              order.tableNumber && [p("table"), order.tableNumber, order.guests ? `${p("guests")}: ${order.guests}` : ""],
              order.customerName && [p("customer"), order.customerName, order.customerPhone],
              [p("date"), dateTime(order.createdAt)],
            ]}
          />
          <SimpleTable
            title={p("items")}
            rows={items}
            columns={[
              [p("product"), (item) => name({
                name: item.foodName || item.name || item.food?.name,
                nameAr: item.foodNameAr || item.nameAr || item.food?.nameAr,
              })],
              [p("quantity"), (item) => item.quantity],
              [p("price"), (item) => money(item.unitPrice ?? item.price ?? item.basePrice)],
              [p("total"), (item) => money(item.totalPrice ?? item.total)],
            ]}
          />
          <Stats items={amounts.map((key) => [p(key), money(order[key])])} />
        </>
      )}

      <Dialog open={!!pdfUrl} onOpenChange={(open) => !open && setPdfUrl("")}>
        <DialogContent className="h-[90vh] w-[95vw] max-w-3xl grid-rows-[auto_1fr] sm:max-w-3xl">
          <DialogHeader><DialogTitle>{p("invoice")}</DialogTitle></DialogHeader>
          <iframe title={p("invoice")} src={pdfUrl} className="h-full w-full rounded-lg border" />
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}
