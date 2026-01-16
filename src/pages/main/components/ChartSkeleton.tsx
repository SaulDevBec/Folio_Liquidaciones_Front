import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface ChartSkeletonProps {
  title: string;
  description: string;
  className?: string;
}

export const ChartSkeleton = ({
  title,
  description,
  className,
}: ChartSkeletonProps) => {
  const barHeights = [60, 80, 45, 90, 70, 55, 85, 40, 75, 65];

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex min-h-[400px] w-full flex-col justify-end p-4 lg:max-h-[400px]">
          <div className="relative mb-4 flex h-full items-end justify-between gap-2">
            {barHeights.map((height, index) => (
              <div
                key={index}
                className="relative flex-1 animate-pulse"
                style={{
                  animationDelay: `${index * 100}ms`,
                  animationDuration: "2s",
                }}
              >
                <div
                  className="relative w-full overflow-hidden rounded-t-[4px] bg-gradient-to-t from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600"
                  style={{ height: `${height}%` }}
                >
                  <div
                    className="animate-shimmer absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                    style={{
                      animation: "shimmer 2s infinite",
                      animationDelay: `${index * 200}ms`,
                    }}
                  />
                </div>

                <div className="mt-2 h-3 w-full animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
              </div>
            ))}
          </div>
          <div className="h-px w-full animate-pulse bg-gray-200 dark:bg-gray-700" />
        </div>
      </CardContent>
    </Card>
  );
};
