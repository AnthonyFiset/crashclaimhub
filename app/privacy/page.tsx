'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import Footer from '@/components/Footer';

export default function PrivacyPolicyPage() {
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
              Privacy Policy
            </div>
            <h1 className="text-3xl md:text-5xl font-black text-[#37414B] mb-4">Your Privacy Matters</h1>
            <p className="text-lg text-gray-600">We are committed to protecting your personal information. This policy explains what we collect, how we use it, and your choices.</p>
          </motion.div>
        </div>
      </section>

      {/* Content */}
      <section className="pb-16 sm:pb-20">
        <div className="container">
          <div className="max-w-4xl mx-auto bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="px-6 sm:px-10 py-8 sm:py-10">
              <div className="prose prose-gray max-w-none">
                <h2 className="text-2xl font-bold text-[#37414B] mb-3">Information We Collect</h2>
                <p className="text-gray-600 mb-6">When you submit our form, we collect the information you provide, such as your name, contact details, accident information, and any additional details you choose to share. We may also collect limited technical information such as IP address, device, and browser type to ensure security and improve our services.</p>

                <h2 className="text-2xl font-bold text-[#37414B] mb-3">How We Use Your Information</h2>
                <ul className="list-disc pl-5 text-gray-600 space-y-2 mb-6">
                  <li>To connect you with qualified legal professionals relevant to your case</li>
                  <li>To provide customer support and respond to your inquiries</li>
                  <li>To improve our services, website performance, and user experience</li>
                  <li>For compliance, fraud prevention, and safety</li>
                </ul>

                <h2 className="text-2xl font-bold text-[#37414B] mb-3">Sharing of Information</h2>
                <p className="text-gray-600 mb-6">We may share your information with our trusted network partners, including attorneys and legal intake teams, for the purpose of providing you with services related to your inquiry. We do not sell your personal information. Partners are required to use your information only for the purpose of assisting you.</p>

                <h2 className="text-2xl font-bold text-[#37414B] mb-3">Your Choices</h2>
                <ul className="list-disc pl-5 text-gray-600 space-y-2 mb-6">
                  <li>You may request access to or deletion of your information</li>
                  <li>You may opt out of marketing communications at any time</li>
                  <li>You can control cookies through your browser settings</li>
                </ul>

                <h2 className="text-2xl font-bold text-[#37414B] mb-3">Security</h2>
                <p className="text-gray-600 mb-6">We use reasonable administrative, technical, and physical safeguards designed to protect your information. However, no method of transmission or storage is 100% secure.</p>

                <h2 className="text-2xl font-bold text-[#37414B] mb-3">TCPA Consent</h2>
                <p className="text-gray-600 mb-6">By submitting your information, you agree to our TCPA consent language as stated on the submission form, which may include receiving calls or texts using automated technology. Consent is not a condition of services.</p>

                <h2 className="text-2xl font-bold text-[#37414B] mb-3">Contact Us</h2>
                <p className="text-gray-600">If you have questions or requests regarding this Privacy Policy, contact us at any time through the form on our website.</p>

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