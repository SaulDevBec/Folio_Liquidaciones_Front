import { useGetInvoiceDetails } from "@/hooks/invoiceQueries.ts";
import { useParams } from "react-router";
import { IncomeDetail } from "../components/IncomeDetail";
import { PaymentDetail } from "../components/PaymentDetail";
import { ExpenseDetail } from "@/pages/main/components/ExpenseDetail.tsx";
import { PayrollDetail } from "@/pages/main/components/PayrollDetail.tsx";
import { LoadingSkeleton } from "../components/LoadingSkeleton";

export const InvoiceDetail = () => {
  const { id } = useParams();

  const { data, isLoading } = useGetInvoiceDetails({
    env: "PRD",
    uuid: id!.toLowerCase(),
  });

  if (isLoading) return <LoadingSkeleton />;

  if (!data) {
    return <div>No se encontró la factura o hubo un error al cargar.</div>;
  }

  const getComponent = (tipoComprobante: string) => {
    switch (tipoComprobante) {
      case "I":
        return (
          <IncomeDetail
            invoiceData={data.data.comprobante!}
            conciliationData={data.data.conciliacionData!}
            sapMaterials={data.data.materialesSAP!}
            primeraConciliacionRecibidos={
              data.data.primeraConciliacionRecibidos!
            }
            segundaConciliacionRecibidos={
              data.data.segundaConciliacionRecibidos!
            }
          />
        );
      case "P":
        return (
          <PaymentDetail
            invoiceData={data.data.comprobante!}
            conciliationData={data.data.conciliacionData!}
            sapMaterials={data.data.materialesSAP!}
            primeraConciliacionRecibidos={
              data.data.primeraConciliacionRecibidos!
            }
            segundaConciliacionRecibidos={
              data.data.segundaConciliacionRecibidos!
            }
          />
        );
      case "E":
        return (
          <ExpenseDetail
            invoiceData={data.data.comprobante!}
            sapMaterials={data.data.materialesSAP!}
            conciliationData={data.data.conciliacionData!}
          />
        );
      case "N":
        return (
          <PayrollDetail
            invoiceData={data.data.comprobante!}
            sapMaterials={data.data.materialesSAP!}
            conciliationData={data.data.conciliacionData!}
            nomina={data.data.comprobante.complemento!.nomina!}
          />
        );
    }
  };

  return (
    <div className={"p-4"}>
      {getComponent(data.data.comprobante.tipoDeComprobante!)}
    </div>
  );
};
