import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from './ThemeToggle';
import { LanguageSwitcher } from './LanguageSwitcher';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/contexts/LanguageContext';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';

export const Header = () => {
  const { user, signOut } = useAuth();
  const { t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center space-x-2" onClick={closeMobileMenu}>
          <div className="h-8 w-8 rounded-lg gradient-bg flex items-center justify-center">
            <span className="text-sm font-bold text-primary-foreground">RR</span>
          </div>
          <span className="text-xl font-semibold gradient-text">ReviewRiches</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-6">
          {!user ? (
            <>
              <Link to="/" className="text-sm font-medium hover:text-primary transition-colors">
                {t('home')}
              </Link>
              <Link to="/features" className="text-sm font-medium hover:text-primary transition-colors">
                {t('features')}
              </Link>
              <Link to="/pricing" className="text-sm font-medium hover:text-primary transition-colors">
                {t('pricing')}
              </Link>
              <Link to="/our-story" className="text-sm font-medium hover:text-primary transition-colors">
                {t('ourStory')}
              </Link>
              <Link to="/login" className="text-sm font-medium hover:text-primary transition-colors">
                {t('login')}
              </Link>
            </>
          ) : (
            <Link to="/dashboard" className="text-sm font-medium hover:text-primary transition-colors">
              {t('dashboard')}
            </Link>
          )}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center space-x-2">
          <LanguageSwitcher />
          <ThemeToggle />
          {user ? (
            <div className="flex items-center space-x-4">
              <span className="text-sm text-muted-foreground">
                {t('welcome')}, {user.user_metadata?.full_name || user.email}
              </span>
              <Button asChild variant="ghost" size="sm">
                <Link to="/dashboard">{t('dashboard')}</Link>
              </Button>
              <Button onClick={signOut} variant="outline">
                {t('signOut')}
              </Button>
            </div>
          ) : (
            <Button asChild variant="default" className="gradient-bg hover:opacity-90">
              <Link to="/register">{t('startFreeTrial')}</Link>
            </Button>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="md:hidden flex items-center space-x-2">
          <LanguageSwitcher />
          <ThemeToggle />
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="sm" className="h-9 w-9 p-0">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[400px]">
              <SheetHeader className="border-b pb-4">
                <SheetTitle className="flex items-center space-x-2">
                  <div className="h-8 w-8 rounded-lg gradient-bg flex items-center justify-center">
                    <span className="text-sm font-bold text-primary-foreground">RR</span>
                  </div>
                  <span className="text-lg font-semibold gradient-text">ReviewRiches</span>
                </SheetTitle>
              </SheetHeader>
              <div className="flex flex-col space-y-4 mt-6">
                <nav className="flex flex-col space-y-1">
                  {!user ? (
                    <>
                      <Link 
                        to="/" 
                        className="text-sm font-medium hover:text-primary transition-colors py-3 px-2 rounded-md hover:bg-accent"
                        onClick={closeMobileMenu}
                      >
                        {t('home')}
                      </Link>
                      <Link 
                        to="/features" 
                        className="text-sm font-medium hover:text-primary transition-colors py-3 px-2 rounded-md hover:bg-accent"
                        onClick={closeMobileMenu}
                      >
                        {t('features')}
                      </Link>
                      <Link 
                        to="/pricing" 
                        className="text-sm font-medium hover:text-primary transition-colors py-3 px-2 rounded-md hover:bg-accent"
                        onClick={closeMobileMenu}
                      >
                        {t('pricing')}
                      </Link>
                      <Link 
                        to="/our-story" 
                        className="text-sm font-medium hover:text-primary transition-colors py-3 px-2 rounded-md hover:bg-accent"
                        onClick={closeMobileMenu}
                      >
                        {t('ourStory')}
                      </Link>
                      <Link 
                        to="/login" 
                        className="text-sm font-medium hover:text-primary transition-colors py-3 px-2 rounded-md hover:bg-accent"
                        onClick={closeMobileMenu}
                      >
                        {t('login')}
                      </Link>
                      <div className="pt-2 border-t">
                        <Button 
                          asChild 
                          variant="default" 
                          className="w-full gradient-bg hover:opacity-90"
                          onClick={closeMobileMenu}
                        >
                          <Link to="/register">{t('startFreeTrial')}</Link>
                        </Button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="pb-3 border-b">
                        <p className="text-sm text-muted-foreground">
                          {t('welcome')}, {user.user_metadata?.full_name || user.email}
                        </p>
                      </div>
                      <Link 
                        to="/dashboard" 
                        className="text-sm font-medium hover:text-primary transition-colors py-3 px-2 rounded-md hover:bg-accent"
                        onClick={closeMobileMenu}
                      >
                        {t('dashboard')}
                      </Link>
                      <div className="pt-2 border-t space-y-2">
                        <Button 
                          asChild 
                          variant="ghost" 
                          className="w-full justify-start"
                          onClick={closeMobileMenu}
                        >
                          <Link to="/dashboard">{t('dashboard')}</Link>
                        </Button>
                        <Button 
                          onClick={() => {
                            signOut();
                            closeMobileMenu();
                          }} 
                          variant="outline" 
                          className="w-full"
                        >
                          {t('signOut')}
                        </Button>
                      </div>
                    </>
                  )}
                </nav>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};
