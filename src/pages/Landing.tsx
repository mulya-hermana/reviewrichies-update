import { Header } from '@/components/Header';
import { HeroSection } from '@/components/HeroSection';
import { PricingSection } from '@/components/PricingSection';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { 
  Zap, 
  Mail, 
  Gift, 
  TrendingUp, 
  BarChart3, 
  Smartphone,
  Users,
  Star
} from 'lucide-react';

const Landing = () => {
  const { t } = useLanguage();
  
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <HeroSection />
        
        {/* Features Section */}
        <section id="features" className="py-20">
          <div className="container">
            <div className="mx-auto max-w-2xl text-center mb-16">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4">
                Bermain Besar dengan <span className="gradient-text">Fitur Revolusioner</span>
              </h2>
              <p className="text-xl text-muted-foreground">
                Satu transaksi, tiga kemenangan — tanpa rasa tidak nyaman. Ubah bisnis tak terlihat menjadi legenda lokal.
              </p>
            </div>
            
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <CardContent className="p-6">
                  <div className="rounded-full bg-gradient-to-r from-blue-500 to-purple-500 w-12 h-12 flex items-center justify-center mb-4">
                    <Zap className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">🎯 Roda Interaktif Tanpa Batas</h3>
                  <p className="text-muted-foreground">
                    Karyawan merasa benar-benar membantu tamu — karena tamu bisa memenangkan sesuatu yang besar. Tidak ada lagi momen canggung meminta review.
                  </p>
                  <div className="mt-4 text-sm text-blue-600 font-medium">
                    ✨ Venue uji kami lipatgandakan review dalam 3 minggu
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <CardContent className="p-6">
                  <div className="rounded-full bg-gradient-to-r from-green-500 to-teal-500 w-12 h-12 flex items-center justify-center mb-4">
                    <Mail className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">📧 Email Reminder Otomatis</h3>
                  <p className="text-muted-foreground">
                    Kirim reminder otomatis beberapa kali ke email pelanggan dengan integrasi SMTP domain perusahaan. Transparansi penuh dengan CC ke buyer.
                  </p>
                  <div className="mt-4 text-sm text-green-600 font-medium">
                    🔄 Tracking opens, clicks, dan delivery status
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <CardContent className="p-6">
                  <div className="rounded-full bg-gradient-to-r from-orange-500 to-red-500 w-12 h-12 flex items-center justify-center mb-4">
                    <Gift className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">🎁 QR Code Hadiah Unik</h3>
                  <p className="text-muted-foreground">
                    Pelanggan menerima QR code unik setelah transaksi atau review. Scan untuk mengetahui hadiah yang didapat dengan tracking otomatis.
                  </p>
                  <div className="mt-4 text-sm text-orange-600 font-medium">
                    📱 Gifts, discounts, vouchers, dan points
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <CardContent className="p-6">
                  <div className="rounded-full bg-gradient-to-r from-purple-500 to-pink-500 w-12 h-12 flex items-center justify-center mb-4">
                    <Star className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">⭐ Psikologi Review Cerdas</h3>
                  <p className="text-muted-foreground">
                    Google Review adalah alat pemasaran tersembunyi. Jika tamu melihat 4.2 vs 4.8 bintang, mereka hampir selalu memilih yang 4.8. Psikologi sederhana yang bekerja.
                  </p>
                  <div className="mt-4 text-sm text-purple-600 font-medium">
                    🧠 Teknik psikologi, sales, dan gamifikasi
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <CardContent className="p-6">
                  <div className="rounded-full bg-gradient-to-r from-indigo-500 to-blue-500 w-12 h-12 flex items-center justify-center mb-4">
                    <BarChart3 className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">📊 Dashboard Monitoring Lengkap</h3>
                  <p className="text-muted-foreground">
                    Status pengiriman email, siapa yang sudah buka email dan memberikan review, data hasil scan QR, dan notifikasi real-time sistem berjalan normal.
                  </p>
                  <div className="mt-4 text-sm text-indigo-600 font-medium">
                    📈 Real-time analytics dan KPI tracking
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <CardContent className="p-6">
                  <div className="rounded-full bg-gradient-to-r from-teal-500 to-green-500 w-12 h-12 flex items-center justify-center mb-4">
                    <Users className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">🚀 Teknologi Terbaik & Lean</h3>
                  <p className="text-muted-foreground">
                    Kami tidak menumpuk karyawan — kami mengotomatisasi di setiap level. AI dan teknologi cutting-edge dengan fokus pada pengalaman pelanggan.
                  </p>
                  <div className="mt-4 text-sm text-teal-600 font-medium">
                    🤖 Otomasi di setiap level yang mungkin
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <div className="mt-16 text-center">
              <div className="inline-flex items-center gap-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6 border border-blue-200">
                <div className="text-left">
                  <h3 className="font-bold text-lg mb-2">🎯 Target Kami</h3>
                  <p className="text-sm text-gray-600 mb-1">1.000 pelanggan di tahun pertama</p>
                  <p className="text-sm text-gray-600">10.000 pelanggan dalam tiga tahun</p>
                </div>
                <div className="text-4xl">🚀</div>
              </div>
            </div>
          </div>
        </section>
        
        <PricingSection />
        
        {/* CTA Section */}
        <section className="py-20 bg-muted/30">
          <div className="container">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4">
                Ready to Transform Your Customer Reviews?
              </h2>
              <p className="text-xl text-muted-foreground mb-8">
                Join thousands of businesses already using ReviewRiches to grow their online reputation.
              </p>
              <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
                <Button asChild size="lg" className="gradient-bg text-lg px-8 py-6">
                  <Link to="/register">Start Your Free Trial</Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="text-lg px-8 py-6">
                  <Link to="/demo">Try Demo Wheel</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>
      
      {/* Footer */}
      <footer className="border-t bg-background py-12">
        <div className="container">
          <div className="grid gap-8 md:grid-cols-4">
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <div className="h-8 w-8 rounded-lg gradient-bg flex items-center justify-center">
                  <span className="text-sm font-bold text-primary-foreground">RR</span>
                </div>
                <span className="text-xl font-semibold gradient-text">ReviewRiches</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Turn customers into reviewers with interactive wheels.
              </p>
            </div>
            
            <div className="space-y-3">
              <h3 className="font-semibold">Product</h3>
              <ul className="space-y-2 text-sm">
                <li><Link to="/#features" className="text-muted-foreground hover:text-foreground">Features</Link></li>
                <li><Link to="/#pricing" className="text-muted-foreground hover:text-foreground">Pricing</Link></li>
                <li><Link to="/demo" className="text-muted-foreground hover:text-foreground">Demo</Link></li>
              </ul>
            </div>
            
            <div className="space-y-3">
              <h3 className="font-semibold">Support</h3>
              <ul className="space-y-2 text-sm">
                <li><a href="mailto:support@reviewriches.io" className="text-muted-foreground hover:text-foreground">Contact</a></li>
                <li><Link to="/help" className="text-muted-foreground hover:text-foreground">Help Center</Link></li>
              </ul>
            </div>
            
            <div className="space-y-3">
              <h3 className="font-semibold">Legal</h3>
              <ul className="space-y-2 text-sm">
                <li><Link to="/legal/privacy" className="text-muted-foreground hover:text-foreground">Privacy Policy</Link></li>
                <li><Link to="/legal/terms" className="text-muted-foreground hover:text-foreground">Terms of Service</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="mt-8 border-t pt-8 text-center text-sm text-muted-foreground">
            <p>&copy; 2024 ReviewRiches. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
