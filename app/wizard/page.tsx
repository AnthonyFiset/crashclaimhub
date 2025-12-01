'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import { toast, Toaster } from 'react-hot-toast';
import Link from 'next/link';
import Image from 'next/image';
import { Shield, ArrowRight, ArrowLeft, CheckCircle2, Clock, Users, Award, MessageCircle, Star, Calendar, MapPin, Phone, Mail, FileText, AlertTriangle } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import Footer from "@/components/Footer";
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

const steps = [
  { 
    id: 1, 
    title: 'Personal Info', 
    description: 'Tell us about yourself',
    icon: Users,
    fields: ['firstName', 'lastName', 'phone', 'email']
  },
  { 
    id: 2, 
    title: 'Location', 
    description: 'Where did this happen?',
    icon: MapPin,
    fields: ['zip', 'state']
  },
  { 
    id: 3, 
    title: 'Accident Details', 
    description: 'What happened?',
    icon: AlertTriangle,
    fields: ['accidentDate', 'injurySeverity', 'atFault']
  },
  { 
    id: 4, 
    title: 'Legal Status', 
    description: 'Current representation',
    icon: FileText,
    fields: ['haveAttorney', 'description']
  },
  { 
    id: 5, 
    title: 'Submit', 
    description: 'Review and send',
    icon: CheckCircle2,
    fields: ['tcpaconsent']
  }
];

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

export default function WizardPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [direction, setDirection] = useState(1);

  const { 
    register, 
    handleSubmit, 
    formState: { errors, isSubmitting },
    watch,
    trigger,
    reset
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

  const watchedFields = watch();

  const states = [
    'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
    'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
    'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
    'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
    'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'
  ];

  const nextStep = async () => {
    const currentStepData = steps.find(step => step.id === currentStep);
    if (currentStepData) {
      const isValid = await trigger(currentStepData.fields as any);
      if (isValid) {
        setDirection(1);
        setCurrentStep(prev => Math.min(prev + 1, steps.length));
      }
    }
  };

  const prevStep = () => {
    setDirection(-1);
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const onSubmit = async (data: FormData) => {
    try {
      const submissionData = {
        ...data,
        Trusted_Form_URL: await getTrustedFormCert(),
      };

      const tcpaText =
        'By clicking "Submit", you expressly consent to receive calls and text messages for marketing purposes from 1-800-TheLaw2 and/or Los Defensores using automated technology including artificial/pre-recorded voice and AI generative voice. You agree that we may contact you at any time, including before 8 a.m. or after 9 p.m. local time. Consent is not a condition of obtaining services. You agree to the use of electronic signatures, our Privacy Policy and Terms of Use.';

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
            fontWeight: 'bold',
            borderRadius: '12px',
          },
        });
        reset();
        setCurrentStep(1);
      } else {
        toast.error(resp.message || 'There was an error submitting your form. Please try again.', {
          duration: 4000,
          style: {
            background: '#EF4444',
            color: 'white',
            fontWeight: 'bold',
            borderRadius: '12px',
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
          fontWeight: 'bold',
          borderRadius: '12px',
        },
      });
    }
  };

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 1000 : -1000,
      opacity: 0
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 1000 : -1000,
      opacity: 0
    })
  };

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
            
            <motion.div className="hidden sm:flex" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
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
          </div>
        </div>
      </motion.nav>

      {/* Progress Header */}
      <section className="relative pt-28 sm:pt-32 pb-4 sm:pb-6">
        <div className="container mx-auto px-4 sm:px-6 relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl mx-auto"
          >
            {/* Simple Step Indicator */}
            <div className="bg-white/80 backdrop-blur-sm rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-gray-200 shadow-lg">
              <div className="flex items-center justify-between mb-3 sm:mb-4">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-r from-[#0059AF] to-[#37414B] rounded-lg flex items-center justify-center shadow-sm">
                    <span className="text-white font-bold text-xs sm:text-sm">{currentStep}</span>
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-[#37414B]">{steps[currentStep - 1]?.title}</h2>
                    <p className="text-xs sm:text-sm text-gray-600">{steps[currentStep - 1]?.description}</p>
                  </div>
                </div>
                <div className="text-xs sm:text-sm text-gray-500">
                  Step {currentStep} of {steps.length}
                </div>
              </div>

              {/* Compact Progress Bar */}
              <div className="space-y-2 sm:space-y-3">
                <div className="flex justify-between items-center">
                  {steps.map((step, index) => (
                    <motion.div
                      key={step.id}
                      className={`flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 rounded-full border transition-all duration-300 ${
                        step.id <= currentStep 
                          ? 'bg-gradient-to-r from-[#0059AF] to-[#37414B] border-[#0059AF] text-white' 
                          : 'bg-white border-gray-300 text-gray-400'
                      }`}
                      whileHover={{ scale: 1.1 }}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <step.icon className="w-3 h-3 sm:w-4 sm:h-4" />
                    </motion.div>
                  ))}
                </div>
                <div className="w-full bg-gray-200 rounded-full h-1 sm:h-1.5 overflow-hidden">
                  <motion.div 
                    className="h-full bg-gradient-to-r from-[#0059AF] to-[#37414B]"
                    initial={{ width: 0 }}
                    animate={{ width: `${(currentStep / steps.length) * 100}%` }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                  />
                </div>
                

              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Main Content */}
      <div className="container mx-auto px-4 sm:px-6 pb-12 sm:pb-20 relative z-10">
        <div className="max-w-4xl mx-auto">
          {/* Form */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <Card className="bg-white shadow-xl border border-gray-200 overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-[#37414B] to-[#2a323a] border-b border-gray-200 p-4 sm:p-8">
                <CardTitle className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2 sm:gap-3">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-[#0059AF] rounded-xl flex items-center justify-center shadow-lg">
                    <Star className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                  </div>
                  <span className="text-base sm:text-2xl">Case Information Form</span>
                </CardTitle>
                <p className="text-blue-100 text-sm sm:text-base">
                  Provide your details to connect with qualified legal representation
                </p>
              </CardHeader>
              
              <CardContent className="p-4 sm:p-8">
                <form onSubmit={handleSubmit(onSubmit)}>
                  <input type="hidden" name="trustedform_cert_url" />
                  <AnimatePresence mode="wait" custom={direction}>
                    <motion.div
                      key={currentStep}
                      custom={direction}
                      variants={slideVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{
                        x: { type: "spring", stiffness: 300, damping: 30 },
                        opacity: { duration: 0.2 }
                      }}
                      className="space-y-4 sm:space-y-6 pb-6"
                    >
                      {/* Step 1: Personal Information */}
                      {currentStep === 1 && (
                        <motion.div 
                          className="space-y-6"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.2 }}
                        >
                          <h3 className="text-2xl font-bold text-[#37414B] border-b border-gray-200 pb-3 flex items-center gap-3">
                            <Users className="w-6 h-6 text-[#0059AF]" />
                            Personal Information
                          </h3>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <motion.div whileFocus={{ scale: 1.02 }}>
                              <label className="block text-sm font-bold text-[#37414B] mb-2">
                                First Name *
                              </label>
                              <Input
                                {...register('firstName', { required: 'First name is required' })}
                                className="bg-white border-gray-300 text-[#37414B] placeholder-gray-500 focus:border-[#0059AF] focus:ring-[#0059AF]/20 rounded-xl h-12 font-medium"
                                placeholder="Enter your first name"
                              />
                              {errors.firstName && (
                                <motion.p 
                                  className="text-red-500 text-sm mt-1 font-medium"
                                  initial={{ opacity: 0, y: -10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                >
                                  {errors.firstName.message}
                                </motion.p>
                              )}
                            </motion.div>

                            <motion.div whileFocus={{ scale: 1.02 }}>
                              <label className="block text-sm font-bold text-[#37414B] mb-2">
                                Last Name *
                              </label>
                              <Input
                                {...register('lastName', { required: 'Last name is required' })}
                                className="bg-white border-gray-300 text-[#37414B] placeholder-gray-500 focus:border-[#0059AF] focus:ring-[#0059AF]/20 rounded-xl h-12 font-medium"
                                placeholder="Enter your last name"
                              />
                              {errors.lastName && (
                                <motion.p 
                                  className="text-red-500 text-sm mt-1 font-medium"
                                  initial={{ opacity: 0, y: -10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                >
                                  {errors.lastName.message}
                                </motion.p>
                              )}
                            </motion.div>

                            <motion.div whileFocus={{ scale: 1.02 }}>
                              <label className="block text-sm font-bold text-[#37414B] mb-2">
                                Phone Number *
                              </label>
                              <Input
                                type="tel"
                                {...register('phone', { 
                                required: 'Phone number is required',
                                validate: (value) => {
                                  const digits = (value || '').replace(/\D/g, '');
                                  return (digits.length >= 10) || 'Please enter a valid phone number';
                                }
                                })}
                                className="bg-white border-gray-300 text-[#37414B] placeholder-gray-500 focus:border-[#0059AF] focus:ring-[#0059AF]/20 rounded-xl h-12 font-medium"
                                placeholder="(555) 123-4567"
                              />
                              {errors.phone && (
                                <motion.p 
                                  className="text-red-500 text-sm mt-1 font-medium"
                                  initial={{ opacity: 0, y: -10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                >
                                  {errors.phone.message}
                                </motion.p>
                              )}
                            </motion.div>

                            <motion.div whileFocus={{ scale: 1.02 }}>
                              <label className="block text-sm font-bold text-[#37414B] mb-2">
                                Email Address *
                              </label>
                              <Input
                                type="email"
                                {...register('email', { 
                                  required: 'Email is required',
                                  pattern: {
                                    value: /^\S+@\S+$/i,
                                    message: 'Please enter a valid email address'
                                  }
                                })}
                                className="bg-white border-gray-300 text-[#37414B] placeholder-gray-500 focus:border-[#0059AF] focus:ring-[#0059AF]/20 rounded-xl h-12 font-medium"
                                placeholder="your@email.com"
                              />
                              {errors.email && (
                                <motion.p 
                                  className="text-red-500 text-sm mt-1 font-medium"
                                  initial={{ opacity: 0, y: -10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                >
                                  {errors.email.message}
                                </motion.p>
                              )}
                            </motion.div>
                          </div>
                        </motion.div>
                      )}

                      {/* Step 2: Location */}
                      {currentStep === 2 && (
                        <motion.div 
                          className="space-y-6"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.2 }}
                        >
                          <h3 className="text-2xl font-bold text-[#37414B] border-b border-gray-200 pb-3 flex items-center gap-3">
                            <MapPin className="w-6 h-6 text-[#0059AF]" />
                            Location Information
                          </h3>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-md mx-auto">
                            <motion.div whileFocus={{ scale: 1.02 }}>
                              <label className="block text-sm font-bold text-[#37414B] mb-2">
                                ZIP Code *
                              </label>
                              <Input
                                {...register('zip', { 
                                  required: 'ZIP code is required',
                                  pattern: {
                                    value: /^\d{5}$/,
                                    message: 'Please enter a valid 5-digit ZIP code'
                                  }
                                })}
                                className="bg-white border-gray-300 text-[#37414B] placeholder-gray-500 focus:border-[#0059AF] focus:ring-[#0059AF]/20 rounded-xl h-12 font-medium"
                                placeholder="12345"
                              />
                              {errors.zip && (
                                <motion.p 
                                  className="text-red-500 text-sm mt-1 font-medium"
                                  initial={{ opacity: 0, y: -10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                >
                                  {errors.zip.message}
                                </motion.p>
                              )}
                            </motion.div>

                            <motion.div whileFocus={{ scale: 1.02 }}>
                              <label className="block text-sm font-bold text-[#37414B] mb-2">
                                State *
                              </label>
                              <select
                                {...register('state', { required: 'State is required' })}
                                className="w-full bg-white border border-gray-300 text-[#37414B] rounded-xl h-12 px-4 font-medium focus:border-[#0059AF] focus:ring-[#0059AF]/20"
                              >
                                {states.map(state => (
                                  <option key={state} value={state}>{state}</option>
                                ))}
                              </select>
                              {errors.state && (
                                <motion.p 
                                  className="text-red-500 text-sm mt-1 font-medium"
                                  initial={{ opacity: 0, y: -10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                >
                                  {errors.state.message}
                                </motion.p>
                              )}
                            </motion.div>
                          </div>
                        </motion.div>
                      )}

                      {/* Step 3: Accident Details */}
                      {currentStep === 3 && (
                        <motion.div 
                          className="space-y-6"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.2 }}
                        >
                          <h3 className="text-2xl font-bold text-[#37414B] border-b border-gray-200 pb-3 flex items-center gap-3">
                            <AlertTriangle className="w-6 h-6 text-[#0059AF]" />
                            Accident Details
                          </h3>
                          
                          <motion.div whileFocus={{ scale: 1.02 }}>
                            <label className="block text-sm font-bold text-[#37414B] mb-2">
                              When did the accident occur? *
                            </label>
                            <Input
                              type="date"
                              {...register('accidentDate', { required: 'Accident date is required' })}
                              className="bg-white border-gray-300 text-[#37414B] focus:border-[#0059AF] focus:ring-[#0059AF]/20 rounded-xl h-12 font-medium max-w-md"
                            />
                            {errors.accidentDate && (
                              <motion.p 
                                className="text-red-500 text-sm mt-1 font-medium"
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                              >
                                {errors.accidentDate.message}
                              </motion.p>
                            )}
                          </motion.div>

                          <motion.div>
                            <label className="block text-sm font-bold text-[#37414B] mb-4">
                              Were you injured in the accident? *
                            </label>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              {[
                                { value: 'None', label: 'No Injuries', color: 'from-gray-500 to-gray-600' },
                                { value: 'Minor', label: 'Minor Injuries', color: 'from-yellow-500 to-orange-500' },
                                { value: 'Severe', label: 'Severe Injuries', color: 'from-red-500 to-red-600' }
                              ].map((option) => (
                                <motion.label 
                                  key={option.value}
                                  className={`
                                    relative flex items-center justify-center p-4 rounded-xl border-2 cursor-pointer transition-all duration-300
                                    ${watchedFields.injurySeverity === option.value 
                                      ? `bg-gradient-to-r ${option.color} border-transparent text-white` 
                                      : 'bg-white border-gray-300 text-[#37414B] hover:bg-gray-50 hover:border-[#0059AF]/30'
                                    }
                                  `}
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                >
                                  <input
                                    type="radio"
                                    value={option.value}
                                    {...register('injurySeverity', { required: 'Please select injury severity' })}
                                    className="sr-only"
                                  />
                                  <span className="text-sm font-bold text-center">{option.label}</span>
                                </motion.label>
                              ))}
                            </div>
                            {errors.injurySeverity && (
                              <motion.p 
                                className="text-red-500 text-sm mt-2 font-medium"
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                              >
                                {errors.injurySeverity.message}
                              </motion.p>
                            )}
                          </motion.div>

                          <motion.div>
                            <label className="block text-sm font-bold text-[#37414B] mb-4">
                              Were you at fault for the accident? *
                            </label>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-lg mx-auto">
                              {[
                                { value: 'No', label: 'No, I was not at fault', color: 'from-green-500 to-emerald-600' },
                                { value: 'Yes', label: 'Yes, I was at fault', color: 'from-red-500 to-red-600' }
                              ].map((option) => (
                                <motion.label 
                                  key={option.value}
                                  className={`
                                    relative flex items-center justify-center p-4 rounded-xl border-2 cursor-pointer transition-all duration-300
                                    ${watchedFields.atFault === option.value 
                                      ? `bg-gradient-to-r ${option.color} border-transparent text-white` 
                                      : 'bg-white border-gray-300 text-[#37414B] hover:bg-gray-50 hover:border-[#0059AF]/30'
                                    }
                                  `}
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                >
                                  <input
                                    type="radio"
                                    value={option.value}
                                    {...register('atFault', { required: 'Please select fault status' })}
                                    className="sr-only"
                                  />
                                  <span className="text-sm font-bold text-center">{option.label}</span>
                                </motion.label>
                              ))}
                            </div>
                            {errors.atFault && (
                              <motion.p 
                                className="text-red-500 text-sm mt-2 font-medium"
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                              >
                                {errors.atFault.message}
                              </motion.p>
                            )}
                          </motion.div>
                        </motion.div>
                      )}

                      {/* Step 4: Legal Status */}
                      {currentStep === 4 && (
                        <motion.div 
                          className="space-y-6"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.2 }}
                        >
                          <h3 className="text-2xl font-bold text-[#37414B] border-b border-gray-200 pb-3 flex items-center gap-3">
                            <FileText className="w-6 h-6 text-[#0059AF]" />
                            Legal Representation
                          </h3>
                          
                          <motion.div>
                            <label className="block text-sm font-bold text-[#37414B] mb-4">
                              Do you currently have an attorney? *
                            </label>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-lg mx-auto">
                              {[
                                { value: 'No', label: 'No attorney yet', color: 'from-[#0059AF] to-[#37414B]' },
                                { value: 'Yes', label: 'Already have attorney', color: 'from-purple-500 to-purple-600' }
                              ].map((option) => (
                                <motion.label 
                                  key={option.value}
                                  className={`
                                    relative flex items-center justify-center p-4 rounded-xl border-2 cursor-pointer transition-all duration-300
                                    ${watchedFields.haveAttorney === option.value 
                                      ? `bg-gradient-to-r ${option.color} border-transparent text-white` 
                                      : 'bg-white border-gray-300 text-[#37414B] hover:bg-gray-50 hover:border-[#0059AF]/30'
                                    }
                                  `}
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                >
                                  <input
                                    type="radio"
                                    value={option.value}
                                    {...register('haveAttorney', { required: 'Please select attorney status' })}
                                    className="sr-only"
                                  />
                                  <span className="text-sm font-bold text-center">{option.label}</span>
                                </motion.label>
                              ))}
                            </div>
                            {errors.haveAttorney && (
                              <motion.p 
                                className="text-red-500 text-sm mt-2 font-medium"
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                              >
                                {errors.haveAttorney.message}
                              </motion.p>
                            )}
                          </motion.div>

                          <motion.div whileFocus={{ scale: 1.01 }}>
                            <label className="block text-sm font-bold text-[#37414B] mb-2">
                              Briefly describe what happened (Optional)
                            </label>
                            <textarea
                              {...register('description')}
                              rows={4}
                              className="w-full bg-white border border-gray-300 text-[#37414B] placeholder-gray-500 focus:border-[#0059AF] focus:ring-[#0059AF]/20 rounded-xl p-4 font-medium resize-none"
                              placeholder="Tell us more about your accident and injuries..."
                            />
                          </motion.div>
                        </motion.div>
                      )}

                      {/* Step 5: Review and Submit */}
                      {currentStep === 5 && (
                        <motion.div 
                          className="space-y-6"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.2 }}
                        >
                          <h3 className="text-2xl font-bold text-[#37414B] border-b border-gray-200 pb-3 flex items-center gap-3">
                            <CheckCircle2 className="w-6 h-6 text-[#0059AF]" />
                            Review & Submit
                          </h3>
                          
                          <div className="bg-gray-50 rounded-2xl p-6 space-y-4">
                            <h4 className="text-lg font-bold text-[#37414B] mb-4">Please review your information:</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                              <div><span className="text-gray-600">Name:</span> <span className="text-[#37414B] font-medium">{watchedFields.firstName} {watchedFields.lastName}</span></div>
                              <div><span className="text-gray-600">Phone:</span> <span className="text-[#37414B] font-medium">{watchedFields.phone}</span></div>
                              <div><span className="text-gray-600">Email:</span> <span className="text-[#37414B] font-medium">{watchedFields.email}</span></div>
                              <div><span className="text-gray-600">Location:</span> <span className="text-[#37414B] font-medium">{watchedFields.zip}, {watchedFields.state}</span></div>
                              <div><span className="text-gray-600">Accident Date:</span> <span className="text-[#37414B] font-medium">{watchedFields.accidentDate}</span></div>
                              <div><span className="text-gray-600">Injuries:</span> <span className="text-[#37414B] font-medium">{watchedFields.injurySeverity || 'Not specified'}</span></div>
                              <div><span className="text-gray-600">At Fault:</span> <span className="text-[#37414B] font-medium">{watchedFields.atFault || 'Not specified'}</span></div>
                              <div><span className="text-gray-600">Has Attorney:</span> <span className="text-[#37414B] font-medium">{watchedFields.haveAttorney || 'Not specified'}</span></div>
                            </div>
                          </div>

                          <div className="bg-[#0059AF]/5 border border-[#0059AF]/20 rounded-xl p-6">
                            <motion.label 
                              className="flex items-start gap-4 cursor-pointer"
                              whileHover={{ scale: 1.01 }}
                            >
                              <input
                                type="checkbox"
                                {...register('tcpaconsent', { required: 'You must agree to the terms' })}
                                className="mt-1 w-5 h-5 text-[#0059AF] bg-white border-gray-300 rounded focus:ring-[#0059AF]"
                              />
                              <span className="text-sm text-[#37414B] leading-relaxed">
                                By clicking "Submit", you expressly consent to receive calls and text messages for marketing purposes from <strong className="text-[#0059AF]">1-800-TheLaw2</strong> and/or <strong className="text-[#0059AF]">Los Defensores</strong> using automated technology including artificial/pre-recorded voice and AI generative voice. You agree that we may contact you at any time, including before 8 a.m. or after 9 p.m. local time. Consent is not a condition of obtaining services. You agree to the use of electronic signatures, our Privacy Policy and Terms of Use.
                              </span>
                            </motion.label>
                            {errors.tcpaconsent && (
                              <motion.p 
                                className="text-red-500 text-sm mt-2 font-medium"
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                              >
                                {errors.tcpaconsent.message}
                              </motion.p>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </motion.div>
                  </AnimatePresence>

                  {/* Navigation Buttons */}
                  <motion.div 
                    className="grid grid-cols-3 items-center pt-6 sm:pt-8 border-t border-gray-200"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                  >
                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                      <Button 
                        type="button"
                        variant="outline"
                        onClick={prevStep}
                        disabled={currentStep === 1}
                        className="bg-white border-gray-300 text-[#37414B] hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed px-4 py-3 sm:px-6 sm:py-3 text-sm sm:text-base font-medium"
                      >
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Previous
                      </Button>
                    </motion.div>
                    
                    <div className="text-sm text-gray-500 px-4 text-center justify-self-center">
                      Step {currentStep} of {steps.length}
                    </div>
                    
                    {currentStep < steps.length ? (
                      <motion.div className="justify-self-end" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                        <Button 
                          type="button"
                          onClick={nextStep}
                          className="bg-gradient-to-r from-[#0059AF] to-[#37414B] hover:from-[#004494] hover:to-[#2a323a] text-white font-bold shadow-lg border-0 px-4 py-3 sm:px-6 sm:py-3 text-sm sm:text-base"
                        >
                          Next
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                      </motion.div>
                    ) : (
                      <div className="justify-self-end"></div>
                    )}
                  </motion.div>

                  {/* Submit Button */}
                  {currentStep === steps.length && (
                    <motion.div 
                      className="pt-6"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.3 }}
                    >
                      <Button 
                        type="submit" 
                        disabled={isSubmitting}
                        className="w-full bg-gradient-to-r from-[#0059AF] to-[#37414B] hover:from-[#004494] hover:to-[#2a323a] text-white font-bold py-4 shadow-xl border-0 text-lg"
                      >
                        {isSubmitting ? 'Submitting...' : 'Submit Case Information'}
                      </Button>
                    </motion.div>
                  )}
                </form>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>

      <Footer />
    </div>
  );
} 