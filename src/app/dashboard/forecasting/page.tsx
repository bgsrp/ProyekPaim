import { ForecastingCard } from "@/components/dashboard/forecasting-card";
import { mockDrugs } from "@/lib/data";

export default function ForecastingPage() {
    return (
        <div className="space-y-4">
            <h1 className="text-3xl font-bold tracking-tight">Peramalan</h1>
            <ForecastingCard drugs={mockDrugs} />
        </div>
    )
}
