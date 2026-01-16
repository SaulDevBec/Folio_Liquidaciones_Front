import {Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle} from "@/components/ui/empty";
import {Spinner} from "@/components/ui/spinner.tsx";

export const LoadingSkeleton = () => {

    return (
        <Empty className="w-full">
            <EmptyHeader>
                <EmptyMedia variant="icon">
                    <Spinner/>
                </EmptyMedia>
                <EmptyTitle>Procesando tu solicitud</EmptyTitle>
                <EmptyDescription>
                    Por favor espera mientras se procesa tu solicitud. No actualices el navegador.
                </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>

            </EmptyContent>
        </Empty>
    )
}