import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"; // Tipos para configurar las columnas

// Tipos para configurar las columnas
export interface TableSkeletonColumn {
  key: string;
  label: string;
  width?: string | number;
  align?: "left" | "center" | "right";
  type?:
    | "text"
    | "number"
    | "avatar"
    | "badge"
    | "percentage"
    | "date"
    | "custom";
  skeletonWidth?: string | number;
  hasAvatar?: boolean;
  hasCrown?: boolean; // Para casos como ranking
}

export interface TableSkeletonProps {
  title?: string;
  description?: string;
  className?: string;
  rows?: number;
  columns: TableSkeletonColumn[];
  showHeader?: boolean;
  animated?: boolean;
  variant?: "default" | "compact" | "comfortable";
  avatarPosition?: number[]; // Posiciones donde mostrar avatares con corona
}

export const TableSkeleton = ({
  title,
  description,
  className,
  rows = 5,
  columns,
  showHeader = true,
  animated = true,
  variant = "default",
  avatarPosition = [0, 1, 2], // Por defecto, primeras 3 filas tienen corona
}: TableSkeletonProps) => {
  // Función para generar el contenido del skeleton según el tipo
  const renderSkeletonCell = (
    column: TableSkeletonColumn,
    rowIndex: number,
  ) => {
    const baseDelay = rowIndex * 150;
    const columnDelay = columns.indexOf(column) * 100;
    const totalDelay = baseDelay + columnDelay;

    const baseClasses = animated ? "animate-pulse" : "";
    const skeletonClasses = `bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded relative overflow-hidden ${baseClasses}`;

    switch (column.type) {
      case "avatar":
        return (
          <div className="flex items-center gap-3">
            <div className="relative size-10 shrink-0 rounded-full">
              {/* Avatar skeleton */}
              <div
                className={`h-10 w-10 rounded-full ${skeletonClasses}`}
                style={{ animationDelay: `${totalDelay}ms` }}
              >
                {animated && (
                  <div
                    className="animate-shimmer absolute inset-0 rounded-full bg-gradient-to-r from-transparent via-white/30 to-transparent"
                    style={{ animationDelay: `${totalDelay + 200}ms` }}
                  />
                )}
                {/* Simulación de cara */}
                <div className="absolute top-2 left-3 h-4 w-4 rounded-full bg-gray-300 opacity-60 dark:bg-gray-600" />
                <div className="absolute bottom-1 left-2 h-3 w-6 rounded-full bg-gray-300 opacity-60 dark:bg-gray-600" />
              </div>

              {/* Corona para ranking */}
              {column.hasCrown && avatarPosition.includes(rowIndex) && (
                <div
                  className={`absolute -top-1 -right-1 h-4 w-4 rounded-full ${baseClasses} relative overflow-hidden`}
                  style={{
                    background:
                      rowIndex === 0
                        ? "#FFD700"
                        : rowIndex === 1
                          ? "#C0C0C0"
                          : "#CD7F32",
                    opacity: 0.8,
                    animationDelay: `${totalDelay + 500}ms`,
                  }}
                >
                  {animated && (
                    <div
                      className="animate-shimmer absolute inset-0 rounded-full bg-gradient-to-r from-transparent via-white/40 to-transparent"
                      style={{ animationDelay: `${totalDelay + 700}ms` }}
                    />
                  )}
                </div>
              )}
            </div>

            {/* Texto junto al avatar */}
            <div className="min-w-0 flex-1">
              <div
                className={`h-4 ${skeletonClasses} mb-1`}
                style={{
                  width: `${Math.random() * 30 + 60}%`,
                  animationDelay: `${totalDelay + 100}ms`,
                }}
              >
                {animated && (
                  <div
                    className="animate-shimmer absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                    style={{ animationDelay: `${totalDelay + 300}ms` }}
                  />
                )}
              </div>
              <div
                className={`h-3 rounded bg-gray-200 dark:bg-gray-700 ${baseClasses}`}
                style={{
                  width: "80px",
                  animationDelay: `${totalDelay + 200}ms`,
                }}
              />
            </div>
          </div>
        );

      case "number":
        return (
          <div
            className={`h-4 ${skeletonClasses} mx-auto`}
            style={{
              width: column.skeletonWidth || "30px",
              animationDelay: `${totalDelay}ms`,
            }}
          >
            {animated && (
              <div
                className="animate-shimmer absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                style={{ animationDelay: `${totalDelay + 200}ms` }}
              />
            )}
          </div>
        );

      case "percentage":
        return (
          <div
            className={`h-4 rounded bg-gradient-to-r from-blue-200 to-blue-300 dark:from-blue-800 dark:to-blue-700 ${baseClasses} relative overflow-hidden`}
            style={{
              width: column.skeletonWidth || "50px",
              animationDelay: `${totalDelay}ms`,
            }}
          >
            {animated && (
              <div
                className="animate-shimmer absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                style={{ animationDelay: `${totalDelay + 300}ms` }}
              />
            )}
          </div>
        );

      case "badge":
        return (
          <div
            className={`h-6 rounded-full bg-gradient-to-r from-green-200 to-green-300 dark:from-green-800 dark:to-green-700 ${baseClasses} relative overflow-hidden`}
            style={{
              width: column.skeletonWidth || "80px",
              animationDelay: `${totalDelay}ms`,
            }}
          >
            {animated && (
              <div
                className="animate-shimmer absolute inset-0 rounded-full bg-gradient-to-r from-transparent via-white/30 to-transparent"
                style={{ animationDelay: `${totalDelay + 250}ms` }}
              />
            )}
          </div>
        );

      case "date":
        return (
          <div
            className={`h-4 ${skeletonClasses}`}
            style={{
              width: column.skeletonWidth || "90px",
              animationDelay: `${totalDelay}ms`,
            }}
          >
            {animated && (
              <div
                className="animate-shimmer absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                style={{ animationDelay: `${totalDelay + 200}ms` }}
              />
            )}
          </div>
        );

      default: // 'text'
        return (
          <div
            className={`h-4 ${skeletonClasses}`}
            style={{
              width: column.skeletonWidth || `${Math.random() * 40 + 40}%`,
              animationDelay: `${totalDelay}ms`,
            }}
          >
            {animated && (
              <div
                className="animate-shimmer absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                style={{ animationDelay: `${totalDelay + 200}ms` }}
              />
            )}
          </div>
        );
    }
  };

  const getVariantClasses = () => {
    switch (variant) {
      case "compact":
        return "py-1.5";
      case "comfortable":
        return "py-4";
      default:
        return "py-2.5";
    }
  };

  const Content = () => (
    <div className="custom-scrollbar -mx-6 overflow-x-auto">
      <table className="w-full whitespace-nowrap">
        {/* Header */}
        {showHeader && (
          <thead className="bg-pp-bg-alt ltr:text-left rtl:text-right">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={`dark:border-zink-500 border-pp-bg border-y px-3.5 py-2.5 font-semibold first:pl-5 last:pr-5 ${
                    column.align === "center"
                      ? "text-center"
                      : column.align === "right"
                        ? "text-right"
                        : "text-left"
                  }`}
                  style={{ width: column.width }}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
        )}

        {/* Body */}
        <tbody>
          {Array.from({ length: rows }).map((_, rowIndex) => (
            <tr
              key={rowIndex}
              className="group transition-colors hover:bg-gray-50/50 dark:hover:bg-gray-800/50"
              style={
                animated
                  ? {
                      animation: `fadeInUp 0.5s ease-out ${rowIndex * 100}ms both`,
                    }
                  : undefined
              }
            >
              {columns.map((column) => (
                <td
                  key={`${rowIndex}-${column.key}`}
                  className={`dark:border-zink-500 border-pp-bg-alt border-y px-3.5 first:pl-5 last:pr-5 ${getVariantClasses()} ${
                    column.align === "center"
                      ? "text-center"
                      : column.align === "right"
                        ? "text-right"
                        : ""
                  }`}
                >
                  {renderSkeletonCell(column, rowIndex)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Indicador de progreso */}
      {animated && (
        <div className="mt-4 flex justify-center">
          <div className="flex space-x-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-2 w-2 animate-bounce rounded-full bg-gray-300 dark:bg-gray-600"
                style={{
                  animationDelay: `${i * 0.3}s`,
                  animationDuration: "1.5s",
                }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );

  // Si tiene título y descripción, renderizar con Card
  if (title || description) {
    return (
      <Card className={className}>
        {(title || description) && (
          <CardHeader>
            {title && (
              <CardTitle className="relative">
                {title}
                {animated && (
                  <div className="absolute top-1 right-0">
                    <div className="flex space-x-1">
                      <div
                        className="h-1 w-1 animate-bounce rounded-full bg-gray-400"
                        style={{ animationDelay: "0s" }}
                      />
                      <div
                        className="h-1 w-1 animate-bounce rounded-full bg-gray-400"
                        style={{ animationDelay: "0.2s" }}
                      />
                      <div
                        className="h-1 w-1 animate-bounce rounded-full bg-gray-400"
                        style={{ animationDelay: "0.4s" }}
                      />
                    </div>
                  </div>
                )}
              </CardTitle>
            )}
            {description && <CardDescription>{description}</CardDescription>}
          </CardHeader>
        )}
        <CardContent>
          <Content />
        </CardContent>
      </Card>
    );
  }

  // Si no tiene título, renderizar solo el contenido
  return (
    <div className={className}>
      <Content />
    </div>
  );
};
