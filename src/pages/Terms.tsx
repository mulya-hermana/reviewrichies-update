import { Header } from '@/components/Header';

const Terms = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto py-12 max-w-4xl">
        <div className="prose dark:prose-invert max-w-none">
          <h1 className="text-4xl font-bold gradient-text mb-8">Terms of Service</h1>
          
          <p className="text-muted-foreground mb-8">
            Last updated: {new Date().toLocaleDateString()}
          </p>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">1. Acceptance of Terms</h2>
            <p className="mb-4">
              By accessing or using ReviewRiches ("Service"), you agree to be bound by these Terms of Service ("Terms"). 
              If you disagree with any part of these terms, then you may not access the Service.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">2. Description of Service</h2>
            <p className="mb-4">
              ReviewRiches is a platform that allows businesses to create interactive fortune wheels to engage customers, 
              collect email addresses, and encourage online reviews. The service includes wheel customization, 
              analytics, and customer engagement tools.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">3. User Accounts</h2>
            <h3 className="text-xl font-medium mb-2">Account Registration</h3>
            <p className="mb-4">
              You must create an account to use certain features of the Service. You agree to:
            </p>
            <ul className="list-disc pl-6 mb-4">
              <li>Provide accurate and complete information</li>
              <li>Keep your account information updated</li>
              <li>Maintain the confidentiality of your account credentials</li>
              <li>Be responsible for all activities under your account</li>
            </ul>

            <h3 className="text-xl font-medium mb-2">Account Termination</h3>
            <p className="mb-4">
              You may terminate your account at any time. We may terminate or suspend your account 
              immediately, without prior notice, for conduct that we believe violates these Terms 
              or is harmful to other users, us, or third parties.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">4. Acceptable Use</h2>
            <p className="mb-4">You agree not to use the Service to:</p>
            <ul className="list-disc pl-6 mb-4">
              <li>Violate any laws or regulations</li>
              <li>Infringe on intellectual property rights</li>
              <li>Distribute spam or unwanted communications</li>
              <li>Engage in fraudulent or deceptive practices</li>
              <li>Upload malicious code or harmful content</li>
              <li>Interfere with the proper functioning of the Service</li>
              <li>Attempt to gain unauthorized access to our systems</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">5. Subscription and Payments</h2>
            <h3 className="text-xl font-medium mb-2">Subscription Plans</h3>
            <p className="mb-4">
              The Service offers various subscription plans with different features and usage limits. 
              Subscription fees are billed in advance on a monthly or annual basis.
            </p>

            <h3 className="text-xl font-medium mb-2">Payment Terms</h3>
            <ul className="list-disc pl-6 mb-4">
              <li>All fees are non-refundable except as required by law</li>
              <li>You authorize us to charge your payment method for subscription fees</li>
              <li>Prices may change with 30 days notice</li>
              <li>Failure to pay may result in service suspension or termination</li>
            </ul>

            <h3 className="text-xl font-medium mb-2">Free Trial</h3>
            <p className="mb-4">
              We may offer free trial periods. At the end of the trial, you will be charged 
              for the selected subscription plan unless you cancel before the trial ends.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">6. Intellectual Property</h2>
            <h3 className="text-xl font-medium mb-2">Our Rights</h3>
            <p className="mb-4">
              The Service and its original content, features, and functionality are owned by ReviewRiches 
              and are protected by international copyright, trademark, and other intellectual property laws.
            </p>

            <h3 className="text-xl font-medium mb-2">Your Content</h3>
            <p className="mb-4">
              You retain ownership of content you submit to the Service. By submitting content, 
              you grant us a license to use, display, and distribute your content as necessary 
              to provide the Service.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">7. Privacy</h2>
            <p className="mb-4">
              Your privacy is important to us. Please review our Privacy Policy, which also governs 
              your use of the Service, to understand our practices.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">8. Disclaimers</h2>
            <p className="mb-4">
              THE SERVICE IS PROVIDED "AS IS" WITHOUT WARRANTIES OF ANY KIND. WE DISCLAIM ALL WARRANTIES, 
              EXPRESS OR IMPLIED, INCLUDING WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, 
              AND NON-INFRINGEMENT.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">9. Limitation of Liability</h2>
            <p className="mb-4">
              IN NO EVENT SHALL REVIEWRICHES BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, 
              CONSEQUENTIAL, OR PUNITIVE DAMAGES ARISING OUT OF YOUR USE OF THE SERVICE.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">10. Indemnification</h2>
            <p className="mb-4">
              You agree to indemnify and hold ReviewRiches harmless from any claims, damages, 
              losses, or expenses arising from your use of the Service or violation of these Terms.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">11. Changes to Terms</h2>
            <p className="mb-4">
              We reserve the right to modify these Terms at any time. We will notify you of material 
              changes by posting the updated Terms on our website. Your continued use of the Service 
              constitutes acceptance of the modified Terms.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">12. Governing Law</h2>
            <p className="mb-4">
              These Terms shall be governed by and construed in accordance with the laws of [Your Jurisdiction], 
              without regard to its conflict of law principles.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">13. Contact Information</h2>
            <p className="mb-4">
              If you have any questions about these Terms, please contact us at:
            </p>
            <p className="mb-2">Email: legal@reviewriches.io</p>
            <p className="mb-2">Address: [Your Business Address]</p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Terms;