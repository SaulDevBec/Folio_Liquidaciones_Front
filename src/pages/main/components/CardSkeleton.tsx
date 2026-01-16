import { Card, CardContent } from "@/components/ui/card";
import { SquareUser } from "lucide-react";

interface CardSkeletonProps {
  className?: string;
  icon?: React.ReactNode;
}

export const CardSkeleton = ({
  className,
  icon = (
    <SquareUser size={36} className="stroke-gray-400 dark:stroke-gray-500" />
  ),
}: CardSkeletonProps) => {
  return (
    <Card className={className}>
      <CardContent>
        <div className="flex items-center justify-between">
          <div className="flex-1">
            {/* Título skeleton */}
            <div className="mb-3 h-4 w-3/4 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />

            {/* Número principal skeleton */}
            <div className="my-2 py-1">
              <div className="relative h-8 w-20 animate-pulse overflow-hidden rounded bg-gray-300 dark:bg-gray-600">
                {/* Efecto shimmer para el número */}
                <div
                  className="animate-shimmer absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                  style={{
                    animation: "shimmer 2s infinite",
                    animationDelay: "0.5s",
                  }}
                />
              </div>
            </div>

            {/* Fecha skeleton */}
            <div className="flex items-center">
              <div className="h-3 w-32 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
            </div>
          </div>

          {/* Icono skeleton */}
          <div>
            <div className="relative animate-pulse overflow-hidden rounded-full bg-gray-200 p-4 dark:bg-gray-700">
              {/* Efecto shimmer para el icono */}
              <div
                className="animate-shimmer absolute inset-0 rounded-full bg-gradient-to-r from-transparent via-white/10 to-transparent"
                style={{
                  animation: "shimmer 2.5s infinite",
                  animationDelay: "1s",
                }}
              />
              <div className="h-9 w-9 rounded bg-gray-300 opacity-50 dark:bg-gray-600">
                {/* Placeholder para el icono */}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
