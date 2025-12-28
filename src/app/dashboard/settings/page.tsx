import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SettingsPage() {
    return (
        <div className="space-y-4">
            <h1 className="text-3xl font-bold tracking-tight">Pengaturan</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Pengaturan Aplikasi</CardTitle>
                </CardHeader>
                <CardContent>
                    <p>Opsi pengaturan akan tersedia di sini.</p>
                </CardContent>
            </Card>
        </div>
    )
}
