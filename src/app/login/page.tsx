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
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { User, Users } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { PharmaInsightLogo } from '@/components/icons';


const demoAccounts = {
  'manager@example.com': 'manager',
  'staff@example.com': 'staff',
  'admin@example.com': 'admin',
};
const demoPassword = 'password';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { auth, firestore, user, isUserLoading } = useFirebase();
  const { toast } = useToast();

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
        const isDemo = Object.keys(demoAccounts).includes(email) && password === demoPassword;

        // Jika ini adalah akun demo dan tidak ditemukan, buat akun baru.
        if (isDemo && (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential')) {
            try {
                const role = demoAccounts[email as keyof typeof demoAccounts];
                const userCredential = await createUserWithEmailAndPassword(auth, email, password);
                const newUser = userCredential.user;

                const userDocRef = doc(firestore, 'users', newUser.uid);
                await setDoc(userDocRef, {
                    uid: newUser.uid,
                    email: newUser.email,
                    role: role,
                    createdAt: new Date().toISOString(),
                });

                toast({
                    title: `Akun demo ${role} dibuat!`,
                    description: "Anda akan diarahkan ke dasbor."
                });
                // Pengalihan akan ditangani oleh useEffect
                return; 
            } catch (signupErr: any) {
                setError('Gagal membuat akun demo. Silakan coba lagi.');
            }
        } else {
            // Menangani kesalahan login lainnya
            let friendlyMessage = 'Gagal masuk. Silakan coba lagi.';
            if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
                friendlyMessage = 'Email atau kata sandi salah.';
            } else if (err.code === 'auth/invalid-email') {
                friendlyMessage = 'Format email tidak valid.';
            }
            setError(friendlyMessage);
        }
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
    <div className="relative flex min-h-screen flex-col items-center justify-center p-4">
      <div className="absolute inset-0 bg-background/90 z-0"></div>
      <div className="relative z-10 flex flex-col items-center">

        <div className="mb-6 text-center">
            <h1 className="text-xl text-muted-foreground">Welcome to</h1>
            <div className='flex items-center gap-2'>
              <PharmaInsightLogo className="h-8 w-8 text-primary" />
              <h2 className="text-4xl font-bold tracking-tight text-primary">PharmaInsight</h2>
            </div>
        </div>
      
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
            <CardDescription>Gunakan akun di bawah ini untuk mencoba berbagai peran. Kata sandi untuk semua akun adalah <span className="font-bold">{demoPassword}</span>.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
              <Alert>
                  <User className="h-4 w-4" />
                  <AlertTitle>Manager</AlertTitle>
                  <AlertDescription className="flex justify-between items-center">
                      <span>manager@example.com</span>
                      <Button variant="ghost" size="sm" onClick={() => handleDemoLogin('manager@example.com', demoPassword)}>Gunakan</Button>
                  </AlertDescription>
              </Alert>
              <Alert>
                  <User className="h-4 w-4" />
                  <AlertTitle>Staff</AlertTitle>
                  <AlertDescription className="flex justify-between items-center">
                      <span>staff@example.com</span>
                      <Button variant="ghost" size-="sm" onClick={() => handleDemoLogin('staff@example.com', demoPassword)}>Gunakan</Button>
                  </AlertDescription>
              </Alert>
              <Alert>
                  <User className="h-4 w-4" />
                  <AlertTitle>Admin</AlertTitle>
                  <AlertDescription className="flex justify-between items-center">
                      <span>admin@example.com</span>
                      <Button variant="ghost" size="sm" onClick={() => handleDemoLogin('admin@example.com', demoPassword)}>Gunakan</Button>
                  </AlertDescription>
              </Alert>
          </CardContent>
        </Card>
      </div>

    </div>
  );
}
