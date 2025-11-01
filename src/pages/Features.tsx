import React from 'react';
import { Header } from '@/components/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { 
  Mail, 
  QrCode, 
  BarChart3, 
  Bell, 
  Gift, 
  Users, 
  Zap, 
  Shield, 
  Smartphone,
  Globe,
  Clock,
  TrendingUp,
  Star,
  ArrowRight,
  CheckCircle
} from 'lucide-react';

const Features = () => {
  const features = [
    {
      icon: <Mail className="h-8 w-8 text-blue-600" />,
      title: "Email Reminder System",
      description: "Kirim reminder otomatis ke pelanggan untuk meminta review",
      details: [
        "Integrasi SMTP dengan domain perusahaan",
        "Multiple reminder schedule",
        "CC ke buyer untuk transparansi proses",
        "Email templates yang dapat disesuaikan",
        "Tracking email open dan click rates"
      ],
      badge: "Popular"
    },
    {
      icon: <QrCode className="h-8 w-8 text-purple-600" />,
      title: "QR Code Rewards",
      description: "QR code unik untuk tracking dan reward system",
      details: [
        "QR code generation otomatis",
        "Unique rewards per customer",
        "Real-time scan tracking",
        "Reward claim management",
        "Mobile-friendly scan experience"
      ],
      badge: "New"
    },
    {
      icon: <BarChart3 className="h-8 w-8 text-green-600" />,
      title: "Dashboard & Analytics",
      description: "Monitoring lengkap untuk semua aktivitas review",
      details: [
        "Real-time email status tracking",
        "Customer engagement metrics",
        "QR scan analytics",
        "Revenue impact analysis",
        "Custom reporting dashboard"
      ],
      badge: "Essential"
    },
    {
      icon: <Bell className="h-8 w-8 text-orange-600" />,
      title: "Smart Notifications",
      description: "Notifikasi real-time untuk semua pihak terkait",
      details: [
        "Push notifications untuk admin",
        "Email alerts untuk buyer",
        "SMS notifications (opsional)",
        "Activity log monitoring",
        "Custom notification rules"
      ]
    },
    {
      icon: <Gift className="h-8 w-8 text-pink-600" />,
      title: "Reward Management",
      description: "Kelola hadiah dan incentive untuk customer",
      details: [
        "Multiple reward types",
        "Automated reward distribution",
        "Redemption tracking",
        "Reward analytics",
        "Custom reward rules"
      ]
    },
    {
      icon: <Users className="h-8 w-8 text-indigo-600" />,
      title: "Customer Segmentation",
      description: "Segmentasi pelanggan untuk targeted campaigns",
      details: [
        "Behavior-based segmentation",
        "Demographic targeting",
        "Purchase history analysis",
        "Custom segment creation",
        "Segment performance tracking"
      ]
    },
    {
      icon: <Zap className="h-8 w-8 text-yellow-600" />,
      title: "Wheel of Fortune",
      description: "Interactive wheel games untuk engagement",
      details: [
        "Customizable wheel designs",
        "Multiple prize tiers",
        "Spin probability control",
        "Mobile-optimized interface",
        "Gamification analytics"
      ]
    },
    {
      icon: <Shield className="h-8 w-8 text-red-600" />,
      title: "Security & Compliance",
      description: "Keamanan data dan compliance terjamin",
      details: [
        "GDPR compliant",
        "Data encryption",
        "Secure API endpoints",
        "Audit trail logging",
        "Role-based access control"
      ]
    },
    {
      icon: <Smartphone className="h-8 w-8 text-teal-600" />,
      title: "Mobile Optimized",
      description: "Perfect experience di semua device",
      details: [
        "Responsive design",
        "Mobile-first approach",
        "Touch-friendly interface",
        "Fast loading times",
        "Offline capability"
      ]
    }
  ];

  const benefits = [
    {
      title: "Increase Reviews by 300%",
      description: "Customer kami melihat peningkatan review hingga 3x lipat",
      icon: <TrendingUp className="h-6 w-6" />
    },
    {
      title: "Save 10 Hours/Week",
      description: "Otomatisasi menghemat waktu untuk follow-up manual",
      icon: <Clock className="h-6 w-6" />
    },
    {
      title: "Higher Customer Satisfaction",
      description: "Proaktif request review meningkatkan customer experience",
      icon: <Star className="h-6 w-6" />
    },
    {
      title: "Better Local SEO",
      description: "More reviews = better local search rankings",
      icon: <Globe className="h-6 w-6" />
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        {/* Hero Section */}
        <section className="py-16 bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-blue-900/20">
          <div className="container text-center">
            <Badge className="mb-4 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
              All Features
            </Badge>
            <h1 className="text-4xl font-bold mb-4">
              Fitur Lengkap untuk Review Management
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
              Semua tools yang Anda butuhkan untuk mengubah pelanggan menjadi reviewer 
              dan meningkatkan visibility bisnis Anda
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="gradient-bg">
                <Link to="/pricing">
                  Lihat Pricing
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/demo">
                  Try Demo
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Key Benefits */}
        <section className="py-16">
          <div className="container">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Kenapa Memilih ReviewRiches?</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Hasil nyata yang bisa Anda dapatkan dengan platform kami
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {benefits.map((benefit, index) => (
                <Card key={index} className="text-center hover:shadow-lg transition-all">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center mx-auto mb-4">
                      {benefit.icon}
                    </div>
                    <h3 className="font-bold mb-2">{benefit.title}</h3>
                    <p className="text-sm text-muted-foreground">{benefit.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="py-16 bg-gray-50 dark:bg-gray-900/50">
          <div className="container">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Semua Fitur yang Anda Butuhkan</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Dari email automation hingga QR rewards, semua dalam satu platform
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((feature, index) => (
                <Card key={index} className="hover:shadow-lg transition-all group">
                  <CardHeader>
                    <div className="flex items-center justify-between mb-2">
                      {feature.icon}
                      {feature.badge && (
                        <Badge variant="secondary" className="text-xs">
                          {feature.badge}
                        </Badge>
                      )}
                    </div>
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                    <CardDescription>{feature.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {feature.details.map((detail, detailIndex) => (
                        <li key={detailIndex} className="flex items-center gap-2 text-sm">
                          <CheckCircle className="h-3 w-3 text-green-500 flex-shrink-0" />
                          <span className="text-muted-foreground">{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16">
          <div className="container text-center">
            <h2 className="text-3xl font-bold mb-4">
              Siap Meningkatkan Reviews Anda?
            </h2>
            <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
              Bergabunglah dengan ratusan bisnis yang sudah meningkatkan 
              reviews dan visibility mereka dengan ReviewRiches
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="gradient-bg">
                <Link to="/register">
                  Mulai Gratis
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/contact">
                  Hubungi Sales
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
                <li><Link to="/features" className="text-muted-foreground hover:text-foreground">Features</Link></li>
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

export default Features;
