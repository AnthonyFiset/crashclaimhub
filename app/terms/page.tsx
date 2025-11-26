'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import Footer from '@/components/Footer';

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-white text-black overflow-x-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/4 w-48 h-48 sm:w-96 sm:h-96 bg-[#0059AF]/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-48 h-48 sm:w-96 sm:h-96 bg-[#37414B]/5 rounded-full blur-3xl"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(0,89,175,0.05)_1px,transparent_0)] bg-[length:30px_30px] sm:bg-[length:50px_50px]"></div>
      </div>

      {/* Navigation (minimal) */}
      <motion.nav 
        className="fixed top-0 w-full z-50 bg-white/90 backdrop-blur-2xl border-b border-gray-200 shadow-sm"
        initial={{ opacity: 1, y: 0 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="container mx-auto px-4 sm:px-6 py-0 sm:py-0">
          <div className="flex items-center justify-between">
            <motion.div 
              className="flex items-center"
              whileHover={{ scale: 1.02 }}
            >
              <Link href="/" className="flex items-center">
                <div className="relative h-20 sm:h-24 w-[360px] sm:w-[440px]">
                  <Image
                    src="/images/logo.png"
                    alt="Crash Claim Hub"
                    fill
                    className="object-contain"
                    priority
                  />
                </div>
              </Link>
            </motion.div>
          </div>
        </div>
      </motion.nav>

      {/* Header */}
      <section className="pt-20 sm:pt-32 pb-8 sm:pb-12">
        <div className="container">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl"
          >
            <div className="inline-flex items-center gap-2 bg-[#0059AF]/10 text-[#0059AF] px-4 py-2 rounded-full text-sm font-medium border border-[#0059AF]/20 mb-4">
              Terms & Conditions
            </div>
            <h1 className="text-3xl md:text-5xl font-black text-[#37414B] mb-4">Terms of Use</h1>
            <p className="text-lg text-gray-600">Please read these terms carefully. By using this website, you agree to these Terms & Conditions.</p>
          </motion.div>
        </div>
      </section>

      {/* Content */}
      <section className="pb-16 sm:pb-20">
        <div className="container">
          <div className="max-w-4xl mx-auto bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="px-6 sm:px-10 py-8 sm:py-10">
              <div className="prose prose-gray max-w-none">
                <h2 className="text-2xl font-bold text-[#37414B] mb-3">No Attorney-Client Relationship</h2>
                <p className="text-gray-600 mb-6">Crash Claim Hub is a marketing and matching service. We connect individuals with attorneys and legal intake teams. Using our website or submitting information does not create an attorney-client relationship with Crash Claim Hub or any attorney. An attorney-client relationship may only be created by a signed agreement between you and a law firm.</p>

                <h2 className="text-2xl font-bold text-[#37414B] mb-3">No Legal Advice</h2>
                <p className="text-gray-600 mb-6">The content on this site is for general informational purposes only and is not legal advice. You should consult directly with an attorney for advice regarding your specific situation.</p>

                <h2 className="text-2xl font-bold text-[#37414B] mb-3">User Responsibilities</h2>
                <ul className="list-disc pl-5 text-gray-600 space-y-2 mb-6">
                  <li>You represent that the information you provide is accurate and truthful</li>
                  <li>You agree not to use this site for any unlawful purpose</li>
                  <li>You agree that we may contact you to facilitate a connection with legal professionals</li>
                </ul>

                <h2 className="text-2xl font-bold text-[#37414B] mb-3">Third-Party Partners</h2>
                <p className="text-gray-600 mb-6">We may share your information with our network partners solely to provide the services you request. We do not control and are not responsible for the actions of third-party partners. Any engagement with a law firm is between you and that firm.</p>

                <h2 className="text-2xl font-bold text-[#37414B] mb-3">Limitation of Liability</h2>
                <p className="text-gray-600 mb-6">To the fullest extent permitted by law, Crash Claim Hub is not liable for any damages arising from your use of this site or from any interactions with third-party providers to whom you are referred.</p>

                <h2 className="text-2xl font-bold text-[#37414B] mb-3">TCPA Consent</h2>
                <p className="text-gray-600 mb-6">By submitting your information, you consent to be contacted as described in the form disclosure, which may include calls or texts using automated technology. Consent is not a condition of services, and you may opt out at any time.</p>

                <h2 className="text-2xl font-bold text-[#37414B] mb-3">Changes to These Terms</h2>
                <p className="text-gray-600 mb-6">We may update these Terms & Conditions from time to time. Your continued use of the site means you accept the updated terms.</p>

                <h2 className="text-2xl font-bold text-[#37414B] mb-3">Contact</h2>
                <p className="text-gray-600">If you have questions about these Terms & Conditions, please contact us through the form on our website.</p>

                <div className="mt-8 p-4 bg-[#0059AF]/10 border border-[#0059AF]/20 rounded-xl text-[#37414B]">
                  <span className="font-semibold">Last updated:</span> {new Date().getFullYear()}
                </div>
              </div>
            </div>
          </div>

          <div className="max-w-4xl mx-auto mt-8 flex items-center justify-between text-sm text-gray-600">
            <Link href="/" className="text-[#0059AF] hover:underline">Back to Home</Link>
            <div className="flex items-center gap-3">
              <Link href="/terms" className="text-[#0059AF] hover:underline">Terms & Conditions</Link>
              <Link href="/privacy" className="text-[#0059AF] hover:underline">Privacy Policy</Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
} 