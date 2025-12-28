'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useFirebase } from '@/firebase';
import Link from 'next/link';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { User, Users } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { auth, user, isUserLoading } = useFirebase();

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push('/dashboard');
    }
  }, [user, isUserLoading, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      // Listener onAuthStateChanged akan menangani pengalihan
    } catch (err: any) {
      let friendlyMessage = 'Gagal masuk. Silakan coba lagi.';
      switch (err.code) {
        case 'auth/user-not-found':
        case 'auth/wrong-password':
        case 'auth/invalid-credential':
          friendlyMessage = 'Email atau kata sandi salah.';
          break;
        case 'auth/invalid-email':
          friendlyMessage = 'Format email tidak valid.';
          break;
      }
      setError(friendlyMessage);
    } finally {
        setLoading(false);
    }
  };

  const handleDemoLogin = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  }

  if (isUserLoading || user) {
      return (
          <div className="flex h-screen items-center justify-center">
              <p>Memuat...</p>
          </div>
      )
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm mb-6">
        <CardHeader>
          <CardTitle className="text-2xl">Masuk</CardTitle>
          <CardDescription>
            Masukkan email Anda di bawah untuk masuk ke akun Anda.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Kata Sandi</Label>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Memuat...' : 'Masuk'}
            </Button>
          </form>
          <div className="mt-4 text-center text-sm">
            Belum punya akun?{' '}
            <Link href="/signup" className="underline">
              Daftar
            </Link>
          </div>
        </CardContent>
      </Card>
      
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2"><Users className="h-5 w-5"/> Akun Demo</CardTitle>
          <CardDescription>Gunakan akun di bawah ini untuk mencoba berbagai peran. Kata sandi untuk semua akun adalah <span className="font-bold">password</span>.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
            <Alert>
                <User className="h-4 w-4" />
                <AlertTitle>Manager</AlertTitle>
                <AlertDescription className="flex justify-between items-center">
                    <span>manager@example.com</span>
                    <Button variant="ghost" size="sm" onClick={() => handleDemoLogin('manager@example.com', 'password')}>Gunakan</Button>
                </AlertDescription>
            </Alert>
            <Alert>
                <User className="h-4 w-4" />
                <AlertTitle>Staff</AlertTitle>
                <AlertDescription className="flex justify-between items-center">
                    <span>staff@example.com</span>
                    <Button variant="ghost" size="sm" onClick={() => handleDemoLogin('staff@example.com', 'password')}>Gunakan</Button>
                </AlertDescription>
            </Alert>
             <Alert>
                <User className="h-4 w-4" />
                <AlertTitle>Admin</AlertTitle>
                <AlertDescription className="flex justify-between items-center">
                    <span>admin@example.com</span>
                    <Button variant="ghost" size="sm" onClick={() => handleDemoLogin('admin@example.com', 'password')}>Gunakan</Button>
                </AlertDescription>
            </Alert>
            <p className="text-xs text-muted-foreground">Catatan: Jika akun demo belum ada, silakan <Link href="/signup" className="underline">daftar</Link> menggunakan email di atas terlebih dahulu.</p>
        </CardContent>
      </Card>

    </div>
  );
}
