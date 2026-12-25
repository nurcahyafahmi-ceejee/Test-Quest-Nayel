import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { Loader2, LogIn } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { resetDb } from "@/services";
import { APP_CONFIG } from "@/config/app";
import { MODULES } from "@/data/modules";
import { MOCK_CREDENTIALS } from "@/data/users";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const { user, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const from = (location.state as { from?: string } | null)?.from ?? "/";

  if (user) return <Navigate to={from} replace />;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const u = await signIn(username, password);
      toast.success(`Selamat datang, ${u.fullName}!`);
      navigate(from, { replace: true });
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-50 via-background to-pink-50 p-4">
      <div className="grid w-full max-w-4xl items-center gap-8 md:grid-cols-2">
        <div className="hidden md:block">
          <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-pink-500 text-3xl font-black text-white">
            ∑
          </span>
          <h1 className="text-4xl font-black tracking-tight">{APP_CONFIG.appName}</h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Latihan matematika 4 metode dunia, {APP_CONFIG.levelsPerModule} level × {APP_CONFIG.questionsPerLevel} soal per modul.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-2">
            {MODULES.map((m) => (
              <div key={m.id} className="flex items-center gap-2 rounded-xl bg-card p-3 text-sm font-bold shadow-sm">
                <span className="text-xl">{m.flag}</span> {m.name}
              </div>
            ))}
          </div>
        </div>

        <Card className="shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl">Masuk</CardTitle>
            <CardDescription>Akun dibuat oleh superadmin (orang tua/guru).</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  autoCapitalize="off"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <Button type="submit" size="lg" className="w-full" disabled={loading}>
                {loading ? <Loader2 className="animate-spin" /> : <LogIn />} Masuk
              </Button>
            </form>

            {import.meta.env.DEV && (
              <div className="mt-6 rounded-xl border border-dashed p-3">
                <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-muted-foreground">Akun demo (mode mock)</p>
                <div className="flex flex-wrap gap-1.5">
                  {MOCK_CREDENTIALS.map((c) => (
                    <Button
                      key={c.userId}
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setUsername(c.username);
                        setPassword(c.demoPassword);
                      }}
                    >
                      {c.username}
                    </Button>
                  ))}
                </div>
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  className="mt-1 h-auto px-0 text-xs text-muted-foreground"
                  onClick={() => {
                    resetDb();
                    toast.success("Data demo dikembalikan ke kondisi awal.");
                  }}
                >
                  Reset data demo
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
