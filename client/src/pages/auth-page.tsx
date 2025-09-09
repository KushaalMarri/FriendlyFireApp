import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Flame, Trophy, Users, Target } from "lucide-react";

export default function AuthPage() {
  const { user, loginMutation, registerMutation } = useAuth();
  const [, setLocation] = useLocation();
  const [loginData, setLoginData] = useState({ username: "", password: "" });
  const [registerData, setRegisterData] = useState({
    username: "",
    password: "",
    displayName: "",
    email: "",
  });

  // Redirect if already authenticated
  if (user) {
    setLocation("/");
    return null;
  }

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate(loginData);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    registerMutation.mutate(registerData);
  };

  return (
    <div className="min-h-screen bg-background overflow-hidden">
      {/* Beautiful gradient background */}
      <div className="fixed inset-0 bg-gradient-to-br from-background via-muted to-accent opacity-80 -z-10"></div>
      
      {/* Floating geometric shapes */}
      <div className="fixed top-20 left-10 w-32 h-32 bg-chart-3 rounded-full opacity-10 blur-xl -z-10"></div>
      <div className="fixed bottom-20 right-10 w-48 h-48 bg-chart-1 rounded-full opacity-10 blur-xl -z-10"></div>
      <div className="fixed top-1/2 left-1/2 w-24 h-24 bg-chart-2 rounded-full opacity-10 blur-xl -z-10"></div>

      <div className="grid grid-cols-1 lg:grid-cols-2 min-h-screen">
        {/* Left Column - Auth Forms */}
        <div className="flex items-center justify-center p-8">
          <div className="w-full max-w-md space-y-8">
            <div className="text-center">
              <div className="flex items-center justify-center space-x-2 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-chart-1 to-chart-2 rounded-2xl flex items-center justify-center">
                  <Flame className="w-7 h-7 text-white" />
                </div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-chart-1 to-chart-2 bg-clip-text text-transparent font-serif">
                  FriendlyFire
                </h1>
              </div>
              <p className="text-muted-foreground">
                Join the ultimate social competition platform
              </p>
            </div>

            <Tabs defaultValue="login" className="glass-card rounded-3xl p-8">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="login" data-testid="tab-login">Login</TabsTrigger>
                <TabsTrigger value="register" data-testid="tab-register">Register</TabsTrigger>
              </TabsList>

              <TabsContent value="login">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <Label htmlFor="login-username">Username</Label>
                    <Input
                      id="login-username"
                      type="text"
                      value={loginData.username}
                      onChange={(e) => setLoginData({ ...loginData, username: e.target.value })}
                      required
                      data-testid="input-login-username"
                    />
                  </div>
                  <div>
                    <Label htmlFor="login-password">Password</Label>
                    <Input
                      id="login-password"
                      type="password"
                      value={loginData.password}
                      onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                      required
                      data-testid="input-login-password"
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full floating-action text-white"
                    disabled={loginMutation.isPending}
                    data-testid="button-login"
                  >
                    {loginMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Signing in...
                      </>
                    ) : (
                      "Sign In"
                    )}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="register">
                <form onSubmit={handleRegister} className="space-y-4">
                  <div>
                    <Label htmlFor="register-displayName">Display Name</Label>
                    <Input
                      id="register-displayName"
                      type="text"
                      value={registerData.displayName}
                      onChange={(e) => setRegisterData({ ...registerData, displayName: e.target.value })}
                      required
                      data-testid="input-register-displayname"
                    />
                  </div>
                  <div>
                    <Label htmlFor="register-username">Username</Label>
                    <Input
                      id="register-username"
                      type="text"
                      value={registerData.username}
                      onChange={(e) => setRegisterData({ ...registerData, username: e.target.value })}
                      required
                      data-testid="input-register-username"
                    />
                  </div>
                  <div>
                    <Label htmlFor="register-email">Email</Label>
                    <Input
                      id="register-email"
                      type="email"
                      value={registerData.email}
                      onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                      required
                      data-testid="input-register-email"
                    />
                  </div>
                  <div>
                    <Label htmlFor="register-password">Password</Label>
                    <Input
                      id="register-password"
                      type="password"
                      value={registerData.password}
                      onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                      required
                      data-testid="input-register-password"
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full floating-action text-white"
                    disabled={registerMutation.isPending}
                    data-testid="button-register"
                  >
                    {registerMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creating account...
                      </>
                    ) : (
                      "Create Account"
                    )}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </div>
        </div>

        {/* Right Column - Hero Section */}
        <div className="hidden lg:flex items-center justify-center p-8 bg-gradient-to-br from-chart-1/20 to-chart-2/20">
          <div className="max-w-lg text-center space-y-8">
            <div className="space-y-4">
              <h2 className="text-4xl font-bold font-serif">
                Challenge Yourself.<br />
                <span className="bg-gradient-to-r from-chart-1 to-chart-2 bg-clip-text text-transparent">
                  Challenge Friends.
                </span>
              </h2>
              <p className="text-lg text-muted-foreground">
                Create custom challenges, track your progress with photo proof, 
                and compete with friends in real-time leaderboards.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <Card className="glass-card p-6 text-center">
                <Trophy className="w-8 h-8 text-chart-1 mx-auto mb-3" />
                <h3 className="font-semibold mb-2">Live Competition</h3>
                <p className="text-sm text-muted-foreground">
                  Real-time leaderboards and instant progress updates
                </p>
              </Card>
              
              <Card className="glass-card p-6 text-center">
                <Users className="w-8 h-8 text-chart-2 mx-auto mb-3" />
                <h3 className="font-semibold mb-2">Social Challenges</h3>
                <p className="text-sm text-muted-foreground">
                  Create and join challenges with your friends
                </p>
              </Card>
              
              <Card className="glass-card p-6 text-center">
                <Target className="w-8 h-8 text-chart-3 mx-auto mb-3" />
                <h3 className="font-semibold mb-2">Custom Goals</h3>
                <p className="text-sm text-muted-foreground">
                  Design challenges that match your lifestyle
                </p>
              </Card>
              
              <Card className="glass-card p-6 text-center">
                <Flame className="w-8 h-8 text-chart-4 mx-auto mb-3" />
                <h3 className="font-semibold mb-2">Photo Proof</h3>
                <p className="text-sm text-muted-foreground">
                  Verify progress with photo evidence
                </p>
              </Card>
            </div>

            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                "The best way to achieve your goals is to make them social. 
                FriendlyFire turns personal growth into friendly competition."
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
