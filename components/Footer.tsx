'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Shield, MessageCircle, Phone, Mail, MapPin, Star, Award, Clock, Users, CheckCircle2, ArrowRight, Trophy, Zap } from 'lucide-react';

export default function Footer() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring" as const,
        stiffness: 100
      }
    }
  };

  const footerLinks = [
    { name: "Free Case Review", href: "/form", icon: CheckCircle2 },
    { name: "Legal Consultation", href: "/form", icon: Users },
    { name: "Specialist Network", href: "/form", icon: Award },
    { name: "Case Evaluation", href: "/form", icon: Shield }
  ];

  const contactInfo = [
    { icon: Phone, text: "Hotline", detail: "Available Now" },
    { icon: Mail, text: "Secure Contact", detail: "Confidential" },
    { icon: MapPin, text: "Nationwide", detail: "All 50 States" },
    { icon: Clock, text: "Fast Response", detail: "Within 24hrs" }
  ];

  const trustBadges = [
    { icon: Star, label: 'Trusted', color: 'from-amber-400 to-yellow-500' },
    { icon: Trophy, label: 'Elite', color: 'from-[#0059AF] to-blue-500' },
    { icon: Zap, label: 'Fast', color: 'from-green-400 to-emerald-500' }
  ];

  const stats = [
    { number: "10K+", label: "Cases" },
    { number: "$50M+", label: "Recovered" },
    { number: "98%", label: "Success" },
    { number: "24/7", label: "Support" }
  ];

  return (
    <footer className="relative bg-[#37414B] text-white border-t border-gray-300 overflow-x-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/4 w-48 h-48 sm:w-96 sm:h-96 bg-[#0059AF]/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-48 h-48 sm:w-96 sm:h-96 bg-[#0059AF]/5 rounded-full blur-3xl"></div>
      </div>

      <div className="container mx-auto px-6 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20 relative z-10">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={containerVariants}
          className="max-w-7xl mx-auto"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12 xl:gap-16">
            {/* Company Info */}
            <motion.div variants={itemVariants} className="lg:col-span-1 text-center">
              <Link href="/" className="block w-full max-w-xs mx-auto mb-4 group">
                <motion.div 
                  whileHover={{ scale: 1.05 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <div className="w-full">
                    <div className="relative h-24 sm:h-28 w-full">
                      <Image
                        src="/images/logo.png"
                        alt="Crash Claim Hub"
                        fill
                        className="object-contain brightness-0 invert"
                      />
                    </div>
                  </div>
                </motion.div>
              </Link>
              
              <p className="text-sm text-gray-300 leading-relaxed mb-4 max-w-xs mx-auto">
                Connect with qualified specialists who specialize in motor vehicle accidents. Expert legal representation when you need it most.
              </p>
              
              <div className="flex justify-center gap-3">
                {trustBadges.map((item, index) => (
                  <motion.div
                    key={index}
                    className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-xl px-3 py-2 border border-white/20"
                    whileHover={{ scale: 1.05 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <div className={`w-5 h-5 bg-gradient-to-r ${item.color} rounded-full flex items-center justify-center`}>
                      <item.icon className="w-3 h-3 text-white" />
                    </div>
                    <span className="text-sm text-white font-medium">{item.label}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
            
            {/* Services */}
            <motion.div variants={itemVariants} className="text-center lg:text-left">
              <h3 className="font-black text-xl mb-8 text-white">
                Services
              </h3>
              <ul className="space-y-5">
                {footerLinks.map((link, index) => (
                  <motion.li key={link.name}>
                    <Link 
                      href={link.href}
                      className="group flex items-center justify-center lg:justify-start gap-4 text-gray-300 hover:text-white transition-all duration-300"
                    >
                      <motion.div
                        className="w-10 h-10 bg-[#0059AF]/20 rounded-xl flex items-center justify-center border border-[#0059AF]/30 group-hover:border-[#0059AF]/60 transition-all duration-300 flex-shrink-0"
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        transition={{ type: "spring" as const, stiffness: 300 }}
                      >
                        <link.icon className="w-5 h-5 text-[#0059AF] group-hover:text-blue-300" />
                      </motion.div>
                      <span className="group-hover:translate-x-2 transition-transform duration-300 font-medium text-sm">
                        {link.name}
                      </span>
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
            
            {/* Contact */}
            <motion.div variants={itemVariants} className="text-center lg:text-left">
              <h3 className="font-black text-xl mb-8 text-white">
                Contact
              </h3>
              <div className="space-y-5">
                {contactInfo.map((item, index) => (
                  <motion.div
                    key={index}
                    className="group flex items-center justify-center lg:justify-start gap-4 text-gray-300 hover:text-white cursor-default"
                    whileHover={{ scale: 1.02, x: 5 }}
                    transition={{ type: "spring" as const, stiffness: 300 }}
                  >
                    <div className="w-10 h-10 bg-[#0059AF]/20 rounded-xl flex items-center justify-center border border-[#0059AF]/30 flex-shrink-0">
                      <item.icon className="w-5 h-5 text-[#0059AF]" />
                    </div>
                    <div className="text-center lg:text-left">
                      <div className="font-semibold text-sm">{item.text}</div>
                      <div className="text-xs text-gray-400">{item.detail}</div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* CTA */}
            <motion.div variants={itemVariants} className="text-center lg:text-left">
              <h3 className="font-black text-xl mb-8 text-white">
                Free Case Review
              </h3>
              <div className="space-y-6">
                <motion.div 
                  className="p-6 bg-[#0059AF]/20 rounded-2xl border border-[#0059AF]/20"
                  whileHover={{ scale: 1.02 }}
                  transition={{ type: "spring" as const, stiffness: 300 }}
                >
                  <h4 className="font-bold text-blue-300 mb-3 text-center lg:text-left">No-Obligation Consultation</h4>
                  <p className="text-gray-300 text-sm mb-4 text-center lg:text-left">Get started with a free case evaluation</p>
                  <div className="flex justify-center lg:justify-start">
                    <Link 
                      href="/form"
                      className="inline-flex items-center gap-2 bg-[#0059AF] hover:bg-[#004494] text-white font-bold px-6 py-3 rounded-xl transition-all duration-300"
                    >
                      Start Now
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
          
          {/* Bottom Section */}
          <motion.div 
            className="relative mt-16"
            variants={itemVariants}
            initial="visible"
            animate="visible"
          >
            {/* Glassmorphism Border */}
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
            <div className="pt-12">
              <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
                <motion.div 
                  className="text-center lg:text-left space-y-2"
                  whileHover={{ scale: 1.01 }}
                >
                  <p className="text-gray-300 leading-relaxed">
                    © 2024 <span className="text-white font-bold">Crash Claim Hub</span>. All rights reserved.
                  </p>
                  <p className="text-gray-400 text-sm">
                    Elite legal network • Confidential consultations • No win, no fee
                  </p>
                  <div className="flex items-center justify-center lg:justify-start gap-4 text-xs">
                    <Link href="/privacy" className="text-gray-400 hover:text-white underline underline-offset-4">Privacy Policy</Link>
                    <span className="text-gray-500">•</span>
                    <Link href="/terms" className="text-gray-400 hover:text-white underline underline-offset-4">Terms & Conditions</Link>
                  </div>
                </motion.div>

                {/* Trust Badges */}
                <motion.div 
                  className="flex flex-wrap items-center justify-center gap-4"
                  variants={containerVariants}
                >
                  {[
                    { icon: Shield, text: "Secure", color: "from-green-400 to-emerald-500" },
                    { icon: Star, text: "Trusted", color: "from-[#0059AF] to-blue-500" },
                    { icon: Award, text: "Proven", color: "from-blue-400 to-indigo-500" },
                    { icon: Clock, text: "Fast", color: "from-purple-400 to-pink-500" }
                  ].map((badge, index) => (
                    <motion.div
                      key={badge.text}
                      className="flex items-center gap-3 bg-white/10 backdrop-blur-sm px-4 py-3 rounded-2xl border border-white/10 hover:bg-white/20 hover:border-white/20 transition-all duration-300 cursor-default"
                      variants={itemVariants}
                      whileHover={{ 
                        scale: 1.05,
                        boxShadow: "0 20px 40px rgba(0,0,0,0.3)"
                      }}
                      transition={{ type: "spring" as const, stiffness: 300 }}
                    >
                      <div className={`w-8 h-8 bg-gradient-to-r ${badge.color} rounded-full flex items-center justify-center`}>
                        <badge.icon className="w-4 h-4 text-white" />
                      </div>
                      <span className="text-sm font-bold text-gray-200">{badge.text}</span>
                    </motion.div>
                  ))}
                </motion.div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Floating Elements */}
      <motion.div
        className="absolute top-20 right-20 w-32 h-32 bg-[#0059AF]/10 rounded-full blur-2xl"
        animate={{
          y: [0, -20, 0],
          opacity: [0.3, 0.6, 0.3],
          scale: [1, 1.2, 1]
        }}
        transition={{
          duration: 6,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
      <motion.div
        className="absolute bottom-40 left-10 w-24 h-24 bg-[#0059AF]/5 rounded-full blur-2xl"
        animate={{
          y: [0, 15, 0],
          opacity: [0.2, 0.5, 0.2],
          scale: [1, 1.3, 1]
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 2
        }}
      />
    </footer>
  );
} 