"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { createClient } from "@/lib/supabase/client";
import { Brand } from "@/components/shared/Brand";

const ROLES = [
  { value: "student", label: "Student", sample: "student.red@demo.edu", sampleLabel: "sample student" },
  { value: "faculty", label: "Faculty", sample: "faculty1@demo.edu", sampleLabel: "sample mentor" },
  { value: "admin", label: "Admin", sample: "admin@demo.edu", sampleLabel: "sample admin" },
] as const;

type Role = (typeof ROLES)[number]["value"];

// demo accounts share one password; without it the sample buttons are hidden
const DEMO_PASSWORD = process.env.NEXT_PUBLIC_DEMO_PASSWORD;

export default function LoginPage() {
  const [role, setRole] = useState<Role>("student");
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function signIn(userEmail: string, userPassword: string, expectedRole: Role) {
    if (busy) return;
    setBusy(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({ email: userEmail.trim(), password: userPassword });
      if (error) {
        toast.error("We couldn’t sign you in. Check your details and try again.");
        return;
      }
      const actualRole = data.user.app_metadata.role as string | undefined;
      if (actualRole !== expectedRole) {
        await supabase.auth.signOut();
        toast.error(`This account is not registered as ${expectedRole}. Choose the matching role and try again.`);
        return;
      }
      // full page load: the server verifies the new session and sends the person to their own home
      window.location.assign("/");
    } catch {
      toast.error("Sign-in is unavailable right now. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void signIn(email, password, role);
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#f6f7f4] px-4 py-10 text-slate-950 sm:px-6">
      <Brand className="mb-6" />

      <section className="w-full max-w-[420px] rounded-xl border border-[#e0e6e1] bg-white p-5 shadow-[0_18px_50px_-38px_rgba(23,40,36,.4)] sm:p-8" aria-labelledby="login-heading">
        <div className="text-center">
          <h1 id="login-heading" className="text-[23px] font-semibold tracking-[-.04em] text-[#172824]">Sign in</h1>
          <p className="mt-1.5 text-sm text-slate-500">Use your campus account to continue.</p>
        </div>

        <Tabs value={role} onValueChange={(value) => setRole(value as Role)} className="mt-6">
          <TabsList className="grid h-12 w-full grid-cols-3 rounded-md bg-[#f1f4f1] p-1">
            {ROLES.map((item) => (
              <TabsTrigger key={item.value} value={item.value} className="h-10 rounded text-xs font-medium text-slate-600 data-[state=active]:bg-white data-[state=active]:text-[#154e49] data-[state=active]:shadow-sm">
                {item.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {ROLES.map((item) => (
            <TabsContent key={item.value} value={item.value} className="mt-5">
              <form className="space-y-4" onSubmit={submit}>
                <div className="space-y-1.5">
                  <label htmlFor="login-email" className="text-xs font-medium text-slate-700">Email</label>
                  <Input id="login-email" type="email" autoComplete="username" placeholder="name@college.edu" value={email} onChange={(event) => setEmail(event.target.value)} required disabled={busy} className="h-11 border-slate-300 bg-white text-sm placeholder:text-slate-400 focus-visible:ring-[#286a62]" />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="login-password" className="text-xs font-medium text-slate-700">Password</label>
                  <Input id="login-password" type="password" autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(event) => setPassword(event.target.value)} required disabled={busy} className="h-11 border-slate-300 bg-white text-sm placeholder:text-slate-400 focus-visible:ring-[#286a62]" />
                </div>
                <div className="flex items-center gap-2">
                  <Button type="submit" className="h-11 min-w-0 flex-1 bg-[#154e49] text-sm font-semibold text-white hover:bg-[#103e3a]" disabled={busy || !email.trim() || !password}>
                    {busy ? "Signing in…" : "Continue"}{!busy && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
                  </Button>
                </div>
              </form>
              {DEMO_PASSWORD && (
                <>
                  <div className="my-4 flex items-center gap-3 text-[11px] uppercase tracking-wide text-slate-400">
                    <span className="h-px flex-1 bg-slate-200" />or<span className="h-px flex-1 bg-slate-200" />
                  </div>
                  <Button type="button" variant="outline" className="h-11 w-full border-[#cfe0da] text-sm font-medium text-[#154e49] hover:bg-[#f1f7f5]" disabled={busy} onClick={() => void signIn(item.sample, DEMO_PASSWORD, item.value)}>
                    {busy ? "Signing in…" : `Continue as ${item.sampleLabel}`}
                  </Button>
                  <p className="mt-2 text-center text-[11px] text-slate-400">One click, no password needed ({item.sample})</p>
                </>
              )}
            </TabsContent>
          ))}
        </Tabs>

      </section>

      <p className="mt-5 text-center text-xs text-slate-500"><Link href="/" className="text-slate-600 underline decoration-slate-300 underline-offset-4 hover:text-[#154e49]">Back to Elevra</Link></p>
    </main>
  );
}
