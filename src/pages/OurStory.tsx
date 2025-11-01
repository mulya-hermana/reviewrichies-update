import React from 'react';
import { Header } from '@/components/Header';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { 
  Target, 
  Zap, 
  TrendingUp, 
  Users, 
  MessageCircle, 
  Heart, 
  Lightbulb, 
  Globe,
  Star,
  ArrowRight,
  Rocket,
  Award
} from 'lucide-react';

interface TeamMember {
  name: string;
  role: string;
  location: string;
  flag: string;
  quote: string;
}

const OurStory = () => {

  const teamMembers: TeamMember[] = [
    {
      name: "Adam Palicz",
      role: "Founder & CEO",
      location: "Bali",
      flag: "🇮🇩",
      quote: "Setiap kali saya bepergian, saya memilih restoran, kafe, hotel — bahkan gym — berdasarkan review. Tapi jujur saja, beberapa tempat terbaik sama sekali tidak terlihat di radar..."
    },
    {
      name: "Siling Gan",
      role: "Exclusive Partner",
      location: "Singapore",
      flag: "🇸🇬",
      quote: "Saya tidak pernah memesan meja tanpa memeriksa review terlebih dahulu. Tapi minggu lalu saya menemukan restoran keluarga yang luar biasa dengan hanya 56 review — mereka sudah buka 15 tahun."
    },
    {
      name: "Anita Gál",
      role: "Exclusive Partner",
      location: "Hungary",
      flag: "🇭🇺",
      quote: "Google Review adalah alat pemasaran yang tersembunyi. Jika tamu melihat tempat bintang 4.2 dan bintang 4.8 di peta, mereka hampir selalu memilih yang 4.8. Ini psikologi sederhana."
    },
    {
      name: "Greig Stephen Fitzell",
      role: "Exclusive Partner",
      location: "South Africa",
      flag: "🇿🇦",
      quote: "Di pasar UMKM Afrika Selatan, banyak bisnis beroperasi jauh di bawah potensi mereka dan kekurangan anggaran pemasaran besar untuk meningkatkan pendapatan."
    },
    {
      name: "Alice Tan",
      role: "Partner",
      location: "USA",
      flag: "🇺🇸",
      quote: "Di New York dan California, tempat-tempat hebat bisa terkubur di bawah kebisingan. Ketika suara tamu menjadi bukti yang terlihat, penemuan dan kunjungan berulang mengikuti."
    },
    {
      name: "Syed Shaddad",
      role: "Partner",
      location: "Malaysia",
      flag: "🇲🇾",
      quote: "Di dunia digital-first saat ini, pelanggan membaca review sebelum masuk ke bisnis. Review positif mendorong kepercayaan, visibilitas, dan pertumbuhan pelanggan."
    }
  ];

  const principles = [
    {
      icon: <Target className="h-8 w-8 text-blue-600" />,
      title: "Kami Bermain Besar",
      description: "Tujuan kami bukan meluncurkan produk langganan yang 'bagus untuk dimiliki', tetapi mereformasi cara bisnis mengumpulkan review. Satu transaksi, tiga kemenangan — tanpa rasa tidak nyaman.",
      highlights: [
        "Venue uji kami melipatgandakan jumlah review dalam 3 minggu",
        "Mengubah bisnis tak terlihat menjadi legenda lokal",
        "Target: 1.000 pelanggan di tahun pertama, 10.000 dalam tiga tahun"
      ]
    },
    {
      icon: <Zap className="h-8 w-8 text-purple-600" />,
      title: "Teknologi Terbaik & Organisasi Lean",
      description: "Kami tidak menumpuk karyawan — kami mengotomatisasi di setiap level yang mungkin. Menggunakan AI dan teknologi terkemuka dengan fokus pada pengalaman pelanggan.",
      highlights: [
        "Otomasi di setiap level yang mungkin",
        "AI dan teknologi cutting-edge",
        "Fokus pada pengalaman pelanggan dan logika bisnis"
      ]
    },
    {
      icon: <TrendingUp className="h-8 w-8 text-green-600" />,
      title: "Risiko Tinggi, Imbalan Tinggi",
      description: "Kami mencari mitra, bukan karyawan. Orang-orang yang lapar, yang ingin menciptakan sesuatu yang besar. Dapatkan hingga 50% dari semua pendapatan klien yang Anda bawa — seumur hidup.",
      highlights: [
        "Hingga 50% pendapatan seumur hidup dari klien",
        "Pelatihan dan infrastruktur teknologi lengkap",
        "40+ bisnis sudah menggunakan produk kami"
      ]
    },
    {
      icon: <Lightbulb className="h-8 w-8 text-yellow-600" />,
      title: "Inovasi & Adaptasi",
      description: "Kami tidak duduk pada keputusan berminggu-minggu atau berbulan-bulan. Apa yang berhasil, kami lipatgandakan. Apa yang tidak, kami buang cepat.",
      highlights: [
        "Keputusan cepat, aksi lebih cepat",
        "Tidak takut kesalahan — kami perbaiki",
        "Eksperimen berkelanjutan dan adaptasi"
      ]
    },
    {
      icon: <MessageCircle className="h-8 w-8 text-indigo-600" />,
      title: "Komunikasi Terbuka",
      description: "Kami berkomunikasi dengan jujur dan terbuka satu sama lain, dengan penghormatan maksimal — dan dengan konfrontasi jika perlu.",
      highlights: [
        "Katakan apa yang Anda pikirkan",
        "Tidak ada pertanyaan bodoh",
        "Kejujuran dengan penghormatan maksimal"
      ]
    },
    {
      icon: <Heart className="h-8 w-8 text-red-600" />,
      title: "Berpusat pada Pelanggan",
      description: "Tujuan kami memberikan pengalaman terbaik dan layanan tier-one kepada pelanggan. Kami memprioritaskan kepuasan pelanggan jangka panjang.",
      highlights: [
        "SLA respons 24 jam di semua saluran",
        "Solusi win-win untuk semua pihak",
        "Melihat pelanggan sebagai mitra setara"
      ]
    },
    {
      icon: <Star className="h-8 w-8 text-orange-600" />,
      title: "Kesederhanaan",
      description: "Di setiap level, kami berusaha untuk kesederhanaan. Platform dibangun agar siapa pun dapat membuat QR code pertama mereka — siap cetak — dalam 5 menit.",
      highlights: [
        "QR code siap cetak dalam 5 menit",
        "Psikologi sederhana, penjualan, dan gamifikasi",
        "Solusi sederhana lebih berharga"
      ]
    },
    {
      icon: <Globe className="h-8 w-8 text-teal-600" />,
      title: "Kebebasan",
      description: "Kami percaya setiap orang dapat mengatur dan mengelola kehidupan mereka sendiri, dan kami paling efektif saat bekerja dalam ritme kami sendiri.",
      highlights: [
        "Efektivitas dikalikan dengan kebebasan",
        "Metrik dan akuntabilitas bersama yang jelas",
        "Kepuasan jangka panjang"
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        {/* Simple Hero Section */}
        <section className="py-16 bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-blue-900/20">
          <div className="container text-center">
            <h1 className="text-4xl font-bold mb-4">
              Manifesto Kami
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
              Deklarasi nilai, niat, dan kepercayaan yang jelas dan publik. 
              Ini meletakkan dasar untuk semua yang kami bangun.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Badge className="bg-blue-100 text-blue-800 px-3 py-1 text-sm">
                <Rocket className="w-3 h-3 mr-1" />
                High Risk, High Reward
              </Badge>
              <Badge className="bg-green-100 text-green-800 px-3 py-1 text-sm">
                <Users className="w-3 h-3 mr-1" />
                Customer-Centered
              </Badge>
              <Badge className="bg-purple-100 text-purple-800 px-3 py-1 text-sm">
                <Lightbulb className="w-3 h-3 mr-1" />
                Innovation First
              </Badge>
            </div>
          </div>
        </section>

        {/* Key Principles */}
        <section className="py-16">
          <div className="container">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">8 Prinsip Inti Kami</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Prinsip-prinsip ini memandu setiap keputusan yang kami buat
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
              {principles.slice(0, 4).map((principle, index) => (
                <Card key={index} className="hover:shadow-md transition-all">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0">
                        {principle.icon}
                      </div>
                      <div>
                        <h3 className="font-bold mb-2">{principle.title}</h3>
                        <p className="text-sm text-muted-foreground">{principle.description}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Team Section */}
        <section className="py-16 bg-gray-50 dark:bg-gray-900/50">
          <div className="container">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Tim Global Kami</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Para mitra bersemangat dari seluruh dunia yang percaya pada misi kami
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto">
              {teamMembers.slice(0, 6).map((member, index) => (
                <Card key={index} className="hover:shadow-md transition-all">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                        {member.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <h3 className="font-semibold text-sm">{member.name}</h3>
                        <p className="text-xs text-muted-foreground">{member.role}</p>
                        <p className="text-xs text-muted-foreground">{member.location} {member.flag}</p>
                      </div>
                    </div>
                    <blockquote className="text-xs text-muted-foreground italic">
                      "{member.quote.slice(0, 100)}..."
                    </blockquote>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="text-center mt-8">
              <p className="text-sm text-muted-foreground">
                Mitra juga di UK 🇬🇧, Switzerland 🇨🇭, Indonesia 🇮🇩, dan Croatia 🇭🇷
              </p>
            </div>
          </div>
        </section>

        {/* Simple CTA */}
        <section className="py-16">
          <div className="container text-center">
            <Rocket className="h-12 w-12 mx-auto mb-4 text-blue-600" />
            <h2 className="text-2xl font-bold mb-4">
              🚀 Siap Bermain Besar Bersama Kami?
            </h2>
            <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
              Bergabunglah dengan gerakan yang mengubah bisnis tak terlihat menjadi legenda lokal.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="gradient-bg">
                <Link to="/pricing">
                  <Award className="mr-2 h-4 w-4" />
                  Menjadi Mitra
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/demo">
                  Lihat Demo
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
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
                <li><Link to="/pricing" className="text-muted-foreground hover:text-foreground">Pricing</Link></li>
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

export default OurStory;
