import { ForecastingCard } from "@/components/dashboard/forecasting-card";
import { mockDrugs } from "@/lib/data";

export default function ForecastingPage() {
    return (
        <div>
            <ForecastingCard drugs={mockDrugs} />
        </div>
    )
}