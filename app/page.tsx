'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { Shield, MessageCircle, ArrowRight, Star, CheckCircle2, Clock, Users, Award, Phone, Mail, MapPin } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Footer from "@/components/Footer";

export default function HomePage() {
  const heroRef = useRef(null);
  const servicesRef = useRef(null);
  const statsRef = useRef(null);
  const testimonialsRef = useRef(null);

  const heroInView = useInView(heroRef, { once: true, amount: 0.3 });
  const servicesInView = useInView(servicesRef, { once: true, amount: 0.2 });
  const statsInView = useInView(statsRef, { once: true, amount: 0.3 });
  const testimonialsInView = useInView(testimonialsRef, { once: true, amount: 0.2 });

  return (
    <div className="min-h-screen bg-white text-black overflow-x-hidden">
      {/* Navigation */}
      <motion.nav 
        className="fixed top-0 w-full z-50 bg-white/90 backdrop-blur-2xl border-b border-gray-200 shadow-sm"
        initial={{ opacity: 1, y: 0 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="container mx-auto px-5 sm:px-6 py-0 sm:py-0">
          <div className="flex items-center justify-center sm:justify-between">
            <motion.div 
              className="flex items-center"
              whileHover={{ scale: 1.02 }}
            >
              <Link href="/" className="flex items-center mx-auto sm:mx-0">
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
            
            <motion.div 
              className="hidden sm:flex items-center"
              initial={{ opacity: 1 }}
              animate={{ opacity: 1 }}
            >
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button 
                  size="sm" 
                  className="bg-[#0059AF] hover:bg-[#004494] text-white font-bold shadow-lg border-0 px-3 py-2 sm:px-4 sm:py-2 text-xs sm:text-sm" 
                  asChild
                >
                  <Link href="/form" className="flex items-center gap-1 sm:gap-2">
                    <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span className="hidden sm:inline">Get Started</span>
                    <span className="sm:hidden">Start</span>
                  </Link>
                </Button>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </motion.nav>

      {/* Hero Section */}
      <section ref={heroRef} className="relative pt-28 sm:pt-32 pb-12 sm:pb-20 px-4 sm:px-0 bg-gradient-to-br from-white via-gray-50 to-blue-50">
        {/* Background Effects */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-48 h-48 sm:w-96 sm:h-96 bg-[#0059AF]/5 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-1/4 w-48 h-48 sm:w-96 sm:h-96 bg-[#37414B]/5 rounded-full blur-3xl"></div>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(0,89,175,0.1)_1px,transparent_0)] bg-[length:30px_30px] sm:bg-[length:50px_50px]"></div>
        </div>
        
        <div className="container mx-auto px-4 sm:px-6 relative z-10">
          <motion.div
            className="max-w-5xl mx-auto text-center"
            initial={{ opacity: 0, y: 50 }}
            animate={heroInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
            transition={{ duration: 0.8 }}
          >
            <motion.div 
              className="inline-flex items-center gap-2 bg-[#0059AF]/10 px-4 py-2 sm:px-6 sm:py-3 rounded-full border border-[#0059AF]/20 mb-6 sm:mb-8"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={heroInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
              transition={{ delay: 0.2, duration: 0.6 }}
            >
              <Star className="w-4 h-4 sm:w-5 sm:h-5 text-[#0059AF]" />
              <span className="text-[#37414B] font-semibold text-sm sm:text-base">Trusted by 10,000+ Clients</span>
            </motion.div>

            <motion.h1 
              className="text-3xl sm:text-5xl md:text-7xl font-black mb-6 sm:mb-8 leading-tight px-2"
              initial={{ opacity: 0, y: 30 }}
              animate={heroInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
              transition={{ delay: 0.3, duration: 0.8 }}
            >
              <span className="text-[#37414B]">
                Your Fight
              </span>
              <br />
              <span className="text-[#0059AF]">
                Our Expertise
              </span>
            </motion.h1>

            <motion.p 
              className="text-lg sm:text-xl md:text-2xl text-gray-600 mb-8 sm:mb-12 max-w-3xl mx-auto leading-relaxed px-4"
              initial={{ opacity: 0, y: 30 }}
              animate={heroInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
              transition={{ delay: 0.4, duration: 0.8 }}
            >
              Connect with <span className="text-[#0059AF] font-bold">elite legal professionals</span> who specialize in motor vehicle accidents. 
              Get the compensation you deserve with our proven network of specialists.
            </motion.p>

            <motion.div 
              className="flex flex-col items-center justify-center mb-8 sm:mb-16"
              initial={{ opacity: 0, y: 30 }}
              animate={heroInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
              transition={{ delay: 0.5, duration: 0.8 }}
            >
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button 
                  size="lg" 
                  className="bg-[#0059AF] hover:bg-[#004494] text-white font-bold px-6 py-3 sm:px-8 sm:py-4 text-base sm:text-lg shadow-xl border-0" 
                  asChild
                >
                  <Link href="/form" className="flex items-center gap-2 sm:gap-3">
                    Start Your Claim
                    <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                  </Link>
                </Button>
              </motion.div>
            </motion.div>

            {/* Trust Indicators */}
            <motion.div 
              className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-8 max-w-4xl mx-auto px-4"
              initial={{ opacity: 0, y: 30 }}
              animate={heroInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
              transition={{ delay: 0.6, duration: 0.8 }}
            >
              {[
                { icon: Shield, text: "100% Secure", desc: "Your data is protected" },
                { icon: Clock, text: "24/7 Available", desc: "Round the clock support" },
                { icon: Users, text: "Expert Network", desc: "Qualified specialists" },
                { icon: Award, text: "Proven Results", desc: "Successful outcomes" }
              ].map((item, index) => (
                <motion.div 
                  key={index}
                  className="text-center"
                  whileHover={{ scale: 1.05 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <div className="w-12 h-12 sm:w-16 sm:h-16 bg-[#0059AF]/10 rounded-2xl flex items-center justify-center mx-auto mb-3 sm:mb-4 border border-[#0059AF]/20">
                    <item.icon className="w-6 h-6 sm:w-8 sm:h-8 text-[#0059AF]" />
                  </div>
                  <h3 className="font-bold text-[#37414B] text-sm sm:text-lg">{item.text}</h3>
                  <p className="text-gray-600 text-xs sm:text-sm">{item.desc}</p>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section ref={statsRef} className="py-12 sm:py-20 relative bg-[#37414B]">
        <div className="absolute inset-0 bg-gradient-to-r from-[#37414B] to-[#2a323a]"></div>
        <div className="container mx-auto px-4 sm:px-6 relative z-10">
          <motion.div 
            className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-8 max-w-4xl mx-auto"
            initial={{ opacity: 0, y: 50 }}
            animate={statsInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
            transition={{ duration: 0.8 }}
          >
            {[
              { number: "10,000+", label: "Cases Won" },
              { number: "$50M+", label: "Recovered" },
              { number: "98%", label: "Success Rate" },
              { number: "24/7", label: "Support" }
            ].map((stat, index) => (
              <motion.div 
                key={index}
                className="text-center"
                whileHover={{ scale: 1.05 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <div className="text-2xl sm:text-4xl md:text-5xl font-black text-[#0059AF] mb-1 sm:mb-2">
                  {stat.number}
                </div>
                <div className="text-white font-semibold text-sm sm:text-base">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

             {/* Services Section */}
       <section id="services" ref={servicesRef} className="py-20 relative bg-white">
         <div className="container mx-auto px-6">
           <motion.div 
             className="text-center mb-16"
             initial={{ opacity: 0, y: 30 }}
             animate={servicesInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
             transition={{ duration: 0.8 }}
           >
             <h2 className="text-4xl md:text-5xl font-black mb-6 text-[#37414B]">
               How We Help You Win
             </h2>
             <p className="text-xl text-gray-600 max-w-3xl mx-auto">
               Our proven process connects you with the right specialist and maximizes your compensation
             </p>
           </motion.div>

           <motion.div 
             className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto"
             initial={{ opacity: 0, y: 50 }}
             animate={servicesInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
             transition={{ duration: 0.8, staggerChildren: 0.2 }}
           >
             {[
               {
                 step: "01",
                 title: "Free Case Review", 
                 description: "Get a comprehensive evaluation of your case within 24 hours. No cost, no obligation.",
                 icon: CheckCircle2,
                 gradient: "from-green-500 to-emerald-600",
                 image: "/images/professional-smiling-attorney.png"
               },
               {
                 step: "02", 
                 title: "Specialist Matching",
                 description: "We connect you with specialists who have proven success in cases like yours.",
                 icon: Users,
                 gradient: "from-[#0059AF] to-blue-600",
                 image: "/images/justice-gavel-symbol.png"
               },
               {
                 step: "03",
                 title: "Maximum Recovery",
                 description: "Your specialist fights for the compensation you deserve. You pay nothing unless you win.",
                 icon: Award,
                 gradient: "from-[#37414B] to-gray-600",
                 image: "/images/settlement-check-with-damaged-car-in-the-bacground.png"
               }
             ].map((service, index) => (
               <motion.div
                 key={index}
                 whileHover={{ scale: 1.05, y: -10 }}
                 transition={{ type: "spring", stiffness: 300 }}
               >
                 <Card className="bg-white border border-gray-200 h-full hover:border-[#0059AF]/30 hover:shadow-xl transition-all duration-300 overflow-hidden">
                   <CardContent className="p-0">
                     {/* Image Section */}
                     <div className="relative h-48 overflow-hidden">
                       <Image
                         src={service.image}
                         alt={service.title}
                         fill
                         className="object-cover transition-transform duration-500 hover:scale-110"
                       />
                       <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                       <div className="absolute top-4 right-4">
                         <div className="w-8 h-8 bg-[#0059AF] rounded-full flex items-center justify-center text-white font-black text-sm">
                           {service.step}
                         </div>
                       </div>
                       <div className="absolute bottom-4 left-4">
                         <div className={`w-16 h-16 bg-gradient-to-br ${service.gradient} rounded-2xl flex items-center justify-center shadow-2xl`}>
                           <service.icon className="w-8 h-8 text-white" />
                         </div>
                       </div>
                     </div>
                     
                     {/* Content Section */}
                     <div className="p-8 text-center">
                       <h3 className="text-2xl font-bold text-[#37414B] mb-4">{service.title}</h3>
                       <p className="text-gray-600 leading-relaxed">{service.description}</p>
                     </div>
                   </CardContent>
                 </Card>
               </motion.div>
             ))}
           </motion.div>
         </div>
       </section>

       {/* Success Stories Section */}
       <section className="py-20 relative bg-gray-50">
         <div className="container mx-auto px-6">
           <motion.div 
             className="text-center mb-16"
             initial={{ opacity: 0, y: 30 }}
             whileInView={{ opacity: 1, y: 0 }}
             transition={{ duration: 0.8 }}
             viewport={{ once: true }}
           >
             <h2 className="text-4xl md:text-5xl font-black mb-6 text-[#37414B]">
               Real Results for Real People
             </h2>
             <p className="text-xl text-gray-600 max-w-3xl mx-auto">
               See how our network of specialists has helped clients achieve successful outcomes
             </p>
           </motion.div>

           <motion.div 
             className="grid md:grid-cols-2 gap-12 max-w-6xl mx-auto items-center"
             initial={{ opacity: 0, y: 50 }}
             whileInView={{ opacity: 1, y: 0 }}
             transition={{ duration: 0.8 }}
             viewport={{ once: true }}
           >
             {/* Image Side */}
             <motion.div 
               className="relative"
               whileHover={{ scale: 1.02 }}
               transition={{ duration: 0.3 }}
             >
               <div className="relative rounded-3xl overflow-hidden shadow-2xl">
                 <Image
                   src="/images/injured-lady-with-neckbrace-two-cars-crashed-in-the-background.png"
                   alt="Client receiving legal assistance after motor vehicle accident"
                   width={600}
                   height={400}
                   className="w-full h-auto object-cover"
                 />
                 <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
                 <div className="absolute bottom-6 left-6 right-6">
                   <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 border border-gray-200">
                     <p className="text-[#37414B] font-bold text-lg">"They got me the compensation I deserved"</p>
                     <p className="text-gray-600 text-sm mt-1">- Satisfied Client</p>
                   </div>
                 </div>
               </div>
               <div className="absolute -inset-4 bg-[#0059AF]/10 rounded-3xl blur-2xl -z-10"></div>
             </motion.div>

             {/* Content Side */}
             <div className="space-y-8">
               <motion.div 
                 className="space-y-6"
                 initial={{ opacity: 0, x: 50 }}
                 whileInView={{ opacity: 1, x: 0 }}
                 transition={{ duration: 0.8, delay: 0.2 }}
                 viewport={{ once: true }}
               >
                 <div className="inline-flex items-center gap-2 bg-green-100 px-4 py-2 rounded-full border border-green-200">
                   <CheckCircle2 className="w-5 h-5 text-green-600" />
                   <span className="text-green-700 font-bold">Proven Track Record</span>
                 </div>
                 
                 <h3 className="text-3xl md:text-4xl font-black text-[#37414B] leading-tight">
                   From Accident to <span className="text-[#0059AF]">Recovery</span>
                 </h3>
                 
                 <p className="text-xl text-gray-600 leading-relaxed">
                   Our experienced specialists understand the physical, emotional, and financial impact of motor vehicle accidents. 
                   We fight to ensure you receive the compensation you need to rebuild your life.
                 </p>

                 <div className="grid grid-cols-2 gap-4">
                   {[
                     { number: "24hrs", label: "Average Response Time" },
                     { number: "98%", label: "Client Satisfaction" },
                     { number: "$50M+", label: "Total Recovered" },
                     { number: "15+", label: "Years Experience" }
                   ].map((stat, index) => (
                     <motion.div 
                       key={index}
                       className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm"
                       whileHover={{ scale: 1.05, boxShadow: "0 10px 30px rgba(0,89,175,0.15)" }}
                       transition={{ duration: 0.3 }}
                     >
                       <div className="text-2xl font-black text-[#0059AF]">
                         {stat.number}
                       </div>
                       <div className="text-gray-600 text-sm font-medium">{stat.label}</div>
                     </motion.div>
                   ))}
                 </div>
               </motion.div>
             </div>
           </motion.div>
         </div>
       </section>

      {/* CTA Section */}
      <section className="py-20 relative bg-gradient-to-br from-[#0059AF] to-[#004494]">
        <div className="absolute inset-0 bg-gradient-to-r from-[#0059AF]/90 to-[#004494]/90"></div>
        <div className="container mx-auto px-6 relative z-10">
          <motion.div 
            className="max-w-4xl mx-auto text-center"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-5xl font-black mb-8 text-white">
              Ready to Fight for Your Rights?
            </h2>
            <p className="text-xl text-blue-100 mb-10">
              Don't wait. Every day you delay could affect your compensation. Start your claim today.
            </p>
            <motion.div 
              className="flex flex-col sm:flex-row items-center justify-center gap-6"
              whileHover={{ scale: 1.02 }}
            >
              <Button 
                size="lg" 
                className="bg-white text-[#0059AF] hover:bg-gray-100 font-bold px-12 py-6 text-xl shadow-2xl border-0" 
                asChild
              >
                <Link href="/form" className="flex items-center gap-3">
                  Start Your Free Claim
                  <ArrowRight className="w-6 h-6" />
                </Link>
              </Button>
            </motion.div>
            
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-8 text-blue-100 max-w-3xl mx-auto w-full">
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2 text-sm">
                <CheckCircle2 className="w-5 h-5 text-green-300" />
                <span>No Win, No Fee</span>
              </div>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2 text-sm">
                <Shield className="w-5 h-5 text-blue-300" />
                <span>100% Confidential</span>
              </div>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2 text-sm">
                <Clock className="w-5 h-5 text-yellow-300" />
                <span>Free Consultation</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
} 