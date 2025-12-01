'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Footer from "@/components/Footer";
import { Shield, ArrowRight, CheckCircle2, Clock, MessageCircle } from 'lucide-react';
import { submitLeadToLeadProsper, fireRedtrackWebhook } from '@/lib/leadprosper';

interface Message {
  id: number;
  text: string;
  isBot: boolean;
  timestamp: Date;
  buttons?: { text: string; value: string }[];
  requiresInput?: boolean;
  inputType?: 'text' | 'email' | 'phone' | 'date';
  inputPlaceholder?: string;
  buttonColorScheme?: 'consent';
}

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

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentInput, setCurrentInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<FormData>({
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
    tcpaconsent: false
  });
  const [waitingForInput, setWaitingForInput] = useState(false);
  const [inputType, setInputType] = useState<'text' | 'email' | 'phone' | 'date'>('text');
  const [inputPlaceholder, setInputPlaceholder] = useState('');
  const [waitingForConsent, setWaitingForConsent] = useState(false);
  const [isProcessingSelection, setIsProcessingSelection] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputContainerRef = useRef<HTMLDivElement>(null);
  const hasSubmittedRef = useRef<boolean>(false);

  // Validators / normalizers
  const normalizePhone = (v: string) => (v || '').replace(/\D/g, '');
  const isValidPhone = (v: string) => normalizePhone(v).length >= 10;
  const normalizeZip = (v: string) => (v || '').replace(/\D/g, '').slice(0, 5);
  const isValidZip = (v: string) => /^\d{5}$/.test(normalizeZip(v));
  const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((v || '').trim());
  const formatPhonePretty = (digits: string) => {
    const d = digits.slice(0, 10);
    if (d.length <= 3) return d;
    if (d.length <= 6) return `(${d.slice(0,3)}) ${d.slice(3)}`;
    return `(${d.slice(0,3)}) ${d.slice(3,6)}-${d.slice(6,10)}`;
  };
  const formatInputForDisplay = (value: string) => {
    // Use currentStep to decide the formatting
    if (currentStep === 8) {
      // phone
      const digits = normalizePhone(value);
      return formatPhonePretty(digits);
    }
    if (currentStep === 9) {
      // email
      return (value || '').trim().toLowerCase();
    }
    if (currentStep === 10) {
      // zip
      return normalizeZip(value);
    }
    return value;
  };

  const conversationFlow = [
    {
      text: "Hi! I'm Sarah, your legal assistant. I'm here to help you with your motor vehicle accident case. Let me ask you a few quick questions to see if we can help you. This will only take 2-3 minutes. 👋",
      delay: 1000
    },
    {
      text: "When did your motor vehicle accident happen?",
      delay: 1500,
      requiresInput: true,
      inputType: 'date' as const,
      inputPlaceholder: 'Select date'
    },
    {
      text: "Were you injured in the accident?",
      delay: 1000,
      buttons: [
        { text: "No injuries", value: "none" },
        { text: "Minor injuries", value: "minor" },
        { text: "Severe injuries", value: "severe" }
      ]
    },
    {
      text: "Were you at fault for the accident?",
      delay: 1000,
      buttons: [
        { text: "No, not my fault", value: "no" },
        { text: "Yes, I was at fault", value: "yes" },
        { text: "Partially at fault", value: "partial" }
      ]
    },
    {
      text: "Do you currently have an attorney representing you?",
      delay: 1000,
      buttons: [
        { text: "No, I need one", value: "no" },
        { text: "Yes, I have one", value: "yes" }
      ]
    },
    {
      text: "Great! Based on your answers, I can help connect you with qualified specialists. Now I just need your contact information to get started.",
      delay: 1000
    },
    {
      text: "What's your first name?",
      delay: 1000,
      requiresInput: true,
      inputType: 'text' as const,
      inputPlaceholder: 'Enter your first name'
    },
    {
      text: "And what's your last name?",
      delay: 1000,
      requiresInput: true,
      inputType: 'text' as const,
      inputPlaceholder: 'Enter your last name'
    },
    {
      text: "What's the best phone number to reach you?",
      delay: 1000,
      requiresInput: true,
      inputType: 'phone' as const,
      inputPlaceholder: '(555) 123-4567'
    },
    {
      text: "Great! I'll also need your email address for our specialist to send you important case information.",
      delay: 1000,
      requiresInput: true,
      inputType: 'email' as const,
      inputPlaceholder: 'your.email@example.com'
    },
    {
      text: "What's your ZIP code? This helps us find specialists in your area.",
      delay: 1000,
      requiresInput: true,
      inputType: 'text' as const,
      inputPlaceholder: '90210'
    },
    {
      text: "Is there anything else you'd like me to know about your accident? (Optional)",
      delay: 1000,
      requiresInput: true,
      inputType: 'text' as const,
      inputPlaceholder: 'Optional: Tell us more about your accident'
    },
    {
      text: "Perfect! I'm ready to connect you with a specialist. I just need your quick consent to contact you - this is required by law.",
      delay: 1000
    },
    {
      text: "By clicking 'I agree', you consent to receive calls and texts from 1-800-TheLaw2 and/or Los Defensores using automated technology. We may contact you at any time. Consent is not required to get services.",
      delay: 1500,
      buttons: [
        { text: "I agree", value: "yes" },
        { text: "I don't agree", value: "no" }
      ],
      buttonColorScheme: 'consent'
    },
    {
      text: "Excellent! Your information has been submitted. A qualified specialist will contact you within 24 hours. 🎯",
      delay: 1000
    },
    {
      text: "Remember: You don't pay unless you win your case. Take care! 💙",
      delay: 2000
    }
  ];

  useEffect(() => {
    // Start the conversation
    addBotMessage(0);
  }, []);

  // Auto-scroll ONLY within the chat container
  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // When input appears, focus it without scrolling the page and ensure chat container is at bottom
  useEffect(() => {
    if (waitingForInput) {
      inputRef.current?.focus({ preventScroll: true });
      // Scroll the input container into view with an offset so it's not cut off
      requestAnimationFrame(() => {
        inputContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
      });
      setTimeout(() => {
        inputContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
      }, 80);
    }
  }, [waitingForInput]);

  const scrollToBottom = () => {
    const container = chatContainerRef.current;
    if (!container) return;
    const canScrollInternally = container.scrollHeight > container.clientHeight + 1;
    if (canScrollInternally) {
      container.scrollTop = container.scrollHeight;
    } else if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    } else {
      try {
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
      } catch (e) {
        // noop
      }
    }
  };

  const scrollToBottomDeferred = () => {
    requestAnimationFrame(() => {
      scrollToBottom();
    });
  };

  const addBotMessage = (stepIndex: number) => {
    if (stepIndex >= conversationFlow.length) return;

    const step = conversationFlow[stepIndex];
    setIsTyping(true);
    
    // Update currentStep to match the stepIndex we're showing
    setCurrentStep(stepIndex);

    setTimeout(() => {
      const messageText = step.text.replace('{name}', formData.firstName || '');
      
      const newMessage: Message = {
        id: Date.now(),
        text: messageText,
        isBot: true,
        timestamp: new Date(),
        buttons: step.buttons,
        requiresInput: step.requiresInput,
        inputType: step.inputType,
        inputPlaceholder: step.inputPlaceholder,
        buttonColorScheme: (step as any).buttonColorScheme
      };

      setMessages(prev => [...prev, newMessage]);
      setIsTyping(false);
      scrollToBottomDeferred();

      if (step.requiresInput) {
        setWaitingForInput(true);
        setInputType(step.inputType || 'text');
        setInputPlaceholder(step.inputPlaceholder || '');
      } else if (step.buttons) {
        setWaitingForInput(false);
      } else {
        // Continue to next message
        setTimeout(() => {
          addBotMessage(stepIndex + 1);
        }, 1500);
      }
    }, step.delay);
  };

  const handleButtonClick = (value: string, buttonText: string) => {
    if (isProcessingSelection) return;
    setIsProcessingSelection(true);
    // Add user response
    const userMessage: Message = {
      id: Date.now(),
      text: buttonText,
      isBot: false,
      timestamp: new Date()
    };

    setMessages(prev => {
      const updated = [...prev];
      for (let i = updated.length - 1; i >= 0; i--) {
        if (updated[i].isBot && updated[i].buttons) {
          updated[i] = { ...updated[i], buttons: undefined };
          break;
        }
      }
      return [...updated, userMessage];
    });
    scrollToBottomDeferred();

    // Update form data based on current step
    const newFormData = { ...formData };
    
    if (currentStep === 2) { // injury question
      newFormData.injurySeverity = value;
    } else if (currentStep === 3) { // fault question
      newFormData.atFault = value;
    } else if (currentStep === 4) { // attorney question
      newFormData.haveAttorney = value;
    } else if (currentStep === 13) { // TCPA consent question
      newFormData.tcpaconsent = value === 'yes';
      if (value === 'no') {
        // If they don't consent, we can't proceed
        const userMessage: Message = {
          id: Date.now(),
          text: "I understand. Unfortunately, we cannot proceed without your consent to contact you. Please contact us directly if you change your mind.",
          isBot: true,
          timestamp: new Date()
        };
        setMessages(prev => [...prev, userMessage]);
        scrollToBottomDeferred();
        setIsProcessingSelection(false);
        return; // Don't continue the conversation
      }
      // Fire submission immediately when user consents (guard to prevent duplicates)
      if (hasSubmittedRef.current) {
        // already sent
      } else (async () => {
        try {
          hasSubmittedRef.current = true;
          const tcpaText =
            "By clicking 'I agree', you consent to receive calls and texts from 1-800-TheLaw2 and/or Los Defensores using automated technology. We may contact you at any time. Consent is not required to get services.";
          const trustedFormCertUrl = await resolveTrustedFormCert();
          const landingPageUrl = (typeof window !== 'undefined' && typeof sessionStorage !== 'undefined'
            ? (sessionStorage.getItem('landing_page_url') || window.location.href)
            : '');
          const resp = await submitLeadToLeadProsper(
            {
              firstName: newFormData.firstName,
              lastName: newFormData.lastName,
              email: newFormData.email,
              phone: newFormData.phone,
              state: newFormData.state,
              zip: newFormData.zip,
              accidentDate: newFormData.accidentDate,
              injurySeverity: newFormData.injurySeverity,
              atFault: newFormData.atFault,
              haveAttorney: newFormData.haveAttorney,
              description: newFormData.description
            },
            {
              landingPageUrl,
              userAgent: navigator.userAgent,
              trustedFormCertUrl,
              tcpaText,
              ipAddress: (typeof window !== 'undefined' && typeof sessionStorage !== 'undefined'
                ? (sessionStorage.getItem('visitor_ip') || '')
                : ''),
              utmSource: (typeof window !== 'undefined' && typeof sessionStorage !== 'undefined'
                ? (sessionStorage.getItem('utm_source') || '')
                : ''),
              clickId: (typeof window !== 'undefined' && typeof sessionStorage !== 'undefined'
                ? (sessionStorage.getItem('clickid') || '')
                : '')
            }
          );
          // Fire RedTrack webhook
          fireRedtrackWebhook({
            firstName: newFormData.firstName,
            lastName: newFormData.lastName,
            email: newFormData.email,
            phone: newFormData.phone,
            zip: newFormData.zip,
            clickId: (typeof window !== 'undefined' && typeof sessionStorage !== 'undefined' ? (sessionStorage.getItem('clickid') || '') : '')
          });
          if (resp.status === 'ERROR') {
            hasSubmittedRef.current = false; // allow retry if error
            const botError: Message = {
              id: Date.now(),
              text: 'Hmm, there was a problem submitting your info. We’ll make sure a specialist still reaches out shortly.',
              isBot: true,
              timestamp: new Date()
            };
            setMessages(prev => [...prev, botError]);
            scrollToBottomDeferred();
          }
        } catch (e) {
          hasSubmittedRef.current = false; // allow retry if error
          const botError: Message = {
            id: Date.now(),
            text: 'Hmm, there was a problem submitting your info. We’ll make sure a specialist still reaches out shortly.',
            isBot: true,
            timestamp: new Date()
          };
          setMessages(prev => [...prev, botError]);
          scrollToBottomDeferred();
        }
      })();
    }

    setFormData(newFormData);
    const nextStep = currentStep + 1;

    // Continue to next message
    setTimeout(() => {
      addBotMessage(nextStep);
      setIsProcessingSelection(false);
    }, 1000);
  };

  const handleInputSubmit = () => {
    if (!currentInput.trim()) return;

    // Add user response
    const userMessage: Message = {
      id: Date.now(),
      text: currentInput,
      isBot: false,
      timestamp: new Date()
    };

    // Validate & normalize based on step before proceeding
    if (currentStep === 8) { // phone
      if (!isValidPhone(currentInput)) {
        setMessages(prev => [...prev, userMessage, { id: Date.now() + 1, text: 'Please enter a valid phone number (10+ digits).', isBot: true, timestamp: new Date() }]);
        scrollToBottomDeferred();
        setCurrentInput('');
        // Keep waiting for input at same step
        return;
      }
    } else if (currentStep === 9) { // email
      if (!isValidEmail(currentInput)) {
        setMessages(prev => [...prev, userMessage, { id: Date.now() + 1, text: 'Please enter a valid email address.', isBot: true, timestamp: new Date() }]);
        scrollToBottomDeferred();
        setCurrentInput('');
        return;
      }
    } else if (currentStep === 10) { // zip
      if (!isValidZip(currentInput)) {
        setMessages(prev => [...prev, userMessage, { id: Date.now() + 1, text: 'Please enter a valid 5-digit ZIP code.', isBot: true, timestamp: new Date() }]);
        scrollToBottomDeferred();
        setCurrentInput('');
        return;
      }
    }

    setMessages(prev => [...prev, userMessage]);
    scrollToBottomDeferred();

    // Update form data based on which step we just completed
    const newFormData = { ...formData };
    
    // currentStep tracks the current array index in conversationFlow
    if (currentStep === 1) { // accident date question
      newFormData.accidentDate = currentInput;
    } else if (currentStep === 6) { // "What's your first name?" question
      newFormData.firstName = currentInput;
    } else if (currentStep === 7) { // "What's your last name?" question
      newFormData.lastName = currentInput;
    } else if (currentStep === 8) { // phone question
      const digits = normalizePhone(currentInput);
      newFormData.phone = digits;
    } else if (currentStep === 9) { // email question
      newFormData.email = currentInput.trim();
    } else if (currentStep === 10) { // zip question
      newFormData.zip = normalizeZip(currentInput);
    } else if (currentStep === 11) { // description question
      newFormData.description = currentInput;
    }

    setFormData(newFormData);
    setCurrentInput('');
    setWaitingForInput(false);
    const nextStep = currentStep + 1;

    // Continue to next message
    setTimeout(() => {
      addBotMessage(nextStep);
      scrollToBottomDeferred();
    }, 1000);
  };

  // Note: submission now happens immediately on explicit consent button; no effect-side submission to avoid duplicates.

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleInputSubmit();
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  // Resolve TrustedForm certificate URL with brief polling to ensure availability
  const resolveTrustedFormCert = async (timeoutMs = 1500): Promise<string> => {
    const tryRead = () => {
      try {
        const w: any = window as any;
        const fromWin = w.TrustedFormCertUrl || '';
        const input = document.querySelector('input[name="trustedform_cert_url"]') as HTMLInputElement | null;
        let fromSession = '';
        try { if (typeof sessionStorage !== 'undefined') { fromSession = sessionStorage.getItem('trustedform_cert_url') || ''; } } catch {}
        const value = fromWin || input?.value || fromSession || '';
        if (value && input && !input.value) input.value = value;
        return value;
      } catch { return ''; }
    };
    const start = Date.now();
    let val = tryRead();
    while (!val && (Date.now() - start) < timeoutMs) {
      await new Promise(r => setTimeout(r, 100));
      val = tryRead();
    }
    return val || '';
  };

  return (
    <div className="min-h-screen bg-white text-black overflow-x-hidden">
      <form className="hidden" aria-hidden="true">
        <input type="hidden" name="trustedform_cert_url" />
      </form>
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
            
            <motion.div 
              className="hidden sm:flex items-center"
              initial={{ opacity: 1 }}
              animate={{ opacity: 1 }}
            >
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="text-[#37414B] border-[#37414B]/20 hover:bg-[#0059AF]/10 font-semibold px-3 py-2 sm:px-4 sm:py-2 text-xs sm:text-sm" 
                  asChild
                >
                  <Link href="/" className="flex items-center gap-1 sm:gap-2">
                    <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                    <span className="hidden sm:inline">Home</span>
                  </Link>
                </Button>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </motion.nav>

      {/* Chat Header */}
      <motion.div 
        className="bg-white/60 backdrop-blur-sm mt-24 sm:mt-28 pt-6 sm:pt-8"
        initial={{ opacity: 1, y: 0 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="container py-4 sm:py-6">
          <motion.div 
            className="flex items-center gap-2 sm:gap-3"
            whileHover={{ scale: 1.01 }}
            transition={{ type: "spring" as const, stiffness: 300 }}
          >
            <div className="relative">
              <motion.div 
                className="w-8 h-8 sm:w-12 sm:h-12 bg-gradient-to-br from-[#0059AF] to-[#37414B] rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg border border-gray-200"
                whileHover={{ scale: 1.1 }}
                transition={{ type: "spring" as const, stiffness: 400 }}
              >
                <MessageCircle className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
              </motion.div>
              <motion.div 
                className="absolute -bottom-0.5 -right-0.5 w-3 h-3 sm:w-4 sm:h-4 bg-green-500 rounded-full border-2 border-white"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.5 }}
              />
            </div>
            
            <div className="flex-1 min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-[#37414B]">Sarah</h2>
              <p className="text-xs sm:text-sm text-green-600 font-medium">Online</p>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Main Chat Container */}
      <div className="flex-1 flex flex-col overflow-hidden relative z-10">
        <div className="container mx-auto px-4 sm:px-6 py-4 sm:py-6 flex-1 flex flex-col overflow-hidden max-w-4xl">
          {/* Chat Messages */}
          <div 
            ref={chatContainerRef}
            className="flex-1 overflow-y-auto space-y-4 mb-4 scroll-smooth pb-4"
            style={{ scrollBehavior: 'smooth', scrollPaddingBottom: '72px' }}
          >
            {messages.map((message) => (
              <div key={message.id} className={`flex ${message.isBot ? 'justify-start' : 'justify-end'}`}>
                <div className={`max-w-[80%] ${message.isBot ? 'order-1 pl-4' : 'order-2'}`}>
                  <div className={`
                    px-6 py-4 rounded-2xl shadow-lg
                    ${message.isBot 
                      ? 'bg-gray-100 border border-gray-200 text-[#37414B]' 
                      : 'bg-gradient-to-r from-[#0059AF] to-[#37414B] text-white shadow-xl'
                    }
                  `}>
                    <p className="text-sm leading-relaxed">{message.text}</p>
                  </div>
                  
                  {/* Quick Reply Buttons */}
                  {message.buttons && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {message.buttons.map((button) => (
                        <button
                          key={button.value}
                          onClick={() => handleButtonClick(button.value, button.text)}
                          disabled={isProcessingSelection}
                          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 hover:scale-105 ${
                            message.buttonColorScheme === 'consent' && button.value === 'yes'
                              ? 'bg-green-500 text-white hover:bg-green-600'
                              : message.buttonColorScheme === 'consent' && button.value === 'no'
                              ? 'bg-red-500 text-white hover:bg-red-600'
                              : 'bg-[#0059AF]/10 border border-[#0059AF]/30 text-[#0059AF] hover:bg-[#0059AF] hover:text-white'
                          }`}
                        >
                          {button.text}
                        </button>
                      ))}
                    </div>
                  )}
                  
                  <p className={`text-xs mt-2 ${message.isBot ? 'text-gray-500' : 'text-blue-200'}`}>
                    {formatTime(message.timestamp)}
                  </p>
                </div>
              </div>
            ))}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-gray-100 border border-gray-200 rounded-2xl px-6 py-4 shadow-lg">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-[#0059AF] rounded-full animate-bounce"></div>
                    <div className="w-3 h-3 bg-[#37414B] rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                    <div className="w-3 h-3 bg-[#0059AF] rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          {waitingForInput && (
            <div ref={inputContainerRef} className="border-t border-gray-200 p-6 bg-white/60 backdrop-blur-sm">
              <div className="flex items-center gap-4">
                <div className="flex-1 relative">
                  <Input
                    ref={inputRef}
                    type={inputType === 'phone' ? 'tel' : inputType}
                    value={currentInput}
                    onChange={(e) => setCurrentInput(formatInputForDisplay(e.target.value))}
                    onKeyPress={handleKeyPress}
                    placeholder={inputPlaceholder}
                    inputMode={(inputType === 'phone' || currentStep === 10) ? 'numeric' as any : undefined}
                    pattern={(inputType === 'phone' || currentStep === 10) ? '\\d*' : undefined}
                    maxLength={currentStep === 8 ? 14 : currentStep === 10 ? 5 : undefined}
                    autoCorrect={currentStep === 9 ? 'off' : undefined}
                    autoCapitalize={currentStep === 9 ? 'none' : undefined}
                    autoComplete={currentStep === 9 ? 'email' : 'off'}
                    className="w-full px-6 py-4 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-[#0059AF]/20 focus:border-[#0059AF] bg-white/90 backdrop-blur-sm text-[#37414B] placeholder-gray-500 font-medium"
                  />
                </div>
                <Button 
                  onClick={handleInputSubmit}
                  disabled={!currentInput.trim()}
                  className="w-14 h-14 rounded-2xl bg-gradient-to-r from-[#0059AF] to-[#37414B] hover:from-[#004494] hover:to-[#2a323a] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center p-0 shadow-xl border-0"
                >
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Trust Indicators */}
        <motion.div 
          className="mt-8 text-center pb-8"
          initial={{ opacity: 1, y: 0 }}
          whileInView={{ opacity: 1, y: 0 }}
        >
          <div className="flex justify-center items-center gap-6 flex-wrap">
            {[
              { icon: Shield, text: "Secure & Confidential", color: "from-green-500 to-emerald-600" },
              { icon: CheckCircle2, text: "No Obligation", color: "from-[#0059AF] to-[#37414B]" },
              { icon: Clock, text: "Fast Response", color: "from-[#37414B] to-[#0059AF]" }
            ].map((item, index) => (
              <motion.div
                key={index}
                className="flex items-center gap-3 bg-white/80 backdrop-blur-sm px-4 py-3 rounded-2xl border border-gray-200 hover:bg-white hover:border-[#0059AF]/20 transition-all duration-300 cursor-default shadow-sm"
                whileHover={{ scale: 1.05, y: -2 }}
                transition={{ type: "spring" as const, stiffness: 300 }}
              >
                <div className={`w-8 h-8 bg-gradient-to-r ${item.color} rounded-full flex items-center justify-center shadow-sm`}>
                  <item.icon className="w-4 h-4 text-white" />
                </div>
                <span className="text-sm font-bold text-[#37414B]">{item.text}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      <Footer />
    </div>
  );
}