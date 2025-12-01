'use client';

import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { toast, Toaster } from 'react-hot-toast';
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import Footer from "@/components/Footer";
import { Shield, Star, ArrowRight } from 'lucide-react';
import { submitLeadToLeadProsper, fireRedtrackWebhook } from '@/lib/leadprosper';

interface FormData {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  zip: string;
  state: string;
  accidentDate: string;
  injurySeverity: string;
  atFault: string;
  haveAttorney: string;
  description: string;
  tcpaconsent: boolean;
}

const getTrustedFormCert = async (timeoutMs = 3000): Promise<string> => {
  const tryRead = () => {
    try {
      const w: any = typeof window !== 'undefined' ? (window as any) : undefined;
      const fromWin = w?.TrustedFormCertUrl || '';
      const fromInput = document.querySelector('input[name="trustedform_cert_url"]') as HTMLInputElement | null;
      let val = fromWin;
      if (!val && fromInput?.value) val = fromInput.value;
      if (!val) {
        try { val = sessionStorage.getItem('trustedform_cert_url') || ''; } catch {}
      }
      return val || '';
    } catch { return ''; }
  };
  const start = Date.now();
  let val = tryRead();
  while (!val && (Date.now() - start) < timeoutMs) {
    await new Promise(res => setTimeout(res, 100));
    val = tryRead();
  }
  return val;
};

export default function FormPage() {
  const { 
    register, 
    handleSubmit, 
    formState: { errors, isSubmitting, isValid },
    reset,
    watch 
  } = useForm<FormData>({
    defaultValues: {
      firstName: '',
      lastName: '',
      phone: '',
      email: '',
      zip: '',
      state: 'CA',
      accidentDate: '',
      injurySeverity: '',
      atFault: '',
      haveAttorney: '',
      description: '',
      tcpaconsent: false,
    },
    mode: 'onChange'
  });

  const personalInfoHeaderRef = useRef<HTMLDivElement>(null);
  const watchedFields = watch();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (personalInfoHeaderRef.current) {
        personalInfoHeaderRef.current.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'start' 
        });
      }
    }, 600);

    return () => clearTimeout(timer);
  }, []);

  const states = [
    'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
    'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
    'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
    'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
    'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'
  ];

  const onSubmit = async (data: FormData) => {
    try {
      const tcpaText =
        'By clicking "Submit My Information", you expressly consent to receive calls and text messages for marketing purposes from 1-800-TheLaw2 and/or Los Defensores using automated technology including artificial/pre-recorded voice and AI generative voice. You agree that we may contact you at any time, including before 8 a.m. or after 9 p.m. local time. Consent is not a condition of obtaining services. You agree to the use of electronic signatures, our Privacy Policy and Terms of Use.';

      const submissionData = {
        ...data,
        Trusted_Form_URL: await getTrustedFormCert(),
      };

      const landingPageUrl = (typeof window !== 'undefined' && typeof sessionStorage !== 'undefined'
        ? (sessionStorage.getItem('landing_page_url') || window.location.href)
        : '');

      const visitorIp = (typeof window !== 'undefined' && typeof sessionStorage !== 'undefined'
        ? (sessionStorage.getItem('visitor_ip') || '')
        : '');
      const utmSource = (typeof window !== 'undefined' && typeof sessionStorage !== 'undefined'
        ? (sessionStorage.getItem('utm_source') || '')
        : '');
      const clickId = (typeof window !== 'undefined' && typeof sessionStorage !== 'undefined'
        ? (sessionStorage.getItem('clickid') || '')
        : '');
      const resp = await submitLeadToLeadProsper(
        {
          firstName: submissionData.firstName,
          lastName: submissionData.lastName,
          email: submissionData.email,
          phone: submissionData.phone,
          state: submissionData.state,
          zip: submissionData.zip,
          accidentDate: submissionData.accidentDate,
          injurySeverity: submissionData.injurySeverity,
          atFault: submissionData.atFault,
          haveAttorney: submissionData.haveAttorney,
          description: submissionData.description
        },
        {
          landingPageUrl,
          userAgent: navigator.userAgent,
          trustedFormCertUrl: submissionData.Trusted_Form_URL,
          tcpaText,
          ipAddress: visitorIp,
          utmSource,
          clickId
        }
      );
      // Fire RedTrack webhook (fire-and-forget)
      fireRedtrackWebhook({
        firstName: submissionData.firstName,
        lastName: submissionData.lastName,
        email: submissionData.email,
        phone: submissionData.phone,
        zip: submissionData.zip,
        clickId
      });

      if (resp.status === 'ACCEPTED' || resp.status === 'DUPLICATED') {
        toast.success('Thank you! An attorney will contact you within 24 hours.', {
          duration: 5000,
          style: {
            background: '#0059AF',
            color: 'white',
          },
        });
        reset();
      } else {
        toast.error(resp.message || 'There was an error submitting your form. Please try again.', {
          duration: 4000,
          style: {
            background: '#EF4444',
            color: 'white',
          },
        });
      }
    } catch (error) {
      console.error('Submission error:', error);
      toast.error('There was an error submitting your form. Please try again.', {
        duration: 4000,
        style: {
          background: '#EF4444',
          color: 'white',
        },
      });
    }
  };

  // Calculate progress
  const totalFields = 11;
  const filledFields = Object.values(watchedFields).filter(value => 
    value !== '' && value !== false && value !== null && value !== undefined
  ).length;
  const progress = Math.round((filledFields / totalFields) * 100);

  return (
    <div className="min-h-screen bg-white text-black overflow-x-hidden">
      <Toaster position="top-center" />
      
      {/* Background Effects */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/4 w-48 h-48 sm:w-96 sm:h-96 bg-[#0059AF]/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-48 h-48 sm:w-96 sm:h-96 bg-[#37414B]/5 rounded-full blur-3xl"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(0,89,175,0.05)_1px,transparent_0)] bg-[length:30px_30px] sm:bg-[length:50px_50px]"></div>
      </div>
      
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
            
            <motion.div className="hidden sm:flex items-center gap-2 sm:gap-4">
             {/* Progress Indicator */}
             <div className="flex items-center gap-2 sm:gap-3">
               <div className="text-xs sm:text-sm text-[#37414B] font-medium">Progress: {progress}%</div>
               <div className="w-16 h-2 sm:w-20 sm:h-2 bg-gray-200 rounded-full overflow-hidden">
                 <motion.div 
                   className="h-full bg-[#0059AF]"
                   initial={{ width: 0 }}
                   animate={{ width: `${progress}%` }}
                   transition={{ duration: 0.5, ease: "easeOut" }}
                 />
               </div>
             </div>
            </motion.div>
          </div>
        </div>
      </motion.nav>

      {/* Hero Section */}
      <section className="pt-28 sm:pt-32 pb-16 sm:pb-20 bg-gradient-to-br from-white via-gray-50 to-blue-50">
        <div className="container">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center space-y-6"
          >
            <div className="inline-flex items-center gap-2 bg-[#0059AF]/10 text-[#0059AF] px-4 py-2 rounded-full text-sm font-medium border border-[#0059AF]/20">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              100% Free Consultation
            </div>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold leading-tight text-[#37414B]">
              Get Your <span className="text-[#0059AF]">Case Evaluation</span>
            </h1>
            <p className="text-xl text-gray-600 leading-relaxed max-w-3xl mx-auto">
              Connect with experienced attorneys who specialize in motor vehicle accidents. 
              No upfront costs, no obligation.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Main Content */}
      <div className="container mx-auto px-4 sm:px-6 py-12 sm:py-20 relative z-10">
        <div className="max-w-4xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <Card className="bg-white shadow-xl border border-gray-200 overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-[#37414B] to-[#2a323a] border-b border-gray-200 p-4 sm:p-8">
                <CardTitle className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2 sm:gap-3">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-[#0059AF] rounded-xl flex items-center justify-center shadow-lg">
                    <Star className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                  </div>
                  <span className="text-base sm:text-2xl">Free Case Evaluation</span>
                </CardTitle>
                <p className="text-blue-100 text-sm sm:text-base">
                  Connect with qualified attorneys in your area. No fees unless you win.
                </p>
              </CardHeader>
              
              <CardContent className="p-4 sm:p-8">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 sm:space-y-8">
                  <input type="hidden" name="trustedform_cert_url" />
                  {/* Personal Information Section */}
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.3 }}
                    className="space-y-6"
                  >
                    <div ref={personalInfoHeaderRef} className="border-l-4 border-l-[#0059AF] pl-4 bg-[#0059AF]/5 rounded-r-lg py-3">
                      <h3 className="text-lg font-bold text-[#37414B] mb-1 flex items-center gap-2">
                        <svg className="w-5 h-5 text-[#0059AF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        Personal Information
                      </h3>
                      <p className="text-sm text-gray-600">Your contact details for our legal team</p>
                    </div>
                    
                    <div className="grid sm:grid-cols-2 gap-6">
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: 0.4 }}
                      >
                        <label htmlFor="firstName" className="block text-sm font-semibold mb-2 text-[#37414B]">
                          First Name *
                        </label>
                        <Input
                          {...register("firstName", { 
                            required: "First name is required",
                            minLength: { value: 2, message: "First name must be at least 2 characters" }
                          })}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0059AF]/20 focus:border-[#0059AF] transition-all duration-200"
                          placeholder="John"
                        />
                        {errors.firstName && (
                          <motion.p 
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-red-500 text-sm mt-1 flex items-center gap-1"
                          >
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                            {errors.firstName.message}
                          </motion.p>
                        )}
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: 0.5 }}
                      >
                        <label htmlFor="lastName" className="block text-sm font-semibold mb-2 text-[#37414B]">
                          Last Name *
                        </label>
                        <Input
                          {...register("lastName", { 
                            required: "Last name is required",
                            minLength: { value: 2, message: "Last name must be at least 2 characters" }
                          })}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0059AF]/20 focus:border-[#0059AF] transition-all duration-200"
                          placeholder="Doe"
                        />
                        {errors.lastName && (
                          <motion.p 
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-red-500 text-sm mt-1 flex items-center gap-1"
                          >
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                            {errors.lastName.message}
                          </motion.p>
                        )}
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: 0.6 }}
                      >
                        <label htmlFor="phone" className="block text-sm font-semibold mb-2 text-[#37414B]">
                          Phone Number *
                        </label>
                        <Input
                          {...register("phone", { 
                            required: "Phone number is required",
                            validate: (value) => {
                              const digits = (value || '').replace(/\D/g, '');
                              return (digits.length >= 10) || "Please enter a valid phone number";
                            }
                          })}
                          type="tel"
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0059AF]/20 focus:border-[#0059AF] transition-all duration-200"
                          placeholder="(555) 123-4567"
                        />
                        {errors.phone && (
                          <motion.p 
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-red-500 text-sm mt-1 flex items-center gap-1"
                          >
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                            {errors.phone.message}
                          </motion.p>
                        )}
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: 0.7 }}
                      >
                        <label htmlFor="email" className="block text-sm font-semibold mb-2 text-[#37414B]">
                          Email Address *
                        </label>
                        <Input
                          {...register("email", { 
                            required: "Email is required",
                            pattern: {
                              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                              message: "Please enter a valid email address"
                            }
                          })}
                          type="email"
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0059AF]/20 focus:border-[#0059AF] transition-all duration-200"
                          placeholder="john@example.com"
                        />
                        {errors.email && (
                          <motion.p 
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-red-500 text-sm mt-1 flex items-center gap-1"
                          >
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                            {errors.email.message}
                          </motion.p>
                        )}
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: 0.8 }}
                      >
                        <label htmlFor="zip" className="block text-sm font-semibold mb-2 text-[#37414B]">
                          ZIP Code *
                        </label>
                        <Input
                          {...register("zip", { 
                            required: "ZIP code is required",
                            pattern: {
                              value: /^\d{5}$/,
                              message: "Please enter a valid 5-digit ZIP code"
                            }
                          })}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0059AF]/20 focus:border-[#0059AF] transition-all duration-200"
                          placeholder="90210"
                        />
                        {errors.zip && (
                          <motion.p 
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-red-500 text-sm mt-1 flex items-center gap-1"
                          >
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                            {errors.zip.message}
                          </motion.p>
                        )}
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: 0.9 }}
                      >
                        <label htmlFor="state" className="block text-sm font-semibold mb-2 text-[#37414B]">
                          State *
                        </label>
                        <select
                          {...register("state", { required: "State is required" })}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0059AF]/20 focus:border-[#0059AF] bg-white transition-all duration-200"
                        >
                          {states.map(state => (
                            <option key={state} value={state}>{state}</option>
                          ))}
                        </select>
                        {errors.state && (
                          <motion.p 
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-red-500 text-sm mt-1 flex items-center gap-1"
                          >
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                            {errors.state.message}
                          </motion.p>
                        )}
                      </motion.div>
                    </div>
                  </motion.div>

                  {/* Accident Details Section */}
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.5 }}
                    className="space-y-6"
                  >
                    <div className="border-l-4 border-l-[#37414B] pl-4 bg-[#37414B]/5 rounded-r-lg py-3">
                      <h3 className="text-lg font-bold text-[#37414B] mb-1 flex items-center gap-2">
                        <svg className="w-5 h-5 text-[#37414B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                        Accident Details
                      </h3>
                      <p className="text-sm text-gray-600">Information about your motor vehicle accident</p>
                    </div>

                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 1.0 }}
                    >
                      <label htmlFor="accidentDate" className="block text-sm font-semibold mb-2 text-[#37414B]">
                        Accident Date *
                      </label>
                      <Input
                        {...register("accidentDate", { required: "Accident date is required" })}
                        type="date"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0059AF]/20 focus:border-[#0059AF] transition-all duration-200"
                      />
                      {errors.accidentDate && (
                        <motion.p 
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="text-red-500 text-sm mt-1 flex items-center gap-1"
                        >
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                          {errors.accidentDate.message}
                        </motion.p>
                      )}
                    </motion.div>

                    <div className="grid sm:grid-cols-2 gap-6">
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 1.1 }}
                      >
                        <label className="block text-sm font-semibold mb-3 text-[#37414B]">
                          Were you injured? *
                        </label>
                        <div className="space-y-3">
                          {[
                            { value: 'none', label: 'No injuries' },
                            { value: 'minor', label: 'Minor injuries' },
                            { value: 'severe', label: 'Severe injuries' }
                          ].map(option => (
                            <label key={option.value} className="flex items-center gap-3 p-3 border border-gray-200 rounded-xl hover:bg-gray-50 cursor-pointer transition-all duration-200">
                              <input
                                {...register("injurySeverity", { required: "Please indicate if you were injured" })}
                                type="radio"
                                value={option.value}
                                className="text-[#0059AF] focus:ring-[#0059AF]"
                              />
                              <span className="text-[#37414B] font-medium">{option.label}</span>
                            </label>
                          ))}
                        </div>
                        {errors.injurySeverity && (
                          <motion.p 
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-red-500 text-sm mt-1 flex items-center gap-1"
                          >
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                            {errors.injurySeverity.message}
                          </motion.p>
                        )}
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 1.2 }}
                      >
                        <label className="block text-sm font-semibold mb-3 text-[#37414B]">
                          Were you at fault? *
                        </label>
                        <div className="space-y-3">
                          {[
                            { value: 'no', label: 'No, not my fault' },
                            { value: 'yes', label: 'Yes, I was at fault' },
                            { value: 'partial', label: 'Partially at fault' }
                          ].map(option => (
                            <label key={option.value} className="flex items-center gap-3 p-3 border border-gray-200 rounded-xl hover:bg-gray-50 cursor-pointer transition-all duration-200">
                              <input
                                {...register("atFault", { 
                                  required: "Please indicate if you were at fault",
                                  validate: value => value !== 'yes' || "We can only help if you were not at fault"
                                })}
                                type="radio"
                                value={option.value}
                                className="text-[#0059AF] focus:ring-[#0059AF]"
                              />
                              <span className="text-[#37414B] font-medium">{option.label}</span>
                            </label>
                          ))}
                        </div>
                        {errors.atFault && (
                          <motion.p 
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-red-500 text-sm mt-1 flex items-center gap-1"
                          >
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                            {errors.atFault.message}
                          </motion.p>
                        )}
                      </motion.div>
                    </div>

                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 1.3 }}
                    >
                      <label className="block text-sm font-semibold mb-3 text-[#37414B]">
                        Do you currently have an attorney? *
                      </label>
                      <div className="grid sm:grid-cols-2 gap-3">
                        {[
                          { value: 'no', label: 'No, I need legal help' },
                          { value: 'yes', label: 'Yes, I have representation' }
                        ].map(option => (
                          <label key={option.value} className="flex items-center gap-3 p-4 border border-gray-200 rounded-xl hover:bg-gray-50 cursor-pointer transition-all duration-200">
                            <input
                              {...register("haveAttorney", { 
                                required: "Please indicate if you have an attorney",
                                validate: value => value !== 'yes' || "We can only help if you don't already have an attorney"
                              })}
                              type="radio"
                              value={option.value}
                              className="text-[#0059AF] focus:ring-[#0059AF]"
                            />
                            <span className="text-[#37414B] font-medium">{option.label}</span>
                          </label>
                        ))}
                      </div>
                      {errors.haveAttorney && (
                        <motion.p 
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="text-red-500 text-sm mt-1 flex items-center gap-1"
                        >
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                            {errors.haveAttorney.message}
                          </motion.p>
                        )}
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 1.4 }}
                    >
                      <label htmlFor="description" className="block text-sm font-semibold mb-2 text-[#37414B]">
                        Brief Description of the Accident (Optional)
                      </label>
                      <textarea
                        {...register("description")}
                        rows={4}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0059AF]/20 focus:border-[#0059AF] transition-all duration-200 resize-none"
                        placeholder="Please provide any additional details about your accident that might be helpful..."
                      />
                    </motion.div>
                  </motion.div>

                  {/* TCPA Consent */}
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.7 }}
                    className="border border-[#0059AF]/20 bg-[#0059AF]/5 p-6 rounded-xl"
                  >
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        {...register("tcpaconsent", { required: "You must agree to the terms to submit" })}
                        type="checkbox"
                        className="mt-1 text-[#0059AF] focus:ring-[#0059AF] rounded"
                      />
                      <div className="text-sm text-[#37414B] leading-relaxed">
                        <strong>By clicking "Submit My Information"</strong>, you expressly consent to receive calls and text messages for marketing purposes from <strong className="text-[#0059AF]">1-800-TheLaw2</strong> and/or <strong className="text-[#0059AF]">Los Defensores</strong> using automated technology including artificial/pre-recorded voice and AI generative voice. You agree that we may contact you at any time, including before 8 a.m. or after 9 p.m. local time. Consent is not a condition of obtaining services. You agree to the use of electronic signatures, our <Link href="/privacy" className="text-[#0059AF] underline underline-offset-2">Privacy Policy</Link> and <Link href="/terms" className="text-[#0059AF] underline underline-offset-2">Terms of Use</Link>.
                      </div>
                    </label>
                    {errors.tcpaconsent && (
                      <motion.p 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-red-500 text-sm mt-2 flex items-center gap-1"
                      >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        {errors.tcpaconsent.message}
                      </motion.p>
                    )}
                  </motion.div>

                  {/* Submit Button */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.8 }}
                    className="flex justify-center pt-6"
                  >
                    <Button 
                      type="submit" 
                      disabled={isSubmitting}
                      className="bg-[#0059AF] hover:bg-[#004494] text-white font-bold px-8 py-4 rounded-xl text-lg shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-70"
                    >
                      {isSubmitting ? (
                        <motion.div 
                          className="flex items-center gap-3"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                        >
                          <svg className="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                          </svg>
                          Submitting Your Information...
                        </motion.div>
                      ) : (
                        <div className="flex items-center gap-3">
                          Submit My Information
                          <ArrowRight className="w-5 h-5" />
                        </div>
                      )}
                    </Button>
                  </motion.div>
                </form>

                {/* Trust Indicators */}
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.6, delay: 1.0 }}
                  className="mt-8 pt-6 border-t border-gray-200 text-center text-sm text-gray-600"
                >
                  <div className="flex justify-center items-center gap-8 flex-wrap">
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                      </svg>
                      <span>Secure & Confidential</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-[#0059AF]" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span>100% Free</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-[#37414B]" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span>No Obligation</span>
                    </div>
                  </div>
                </motion.div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
}